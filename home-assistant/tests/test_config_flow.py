"""Telas de configuração."""

from unittest.mock import patch

from homeassistant.const import CONF_NAME
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.simulador_presenca.const import (
    CONF_BRIGHTNESS_MAX,
    CONF_BRIGHTNESS_MIN,
    CONF_CUSTOM_SOUNDS,
    CONF_DAYS,
    CONF_END_TIME,
    CONF_GAP_MAX,
    CONF_GAP_MIN,
    CONF_LIGHTS,
    CONF_MAX_SIMULTANEOUS,
    CONF_MEDIA_PLAYERS,
    CONF_ON_MAX,
    CONF_ON_MIN,
    CONF_SOUND_MAX_SECONDS,
    CONF_SOUNDS,
    CONF_SOUNDS_MAX,
    CONF_SOUNDS_MIN,
    CONF_START_MODE,
    CONF_START_TIME,
    CONF_SUNSET_OFFSET,
    CONF_TRANSITION,
    CONF_TTS_MESSAGES,
    CONF_TURN_OFF_AT_END,
    CONF_VOLUME,
    DEFAULTS,
    DOMAIN,
    WEEKDAYS,
)

SCHEDULE = {
    CONF_START_MODE: "fixed",
    CONF_START_TIME: "19:00:00",
    CONF_SUNSET_OFFSET: 15,
    CONF_END_TIME: "23:00:00",
    CONF_DAYS: WEEKDAYS,
}
BEHAVIOR = {
    CONF_BRIGHTNESS_MIN: 30,
    CONF_BRIGHTNESS_MAX: 90,
    CONF_ON_MIN: 10,
    CONF_ON_MAX: 40,
    CONF_GAP_MIN: 5,
    CONF_GAP_MAX: 15,
    CONF_MAX_SIMULTANEOUS: 2,
    CONF_TRANSITION: 2,
    CONF_TURN_OFF_AT_END: True,
}
SOUNDS = {
    CONF_MEDIA_PLAYERS: ["media_player.echo"],
    CONF_SOUNDS: ["plim", "microondas"],
    CONF_VOLUME: 30,
    CONF_SOUNDS_MIN: 2,
    CONF_SOUNDS_MAX: 3,
    CONF_SOUND_MAX_SECONDS: 0,
}


async def _states(hass: HomeAssistant) -> None:
    hass.states.async_set("light.sala", "off", {"friendly_name": "Sala"})
    hass.states.async_set("light.cozinha", "off", {"friendly_name": "Cozinha"})
    hass.states.async_set("media_player.echo", "idle", {"friendly_name": "Echo"})


async def test_full_flow_with_preview(hass: HomeAssistant) -> None:
    await _states(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_NAME: "Casa", CONF_LIGHTS: []}
    )
    assert result["errors"] == {CONF_LIGHTS: "no_lights"}

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_NAME: "Casa", CONF_LIGHTS: ["light.sala", "light.cozinha"]}
    )
    assert result["step_id"] == "schedule"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**SCHEDULE, CONF_DAYS: []}
    )
    assert result["errors"] == {CONF_DAYS: "no_days"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], SCHEDULE)
    assert result["step_id"] == "behavior"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**BEHAVIOR, CONF_BRIGHTNESS_MIN: 95}
    )
    assert result["errors"] == {CONF_BRIGHTNESS_MAX: "min_greater_than_max"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], BEHAVIOR)
    assert result["step_id"] == "sounds"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**SOUNDS, CONF_SOUNDS: []}
    )
    assert result["errors"] == {"base": "no_sound_source"}
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**SOUNDS, CONF_CUSTOM_SOUNDS: "musica.mp3"}
    )
    assert result["errors"] == {CONF_CUSTOM_SOUNDS: "invalid_url"}
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**SOUNDS, CONF_TTS_MESSAGES: "Já vou!"}
    )
    assert result["errors"] == {"tts_entity": "tts_missing"}

    result = await hass.config_entries.flow.async_configure(result["flow_id"], SOUNDS)
    assert result["type"] is FlowResultType.MENU
    assert result["step_id"] == "preview"
    preview = result["description_placeholders"]["preview"]
    assert "Sala" in preview and "Cozinha" in preview
    assert "| Hora | O que acontece | Brilho |" in preview
    assert "Echo" in preview  # sons na tabela

    # Sortear outro exemplo continua na prévia.
    again = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "preview"}
    )
    assert again["step_id"] == "preview"

    with patch(
        "custom_components.simulador_presenca.async_setup_entry", return_value=True
    ):
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {"next_step_id": "finish"}
        )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Casa"
    options = result["options"]
    assert options[CONF_LIGHTS] == ["light.sala", "light.cozinha"]
    assert options[CONF_START_TIME] == "19:00:00"
    assert options[CONF_BRIGHTNESS_MIN] == 30
    assert options[CONF_MEDIA_PLAYERS] == ["media_player.echo"]
    assert options["tts_entity"] is None


async def test_options_menu_and_save(hass: HomeAssistant) -> None:
    await _states(hass)
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Casa",
        options={**DEFAULTS, CONF_LIGHTS: ["light.sala"]},
    )
    entry.add_to_hass(hass)
    with patch(
        "custom_components.simulador_presenca.async_setup_entry", return_value=True
    ):
        result = await hass.config_entries.options.async_init(entry.entry_id)
        assert result["type"] is FlowResultType.MENU
        assert "Luzes:** 1" in result["description_placeholders"]["summary"]

        result = await hass.config_entries.options.async_configure(
            result["flow_id"], {"next_step_id": "lights"}
        )
        result = await hass.config_entries.options.async_configure(
            result["flow_id"], {CONF_LIGHTS: ["light.sala", "light.cozinha"]}
        )
        assert result["step_id"] == "init"
        assert "Luzes:** 2" in result["description_placeholders"]["summary"]

        result = await hass.config_entries.options.async_configure(
            result["flow_id"], {"next_step_id": "preview"}
        )
        assert "Cozinha" in result["description_placeholders"]["preview"]
        result = await hass.config_entries.options.async_configure(
            result["flow_id"], {"next_step_id": "save"}
        )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options[CONF_LIGHTS] == ["light.sala", "light.cozinha"]
