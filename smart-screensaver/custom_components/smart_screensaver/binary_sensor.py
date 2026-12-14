"""Sensores binários: descanso ativo e tablet conectado."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .entity import ScreensaverEntity, async_setup_device_entities


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Cria os sensores de cada tablet."""
    async_setup_device_entities(
        hass,
        entry,
        async_add_entities,
        lambda manager, device_id: (
            ActiveSensor(manager, device_id, "active"),
            ConnectedSensor(manager, device_id, "connected"),
        ),
    )


class ActiveSensor(ScreensaverEntity, BinarySensorEntity):
    """Ligado enquanto o descanso de tela estiver na tela do tablet."""

    @property
    def is_on(self) -> bool:
        """Descanso visível."""
        return self.runtime.active

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Motivo e horário da ativação, além da janela de horário vigente."""
        runtime = self.runtime
        since = (
            datetime.fromtimestamp(runtime.active_since, UTC).isoformat()
            if runtime.active_since
            else None
        )
        context = runtime.context
        return {
            "reason": runtime.reason,
            "active_since": since,
            "layout_id": context.get("layout_id"),
            "allowed": context.get("allowed"),
            "blocked": context.get("blocked"),
            "schedule_mode": context.get("window_mode"),
        }


class ConnectedSensor(ScreensaverEntity, BinarySensorEntity):
    """Ligado enquanto o navegador do tablet estiver conectado."""

    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def is_on(self) -> bool:
        """Conectado ao Home Assistant."""
        return self.runtime.connected

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Informações do navegador."""
        device = self.device or {}
        info = device.get("info", {})
        return {
            "user": self.runtime.user,
            "screen": f"{info.get('screen_width', 0)}x{info.get('screen_height', 0)}",
            "user_agent": info.get("user_agent"),
            "browser_mod_id": info.get("browser_mod_id") or None,
        }
