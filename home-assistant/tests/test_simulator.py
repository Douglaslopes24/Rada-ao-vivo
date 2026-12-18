"""Simulação de uma noite inteira, com o relógio adiantado minuto a minuto."""

from datetime import timedelta

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.core_config import async_process_ha_core_config
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.simulador_presenca.const import (
    CONF_LIGHTS,
    CONF_MEDIA_PLAYERS,
    CONF_SOUNDS,
    CONF_SOUNDS_MAX,
    CONF_SOUNDS_MIN,
    CONF_VOLUME,
    DEFAULTS,
    DOMAIN,
)

SWITCH = "switch.casa"


@pytest.fixture
async def calls(hass: HomeAssistant, freezer: FrozenDateTimeFactory):
    await hass.config.async_set_time_zone("America/Sao_Paulo")
    freezer.move_to("2026-12-18 17:00:00-03:00")
    await async_process_ha_core_config(
        hass, {"internal_url": "http://192.168.0.10:8123"}
    )
    assert await async_setup_component(hass, "http", {})
    hass.states.async_set(
        "light.sala", "off", {"friendly_name": "Sala", "supported_color_modes": ["brightness"]}
    )
    hass.states.async_set("light.cozinha", "off", {"friendly_name": "Cozinha"})
    hass.states.async_set("switch.abajur", "off", {"friendly_name": "Abajur"})
    hass.states.async_set(
        "media_player.echo",
        "idle",
        {"friendly_name": "Echo", "supported_features": 4 | 512, "volume_level": 0.2},
    )
    volumes: list[float] = []

    async def _volume_set(call):
        """Caixa de som de mentira: guarda o volume no estado."""
        volumes.append(call.data["volume_level"])
        state = hass.states.get("media_player.echo")
        hass.states.async_set(
            "media_player.echo",
            state.state,
            {**state.attributes, "volume_level": call.data["volume_level"]},
        )

    hass.services.async_register("media_player", "volume_set", _volume_set)
    return {
        "volumes": volumes,
        "on": async_mock_service(hass, "light", "turn_on"),
        "off": async_mock_service(hass, "light", "turn_off"),
        "ha_on": async_mock_service(hass, "homeassistant", "turn_on"),
        "ha_off": async_mock_service(hass, "homeassistant", "turn_off"),
        "play": async_mock_service(hass, "media_player", "play_media"),
    }


