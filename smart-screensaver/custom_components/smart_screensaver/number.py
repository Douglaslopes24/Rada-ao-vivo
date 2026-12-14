"""Número: tempo de inatividade até o descanso de tela."""

from __future__ import annotations

from homeassistant.components.number import NumberDeviceClass, NumberEntity, NumberMode
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .entity import ScreensaverEntity, async_setup_device_entities


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Cria o ajuste de tempo de cada tablet."""
    async_setup_device_entities(
        hass,
        entry,
        async_add_entities,
        lambda manager, device_id: (IdleTimeoutNumber(manager, device_id, "idle_timeout"),),
    )


class IdleTimeoutNumber(ScreensaverEntity, NumberEntity):
    """Segundos sem toque até o descanso começar."""

    _attr_device_class = NumberDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.SECONDS
    _attr_native_min_value = 5
    _attr_native_max_value = 86400
    _attr_native_step = 5
    _attr_mode = NumberMode.BOX
    _attr_entity_category = EntityCategory.CONFIG

    @property
    def native_value(self) -> float | None:
        """Tempo configurado."""
        device = self.device
        return device["activation"]["idle_timeout"] if device else None

    async def async_set_native_value(self, value: float) -> None:
        """Grava o novo tempo."""
        device = self.device
        if device is None:
            return
        activation = {**device["activation"], "idle_timeout": int(value)}
        self._manager.store.async_update_device(self._device_id, {"activation": activation})
