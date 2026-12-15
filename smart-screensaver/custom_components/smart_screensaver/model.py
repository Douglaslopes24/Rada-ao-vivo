"""Modelo de dados, valores padrão e validação.

Tudo o que o editor envia passa por aqui antes de ir para o armazenamento,
então o backend nunca guarda estruturas que o tablet não saiba desenhar.
"""

from __future__ import annotations

import copy
import math
import re
import secrets
from typing import Any

import voluptuous as vol

ID_RE = re.compile(r"^[A-Za-z0-9_-]{3,64}$")
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

DAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")

ELEMENT_TYPES = (
    "clock",
    "text",
    "weather",
    "camera",
    "photos",
    "image",
    "entity",
    "media",
    "shape",
    "iframe",
    "calendar",
)
BACKGROUND_TYPES = ("color", "gradient", "image", "slideshow", "video")
FIT_MODES = ("cover", "contain", "stretch")
SCHEDULE_MODES = ("allow", "force", "block")
OPERATORS = ("eq", "ne", "lt", "gt")
TOUCH_GESTURES = ("none", "corner_hold", "corner_double_tap")
CORNERS = ("top_left", "top_right", "bottom_left", "bottom_right")
DISMISS_MODES = ("tap", "double_tap", "swipe", "hold")
TRANSITIONS = ("none", "fade", "slide_up", "slide_down", "zoom", "blur")
TAP_ACTIONS = ("default", "none", "dismiss", "navigate", "toggle", "call_service")

MAX_LAYOUTS = 100
MAX_ELEMENTS = 150
MAX_DEVICES = 250
MAX_SCHEDULE = 24
MAX_CONDITIONS = 16
MAX_STRING = 4000
MAX_DEPTH = 6

DEFAULT_EXCLUDED_PATHS = ["/config", "/developer-tools", "/hassio"]


def new_id(prefix: str = "") -> str:
    """Gera um identificador curto e aleatório."""
    return f"{prefix}{secrets.token_hex(6)}"


def _json_value(value: Any, depth: int = 0) -> Any:
    """Aceita só valores JSON simples, com profundidade e tamanho limitados."""
    if depth > MAX_DEPTH:
        raise vol.Invalid("estrutura aninhada demais")
    if value is None or isinstance(value, bool):
        return value
    if isinstance(value, int | float):
        if isinstance(value, float) and not math.isfinite(value):
            raise vol.Invalid("número inválido")
        return value
    if isinstance(value, str):
        if len(value) > MAX_STRING:
            raise vol.Invalid("texto longo demais")
        return value
    if isinstance(value, list):
        if len(value) > 500:
            raise vol.Invalid("lista longa demais")
        return [_json_value(item, depth + 1) for item in value]
    if isinstance(value, dict):
        if len(value) > 200:
            raise vol.Invalid("objeto grande demais")
        out: dict[str, Any] = {}
        for key, item in value.items():
            if not isinstance(key, str) or len(key) > 64:
                raise vol.Invalid("chave inválida")
            out[key] = _json_value(item, depth + 1)
        return out
    raise vol.Invalid(f"tipo não suportado: {type(value).__name__}")


def json_dict(value: Any) -> dict[str, Any]:
    """Valida um dicionário JSON livre (props/estilo de elementos)."""
    if not isinstance(value, dict):
        raise vol.Invalid("esperado um objeto")
    return _json_value(value)


def ident(value: Any) -> str:
    """Valida um identificador."""
    if not isinstance(value, str) or not ID_RE.match(value):
        raise vol.Invalid("identificador inválido")
    return value


def time_str(value: Any) -> str:
    """Valida um horário HH:MM."""
    if not isinstance(value, str) or not TIME_RE.match(value):
        raise vol.Invalid("horário inválido, use HH:MM")
    return value


def short_str(max_len: int) -> vol.All:
    """Texto com tamanho máximo."""
    return vol.All(str, vol.Length(max=max_len))


def path_str(value: Any) -> str:
    """Caminho interno do Home Assistant (ex.: /lovelace/0)."""
    if value in (None, ""):
        return ""
    if not isinstance(value, str) or len(value) > 256:
        raise vol.Invalid("caminho inválido")
    if not value.startswith("/") or value.startswith("//"):
        raise vol.Invalid("o caminho deve começar com /")
    return value


