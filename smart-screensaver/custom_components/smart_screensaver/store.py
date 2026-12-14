"""Armazenamento próprio da integração (config/.storage/smart_screensaver.data)."""

from __future__ import annotations

from collections.abc import Callable
import copy
import logging
import time
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.storage import Store
import voluptuous as vol

from .const import (
    PENDING_DEVICE_TTL_DAYS,
    SAVE_DELAY,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from .model import (
    ACTIVATION_SCHEMA,
    BEHAVIOR_SCHEMA,
    DEVICE_INFO_SCHEMA,
    ID_RE,
    MAX_DEVICES,
    MAX_LAYOUTS,
    default_layout,
    default_settings,
    new_device,
    new_id,
    validate_device_info,
    validate_device_update,
    validate_layout,
    validate_settings,
)

_LOGGER = logging.getLogger(__name__)

Listener = Callable[[str, str | None], None]


class StoreError(HomeAssistantError):
    """Erro de validação ou de regra de negócio do armazenamento."""

    def __init__(self, code: str, message: str) -> None:
        """Guarda um código legível pelo editor."""
        super().__init__(message)
        self.code = code


def guess_device_name(user_agent: str) -> str:
    """Nome inicial amigável a partir do user agent do navegador."""
    ua = user_agent.lower()
    if "fully" in ua:
        app = "Fully Kiosk"
    elif "home assistant" in ua or "homeassistant" in ua:
        app = "App Home Assistant"
    elif "firefox" in ua:
        app = "Firefox"
    elif "edg/" in ua:
        app = "Edge"
    elif "chrome" in ua or "chromium" in ua:
        app = "Chrome"
    elif "safari" in ua:
        app = "Safari"
    else:
        app = "Navegador"

    if "ipad" in ua:
        system = "iPad"
    elif "iphone" in ua:
        system = "iPhone"
    elif "android" in ua:
        system = "Android" if "mobile" in ua else "tablet Android"
    elif "windows" in ua:
        system = "Windows"
    elif "mac os" in ua or "macintosh" in ua:
        system = "Mac"
    elif "linux" in ua:
        system = "Linux"
    else:
        system = ""
    return f"{app} ({system})" if system else app


class ScreensaverStore:
    """Telas, tablets, mídia e configurações, com gravação adiada."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Prepara o armazenamento."""
        self.hass = hass
        self._store: Store[dict[str, Any]] = Store(
            hass,
            STORAGE_VERSION,
            STORAGE_KEY,
            minor_version=STORAGE_MINOR_VERSION,
            atomic_writes=True,
        )
        self.settings: dict[str, Any] = default_settings()
        self.layouts: dict[str, dict[str, Any]] = {}
        self.devices: dict[str, dict[str, Any]] = {}
        self.media: dict[str, dict[str, Any]] = {}
        self._listeners: list[Listener] = []

    # ------------------------------------------------------------------ carga

    async def async_load(self) -> None:
        """Carrega do disco, descartando registros corrompidos."""
        stored = await self._store.async_load() or {}

        try:
            self.settings = validate_settings(stored.get("settings", {}))
        except vol.Invalid as err:
            _LOGGER.warning("Configurações inválidas, usando padrão: %s", err)
            self.settings = default_settings()

        for layout_id, layout in (stored.get("layouts") or {}).items():
            try:
                self.layouts[layout_id] = validate_layout(layout)
            except vol.Invalid as err:
                _LOGGER.warning("Tela %s ignorada por estar inválida: %s", layout_id, err)

        for device_id, device in (stored.get("devices") or {}).items():
            loaded = self._load_device(device_id, device)
            if loaded is not None:
                self.devices[device_id] = loaded

        for media_id, media in (stored.get("media") or {}).items():
            if isinstance(media, dict) and ID_RE.match(media_id) and media.get("filename"):
                self.media[media_id] = media

        changed = self._purge_pending_devices()

        if not self.layouts:
            weather = next(iter(self.hass.states.async_entity_ids("weather")), None)
            layout = default_layout(weather_entity=weather)
            self.layouts[layout["id"]] = layout
            changed = True

        if self.settings.get("default_layout_id") not in self.layouts:
            self.settings["default_layout_id"] = next(iter(self.layouts))
            changed = True

        if changed:
            self._schedule_save()

    def _load_device(self, device_id: str, raw: Any) -> dict[str, Any] | None:
        if not isinstance(raw, dict) or not ID_RE.match(device_id):
            return None
        device = new_device(device_id, raw.get("name") or device_id, time.time())
        for key in ("registered", "enabled"):
            if isinstance(raw.get(key), bool):
                device[key] = raw[key]
        if isinstance(raw.get("layout_id"), str) or raw.get("layout_id") is None:
            device["layout_id"] = raw.get("layout_id")
        for key, schema in (
            ("activation", ACTIVATION_SCHEMA),
            ("behavior", BEHAVIOR_SCHEMA),
            ("info", DEVICE_INFO_SCHEMA),
        ):
            try:
                device[key] = schema(copy.deepcopy(raw.get(key) or {}))
            except vol.Invalid as err:
                _LOGGER.warning(
                    "Campo %s do tablet %s inválido, usando padrão: %s",
                    key,
                    device_id,
                    err,
                )
        for key in ("created_at", "last_seen"):
            if isinstance(raw.get(key), int | float):
                device[key] = float(raw[key])
        return device

    def _purge_pending_devices(self) -> bool:
        limit = time.time() - PENDING_DEVICE_TTL_DAYS * 86400
        stale = [
            device_id
            for device_id, device in self.devices.items()
            if not device["registered"] and device["last_seen"] < limit
        ]
        for device_id in stale:
            del self.devices[device_id]
        return bool(stale)

    # --------------------------------------------------------------- gravação

    @callback
    def _data_to_save(self) -> dict[str, Any]:
        return {
            "settings": self.settings,
            "layouts": self.layouts,
            "devices": self.devices,
            "media": self.media,
        }

    @callback
    def _schedule_save(self) -> None:
        self._store.async_delay_save(self._data_to_save, SAVE_DELAY)

    async def async_flush(self) -> None:
        """Grava imediatamente (usado ao descarregar a integração)."""
        await self._store.async_save(self._data_to_save())

    async def async_remove(self) -> None:
        """Apaga o arquivo de armazenamento (integração removida)."""
        await self._store.async_remove()

    # ------------------------------------------------------------- ouvintes

    @callback
    def async_add_listener(self, listener: Listener) -> Callable[[], None]:
        """Registra um ouvinte de mudanças: listener(tipo, id)."""
        self._listeners.append(listener)

        @callback
        def _remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return _remove

    @callback
    def _notify(self, kind: str, item_id: str | None = None) -> None:
        for listener in list(self._listeners):
            try:
                listener(kind, item_id)
            except Exception:
                _LOGGER.exception("Erro ao notificar mudança em %s", kind)

    # ----------------------------------------------------------------- telas

    @callback
    def async_save_layout(self, layout: Any) -> dict[str, Any]:
        """Cria ou atualiza uma tela."""
        try:
            validated = validate_layout(layout)
        except vol.Invalid as err:
            raise StoreError("invalid_layout", f"Tela inválida: {err}") from err
        if validated["id"] not in self.layouts and len(self.layouts) >= MAX_LAYOUTS:
            raise StoreError("limit", "Limite de telas atingido")
        validated["updated_at"] = time.time()
        self.layouts[validated["id"]] = validated
        self._schedule_save()
        self._notify("layout", validated["id"])
        return validated

    @callback
    def async_create_layout(
        self, name: str, template: dict[str, Any] | None = None
    ) -> dict[str, Any]:
        """Cria uma tela nova, vazia ou copiada de outra."""
        if template is not None:
            layout = copy.deepcopy(template)
            layout["id"] = new_id("lay_")
            layout["name"] = name
        else:
            layout = default_layout(name=name)
            layout["elements"] = []
        return self.async_save_layout(layout)

    @callback
    def async_delete_layout(self, layout_id: str) -> None:
        """Remove uma tela; tablets que a usavam voltam para a tela padrão."""
        if layout_id not in self.layouts:
            raise StoreError("not_found", "Tela não encontrada")
        if len(self.layouts) == 1:
            raise StoreError("last_layout", "É preciso manter ao menos uma tela")
        del self.layouts[layout_id]
        if self.settings.get("default_layout_id") == layout_id:
            self.settings["default_layout_id"] = next(iter(self.layouts))
        for device in self.devices.values():
            if device.get("layout_id") == layout_id:
                device["layout_id"] = None
            for window in device["activation"].get("schedule", []):
                if window.get("layout_id") == layout_id:
                    window["layout_id"] = None
        self._schedule_save()
        self._notify("layout", layout_id)
        self._notify("devices")

    @callback
    def find_layout(self, ref: str | None) -> dict[str, Any] | None:
        """Localiza uma tela pelo id ou pelo nome (sem diferenciar maiúsculas)."""
        if not ref:
            return None
        if ref in self.layouts:
            return self.layouts[ref]
        folded = ref.casefold()
        for layout in self.layouts.values():
            if layout["name"].casefold() == folded:
                return layout
        return None

    # --------------------------------------------------------------- tablets

    @callback
    def async_touch_device(self, device_id: str, info: Any) -> tuple[dict[str, Any], bool]:
        """Registra a visita de um navegador. Retorna (dispositivo, é_novo)."""
        if not ID_RE.match(device_id):
            raise StoreError("invalid_id", "Identificador de dispositivo inválido")
        try:
            info = validate_device_info(info)
        except vol.Invalid as err:
            raise StoreError(
                "invalid_info", f"Dados do navegador inválidos: {err}"
            ) from err

        now = time.time()
        device = self.devices.get(device_id)
        created = device is None
        if created:
            if len(self.devices) >= MAX_DEVICES:
                self._purge_oldest_pending()
                if len(self.devices) >= MAX_DEVICES:
                    raise StoreError("limit", "Limite de dispositivos atingido")
            device = new_device(device_id, guess_device_name(info["user_agent"]), now)
            device["registered"] = bool(self.settings.get("auto_register"))
            self.devices[device_id] = device

        device["info"] = info
        device["last_seen"] = now
        self._schedule_save()
        if created:
            self._notify("devices", device_id)
        return device, created

    def _purge_oldest_pending(self) -> None:
        pending = sorted(
            (d for d in self.devices.values() if not d["registered"]),
            key=lambda d: d["last_seen"],
        )
        if pending:
            del self.devices[pending[0]["id"]]

    @callback
    def async_update_device(self, device_id: str, changes: Any) -> dict[str, Any]:
        """Aplica alterações vindas do editor ou de entidades."""
        device = self.devices.get(device_id)
        if device is None:
            raise StoreError("not_found", "Tablet não encontrado")
        try:
            validated = validate_device_update(changes)
        except vol.Invalid as err:
            raise StoreError("invalid_device", f"Configuração inválida: {err}") from err
        if validated.get("layout_id") and validated["layout_id"] not in self.layouts:
            raise StoreError("not_found", "Tela não encontrada")
        device.update(validated)
        self._schedule_save()
        self._notify("device", device_id)
        return device

    @callback
    def async_delete_device(self, device_id: str) -> None:
        """Esquece um navegador/tablet."""
        if self.devices.pop(device_id, None) is None:
            raise StoreError("not_found", "Tablet não encontrado")
        self._schedule_save()
        self._notify("devices", device_id)

    # ----------------------------------------------------------------- mídia

    @callback
    def async_add_media(self, record: dict[str, Any]) -> None:
        """Registra um arquivo de mídia já gravado em disco."""
        self.media[record["id"]] = record
        self._schedule_save()
        self._notify("media", record["id"])

    @callback
    def async_rename_media(self, media_id: str, name: str) -> dict[str, Any]:
        """Renomeia um item da biblioteca."""
        if media_id not in self.media:
            raise StoreError("not_found", "Arquivo não encontrado")
        self.media[media_id]["name"] = name[:120]
        self._schedule_save()
        self._notify("media", media_id)
        return self.media[media_id]

    @callback
    def async_remove_media(self, media_id: str) -> dict[str, Any]:
        """Tira o item da biblioteca e devolve o registro (para apagar o arquivo)."""
        record = self.media.pop(media_id, None)
        if record is None:
            raise StoreError("not_found", "Arquivo não encontrado")
        self._schedule_save()
        self._notify("media", media_id)
        return record

    # --------------------------------------------------------- configurações

    @callback
    def async_update_settings(self, changes: Any) -> dict[str, Any]:
        """Atualiza as configurações globais."""
        merged = {**self.settings, **(changes or {})}
        try:
            validated = validate_settings(merged)
        except vol.Invalid as err:
            raise StoreError("invalid_settings", f"Configuração inválida: {err}") from err
        if validated.get("default_layout_id") not in self.layouts:
            validated["default_layout_id"] = next(iter(self.layouts), None)
        self.settings = validated
        self._schedule_save()
        self._notify("settings")
        return validated

    @callback
    def snapshot(self) -> dict[str, Any]:
        """Cópia completa dos dados (para o editor e para diagnóstico)."""
        return copy.deepcopy(self._data_to_save())
