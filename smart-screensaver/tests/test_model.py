"""Validação dos dados vindos do editor."""

from __future__ import annotations

import pytest
import voluptuous as vol

from custom_components.smart_screensaver.model import (
    default_layout,
    json_dict,
    validate_device_update,
    validate_layout,
    validate_settings,
)


def _layout(**extra):
    return {"id": "lay_test", "name": "Teste", **extra}


def test_default_layout_is_valid() -> None:
    layout = default_layout(weather_entity="weather.casa")
    validated = validate_layout(layout)
    types = [el["type"] for el in validated["elements"]]
    assert "clock" in types and "weather" in types


def test_layout_defaults_and_coercion() -> None:
    layout = validate_layout(
        _layout(
            elements=[{"id": "el_1", "type": "text", "x": "10", "y": 5, "w": 100, "h": 50}]
        )
    )
    element = layout["elements"][0]
    assert element["x"] == 10.0
    assert element["tap_action"]["action"] == "default"
    assert layout["fit"] == "contain"
    assert layout["width"] == 1280


@pytest.mark.parametrize(
    "bad",
    [
        _layout(id="x"),  # id curto demais
        _layout(id="../etc"),
        _layout(name=""),
        _layout(width=10),
        _layout(fit="zoom"),
        _layout(
            elements=[{"id": "el_1", "type": "script", "x": 0, "y": 0, "w": 1, "h": 1}]
        ),
        _layout(elements=[{"id": "el_1", "type": "text", "x": 0, "y": 0, "w": 0, "h": 1}]),
        _layout(
            elements=[
                {
                    "id": "el_1",
                    "type": "text",
                    "x": 0,
                    "y": 0,
                    "w": 1,
                    "h": 1,
                    "tap_action": {"action": "navigate", "navigation_path": "https://evil"},
                }
            ]
        ),
    ],
)
def test_layout_rejects_invalid(bad) -> None:
    with pytest.raises(vol.Invalid):
        validate_layout(bad)


def test_duplicate_element_ids_rejected() -> None:
    element = {"id": "el_1", "type": "text", "x": 0, "y": 0, "w": 1, "h": 1}
    with pytest.raises(vol.Invalid):
        validate_layout(_layout(elements=[element, dict(element)]))


def test_json_dict_limits() -> None:
    assert json_dict({"a": [1, "b", {"c": None}]}) == {"a": [1, "b", {"c": None}]}
    deep: dict = {}
    cursor = deep
    for _ in range(10):
        cursor["x"] = {}
        cursor = cursor["x"]
    with pytest.raises(vol.Invalid):
        json_dict(deep)
    with pytest.raises(vol.Invalid):
        json_dict({"a": "x" * 5000})
    with pytest.raises(vol.Invalid):
        json_dict({"a": float("nan")})
    with pytest.raises(vol.Invalid):
        json_dict({"a": object()})


def test_device_update_assigns_window_ids() -> None:
    changes = validate_device_update(
        {"activation": {"schedule": [{"start": "22:00", "end": "06:00", "mode": "force"}]}}
    )
    window = changes["activation"]["schedule"][0]
    assert window["id"].startswith("win_")
    assert window["days"] == ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]


@pytest.mark.parametrize(
    "bad",
    [
        {"activation": {"idle_timeout": 1}},
        {"activation": {"schedule": [{"start": "25:00", "end": "06:00"}]}},
        {"activation": {"wake_when": [{"entity_id": "nope"}]}},
        {"behavior": {"return_path": "http://example.com"}},
        {"behavior": {"transition_in": "explode"}},
    ],
)
def test_device_update_rejects_invalid(bad) -> None:
    with pytest.raises(vol.Invalid):
        validate_device_update(bad)


def test_settings() -> None:
    settings = validate_settings({})
    assert settings["auto_register"] is False
    assert "/config" in settings["excluded_paths"]
    with pytest.raises(vol.Invalid):
        validate_settings({"excluded_paths": ["config"]})
