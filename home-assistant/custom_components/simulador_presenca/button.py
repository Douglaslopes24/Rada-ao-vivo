"""Botões: sortear outro plano e testar o som."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import SimulatorConfigEntry
from .entity import SimulatorEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SimulatorConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    sim = entry.runtime_data
    async_add_entities(
        [RegenerateButton(sim, "regenerate"), TestSoundButton(sim, "test_sound")]
    )


class RegenerateButton(SimulatorEntity, ButtonEntity):
    _attr_translation_key = "regenerate"

    async def async_press(self) -> None:
        await self.simulator.async_regenerate()


class TestSoundButton(SimulatorEntity, ButtonEntity):
    _attr_translation_key = "test_sound"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    async def async_press(self) -> None:
        await self.simulator.async_test_sound()
