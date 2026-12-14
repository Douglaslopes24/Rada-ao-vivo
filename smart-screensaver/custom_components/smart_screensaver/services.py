"""Serviços: comandos do Home Assistant para os tablets."""

from __future__ import annotations

from typing import Any

from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, entity_registry as er
import voluptuous as vol

try:  # Home Assistant 2025.x em diante
    from homeassistant.helpers.target import (
        TargetSelection,
        async_extract_referenced_entity_ids as _extract_target,
    )
except ImportError:  # versões antigas: a função ficava em helpers.service
    from homeassistant.helpers.service import (
        async_extract_referenced_entity_ids as _extract_call,
    )

    def _extract_referenced(hass: HomeAssistant, call: ServiceCall) -> Any:
        return _extract_call(hass, call)

else:

    def _extract_referenced(hass: HomeAssistant, call: ServiceCall) -> Any:
        return _extract_target(hass, TargetSelection(call.data))


from .const import (
    ATTR_DURATION,
    ATTR_LAYOUT,
    ATTR_MESSAGE,
    ATTR_TITLE,
    CMD_ACTIVATE,
    CMD_DEACTIVATE,
    CMD_MESSAGE,
    CMD_RELOAD,
    CMD_TOGGLE,
    DOMAIN,
    REASON_COMMAND,
    SERVICE_ACTIVATE,
    SERVICE_DEACTIVATE,
    SERVICE_RELOAD_BROWSER,
    SERVICE_SET_LAYOUT,
    SERVICE_SHOW_MESSAGE,
    SERVICE_TOGGLE,
)
from .util import get_manager

TARGET_KEYS = tuple(str(key) for key in cv.ENTITY_SERVICE_FIELDS)

BASE_SCHEMA = vol.Schema({**cv.ENTITY_SERVICE_FIELDS}, extra=vol.PREVENT_EXTRA)

ACTIVATE_SCHEMA = BASE_SCHEMA.extend(
    {
        vol.Optional(ATTR_LAYOUT): cv.string,
        vol.Optional(ATTR_DURATION): vol.All(vol.Coerce(int), vol.Range(min=1, max=86400)),
    }
)
SET_LAYOUT_SCHEMA = BASE_SCHEMA.extend({vol.Required(ATTR_LAYOUT): cv.string})
MESSAGE_SCHEMA = BASE_SCHEMA.extend(
    {
        vol.Required(ATTR_MESSAGE): vol.All(cv.string, vol.Length(max=500)),
        vol.Optional(ATTR_TITLE): vol.All(cv.string, vol.Length(max=120)),
        vol.Optional(ATTR_DURATION, default=10): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=3600)
        ),
    }
)


def resolve_devices(hass: HomeAssistant, call: ServiceCall) -> list[str]:
    """Tablets alvo da chamada. Sem alvo, vale para todos os registrados."""
    manager = get_manager(hass)
    store = manager.store
    if not any(key in call.data for key in TARGET_KEYS):
        return [
            device_id for device_id, device in store.devices.items() if device["registered"]
        ]

    selected = _extract_referenced(hass, call)
    ha_device_ids = set(selected.referenced_devices)
    registry = er.async_get(hass)
    for entity_id in selected.referenced | selected.indirectly_referenced:
        entry = registry.async_get(entity_id)
        if entry and entry.platform == DOMAIN and entry.device_id:
            ha_device_ids.add(entry.device_id)

    devices = []
    for ha_device_id in ha_device_ids:
        device_id = manager.device_id_from_ha(ha_device_id)
        if device_id and device_id in store.devices and device_id not in devices:
            devices.append(device_id)
    if not devices:
        raise ServiceValidationError(
            "Nenhum tablet do Smart Screensaver corresponde ao alvo informado",
            translation_domain=DOMAIN,
            translation_key="no_target",
        )
    return devices


def _layout(hass: HomeAssistant, ref: str) -> dict[str, Any]:
    layout = get_manager(hass).store.find_layout(ref)
    if layout is None:
        raise ServiceValidationError(
            f"Tela '{ref}' não encontrada",
            translation_domain=DOMAIN,
            translation_key="layout_not_found",
            translation_placeholders={"layout": ref},
        )
    return layout


def _summary(delivered: dict[str, bool]) -> ServiceResponse:
    return {
        "devices": [
            {"device_id": device_id, "delivered": ok} for device_id, ok in delivered.items()
        ]
    }


@callback
def async_register_services(hass: HomeAssistant) -> None:
    """Registra os serviços (uma vez, em async_setup)."""

    async def _activate(call: ServiceCall) -> ServiceResponse:
        manager = get_manager(hass)
        data: dict[str, Any] = {"reason": REASON_COMMAND, "force": True}
        if ref := call.data.get(ATTR_LAYOUT):
            data["layout"] = _layout(hass, ref)
        if duration := call.data.get(ATTR_DURATION):
            data["duration"] = duration
        delivered = {
            device_id: manager.async_send_command(device_id, CMD_ACTIVATE, **data)
            for device_id in resolve_devices(hass, call)
        }
        return _summary(delivered) if call.return_response else None

    async def _simple(call: ServiceCall, command: str) -> ServiceResponse:
        manager = get_manager(hass)
        delivered = {
            device_id: manager.async_send_command(
                device_id, command, reason=REASON_COMMAND, force=True
            )
            for device_id in resolve_devices(hass, call)
        }
        return _summary(delivered) if call.return_response else None

    async def _deactivate(call: ServiceCall) -> ServiceResponse:
        return await _simple(call, CMD_DEACTIVATE)

    async def _toggle(call: ServiceCall) -> ServiceResponse:
        return await _simple(call, CMD_TOGGLE)

    async def _reload(call: ServiceCall) -> ServiceResponse:
        return await _simple(call, CMD_RELOAD)

    async def _set_layout(call: ServiceCall) -> None:
        manager = get_manager(hass)
        layout = _layout(hass, call.data[ATTR_LAYOUT])
        for device_id in resolve_devices(hass, call):
            manager.store.async_update_device(device_id, {"layout_id": layout["id"]})

    async def _message(call: ServiceCall) -> ServiceResponse:
        manager = get_manager(hass)
        delivered = {
            device_id: manager.async_send_command(
                device_id,
                CMD_MESSAGE,
                message=call.data[ATTR_MESSAGE],
                title=call.data.get(ATTR_TITLE, ""),
                duration=call.data[ATTR_DURATION],
            )
            for device_id in resolve_devices(hass, call)
        }
        return _summary(delivered) if call.return_response else None

    for name, handler, schema in (
        (SERVICE_ACTIVATE, _activate, ACTIVATE_SCHEMA),
        (SERVICE_DEACTIVATE, _deactivate, BASE_SCHEMA),
        (SERVICE_TOGGLE, _toggle, BASE_SCHEMA),
        (SERVICE_SHOW_MESSAGE, _message, MESSAGE_SCHEMA),
        (SERVICE_RELOAD_BROWSER, _reload, BASE_SCHEMA),
    ):
        hass.services.async_register(
            DOMAIN,
            name,
            handler,
            schema=schema,
            supports_response=SupportsResponse.OPTIONAL,
        )
    hass.services.async_register(
        DOMAIN, SERVICE_SET_LAYOUT, _set_layout, schema=SET_LAYOUT_SCHEMA
    )
