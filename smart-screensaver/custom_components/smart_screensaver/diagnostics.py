"""Diagnóstico baixável pela página da integração."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

TO_REDACT = {"user_agent", "user", "browser_mod_id"}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Telas, tablets e estado ao vivo, sem dados pessoais do navegador."""
    manager = entry.runtime_data
    snapshot = manager.editor_snapshot()
    return {
        "options": dict(entry.options),
        "data": async_redact_data(snapshot, TO_REDACT),
    }
