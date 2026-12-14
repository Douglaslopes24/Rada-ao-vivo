"""Gerenciador em execução: conexões dos tablets, regras e comandos.

O tablet decide sozinho o que depende dele (toque, inatividade, transições).
O backend decide o que depende do Home Assistant (horário, entidades,
serviços) e informa o tablet por meio de um "contexto" e de comandos.
"""

from __future__ import annotations

from collections.abc import Callable
import copy
from dataclasses import dataclass, field
from datetime import datetime
import logging
import time
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
    async_track_time_change,
)
from homeassistant.util import dt as dt_util

from .const import (
    CMD_ACTIVATE,
    CMD_DEACTIVATE,
    CMD_PREVIEW,
    DOMAIN,
    EVENT_ACTIVATED,
    EVENT_DEACTIVATED,
    PANEL_URL_PATH,
    REASON_ENTITY,
    SIGNAL_DEVICE_REGISTERED,
    SIGNAL_DEVICE_REMOVED,
    SIGNAL_DEVICE_UPDATED,
    VERSION,
)
from .model import validate_layout
from .rules import compute_context, condition_matches
from .store import ScreensaverStore, StoreError
from .util import find_ha_device

_LOGGER = logging.getLogger(__name__)

DISCONNECT_GRACE = 30  # segundos antes de considerar o tablet desconectado

Sender = Callable[[dict[str, Any]], None]


class ConditionWatcher:
    """Acompanha uma condição de entidade, respeitando o tempo mínimo (`for`)."""

    def __init__(
        self,
        hass: HomeAssistant,
        condition: dict[str, Any],
        on_change: Callable[[ConditionWatcher, bool], None],
    ) -> None:
        """Cria o observador sem disparar nada."""
        self.hass = hass
        self.condition = condition
        self.entity_id: str = condition["entity_id"]
        self._on_change = on_change
        self.matched = False
        self.active = False
        self._timer: CALLBACK_TYPE | None = None

    @callback
    def start(self, state: State | None) -> None:
        """Avaliação inicial: já ativa se a condição vale há tempo suficiente."""
        self.matched = condition_matches(self.condition, state.state if state else None)
        if not self.matched or state is None:
            return
        hold = self.condition.get("for", 0)
        elapsed = (dt_util.utcnow() - state.last_changed).total_seconds()
        if elapsed >= hold:
            self.active = True
        else:
            self._timer = async_call_later(self.hass, hold - elapsed, self._elapsed)

    @callback
    def update(self, state: State | None) -> None:
        """Novo estado da entidade observada."""
        match = condition_matches(self.condition, state.state if state else None)
        if match == self.matched:
            return
        self.matched = match
        self._cancel_timer()
        if not match:
            if self.active:
                self.active = False
                self._on_change(self, False)
            return
        hold = self.condition.get("for", 0)
        if hold <= 0:
            self.active = True
            self._on_change(self, True)
        else:
            self._timer = async_call_later(self.hass, hold, self._elapsed)

    @callback
    def _elapsed(self, _now: datetime) -> None:
        self._timer = None
        if self.matched and not self.active:
            self.active = True
            self._on_change(self, True)

    @callback
    def _cancel_timer(self) -> None:
        if self._timer is not None:
            self._timer()
            self._timer = None

    @callback
    def stop(self) -> None:
        """Cancela temporizadores."""
        self._cancel_timer()


@dataclass
class DeviceRuntime:
    """Estado volátil de um tablet (não vai para o disco)."""

    connections: dict[int, Sender] = field(default_factory=dict)
    connected: bool = False
    active: bool = False
    reason: str | None = None
    active_since: float | None = None
    user: str | None = None
    context: dict[str, Any] = field(default_factory=dict)
    last_payload: dict[str, Any] | None = None
    watchers: dict[str, list[ConditionWatcher]] = field(default_factory=dict)
    unsub_state: CALLBACK_TYPE | None = None
    watch_key: str | None = None
    disconnect_timer: CALLBACK_TYPE | None = None
    screen_timer: CALLBACK_TYPE | None = None
    screen_off_by_us: bool = False

    def as_dict(self) -> dict[str, Any]:
        """Resumo para o editor."""
        return {
            "connected": self.connected,
            "connections": len(self.connections),
            "active": self.active,
            "reason": self.reason,
            "active_since": self.active_since,
            "user": self.user,
            "context": self.context,
        }