def entity_id_str(value: Any) -> str:
    """Valida um entity_id sem exigir que a entidade exista agora."""
    if value in (None, ""):
        return ""
    if not isinstance(value, str) or not re.match(r"^[a-z0-9_]+\.[a-z0-9_]+$", value):
        raise vol.Invalid("entity_id inválido")
    return value


TAP_ACTION_SCHEMA = vol.Schema(
    {
        vol.Optional("action", default="default"): vol.In(TAP_ACTIONS),
        vol.Optional("navigation_path", default=""): path_str,
        vol.Optional("entity_id", default=""): entity_id_str,
        vol.Optional("service", default=""): vol.All(
            str, vol.Match(r"^$|^[a-z0-9_]+\.[a-z0-9_]+$")
        ),
        vol.Optional("data", default={}): json_dict,
    },
    extra=vol.REMOVE_EXTRA,
)

ELEMENT_SCHEMA = vol.Schema(
    {
        vol.Required("id"): ident,
        vol.Required("type"): vol.In(ELEMENT_TYPES),
        vol.Optional("name", default=""): short_str(80),
        vol.Required("x"): vol.All(vol.Coerce(float), vol.Range(-20000, 20000)),
        vol.Required("y"): vol.All(vol.Coerce(float), vol.Range(-20000, 20000)),
        vol.Required("w"): vol.All(vol.Coerce(float), vol.Range(1, 20000)),
        vol.Required("h"): vol.All(vol.Coerce(float), vol.Range(1, 20000)),
        vol.Optional("rotation", default=0): vol.All(
            vol.Coerce(float), vol.Range(-360, 360)
        ),
        vol.Optional("opacity", default=1): vol.All(vol.Coerce(float), vol.Range(0, 1)),
        vol.Optional("locked", default=False): bool,
        vol.Optional("hidden", default=False): bool,
        vol.Optional("style", default={}): json_dict,
        vol.Optional("props", default={}): json_dict,
        vol.Optional("animation", default={}): json_dict,
        vol.Optional("tap_action", default={}): TAP_ACTION_SCHEMA,
    },
    extra=vol.REMOVE_EXTRA,
)


def _background(value: Any) -> dict[str, Any]:
    value = json_dict(value)
    if value.get("type", "color") not in BACKGROUND_TYPES:
        raise vol.Invalid("tipo de fundo inválido")
    value.setdefault("type", "color")
    return value


def _unique_elements(elements: list[dict[str, Any]]) -> list[dict[str, Any]]:
    ids = [el["id"] for el in elements]
    if len(ids) != len(set(ids)):
        raise vol.Invalid("elementos com id repetido")
    return elements


LAYOUT_SCHEMA = vol.Schema(
    {
        vol.Required("id"): ident,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=80)),
        vol.Optional("width", default=1280): vol.All(
            vol.Coerce(int), vol.Range(min=200, max=7680)
        ),
        vol.Optional("height", default=800): vol.All(
            vol.Coerce(int), vol.Range(min=200, max=7680)
        ),
        vol.Optional("fit", default="contain"): vol.In(FIT_MODES),
        vol.Optional("background", default={"type": "color", "color": "#000000"}): (
            _background
        ),
        vol.Optional("elements", default=[]): vol.All(
            [ELEMENT_SCHEMA], vol.Length(max=MAX_ELEMENTS), _unique_elements
        ),
        vol.Optional("updated_at"): vol.Coerce(float),
    },
    extra=vol.REMOVE_EXTRA,
)

CONDITION_SCHEMA = vol.Schema(
    {
        vol.Required("entity_id"): vol.All(entity_id_str, vol.Length(min=3)),
        vol.Optional("operator", default="eq"): vol.In(OPERATORS),
        vol.Optional("state", default=""): short_str(255),
        vol.Optional("for", default=0): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=86400)
        ),
    },
    extra=vol.REMOVE_EXTRA,
)


def _days(value: Any) -> list[str]:
    if not isinstance(value, list):
        raise vol.Invalid("dias inválidos")
    days = []
    for day in value:
        if day not in DAYS:
            raise vol.Invalid(f"dia inválido: {day}")
        if day not in days:
            days.append(day)
    return [day for day in DAYS if day in days]


