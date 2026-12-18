"""Constantes do Simulador de Presença."""

from __future__ import annotations

from typing import Final

from homeassistant.const import Platform

DOMAIN: Final = "simulador_presenca"
VERSION: Final = "1.0.0"
DEFAULT_NAME: Final = "Simulador de Presença"

PLATFORMS: Final = [
    Platform.SWITCH,
    Platform.SENSOR,
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
]

# Caminhos HTTP servidos pela integração (sem login, como /local/).
URL_BASE: Final = f"/{DOMAIN}"
URL_CARD: Final = f"{URL_BASE}/card"
URL_SOUNDS: Final = f"{URL_BASE}/sons"
CARD_FILE: Final = "simulador-presenca-card.js"

# ---- Opções -------------------------------------------------------------
CONF_LIGHTS: Final = "lights"

CONF_START_MODE: Final = "start_mode"
START_FIXED: Final = "fixed"
START_SUNSET: Final = "sunset"
CONF_START_TIME: Final = "start_time"
CONF_SUNSET_OFFSET: Final = "sunset_offset"
CONF_END_TIME: Final = "end_time"
CONF_DAYS: Final = "days"

CONF_BRIGHTNESS_MIN: Final = "brightness_min"
CONF_BRIGHTNESS_MAX: Final = "brightness_max"
CONF_ON_MIN: Final = "on_min"
CONF_ON_MAX: Final = "on_max"
CONF_GAP_MIN: Final = "gap_min"
CONF_GAP_MAX: Final = "gap_max"
CONF_MAX_SIMULTANEOUS: Final = "max_simultaneous"
CONF_TRANSITION: Final = "transition"
CONF_TURN_OFF_AT_END: Final = "turn_off_at_end"

CONF_MEDIA_PLAYERS: Final = "media_players"
CONF_SOUNDS: Final = "sounds"
CONF_CUSTOM_SOUNDS: Final = "custom_sounds"
CONF_TTS_ENTITY: Final = "tts_entity"
CONF_TTS_MESSAGES: Final = "tts_messages"
CONF_VOLUME: Final = "volume"
CONF_SOUNDS_MIN: Final = "sounds_min"
CONF_SOUNDS_MAX: Final = "sounds_max"
CONF_SOUND_MAX_SECONDS: Final = "sound_max_seconds"

WEEKDAYS: Final = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
WEEKDAY_SHORT_PT: Final = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]

# Sons que vêm junto com a integração (pasta sounds/).
BUILTIN_SOUNDS: Final[dict[str, tuple[str, str]]] = {
    "plim": ("plim.mp3", "Plim de notificação"),
    "microondas": ("microondas.mp3", "Bipe do micro-ondas"),
    "celular": ("celular.mp3", "Toque de celular"),
    "campainha": ("campainha.mp3", "Campainha ding-dong"),
    "timer": ("timer.mp3", "Timer de cozinha"),
}

DEFAULTS: Final[dict] = {
    CONF_LIGHTS: [],
    CONF_START_MODE: START_FIXED,
    CONF_START_TIME: "18:30:00",
    CONF_SUNSET_OFFSET: 15,
    CONF_END_TIME: "23:30:00",
    CONF_DAYS: list(WEEKDAYS),
    CONF_BRIGHTNESS_MIN: 40,
    CONF_BRIGHTNESS_MAX: 100,
    CONF_ON_MIN: 10,
    CONF_ON_MAX: 45,
    CONF_GAP_MIN: 5,
    CONF_GAP_MAX: 20,
    CONF_MAX_SIMULTANEOUS: 2,
    CONF_TRANSITION: 2,
    CONF_TURN_OFF_AT_END: True,
    CONF_MEDIA_PLAYERS: [],
    CONF_SOUNDS: ["plim", "microondas", "celular"],
    CONF_CUSTOM_SOUNDS: "",
    CONF_TTS_ENTITY: None,
    CONF_TTS_MESSAGES: "",
    CONF_VOLUME: 35,
    CONF_SOUNDS_MIN: 2,
    CONF_SOUNDS_MAX: 4,
    CONF_SOUND_MAX_SECONDS: 0,
}

# ---- Estado do simulador -------------------------------------------------
STATUS_OFF: Final = "off"
STATUS_WAITING: Final = "waiting"
STATUS_RUNNING: Final = "running"
STATUS_NO_DAYS: Final = "no_days"
STATUSES: Final = [STATUS_OFF, STATUS_WAITING, STATUS_RUNNING, STATUS_NO_DAYS]

EVENT_LIGHT: Final = "light"
EVENT_SOUND: Final = "sound"

EV_PENDING: Final = "pending"
EV_ACTIVE: Final = "active"
EV_DONE: Final = "done"
EV_SKIPPED: Final = "skipped"

SERVICE_REGENERATE: Final = "regenerate_plan"
SERVICE_TEST_SOUND: Final = "test_sound"
ATTR_CONFIG_ENTRY_ID: Final = "config_entry_id"
