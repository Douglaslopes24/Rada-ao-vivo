"""Carga e descarga da integração."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant

from custom_components.smart_screensaver.const import DOMAIN


async def test_setup_and_unload(hass: HomeAssistant, setup_integration) -> None:
    """A integração carrega, cria uma tela padrão e descarrega."""
    entry = setup_integration
    assert entry.state is ConfigEntryState.LOADED
    manager = hass.data[DOMAIN]
    assert len(manager.store.layouts) == 1
    assert hass.services.has_service(DOMAIN, "activate")
    assert "smart-screensaver" in hass.data["frontend_panels"]

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.NOT_LOADED
    assert "smart-screensaver" not in hass.data["frontend_panels"]
