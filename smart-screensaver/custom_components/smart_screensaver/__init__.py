"""Smart Screensaver: descanso de tela personalizável para tablets do Home Assistant.

A integração não altera o núcleo do Home Assistant. Ela:

* guarda telas, tablets e mídia no próprio armazenamento (``.storage``);
* registra um painel lateral com o editor visual (fora do Lovelace);
* injeta um pequeno módulo JavaScript no frontend que transforma cada
  navegador registrado em um tablet com descanso de tela;
* cria entidades e serviços para automações.
"""

from __future__ import annotations

import hashlib
import logging
import os

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv, device_registry as dr
from homeassistant.helpers.typing import ConfigType

from .const import (
    CONF_SHOW_IN_SIDEBAR,
    CONF_SIDEBAR_TITLE,
    DEFAULT_SIDEBAR_TITLE,
    DOMAIN,
    PANEL_COMPONENT,
    PANEL_ICON,
    PANEL_JS,
    PANEL_URL_PATH,
    RUNTIME_JS,
    STATIC_URL,
)
from .manager import ScreensaverManager
from .media import MediaFileView, MediaUploadView, async_delete_all_media
from .services import async_register_services
from .store import ScreensaverStore
from .websocket import async_register_websocket

_LOGGER = logging.getLogger(__name__)

PLATFORMS = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.SWITCH,
]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "frontend")
DATA_STATIC = f"{DOMAIN}_static_registered"

type ScreensaverConfigEntry = ConfigEntry[ScreensaverManager]


def _file_hash(path: str) -> str:
    """Hash curto do arquivo, usado para invalidar o cache do navegador."""
    try:
        with open(path, "rb") as handle:
            return hashlib.sha256(handle.read()).hexdigest()[:10]
    except OSError:
        return "0"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Partes globais: serviços, WebSocket, rotas HTTP e arquivos estáticos."""
    async_register_services(hass)
    async_register_websocket(hass)
    hass.http.register_view(MediaUploadView())
    hass.http.register_view(MediaFileView())
    return True


async def _async_register_static(hass: HomeAssistant) -> dict[str, str]:
    if DATA_STATIC not in hass.data:
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, FRONTEND_DIR, cache_headers=True)]
        )
        hass.data[DATA_STATIC] = True
    hashes = await hass.async_add_executor_job(
        lambda: {
            name: _file_hash(os.path.join(FRONTEND_DIR, name))
            for name in (RUNTIME_JS, PANEL_JS)
        }
    )
    return {name: f"{STATIC_URL}/{name}?v={digest}" for name, digest in hashes.items()}


async def async_setup_entry(hass: HomeAssistant, entry: ScreensaverConfigEntry) -> bool:
    """Carrega dados, liga o gerenciador, o painel e o módulo dos tablets."""
    store = ScreensaverStore(hass)
    await store.async_load()
    manager = ScreensaverManager(hass, store)
    hass.data[DOMAIN] = manager
    entry.runtime_data = manager
    manager.async_start()

    urls = await _async_register_static(hass)
    runtime_url = urls[RUNTIME_JS]
    frontend.add_extra_js_url(hass, runtime_url)

    show_in_sidebar = entry.options.get(CONF_SHOW_IN_SIDEBAR, True)
    title = entry.options.get(CONF_SIDEBAR_TITLE) or DEFAULT_SIDEBAR_TITLE
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL_PATH,
        webcomponent_name=PANEL_COMPONENT,
        sidebar_title=title if show_in_sidebar else None,
        sidebar_icon=PANEL_ICON if show_in_sidebar else None,
        module_url=urls[PANEL_JS],
        embed_iframe=False,
        require_admin=True,
        config={"title": title},
    )

    @entry.async_on_unload
    def _remove_frontend() -> None:
        frontend.remove_extra_js_url(hass, runtime_url)
        frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    return True


async def _async_options_updated(
    hass: HomeAssistant, entry: ScreensaverConfigEntry
) -> None:
    """Recarrega para aplicar título/visibilidade do painel."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ScreensaverConfigEntry) -> bool:
    """Descarrega plataformas e grava o que estiver pendente."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        manager = entry.runtime_data
        manager.async_stop()
        await manager.store.async_flush()
        hass.data.pop(DOMAIN, None)
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: ScreensaverConfigEntry) -> None:
    """Integração removida: apaga o armazenamento e a pasta de mídia."""
    await ScreensaverStore(hass).async_remove()
    await async_delete_all_media(hass)


async def async_remove_config_entry_device(
    hass: HomeAssistant, entry: ScreensaverConfigEntry, device_entry: dr.DeviceEntry
) -> bool:
    """Permite excluir um tablet pela página de dispositivos do Home Assistant."""
    manager = entry.runtime_data
    for domain, device_id in device_entry.identifiers:
        if domain == DOMAIN and device_id in manager.store.devices:
            manager.async_unregister_from_ha(device_id)
    return True