SCHEDULE_SCHEMA = vol.Schema(
    {
        vol.Optional("id", default=""): vol.Any("", ident),
        vol.Optional("name", default=""): short_str(80),
        vol.Optional("days", default=list(DAYS)): _days,
        vol.Required("start"): time_str,
        vol.Required("end"): time_str,
        vol.Optional("mode", default="allow"): vol.In(SCHEDULE_MODES),
        vol.Optional("layout_id", default=None): vol.Any(None, "", ident),
        vol.Optional("idle_timeout", default=None): vol.Any(
            None, vol.All(vol.Coerce(int), vol.Range(min=5, max=86400))
        ),
        vol.Optional("dim", default=None): vol.Any(
            None, vol.All(vol.Coerce(float), vol.Range(min=0, max=0.95))
        ),
    },
    extra=vol.REMOVE_EXTRA,
)

ACTIVATION_SCHEMA = vol.Schema(
    {
        vol.Optional("idle_enabled", default=True): bool,
        vol.Optional("idle_timeout", default=120): vol.All(
            vol.Coerce(int), vol.Range(min=5, max=86400)
        ),
        vol.Optional("schedule", default=[]): vol.All(
            [SCHEDULE_SCHEMA], vol.Length(max=MAX_SCHEDULE)
        ),
        vol.Optional("activate_when", default=[]): vol.All(
            [CONDITION_SCHEMA], vol.Length(max=MAX_CONDITIONS)
        ),
        vol.Optional("wake_when", default=[]): vol.All(
            [CONDITION_SCHEMA], vol.Length(max=MAX_CONDITIONS)
        ),
        vol.Optional("block_when", default=[]): vol.All(
            [CONDITION_SCHEMA], vol.Length(max=MAX_CONDITIONS)
        ),
        vol.Optional("touch_gesture", default="none"): vol.In(TOUCH_GESTURES),
        vol.Optional("touch_corner", default="top_right"): vol.In(CORNERS),
    },
    extra=vol.REMOVE_EXTRA,
)

BEHAVIOR_SCHEMA = vol.Schema(
    {
        vol.Optional("dismiss", default="tap"): vol.In(DISMISS_MODES),
        vol.Optional("transition_in", default="fade"): vol.In(TRANSITIONS),
        vol.Optional("transition_out", default="fade"): vol.In(TRANSITIONS),
        vol.Optional("duration_in", default=900): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=10000)
        ),
        vol.Optional("duration_out", default=250): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=5000)
        ),
        vol.Optional("return_path", default=""): path_str,
        vol.Optional("dim", default=0): vol.All(
            vol.Coerce(float), vol.Range(min=0, max=0.95)
        ),
        vol.Optional("burn_in_shift", default=True): bool,
        vol.Optional("wake_lock", default=False): bool,
        vol.Optional("screen_entity", default=""): entity_id_str,
        vol.Optional("screen_off_after", default=0): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=1440)
        ),
        vol.Optional("screen_on_wake", default=True): bool,
        vol.Optional("reload_hours", default=0): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=168)
        ),
        vol.Optional("excluded_paths", default=[]): vol.All([path_str], vol.Length(max=30)),
    },
    extra=vol.REMOVE_EXTRA,
)

DEVICE_INFO_SCHEMA = vol.Schema(
    {
        vol.Optional("user_agent", default=""): short_str(512),
        vol.Optional("screen_width", default=0): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=20000)
        ),
        vol.Optional("screen_height", default=0): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=20000)
        ),
        vol.Optional("pixel_ratio", default=1): vol.All(
            vol.Coerce(float), vol.Range(min=0.1, max=10)
        ),
        vol.Optional("browser_mod_id", default=""): short_str(128),
        vol.Optional("language", default=""): short_str(32),
        vol.Optional("version", default=""): short_str(32),
    },
    extra=vol.REMOVE_EXTRA,
)

# Campos que o editor pode alterar num dispositivo.
DEVICE_UPDATE_SCHEMA = vol.Schema(
    {
        vol.Optional("name"): vol.All(str, vol.Length(min=1, max=80)),
        vol.Optional("registered"): bool,
        vol.Optional("enabled"): bool,
        vol.Optional("layout_id"): vol.Any(None, "", ident),
        vol.Optional("activation"): ACTIVATION_SCHEMA,
        vol.Optional("behavior"): BEHAVIOR_SCHEMA,
    },
    extra=vol.REMOVE_EXTRA,
)

