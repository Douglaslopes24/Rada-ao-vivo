"""Sensores: situação, próxima ação e última ação."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import SimulatorConfigEntry
from .const import STATUSES
from .entity import SimulatorEntity
from .simulator import describe_event


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SimulatorConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    sim = entry.runtime_data
    async_add_entities(
        [
            StatusSensor(sim, "status"),
            NextActionSensor(sim, "next_action"),
            LastActionSensor(sim, "last_action"),
        ]
    )


class StatusSensor(SimulatorEntity, SensorEntity):
    """desativado / aguardando o horário / simulando agora / sem dias."""

    _attr_translation_key = "status"
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUSES

    @property
    def native_value(self) -> str:
        return self.simulator.status


class NextActionSensor(SimulatorEntity, SensorEntity):
    """Horário da próxima ação, com a descrição no atributo."""

    _attr_translation_key = "next_action"
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    @property
    def native_value(self) -> datetime | None:
        nxt = self.simulator.next_action()
        return nxt[0] if nxt else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        nxt = self.simulator.next_action()
        if not nxt:
            return {"descricao": None, "entidade": None}
        when, what, ev = nxt
        return {
            "descricao": describe_event(self.hass, ev, what),
            "entidade": ev.entity_id,
            "acao": what,
            "brilho": ev.brightness if what == "on" else None,
        }


class LastActionSensor(SimulatorEntity, SensorEntity):
    """O que o simulador fez por último."""

    _attr_translation_key = "last_action"

    @property
    def native_value(self) -> str | None:
        text = self.simulator.last_action
        return text[:250] if text else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        at = self.simulator.last_action_at
        return {"quando": at.isoformat() if at else None}
