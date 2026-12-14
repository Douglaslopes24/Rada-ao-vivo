"""Seleção da tela (layout) usada por um tablet."""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .entity import ScreensaverEntity, async_setup_device_entities


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Cria a seleção de tela de cada tablet."""
    async_setup_device_entities(
        hass,
        entry,
        async_add_entities,
        lambda manager, device_id: (LayoutSelect(manager, device_id, "layout"),),
    )


class LayoutSelect(ScreensaverEntity, SelectEntity):
    """Escolhe qual tela o tablet mostra no descanso."""

    def _labels(self) -> dict[str, str]:
        """Nome exibido -> id da tela (nomes repetidos ganham sufixo)."""
        labels: dict[str, str] = {}
        for layout_id, layout in self._manager.store.layouts.items():
            label = layout["name"]
            if label in labels:
                label = f"{label} ({layout_id[-4:]})"
            labels[label] = layout_id
        return labels

    @property
    def options(self) -> list[str]:
        """Telas disponíveis."""
        return list(self._labels())

    @property
    def current_option(self) -> str | None:
        """Tela em uso agora (considera janelas de horário)."""
        layout_id = self.runtime.context.get("layout_id")
        device = self.device
        if layout_id is None and device:
            layout_id = device.get("layout_id")
        for label, candidate in self._labels().items():
            if candidate == layout_id:
                return label
        return None

    async def async_select_option(self, option: str) -> None:
        """Define a tela padrão deste tablet."""
        layout_id = self._labels().get(option)
        if layout_id is None:
            raise ServiceValidationError(
                f"Tela '{option}' não encontrada",
                translation_domain=DOMAIN,
                translation_key="layout_not_found",
                translation_placeholders={"layout": option},
            )
        self._manager.store.async_update_device(self._device_id, {"layout_id": layout_id})