SETTINGS_SCHEMA = vol.Schema(
    {
        vol.Optional("auto_register", default=False): bool,
        vol.Optional("default_layout_id", default=None): vol.Any(None, "", ident),
        vol.Optional("excluded_paths", default=list(DEFAULT_EXCLUDED_PATHS)): vol.All(
            [path_str], vol.Length(max=30)
        ),
    },
    extra=vol.REMOVE_EXTRA,
)


def default_activation() -> dict[str, Any]:
    """Regras de ativação de um tablet recém-criado."""
    return ACTIVATION_SCHEMA({})


def default_behavior() -> dict[str, Any]:
    """Comportamento padrão de um tablet recém-criado."""
    return BEHAVIOR_SCHEMA({})


def default_settings() -> dict[str, Any]:
    """Configurações globais padrão."""
    return SETTINGS_SCHEMA({})


def new_device(device_id: str, name: str, now: float) -> dict[str, Any]:
    """Cria o registro de um navegador recém-detectado."""
    return {
        "id": device_id,
        "name": name,
        "registered": False,
        "enabled": True,
        "layout_id": None,
        "activation": default_activation(),
        "behavior": default_behavior(),
        "info": DEVICE_INFO_SCHEMA({}),
        "created_at": now,
        "last_seen": now,
    }


def default_layout(
    layout_id: str | None = None,
    name: str = "Relógio e clima",
    weather_entity: str | None = None,
) -> dict[str, Any]:
    """Tela inicial criada na primeira instalação."""
    elements: list[dict[str, Any]] = [
        {
            "id": new_id("el_"),
            "type": "clock",
            "name": "Relógio",
            "x": 80,
            "y": 440,
            "w": 640,
            "h": 210,
            "style": {
                "color": "#ffffff",
                "font_family": "system-ui",
                "font_size": 150,
                "font_weight": 200,
                "text_align": "left",
                "shadow": True,
                "auto_fit": True,
            },
            "props": {"format": "24h", "show_seconds": False, "style": "digital"},
        },
        {
            "id": new_id("el_"),
            "type": "clock",
            "name": "Data",
            "x": 88,
            "y": 660,
            "w": 560,
            "h": 48,
            "style": {
                "color": "#ffffffcc",
                "font_family": "system-ui",
                "font_size": 34,
                "font_weight": 400,
                "text_align": "left",
                "shadow": True,
                "auto_fit": True,
            },
            "props": {"style": "date", "date_format": "long"},
        },
    ]
    if weather_entity:
        elements.append(
            {
                "id": new_id("el_"),
                "type": "weather",
                "name": "Clima",
                "x": 860,
                "y": 520,
                "w": 340,
                "h": 200,
                "style": {
                    "color": "#ffffff",
                    "font_family": "system-ui",
                    "font_size": 64,
                    "font_weight": 300,
                    "text_align": "right",
                    "shadow": True,
                    "auto_fit": True,
                },
                "props": {
                    "entity": weather_entity,
                    "icon_style": "animated",
                    "show_forecast": True,
                    "days": 3,
                },
            }
        )
    return LAYOUT_SCHEMA(
        {
            "id": layout_id or new_id("lay_"),
            "name": name,
            "width": 1280,
            "height": 800,
            "fit": "contain",
            "background": {
                "type": "gradient",
                "color": "#0b1020",
                "gradient": {
                    "from": "#0f2027",
                    "via": "#203a43",
                    "to": "#2c5364",
                    "angle": 135,
                },
                "dim": 0,
                "blur": 0,
            },
            "elements": elements,
        }
    )


def validate_layout(layout: Any) -> dict[str, Any]:
    """Valida uma tela vinda do editor."""
    return LAYOUT_SCHEMA(copy.deepcopy(layout))


def validate_device_update(changes: Any) -> dict[str, Any]:
    """Valida alterações de um tablet vindas do editor."""
    validated = DEVICE_UPDATE_SCHEMA(copy.deepcopy(changes))
    schedule = validated.get("activation", {}).get("schedule", [])
    for window in schedule:
        if not window.get("id"):
            window["id"] = new_id("win_")
    return validated


def validate_settings(settings: Any) -> dict[str, Any]:
    """Valida as configurações globais."""
    return SETTINGS_SCHEMA(copy.deepcopy(settings))


def validate_device_info(info: Any) -> dict[str, Any]:
    """Valida o que o navegador informa sobre si mesmo."""
    return DEVICE_INFO_SCHEMA(copy.deepcopy(info or {}))
