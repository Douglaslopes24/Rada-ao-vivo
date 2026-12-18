"""Telas de configuração, com prévia de como a noite vai ficar."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.const import CONF_NAME
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TimeSelector,
)
import voluptuous as vol

from .const import (
    BUILTIN_SOUNDS,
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
    CONF_TTS_ENTITY,
    CONF_TTS_MESSAGES,
    CONF_TURN_OFF_AT_END,
    CONF_VOLUME,
    DEFAULT_NAME,
    DEFAULTS,
    DOMAIN,
    START_FIXED,
    START_SUNSET,
    WEEKDAYS,
)
from .planner import Settings
from .preview import describe_schedule, render_preview


def _number(
    low: float, high: float, step: float = 1, unit: str | None = None, slider: bool = False
) -> NumberSelector:
    config = NumberSelectorConfig(
        min=low,
        max=high,
        step=step,
        mode=NumberSelectorMode.SLIDER if slider else NumberSelectorMode.BOX,
    )
    if unit:
        config["unit_of_measurement"] = unit
    return NumberSelector(config)


LIGHTS_SELECTOR = EntitySelector(
    EntitySelectorConfig(domain=["light", "switch"], multiple=True)
)

SCHEDULE_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_START_MODE): SelectSelector(
            SelectSelectorConfig(
                options=[START_FIXED, START_SUNSET],
                mode=SelectSelectorMode.LIST,
                translation_key=CONF_START_MODE,
            )
        ),
        vol.Required(CONF_START_TIME): TimeSelector(),
        vol.Required(CONF_SUNSET_OFFSET): _number(-120, 180, 5, "min"),
        vol.Required(CONF_END_TIME): TimeSelector(),
        vol.Required(CONF_DAYS): SelectSelector(
            SelectSelectorConfig(
                options=WEEKDAYS,
                multiple=True,
                mode=SelectSelectorMode.DROPDOWN,
                translation_key=CONF_DAYS,
            )
        ),
    }
)

BEHAVIOR_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_BRIGHTNESS_MIN): _number(1, 100, 5, "%", slider=True),
        vol.Required(CONF_BRIGHTNESS_MAX): _number(1, 100, 5, "%", slider=True),
        vol.Required(CONF_ON_MIN): _number(1, 240, 1, "min"),
        vol.Required(CONF_ON_MAX): _number(1, 240, 1, "min"),
        vol.Required(CONF_GAP_MIN): _number(1, 120, 1, "min"),
        vol.Required(CONF_GAP_MAX): _number(1, 120, 1, "min"),
        vol.Required(CONF_MAX_SIMULTANEOUS): _number(1, 10, 1, slider=True),
        vol.Required(CONF_TRANSITION): _number(0, 10, 1, "s", slider=True),
        vol.Required(CONF_TURN_OFF_AT_END): BooleanSelector(),
    }
)

SOUNDS_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_MEDIA_PLAYERS): EntitySelector(
            EntitySelectorConfig(domain="media_player", multiple=True)
        ),
        vol.Optional(CONF_SOUNDS): SelectSelector(
            SelectSelectorConfig(
                options=list(BUILTIN_SOUNDS),
                multiple=True,
                mode=SelectSelectorMode.LIST,
                translation_key=CONF_SOUNDS,
            )
        ),
        vol.Optional(CONF_CUSTOM_SOUNDS): TextSelector(TextSelectorConfig(multiline=True)),
        vol.Optional(CONF_TTS_ENTITY): EntitySelector(EntitySelectorConfig(domain="tts")),
        vol.Optional(CONF_TTS_MESSAGES): TextSelector(TextSelectorConfig(multiline=True)),
        vol.Required(CONF_VOLUME): _number(0, 100, 5, "%", slider=True),
        vol.Required(CONF_SOUNDS_MIN): _number(0, 20, 1),
        vol.Required(CONF_SOUNDS_MAX): _number(0, 20, 1),
        vol.Required(CONF_SOUND_MAX_SECONDS): _number(0, 3600, 5, "s"),
    }
)

_URL_PREFIXES = ("http://", "https://", "/", "media-source://")


def _clean_numbers(data: dict[str, Any]) -> dict[str, Any]:
    return {k: int(v) if isinstance(v, float) and v.is_integer() else v for k, v in data.items()}


def validate_schedule(data: dict[str, Any]) -> dict[str, str]:
    errors: dict[str, str] = {}
    if not data.get(CONF_DAYS):
        errors[CONF_DAYS] = "no_days"
    if data[CONF_START_MODE] == START_FIXED and str(data[CONF_START_TIME])[:5] == str(
        data[CONF_END_TIME]
    )[:5]:
        errors[CONF_END_TIME] = "same_time"
    return errors


def validate_behavior(data: dict[str, Any]) -> dict[str, str]:
    errors: dict[str, str] = {}
    for low, high in (
        (CONF_BRIGHTNESS_MIN, CONF_BRIGHTNESS_MAX),
        (CONF_ON_MIN, CONF_ON_MAX),
        (CONF_GAP_MIN, CONF_GAP_MAX),
    ):
        if data[low] > data[high]:
            errors[high] = "min_greater_than_max"
    return errors


def validate_sounds(data: dict[str, Any]) -> dict[str, str]:
    errors: dict[str, str] = {}
    if data[CONF_SOUNDS_MIN] > data[CONF_SOUNDS_MAX]:
        errors[CONF_SOUNDS_MAX] = "min_greater_than_max"
    for line in (data.get(CONF_CUSTOM_SOUNDS) or "").splitlines():
        if line.strip() and not line.strip().startswith(_URL_PREFIXES):
            errors[CONF_CUSTOM_SOUNDS] = "invalid_url"
    if (data.get(CONF_TTS_MESSAGES) or "").strip() and not data.get(CONF_TTS_ENTITY):
        errors[CONF_TTS_ENTITY] = "tts_missing"
    if (
        data.get(CONF_MEDIA_PLAYERS)
        and data[CONF_SOUNDS_MAX] > 0
        and not Settings.from_options(data).sound_sources()
    ):
        errors["base"] = "no_sound_source"
    return errors


def _normalize_sounds(user_input: dict[str, Any]) -> dict[str, Any]:
    """Campos opcionais apagados não vêm no formulário: zera explicitamente."""
    return {
        CONF_MEDIA_PLAYERS: user_input.get(CONF_MEDIA_PLAYERS) or [],
        CONF_SOUNDS: user_input.get(CONF_SOUNDS) or [],
        CONF_CUSTOM_SOUNDS: user_input.get(CONF_CUSTOM_SOUNDS) or "",
        CONF_TTS_ENTITY: user_input.get(CONF_TTS_ENTITY) or None,
        CONF_TTS_MESSAGES: user_input.get(CONF_TTS_MESSAGES) or "",
        **_clean_numbers(
            {
                k: user_input[k]
                for k in (
                    CONF_VOLUME,
                    CONF_SOUNDS_MIN,
                    CONF_SOUNDS_MAX,
                    CONF_SOUND_MAX_SECONDS,
                )
            }
        ),
    }


def summary(data: dict[str, Any]) -> str:
    """Resumo de uma linha por assunto, para o menu de opções."""
    s = Settings.from_options(data)
    sounds = (
        f"{s.sounds_min}–{s.sounds_max} por noite em {len(s.media_players)} caixa(s)"
        if s.sounds_enabled
        else "desligados"
    )
    return (
        f"- 💡 **Luzes:** {len(s.lights)}\n"
        f"- 🕖 **Horário:** {describe_schedule(s)}\n"
        f"- 🎚️ **Brilho:** {s.brightness_min}–{s.brightness_max}% · acesa por "
        f"{s.on_min}–{s.on_max} min · até {s.max_simultaneous} ao mesmo tempo\n"
        f"- 🔊 **Sons:** {sounds}"
    )


class SimuladorPresencaConfigFlow(ConfigFlow, domain=DOMAIN):
    """Cadastro em 5 passos: luzes, horário, comportamento, sons e prévia."""

    VERSION = 1

    def __init__(self) -> None:
        self._data: dict[str, Any] = {k: v for k, v in DEFAULTS.items()}
        self._name = DEFAULT_NAME

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return SimuladorPresencaOptionsFlow()

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            if not user_input.get(CONF_LIGHTS):
                errors[CONF_LIGHTS] = "no_lights"
            else:
                self._name = (user_input.get(CONF_NAME) or "").strip() or DEFAULT_NAME
                self._data[CONF_LIGHTS] = user_input[CONF_LIGHTS]
                return await self.async_step_schedule()
        schema = vol.Schema(
            {
                vol.Required(CONF_NAME): TextSelector(),
                vol.Required(CONF_LIGHTS): LIGHTS_SELECTOR,
            }
        )
        return self.async_show_form(
            step_id="user",
            data_schema=self.add_suggested_values_to_schema(
                schema, {CONF_NAME: self._name, CONF_LIGHTS: self._data[CONF_LIGHTS]}
            ),
            errors=errors,
        )

    async def async_step_schedule(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = validate_schedule(user_input)
            if not errors:
                self._data.update(_clean_numbers(user_input))
                return await self.async_step_behavior()
        return self.async_show_form(
            step_id="schedule",
            data_schema=self.add_suggested_values_to_schema(
                SCHEDULE_SCHEMA, user_input or self._data
            ),
            errors=errors,
        )

    async def async_step_behavior(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = validate_behavior(user_input)
            if not errors:
                self._data.update(_clean_numbers(user_input))
                return await self.async_step_sounds()
        return self.async_show_form(
            step_id="behavior",
            data_schema=self.add_suggested_values_to_schema(
                BEHAVIOR_SCHEMA, user_input or self._data
            ),
            errors=errors,
        )

    async def async_step_sounds(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            data = _normalize_sounds(user_input)
            errors = validate_sounds(data)
            if not errors:
                self._data.update(data)
                return await self.async_step_preview()
        return self.async_show_form(
            step_id="sounds",
            data_schema=self.add_suggested_values_to_schema(
                SOUNDS_SCHEMA, user_input or self._data
            ),
            errors=errors,
        )

    async def async_step_preview(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Mostra uma noite sorteada com as regras escolhidas."""
        return self.async_show_menu(
            step_id="preview",
            menu_options=["finish", "preview", "schedule"],
            description_placeholders={
                "name": self._name,
                "preview": render_preview(self.hass, Settings.from_options(self._data)),
            },
        )

    async def async_step_finish(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        return self.async_create_entry(title=self._name, data={}, options=self._data)


class SimuladorPresencaOptionsFlow(OptionsFlow):
    """Menu para mudar só uma parte, com prévia antes de salvar."""

    def __init__(self) -> None:
        self._data: dict[str, Any] | None = None

    @property
    def data(self) -> dict[str, Any]:
        if self._data is None:
            self._data = {**DEFAULTS, **self.config_entry.options}
        return self._data

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        return self.async_show_menu(
            step_id="init",
            menu_options=["lights", "schedule", "behavior", "sounds", "preview", "save"],
            description_placeholders={"summary": summary(self.data)},
        )

    async def async_step_lights(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            if not user_input.get(CONF_LIGHTS):
                errors[CONF_LIGHTS] = "no_lights"
            else:
                self.data[CONF_LIGHTS] = user_input[CONF_LIGHTS]
                return await self.async_step_init()
        schema = vol.Schema({vol.Required(CONF_LIGHTS): LIGHTS_SELECTOR})
        return self.async_show_form(
            step_id="lights",
            data_schema=self.add_suggested_values_to_schema(schema, self.data),
            errors=errors,
        )

    async def async_step_schedule(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = validate_schedule(user_input)
            if not errors:
                self.data.update(_clean_numbers(user_input))
                return await self.async_step_init()
        return self.async_show_form(
            step_id="schedule",
            data_schema=self.add_suggested_values_to_schema(
                SCHEDULE_SCHEMA, user_input or self.data
            ),
            errors=errors,
        )

    async def async_step_behavior(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = validate_behavior(user_input)
            if not errors:
                self.data.update(_clean_numbers(user_input))
                return await self.async_step_init()
        return self.async_show_form(
            step_id="behavior",
            data_schema=self.add_suggested_values_to_schema(
                BEHAVIOR_SCHEMA, user_input or self.data
            ),
            errors=errors,
        )

    async def async_step_sounds(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            data = _normalize_sounds(user_input)
            errors = validate_sounds(data)
            if not errors:
                self.data.update(data)
                return await self.async_step_init()
        return self.async_show_form(
            step_id="sounds",
            data_schema=self.add_suggested_values_to_schema(
                SOUNDS_SCHEMA, user_input or self.data
            ),
            errors=errors,
        )

    async def async_step_preview(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        return self.async_show_menu(
            step_id="preview",
            menu_options=["save", "preview", "init"],
            description_placeholders={
                "preview": render_preview(self.hass, Settings.from_options(self.data))
            },
        )

    async def async_step_save(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        return self.async_create_entry(data=self.data)
