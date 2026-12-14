"""Base das entidades criadas para cada tablet registrado."""

from __future__ import annotations

from collections.abc import Callable, Iterable
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    DOMAIN,
    NAME,
    SIGNAL_DEVICE_REGISTERED,
    SIGNAL_DEVICE_REMOVED,
    SIGNAL_DEVICE_UPDATED,
    VERSION,
)
from .manager import DeviceRuntime, ScreensaverManager
from .store import guess_device_name


class ScreensaverEntity(Entity):
    """Entidade ligada a um tablet do Smart Screensaver."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, manager: ScreensaverManager, device_id: str, key: str) -> None:
        """Identifica a entidade pelo tablet e pela chave."""
        self._manager = manager
        self._device_id = device_id
        self._attr_unique_id = f"{device_id}_{key}"
        self._attr_translation_key = key
        device = manager.store.devices[device_id]
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, device_id)},
            name=device["name"],
            manufacturer=NAME,
            model=guess_device_name(device["info"].get("user_agent", "")),
            sw_version=VERSION,
        )

    @property
    def device(self) -> dict[str, Any] | None:
        """Registro do tablet no armazenamento."""
        return self._manager.store.devices.get(self._device_id)

    @property
    def runtime(self) -> DeviceRuntime:
        """Estado ao vivo do tablet."""
        return self._manager.get_runtime(self._device_id)

    @property
    def available(self) -> bool:
        """Disponível enquanto o tablet estiver registrado."""
        device = self.device
        return device is not None and device["registered"]

    async def async_added_to_hass(self) -> None:
        """Atualiza o estado sempre que o tablet mudar."""
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass,
                SIGNAL_DEVICE_UPDATED.format(self._device_id),
                self._handle_update,
            )
        )

    @callback
    def _handle_update(self) -> None:
        if self.hass is not None and self.entity_id:
            self.async_write_ha_state()


@callback
def async_setup_device_entities(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
    factory: Callable[[ScreensaverManager, str], Iterable[Entity]],
) -> None:
    """Cria as entidades de cada tablet registrado, agora e no futuro."""
    manager: ScreensaverManager = entry.runtime_data
    added: set[str] = set()

    @callback
    def _add(device_id: str) -> None:
        device = manager.store.devices.get(device_id)
        if device_id in added or device is None or not device["registered"]:
            return
        added.add(device_id)
        async_add_entities(list(factory(manager, device_id)))

    @callback
    def _removed(device_id: str) -> None:
        added.discard(device_id)

    for device_id in list(manager.store.devices):
        _add(device_id)
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_DEVICE_REGISTERED, _add))
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_DEVICE_REMOVED, _removed))
