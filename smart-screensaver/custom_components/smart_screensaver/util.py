"""Funções auxiliares compartilhadas."""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from .const import DOMAIN

if TYPE_CHECKING:
    from .manager import ScreensaverManager


def get_manager(hass: HomeAssistant) -> ScreensaverManager:
    """Gerenciador ativo da integração."""
    manager = hass.data.get(DOMAIN)
    if manager is None:
        raise HomeAssistantError("Smart Screensaver não está carregado")
    return manager
