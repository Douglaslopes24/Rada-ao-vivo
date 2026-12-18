"""O botão principal: liga e desliga a simulação."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import STATE_ON
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from . import SimulatorConfigEntry
from .entity import SimulatorEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SimulatorConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    async_add_entities([SimulatorSwitch(entry.runtime_data, "switch")])


class SimulatorSwitch(SimulatorEntity, SwitchEntity, RestoreEntity):
    """Liga/desliga. Os atributos trazem o plano da noite para o card."""

    _attr_name = None
    _attr_translation_key = "simulator"
    # O plano muda a cada ação; não precisa ir para o histórico.
    _unrecorded_attributes = frozenset(
        {
            "plan",
            "lights",
            "media_players",
            "settings",
            "next_action",
            "last_action",
            "last_action_at",
            "lit_by_simulator",
            "config_entry_id",
            "window_start",
            "window_end",
            "preview",
        }
    )

    @property
    def is_on(self) -> bool:
        return self.simulator.active

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return self.simulator.attributes()

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.simulator.async_start()

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.simulator.async_stop()

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is not None and last.state == STATE_ON:
            await self.simulator.async_start(restored=True)
