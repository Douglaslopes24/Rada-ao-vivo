"""Interruptor: liga ou desliga o descanso de tela de um tablet."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .entity import ScreensaverEntity, async_setup_device_entities


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Cria o interruptor de cada tablet."""
    async_setup_device_entities(
        hass,
        entry,
        async_add_entities,
        lambda manager, device_id: (EnabledSwitch(manager, device_id, "enabled"),),
    )


class EnabledSwitch(ScreensaverEntity, SwitchEntity):
    """Quando desligado, o tablet não entra em descanso sozinho."""

    @property
    def is_on(self) -> bool:
        """Descanso habilitado."""
        device = self.device
        return bool(device and device["enabled"])

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Habilita."""
        self._manager.store.async_update_device(self._device_id, {"enabled": True})

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Desabilita."""
        self._manager.store.async_update_device(self._device_id, {"enabled": False})
