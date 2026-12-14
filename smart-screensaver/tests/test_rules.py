"""Motor de regras (funções puras)."""

from __future__ import annotations

from datetime import datetime

import pytest

from custom_components.smart_screensaver.model import new_device
from custom_components.smart_screensaver.rules import (
    compute_context,
    condition_matches,
    evaluate_schedule,
    resolve_layout_id,
    window_active,
)

# 14/12/2026 é uma segunda-feira.
MON_10 = datetime(2026, 12, 14, 10, 0)
MON_23 = datetime(2026, 12, 14, 23, 0)
TUE_05 = datetime(2026, 12, 15, 5, 0)
TUE_07 = datetime(2026, 12, 15, 7, 0)


def window(start, end, mode="allow", days=None, **extra):
    return {"start": start, "end": end, "mode": mode, "days": days or [], **extra}


@pytest.mark.parametrize(
    ("win", "now", "expected"),
    [
        (window("08:00", "18:00"), MON_10, True),
        (window("08:00", "18:00"), MON_23, False),
        (window("08:00", "18:00", days=["tue"]), MON_10, False),
        # Atravessa a meia-noite: pertence ao dia em que começa.
        (window("22:00", "06:00", days=["mon"]), MON_23, True),
        (window("22:00", "06:00", days=["mon"]), TUE_05, True),
        (window("22:00", "06:00", days=["mon"]), TUE_07, False),
        (window("22:00", "06:00", days=["tue"]), TUE_05, False),
        # Início igual ao fim = dia inteiro.
        (window("00:00", "00:00", days=["mon"]), MON_23, True),
        (window("00:00", "00:00", days=["tue"]), MON_23, False),
        # Limites: início incluso, fim excluído.
        (window("10:00", "11:00"), MON_10, True),
        (window("09:00", "10:00"), MON_10, False),
    ],
)
def test_window_active(win, now, expected) -> None:
    assert window_active(win, now) is expected


def test_schedule_priority() -> None:
    schedule = [
        window("00:00", "00:00", "allow", layout_id="day", idle_timeout=300),
        window("09:00", "11:00", "force", layout_id="night", dim=0.5),
        window("09:30", "10:30", "block"),
    ]
    result = evaluate_schedule(schedule, MON_10)
    assert result.allow and result.force and result.block
    assert result.top_window["mode"] == "block"
    assert result.first_with("layout_id") == "night"
    assert result.first_with("idle_timeout") == 300
    assert result.first_with("dim") == 0.5


@pytest.mark.parametrize(
    ("condition", "state", "expected"),
    [
        ({"operator": "eq", "state": "on"}, "on", True),
        ({"operator": "eq", "state": "ON"}, "on", True),
        ({"operator": "eq", "state": "on"}, "off", False),
        ({"operator": "ne", "state": "on"}, "off", True),
        ({"operator": "lt", "state": "10"}, "5.5", True),
        ({"operator": "gt", "state": "10"}, "5.5", False),
        ({"operator": "gt", "state": "10"}, "abc", False),
        ({"operator": "eq", "state": "on"}, "unavailable", False),
        ({"operator": "ne", "state": "on"}, "unknown", False),
        ({"operator": "eq", "state": "on"}, None, False),
    ],
)
def test_condition_matches(condition, state, expected) -> None:
    assert condition_matches(condition, state) is expected


def test_resolve_layout_id() -> None:
    layouts = {"a": {}, "b": {}}
    assert resolve_layout_id([None, "b", "a"], layouts) == "b"
    assert resolve_layout_id(["missing"], layouts) == "a"
    assert resolve_layout_id(["x"], {}) is None


def _device(**activation):
    device = new_device("ssv_test", "Tablet", now=0)
    device["registered"] = True
    device["activation"].update(activation)
    return device


def test_context_defaults() -> None:
    layouts = {"main": {}}
    context = compute_context(
        _device(), layouts, {"default_layout_id": "main"}, MON_10, False
    )
    assert context["enabled"] and context["allowed"]
    assert not context["forced"] and not context["blocked"]
    assert context["idle_timeout"] == 120
    assert context["layout_id"] == "main"


def test_context_unregistered_never_allowed() -> None:
    device = _device()
    device["registered"] = False
    context = compute_context(device, {"main": {}}, {}, MON_10, False)
    assert not context["enabled"] and not context["allowed"]


def test_context_allow_window_outside() -> None:
    device = _device(schedule=[window("18:00", "23:30")])
    context = compute_context(device, {"main": {}}, {}, MON_10, False)
    assert not context["allowed"]
    assert compute_context(device, {"main": {}}, {}, MON_23, False)["allowed"]


def test_context_force_window_uses_window_settings() -> None:
    device = _device(
        schedule=[
            window("22:00", "06:00", "force", layout_id="night", idle_timeout=30, dim=0.4)
        ]
    )
    layouts = {"main": {}, "night": {}}
    context = compute_context(device, layouts, {"default_layout_id": "main"}, TUE_05, False)
    assert context["forced"] and context["allowed"]
    assert context["layout_id"] == "night"
    assert context["idle_timeout"] == 30
    assert context["dim"] == 0.4
    assert context["window_mode"] == "force"


def test_context_block_by_entity_and_schedule() -> None:
    device = _device(schedule=[window("09:00", "11:00", "force")])
    context = compute_context(device, {"main": {}}, {}, MON_10, True)
    assert context["blocked"] and context["blocked_by_entity"]
    assert not context["forced"] and not context["allowed"]

    device = _device(schedule=[window("09:00", "11:00", "block")])
    context = compute_context(device, {"main": {}}, {}, MON_10, False)
    assert context["blocked_by_schedule"] and not context["allowed"]