class ScreensaverManager:
    """Coordena armazenamento, tablets conectados, regras e entidades."""

    def __init__(self, hass: HomeAssistant, store: ScreensaverStore) -> None:
        """Inicializa sem efeitos colaterais; chame async_start depois."""
        self.hass = hass
        self.store = store
        self.runtime: dict[str, DeviceRuntime] = {}
        self._editor_listeners: dict[int, Sender] = {}
        self._next_conn_id = 0
        self._unsubs: list[CALLBACK_TYPE] = []
        self._ha_removing: set[str] = set()
        self._stopped = False

    # -------------------------------------------------------------- ciclo

    @callback
    def async_start(self) -> None:
        """Liga ouvintes de armazenamento e relógio."""
        self._unsubs.append(self.store.async_add_listener(self._store_changed))
        self._unsubs.append(async_track_time_change(self.hass, self._minute_tick, second=0))
        for device_id, device in self.store.devices.items():
            if device["registered"]:
                self._rebuild_watchers(device_id)
        self._refresh_all()

    @callback
    def async_stop(self) -> None:
        """Desliga tudo (descarregamento da integração).

        Tablets e editores abertos recebem "reload" e se reconectam sozinhos
        à nova instância quando a integração voltar.
        """
        self._stopped = True
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        for sender in list(self._editor_listeners.values()):
            sender({"type": "reload"})
        self._editor_listeners.clear()
        for runtime in self.runtime.values():
            for sender in list(runtime.connections.values()):
                sender({"type": "reload"})
            runtime.connections.clear()
            self._teardown_watchers(runtime)
            self._cancel_timers(runtime)

    @staticmethod
    def _cancel_timers(runtime: DeviceRuntime) -> None:
        for timer in (runtime.disconnect_timer, runtime.screen_timer):
            if timer:
                timer()
        runtime.disconnect_timer = runtime.screen_timer = None

    def get_runtime(self, device_id: str) -> DeviceRuntime:
        """Estado volátil do tablet, criado sob demanda."""
        runtime = self.runtime.get(device_id)
        if runtime is None:
            runtime = self.runtime[device_id] = DeviceRuntime()
        return runtime

    # ------------------------------------------------------- tablets (WS)

    @callback
    def async_connect(
        self,
        device_id: str,
        info: dict[str, Any],
        sender: Sender,
        user_name: str | None = None,
    ) -> Callable[[], None]:
        """Um navegador abriu o Home Assistant. Retorna a função de desconexão."""
        device, created = self.store.async_touch_device(device_id, info)
        runtime = self.get_runtime(device_id)
        self._next_conn_id += 1
        conn_id = self._next_conn_id
        runtime.connections[conn_id] = sender
        runtime.user = user_name
        if runtime.disconnect_timer:
            runtime.disconnect_timer()
            runtime.disconnect_timer = None
        was_connected = runtime.connected
        runtime.connected = True
        if created and device["registered"]:
            self._device_registered(device_id)
        self._refresh_device(device_id, force_send=True)
        if not was_connected:
            self._device_runtime_changed(device_id)

        @callback
        def _disconnect() -> None:
            runtime.connections.pop(conn_id, None)
            if (
                self._stopped
                or runtime.connections
                or runtime.disconnect_timer
                or self.runtime.get(device_id) is not runtime  # tablet excluído
            ):
                return
            runtime.disconnect_timer = async_call_later(
                self.hass, DISCONNECT_GRACE, _went_offline
            )

        @callback
        def _went_offline(_now: datetime) -> None:
            runtime.disconnect_timer = None
            if runtime.connections or self.runtime.get(device_id) is not runtime:
                return
            runtime.connected = False
            runtime.last_payload = None
            if runtime.active:
                self._set_active(device_id, False, "offline")
            self._device_runtime_changed(device_id)

        return _disconnect

    @callback
    def async_report(self, device_id: str, active: bool, reason: str | None) -> None:
        """O tablet informou que entrou ou saiu do descanso."""
        if device_id not in self.store.devices:
            raise StoreError("not_found", "Tablet não encontrado")
        self._set_active(device_id, active, reason)

    @callback
    def _set_active(self, device_id: str, active: bool, reason: str | None) -> None:
        runtime = self.get_runtime(device_id)
        if runtime.active == active:
            runtime.reason = reason
            return
        runtime.active = active
        runtime.reason = reason
        runtime.active_since = time.time() if active else None
        device = self.store.devices.get(device_id)
        if device is None:
            return
        self.hass.bus.async_fire(
            EVENT_ACTIVATED if active else EVENT_DEACTIVATED,
            {
                "device_id": device_id,
                "ha_device_id": self.ha_device_id(device_id),
                "name": device["name"],
                "reason": reason,
            },
        )
        self._handle_screen(device_id, active)
        self._device_runtime_changed(device_id)

    # ------------------------------------------------------------ comandos

    @callback
    def async_send_command(self, device_id: str, command: str, **data: Any) -> bool:
        """Envia um comando a todas as abas abertas do tablet."""
        runtime = self.runtime.get(device_id)
        if runtime is None or not runtime.connections:
            return False
        payload = {"type": "command", "command": command, **data}
        for sender in list(runtime.connections.values()):
            sender(payload)
        return True

    @callback
    def async_preview(self, device_id: str, layout: Any, duration: int) -> bool:
        """Mostra no tablet uma tela ainda não salva, por alguns segundos."""
        validated = validate_layout(layout)
        return self.async_send_command(
            device_id, CMD_PREVIEW, layout=validated, duration=duration
        )

    # -------------------------------------------------- tela física (opcional)

    @callback
    def _handle_screen(self, device_id: str, active: bool) -> None:
        """Desliga/liga a tela por uma entidade (Browser Mod, Fully Kiosk...)."""
        device = self.store.devices.get(device_id)
        runtime = self.get_runtime(device_id)
        if runtime.screen_timer:
            runtime.screen_timer()
            runtime.screen_timer = None
        if device is None:
            return
        behavior = device["behavior"]
        entity_id = behavior.get("screen_entity")
        if not entity_id:
            return
        if active and behavior.get("screen_off_after", 0) > 0:

            @callback
            def _screen_off(_now: datetime) -> None:
                runtime.screen_timer = None
                if runtime.active:
                    runtime.screen_off_by_us = True
                    self._call_screen(entity_id, on=False)

            runtime.screen_timer = async_call_later(
                self.hass, behavior["screen_off_after"] * 60, _screen_off
            )
        elif not active:
            self._wake_screen(device_id)

    @callback
    def _wake_screen(self, device_id: str) -> None:
        device = self.store.devices.get(device_id)
        runtime = self.get_runtime(device_id)
        if device is None or not runtime.screen_off_by_us:
            return
        behavior = device["behavior"]
        if behavior.get("screen_entity") and behavior.get("screen_on_wake", True):
            runtime.screen_off_by_us = False
            self._call_screen(behavior["screen_entity"], on=True)

    @callback
    def _call_screen(self, entity_id: str, on: bool) -> None:
        if self.hass.states.get(entity_id) is None:
            _LOGGER.debug("Entidade de tela %s não existe", entity_id)
            return
        self.hass.async_create_task(
            self.hass.services.async_call(
                "homeassistant",
                "turn_on" if on else "turn_off",
                {ATTR_ENTITY_ID: entity_id},
                blocking=False,
            ),
            eager_start=True,
        )

    # --------------------------------------------------- regras de entidade

    @callback
    def _rebuild_watchers(self, device_id: str) -> None:
        device = self.store.devices.get(device_id)
        runtime = self.get_runtime(device_id)
        if device is None or not device["registered"]:
            self._teardown_watchers(runtime)
            return
        activation = device["activation"]
        lists = {
            "activate_when": activation.get("activate_when", []),
            "wake_when": activation.get("wake_when", []),
            "block_when": activation.get("block_when", []),
        }
        key = repr(lists)
        if key == runtime.watch_key:
            return
        self._teardown_watchers(runtime)
        runtime.watch_key = key

        entity_ids: set[str] = set()
        for kind, conditions in lists.items():
            watchers = []
            for condition in conditions:
                watcher = ConditionWatcher(
                    self.hass,
                    condition,
                    lambda w, on, kind=kind: self._condition_changed(device_id, kind, on),
                )
                watcher.start(self.hass.states.get(watcher.entity_id))
                watchers.append(watcher)
                entity_ids.add(watcher.entity_id)
            runtime.watchers[kind] = watchers

        if entity_ids:

            @callback
            def _state_changed(event: Event[EventStateChangedData]) -> None:
                entity_id = event.data["entity_id"]
                new_state = event.data["new_state"]
                for watchers in runtime.watchers.values():
                    for watcher in watchers:
                        if watcher.entity_id == entity_id:
                            watcher.update(new_state)

            runtime.unsub_state = async_track_state_change_event(
                self.hass, sorted(entity_ids), _state_changed
            )

    @callback
    def _teardown_watchers(self, runtime: DeviceRuntime) -> None:
        if runtime.unsub_state:
            runtime.unsub_state()
            runtime.unsub_state = None
        for watchers in runtime.watchers.values():
            for watcher in watchers:
                watcher.stop()
        runtime.watchers = {}
        runtime.watch_key = None

    @callback
    def _condition_changed(self, device_id: str, kind: str, on: bool) -> None:
        if kind == "block_when":
            self._refresh_device(device_id)
            return
        if not on:
            return
        runtime = self.get_runtime(device_id)
        if kind == "wake_when":
            self._wake_screen(device_id)
            self.async_send_command(device_id, CMD_DEACTIVATE, reason=REASON_ENTITY)
            return
        # activate_when: respeita bloqueios e o interruptor do tablet
        context = runtime.context
        if context.get("enabled") and not context.get("blocked"):
            self.async_send_command(device_id, CMD_ACTIVATE, reason=REASON_ENTITY)

    def _blocked_by_entity(self, device_id: str) -> bool:
        runtime = self.runtime.get(device_id)
        if runtime is None:
            return False
        return any(w.active for w in runtime.watchers.get("block_when", []))

    # ------------------------------------------------- contexto e configuração

    @callback
    def _minute_tick(self, _now: datetime) -> None:
        self._refresh_all()

    @callback
    def _refresh_all(self) -> None:
        for device_id in list(self.store.devices):
            self._refresh_device(device_id)

    @callback
    def _refresh_device(self, device_id: str, force_send: bool = False) -> None:
        """Recalcula o contexto e, se algo mudou, envia ao tablet."""
        device = self.store.devices.get(device_id)
        if device is None:
            return
        runtime = self.get_runtime(device_id)
        context = compute_context(
            device,
            self.store.layouts,
            self.store.settings,
            dt_util.now(),
            self._blocked_by_entity(device_id),
        )
        context_changed = context != runtime.context
        runtime.context = context
        if not runtime.connections:
            if context_changed:
                self._notify_editors_runtime(device_id)
            return
        payload = self.build_config(device_id)
        if force_send or payload != runtime.last_payload:
            runtime.last_payload = payload
            message = {"type": "config", **copy.deepcopy(payload)}
            for sender in list(runtime.connections.values()):
                sender(message)
        if context_changed:
            self._notify_editors_runtime(device_id)

    def build_config(self, device_id: str) -> dict[str, Any]:
        """Tudo o que o tablet precisa para funcionar."""
        device = self.store.devices[device_id]
        runtime = self.get_runtime(device_id)
        layout_id = runtime.context.get("layout_id")
        layout = self.store.layouts.get(layout_id) if layout_id else None
        settings = self.store.settings
        return {
            "version": VERSION,
            "device": {
                "id": device["id"],
                "name": device["name"],
                "registered": device["registered"],
                "enabled": device["enabled"],
                "activation": {
                    "idle_enabled": device["activation"]["idle_enabled"],
                    "idle_timeout": device["activation"]["idle_timeout"],
                    "touch_gesture": device["activation"]["touch_gesture"],
                    "touch_corner": device["activation"]["touch_corner"],
                },
                "behavior": device["behavior"],
            },
            "context": runtime.context,
            "layout": layout,
            "layouts": {
                lid: {"id": lid, "name": lay["name"]}
                for lid, lay in self.store.layouts.items()
            },
            "excluded_paths": [
                f"/{PANEL_URL_PATH}",
                *settings.get("excluded_paths", []),
                *device["behavior"].get("excluded_paths", []),
            ],
        }

    @callback
    def _store_changed(self, kind: str, item_id: str | None) -> None:
        if kind == "device" and item_id:
            device = self.store.devices.get(item_id)
            if device is not None:
                registered_before = self.ha_device_id(item_id) is not None
                if device["registered"] and not registered_before:
                    self._device_registered(item_id)
                elif not device["registered"] and registered_before:
                    self._remove_ha_device(item_id)
                elif device["registered"]:
                    self._sync_ha_device(item_id)
                self._rebuild_watchers(item_id)
                self._refresh_device(item_id)
                async_dispatcher_send(self.hass, SIGNAL_DEVICE_UPDATED.format(item_id))
        elif kind == "devices":
            if item_id and item_id not in self.store.devices:
                runtime = self.runtime.pop(item_id, None)
                if runtime:
                    self._teardown_watchers(runtime)
                    self._cancel_timers(runtime)
                    # Um navegador ainda aberto se reconecta e deixa de usar a
                    # configuração do tablet excluído.
                    for sender in list(runtime.connections.values()):
                        sender({"type": "reload"})
                    runtime.connections.clear()
                self._remove_ha_device(item_id)
            for device_id in list(self.store.devices):
                self._refresh_device(device_id)
                async_dispatcher_send(self.hass, SIGNAL_DEVICE_UPDATED.format(device_id))
        elif kind in ("layout", "settings"):
            self._refresh_all()
            for device_id in list(self.store.devices):
                async_dispatcher_send(self.hass, SIGNAL_DEVICE_UPDATED.format(device_id))
        self._notify_editors_data()

    # ---------------------------------------------- registro de dispositivos

    def ha_device_id(self, device_id: str) -> str | None:
        """Id do dispositivo no registro do Home Assistant, se existir."""
        entry = find_ha_device(self.hass, device_id)
        return entry.id if entry else None

    def device_id_from_ha(self, ha_device_id: str) -> str | None:
        """Converte o id do registro do Home Assistant no id do tablet."""
        registry = dr.async_get(self.hass)
        entry = registry.async_get(ha_device_id)
        if entry is None:
            return None
        for domain, identifier in entry.identifiers:
            if domain == DOMAIN:
                return identifier
        return None

    @callback
    def _device_registered(self, device_id: str) -> None:
        self._rebuild_watchers(device_id)
        async_dispatcher_send(self.hass, SIGNAL_DEVICE_REGISTERED, device_id)

    @callback
    def _sync_ha_device(self, device_id: str) -> None:
        registry = dr.async_get(self.hass)
        entry = find_ha_device(self.hass, device_id)
        device = self.store.devices.get(device_id)
        if entry and device and entry.name != device["name"]:
            registry.async_update_device(entry.id, name=device["name"])

    @callback
    def async_unregister_from_ha(self, device_id: str) -> None:
        """O usuário excluiu o dispositivo pela interface do Home Assistant.

        O próprio Home Assistant remove o registro; aqui só desmarcamos o
        tablet, sem tentar remover o dispositivo uma segunda vez.
        """
        self._ha_removing.add(device_id)
        try:
            self.store.async_update_device(device_id, {"registered": False})
        finally:
            self._ha_removing.discard(device_id)

    @callback
    def _remove_ha_device(self, device_id: str) -> None:
        registry = dr.async_get(self.hass)
        entry = find_ha_device(self.hass, device_id)
        if entry and device_id not in self._ha_removing:
            registry.async_remove_device(entry.id)
        async_dispatcher_send(self.hass, SIGNAL_DEVICE_REMOVED, device_id)

    # ------------------------------------------------------------- editor

    @callback
    def async_subscribe_editor(self, sender: Sender) -> Callable[[], None]:
        """O editor recebe os dados completos a cada mudança."""
        self._next_conn_id += 1
        conn_id = self._next_conn_id
        self._editor_listeners[conn_id] = sender
        sender({"type": "data", "data": self.editor_snapshot()})

        @callback
        def _unsub() -> None:
            self._editor_listeners.pop(conn_id, None)

        return _unsub

    def editor_snapshot(self) -> dict[str, Any]:
        """Dados do armazenamento + estado ao vivo de cada tablet."""
        data = self.store.snapshot()
        data["runtime"] = {
            device_id: self.get_runtime(device_id).as_dict()
            for device_id in self.store.devices
        }
        data["browser_mod"] = "browser_mod" in self.hass.config.components
        data["version"] = VERSION
        return data

    @callback
    def _notify_editors_data(self) -> None:
        if not self._editor_listeners:
            return
        message = {"type": "data", "data": self.editor_snapshot()}
        for sender in list(self._editor_listeners.values()):
            sender(message)

    @callback
    def _notify_editors_runtime(self, device_id: str) -> None:
        if not self._editor_listeners:
            return
        message = {
            "type": "runtime",
            "device_id": device_id,
            "runtime": self.get_runtime(device_id).as_dict(),
        }
        for sender in list(self._editor_listeners.values()):
            sender(message)

    @callback
    def _device_runtime_changed(self, device_id: str) -> None:
        async_dispatcher_send(self.hass, SIGNAL_DEVICE_UPDATED.format(device_id))
        self._notify_editors_runtime(device_id)

    # ---------------------------------------------------------- Browser Mod

    def browser_mod_entities(self, browser_id: str) -> list[dict[str, Any]]:
        """Entidades que o Browser Mod criou para um navegador (se instalado)."""
        if not browser_id:
            return []
        registry = er.async_get(self.hass)
        result = []
        for entry in registry.entities.values():
            if entry.platform != "browser_mod":
                continue
            unique_id = str(entry.unique_id)
            if not unique_id.startswith(f"{browser_id}-"):
                continue
            result.append(
                {
                    "entity_id": entry.entity_id,
                    "domain": entry.domain,
                    "name": entry.name or entry.original_name or entry.entity_id,
                    "kind": unique_id.removeprefix(f"{browser_id}-"),
                }
            )
        return sorted(result, key=lambda item: item["entity_id"])