async def _setup(hass: HomeAssistant, **options) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Casa",
        options={
            **DEFAULTS,
            CONF_LIGHTS: ["light.sala", "light.cozinha", "switch.abajur"],
            **options,
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _advance_until_lit(hass, freezer, limit: int = 30) -> list[str]:
    """Avança o relógio até o simulador estar com alguma luz acesa."""
    for _ in range(limit):
        owned = hass.states.get(SWITCH).attributes["lit_by_simulator"]
        if owned:
            return owned
        await _advance(hass, freezer, 1)
    return []


def _new_off_calls(calls, before: tuple[int, int]) -> list[str]:
    return [c.data["entity_id"] for c in calls["off"][before[0] :]] + [
        c.data["entity_id"] for c in calls["ha_off"][before[1] :]
    ]


def _entity(hass: HomeAssistant, entry: MockConfigEntry, platform: str, key: str) -> str:
    entity_id = er.async_get(hass).async_get_entity_id(
        platform, DOMAIN, f"{entry.entry_id}_{key}"
    )
    assert entity_id
    return entity_id


async def _advance(hass, freezer, minutes: int) -> None:
    for _ in range(minutes):
        freezer.tick(timedelta(minutes=1))
        async_fire_time_changed(hass, dt_util.utcnow())
        await hass.async_block_till_done()


async def test_entities_and_preview(hass: HomeAssistant, calls) -> None:
    entry = await _setup(hass)
    state = hass.states.get(SWITCH)
    assert state.state == "off"
    assert state.attributes["status"] == "off"
    assert state.attributes["preview"] is True
    assert state.attributes["plan"], "prévia da noite já aparece desativado"
    assert state.attributes["window_start"].startswith("2026-12-18T18:30:00")
    assert hass.states.get(_entity(hass, entry, "sensor", "status")).state == "off"
    assert hass.states.get(_entity(hass, entry, "binary_sensor", "running")).state == "off"
    assert hass.states.get(_entity(hass, entry, "sensor", "next_action")).state == "unknown"


async def test_full_night(hass: HomeAssistant, freezer, calls) -> None:
    entry = await _setup(
        hass,
        **{
            CONF_MEDIA_PLAYERS: ["media_player.echo"],
            CONF_SOUNDS: ["plim"],
            CONF_SOUNDS_MIN: 2,
            CONF_SOUNDS_MAX: 2,
            CONF_VOLUME: 40,
        },
    )
    preview_ids = [e["id"] for e in hass.states.get(SWITCH).attributes["plan"]]

    await hass.services.async_call("switch", "turn_on", {"entity_id": SWITCH}, blocking=True)
    await hass.async_block_till_done()
    state = hass.states.get(SWITCH)
    assert state.state == "on"
    assert state.attributes["status"] == "waiting"
    # Ativou antes do horário: o plano da prévia é o que vai acontecer.
    assert [e["id"] for e in state.attributes["plan"]] == preview_ids

    # 17:00 → 18:31: começou.
    await _advance(hass, freezer, 91)
    assert hass.states.get(SWITCH).attributes["status"] == "running"
    assert hass.states.get(_entity(hass, entry, "binary_sensor", "running")).state == "on"
    next_state = hass.states.get(_entity(hass, entry, "sensor", "next_action"))
    assert next_state.state != "unknown"
    assert next_state.attributes["descricao"]

    plan = hass.states.get(SWITCH).attributes["plan"]
    # Até o fim da noite (23:30) e mais um pouco.
    await _advance(hass, freezer, 5 * 60 + 5)

    light_on = [c.data for c in calls["on"]]
    plug_on = [c.data for c in calls["ha_on"]]
    planned_lights = [e for e in plan if e["type"] == "light"]
    assert len(light_on) + len(plug_on) == len(planned_lights)
    for data in light_on:
        assert 40 <= data["brightness_pct"] <= 100
        assert data["transition"] == 2
    # Cada luz que acendeu, apagou.
    assert len(calls["off"]) >= len(light_on)
    assert len(calls["ha_off"]) >= len(plug_on)

    plays = [c.data for c in calls["play"]]
    assert len(plays) == 2
    assert plays[0]["media_content_id"] == "http://192.168.0.10:8123/simulador_presenca/sons/plim.mp3"
    # Sobe para 40% para tocar e volta para os 20% de antes.
    assert calls["volumes"] == [0.4, 0.2, 0.4, 0.2]

    # Depois das 23:30: aguarda a noite seguinte, com plano novo.
    state = hass.states.get(SWITCH)
    assert state.attributes["status"] == "waiting"
    assert state.attributes["window_start"].startswith("2026-12-19T18:30:00")
    assert state.attributes["lit_by_simulator"] == []


async def test_turn_off_mid_night_turns_lights_off(hass: HomeAssistant, freezer, calls) -> None:
    freezer.move_to("2026-12-18 20:00:00-03:00")
    await _setup(hass)
    await hass.services.async_call("switch", "turn_on", {"entity_id": SWITCH}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(SWITCH).attributes["status"] == "running"

    # Ativado no meio da noite: a primeira luz acende em poucos minutos.
    await _advance(hass, freezer, 5)
    assert calls["on"] or calls["ha_on"]
    owned = await _advance_until_lit(hass, freezer)
    assert owned

    before = (len(calls["off"]), len(calls["ha_off"]))
    await hass.services.async_call("switch", "turn_off", {"entity_id": SWITCH}, blocking=True)
    await hass.async_block_till_done()
    turned_off = _new_off_calls(calls, before)
    assert sorted(turned_off) == sorted(owned)
    state = hass.states.get(SWITCH)
    assert state.state == "off"
    assert state.attributes["lit_by_simulator"] == []
    assert state.attributes["preview"] is True


async def test_light_already_on_is_left_alone(hass: HomeAssistant, freezer, calls) -> None:
    freezer.move_to("2026-12-18 20:00:00-03:00")
    for entity_id in ("light.sala", "light.cozinha", "switch.abajur"):
        hass.states.async_set(entity_id, "on", {"friendly_name": entity_id})
    await _setup(hass)
    await hass.services.async_call("switch", "turn_on", {"entity_id": SWITCH}, blocking=True)
    await _advance(hass, freezer, 60)
    assert not calls["on"] and not calls["ha_on"]
    skipped = [e for e in hass.states.get(SWITCH).attributes["plan"] if e["status"] == "skipped"]
    assert skipped and all(e["note"] == "já estava acesa" for e in skipped)


async def test_restart_keeps_plan(hass: HomeAssistant, freezer, calls) -> None:
    freezer.move_to("2026-12-18 20:00:00-03:00")
    entry = await _setup(hass)
    await hass.services.async_call("switch", "turn_on", {"entity_id": SWITCH}, blocking=True)
    await _advance(hass, freezer, 10)
    before = hass.states.get(SWITCH).attributes
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    after = hass.states.get(SWITCH).attributes
    assert hass.states.get(SWITCH).state == "on"
    assert [e["id"] for e in after["plan"]] == [e["id"] for e in before["plan"]]
    assert after["lit_by_simulator"] == before["lit_by_simulator"]


async def test_services(hass: HomeAssistant, freezer, calls) -> None:
    freezer.move_to("2026-12-18 20:00:00-03:00")
    entry = await _setup(
        hass, **{CONF_MEDIA_PLAYERS: ["media_player.echo"], CONF_SOUNDS: ["campainha"]}
    )
    old = [e["id"] for e in hass.states.get(SWITCH).attributes["plan"]]
    await hass.services.async_call(
        DOMAIN, "regenerate_plan", {"config_entry_id": entry.entry_id}, blocking=True
    )
    new = [e["id"] for e in hass.states.get(SWITCH).attributes["plan"]]
    assert old != new

    await hass.services.async_call(
        DOMAIN, "test_sound", {"config_entry_id": entry.entry_id}, blocking=True
    )
    assert calls["play"][-1].data["media_content_id"].endswith("/sons/campainha.mp3")


async def test_light_turned_off_by_hand_is_released(hass: HomeAssistant, freezer, calls) -> None:
    freezer.move_to("2026-12-18 20:00:00-03:00")
    await _setup(hass)
    await hass.services.async_call("switch", "turn_on", {"entity_id": SWITCH}, blocking=True)
    owned = await _advance_until_lit(hass, freezer)
    assert owned
    light = owned[0]
    hass.states.async_set(light, "on", {"friendly_name": light})
    await hass.async_block_till_done()
    assert light in hass.states.get(SWITCH).attributes["lit_by_simulator"]

    # Alguém apaga no interruptor.
    hass.states.async_set(light, "off", {"friendly_name": light})
    await hass.async_block_till_done()
    attrs = hass.states.get(SWITCH).attributes
    assert light not in attrs["lit_by_simulator"]
    ended = [e for e in attrs["plan"] if e["entity_id"] == light and e.get("note")]
    assert ended and ended[0]["status"] == "done"

    # Quando chega a hora planejada de apagar, o simulador não mexe mais nela.
    planned_end = dt_util.parse_datetime(ended[0]["end"])
    before = (len(calls["off"]), len(calls["ha_off"]))
    minutes = int((planned_end - dt_util.now()).total_seconds() // 60) + 1
    await _advance(hass, freezer, minutes)
    turned_off = _new_off_calls(calls, before)
    assert light not in turned_off
