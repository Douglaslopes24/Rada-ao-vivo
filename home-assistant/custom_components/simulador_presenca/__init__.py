"""Simulador de Presença: acende luzes e toca sons como se tivesse gente em casa."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import ServiceValidationError
import homeassistant.helpers.config_validation as cv
from homeassistant.helpers.typing import ConfigType
import voluptuous as vol

from .const import (
    ATTR_CONFIG_ENTRY_ID,
    CARD_FILE,
    DOMAIN,
    PLATFORMS,
    SERVICE_REGENERATE,
    SERVICE_TEST_SOUND,
    URL_CARD,
    URL_SOUNDS,
)
from .simulator import PresenceSimulator

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type SimulatorConfigEntry = ConfigEntry[PresenceSimulator]

_HERE = Path(__file__).parent
_SERVICE_SCHEMA = vol.Schema({vol.Required(ATTR_CONFIG_ENTRY_ID): cv.string})


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Arquivos do card e dos sons, e os serviços."""
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(URL_CARD, str(_HERE / "frontend"), cache_headers=False),
            StaticPathConfig(URL_SOUNDS, str(_HERE / "sounds"), cache_headers=True),
        ]
    )
    await _async_register_card(hass)

    def _simulator(call: ServiceCall) -> PresenceSimulator:
        entry_id = call.data[ATTR_CONFIG_ENTRY_ID]
        entry = hass.config_entries.async_get_entry(entry_id)
        if entry is None or entry.domain != DOMAIN:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="entry_not_found"
            )
        if entry.state is not ConfigEntryState.LOADED:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="entry_not_loaded"
            )
        return entry.runtime_data

    async def _regenerate(call: ServiceCall) -> None:
        await _simulator(call).async_regenerate()

    async def _test_sound(call: ServiceCall) -> None:
        await _simulator(call).async_test_sound()

    hass.services.async_register(
        DOMAIN, SERVICE_REGENERATE, _regenerate, schema=_SERVICE_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_TEST_SOUND, _test_sound, schema=_SERVICE_SCHEMA
    )
    return True


async def _async_register_card(hass: HomeAssistant) -> None:
    """Carrega o card em todas as telas, sem precisar cadastrar recurso."""
    try:
        from homeassistant.components.frontend import (  # noqa: PLC0415
            DATA_EXTRA_MODULE_URL,
            add_extra_js_url,
        )
    except ImportError:  # pragma: no cover - frontend sempre existe no HA real
        return
    if DATA_EXTRA_MODULE_URL not in hass.data:
        return
    content = await hass.async_add_executor_job((_HERE / "frontend" / CARD_FILE).read_bytes)
    version = hashlib.sha1(content).hexdigest()[:8]
    add_extra_js_url(hass, f"{URL_CARD}/{CARD_FILE}?v={version}")


async def async_setup_entry(hass: HomeAssistant, entry: SimulatorConfigEntry) -> bool:
    """Cria o simulador e as entidades."""
    simulator = PresenceSimulator(hass, entry)
    await simulator.async_load()
    entry.runtime_data = simulator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_reload))
    return True


async def _async_reload(hass: HomeAssistant, entry: SimulatorConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: SimulatorConfigEntry) -> bool:
    """Para os timers. As luzes ficam como estão."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        await entry.runtime_data.async_unload()
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: SimulatorConfigEntry) -> None:
    """Apaga o arquivo com o plano salvo."""
    from homeassistant.helpers.storage import Store  # noqa: PLC0415

    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}").async_remove()
