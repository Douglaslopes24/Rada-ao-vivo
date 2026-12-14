"""Botões: ativar e encerrar o descanso agora."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import CMD_ACTIVATE, CMD_DEACTIVATE, REASON_COMMAND
from .entity import ScreensaverEntity, async_setup_device_entities


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Cria os botões de cada tablet."""
    async_setup_device_entities(
        hass,
        entry,
        async_add_entities,
        lambda manager, device_id: (
            CommandButton(manager, device_id, "activate", CMD_ACTIVATE),
            CommandButton(manager, device_id, "deactivate", CMD_DEACTIVATE),
        ),
    )


class CommandButton(ScreensaverEntity, ButtonEntity):
    """Envia um comando ao tablet."""

    def __init__(self, manager, device_id: str, key: str, command: str) -> None:
        """Guarda o comando."""
        super().__init__(manager, device_id, key)
        self._command = command

    async def async_press(self) -> None:
        """Envia o comando (ignorado se o tablet estiver desconectado)."""
        self._manager.async_send_command(
            self._device_id, self._command, reason=REASON_COMMAND, force=True
        )
