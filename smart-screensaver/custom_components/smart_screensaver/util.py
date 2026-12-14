"""Funções auxiliares compartilhadas."""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr

from .const import DOMAIN

if TYPE_CHECKING:
    from .manager import ScreensaverManager


def get_manager(hass: HomeAssistant) -> ScreensaverManager:
    """Gerenciador ativo da integração."""
    manager = hass.data.get(DOMAIN)
    if manager is None:
        raise HomeAssistantError("Smart Screensaver não está carregado")
    return manager


def find_ha_device(hass: HomeAssistant, device_id: str) -> dr.DeviceEntry | None:
    """Dispositivo do tablet no registro do Home Assistant, se existir."""
    registry = dr.async_get(hass)
    identifier = (DOMAIN, device_id)
    # async_get_device(identifiers=...) ficou obsoleta no Home Assistant 2026;
    # as versões anteriores não têm async_get_devices.
    if hasattr(registry, "async_get_devices"):
        devices = registry.async_get_devices(identifiers={identifier})
        return devices[0] if devices else None
    return registry.async_get_device(identifiers={identifier})
