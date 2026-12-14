"""Fixtures compartilhadas."""

from __future__ import annotations

from collections.abc import AsyncGenerator, Generator

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.smart_screensaver.const import DOMAIN


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Permite carregar integrações de custom_components."""


@pytest.fixture
def media_path(tmp_path, hass: HomeAssistant) -> Generator[str]:
    """Diretório de configuração temporário para a mídia."""
    hass.config.config_dir = str(tmp_path)
    yield str(tmp_path)


@pytest.fixture
async def setup_integration(
    hass: HomeAssistant, media_path: str
) -> AsyncGenerator[MockConfigEntry]:
    """Instala a integração com uma entrada de configuração.

    No fim do teste a integração é descarregada, o que cancela os
    temporizadores criados quando as conexões simuladas se fecham.
    """
    assert await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, title="Smart Screensaver", data={}, options={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    yield entry
    if entry.state is ConfigEntryState.LOADED:
        await hass.config_entries.async_unload(entry.entry_id)
        await hass.async_block_till_done()
