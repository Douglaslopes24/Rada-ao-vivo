"""Prévia em texto (markdown) mostrada nas telas de configuração."""

from __future__ import annotations

from datetime import datetime, timedelta
import random

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from .const import START_SUNSET, WEEKDAY_SHORT_PT, WEEKDAYS
from .planner import PlanEvent, Settings, build_plan, compute_window
from .simulator import dimmable_getter, friendly_name, hhmm, sunset_getter

WEEKDAY_LONG_PT = [
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sábado",
    "domingo",
]
TIMELINE_WIDTH = 40
NAME_WIDTH = 12
MAX_ROWS = 18


def _shade(brightness: int | None) -> str:
    if brightness is None or brightness >= 90:
        return "█"
    if brightness >= 70:
        return "▓"
    if brightness >= 45:
        return "▒"
    return "░"


def _bar(brightness: int | None) -> str:
    if brightness is None:
        return "liga/desliga"
    filled = max(1, round(brightness / 20))
    return f"{'▰' * filled}{'▱' * (5 - filled)} {brightness}%"


def _short(name: str, width: int = NAME_WIDTH) -> str:
    # Sem "…": em algumas fontes ele é mais estreito e desalinha as colunas.
    return name[:width]


def _duration(delta: timedelta) -> str:
    minutes = int(delta.total_seconds() // 60)
    if minutes < 60:
        return f"{minutes} min"
    hours, rest = divmod(minutes, 60)
    return f"{hours} h {rest:02d}" if rest else f"{hours} h"


def describe_days(settings: Settings) -> str:
    if len(settings.days) == 7:
        return "todos os dias"
    if not settings.days:
        return "nenhum dia"
    return ", ".join(WEEKDAY_SHORT_PT[WEEKDAYS.index(d)] for d in settings.days)


def describe_schedule(settings: Settings) -> str:
    end = settings.end_time.strftime("%H:%M")
    if settings.start_mode == START_SUNSET:
        off = settings.sunset_offset
        sign = "+" if off >= 0 else "−"
        start = f"pôr do sol {sign} {abs(off)} min" if off else "pôr do sol"
    else:
        start = settings.start_time.strftime("%H:%M")
    return f"{start} → {end}, {describe_days(settings)}"


def _timeline(
    hass: HomeAssistant,
    settings: Settings,
    window: tuple[datetime, datetime],
    plan: list[PlanEvent],
) -> str:
    start, end = window
    total = (end - start).total_seconds()
    width = TIMELINE_WIDTH

    def col(when: datetime) -> int:
        return min(width - 1, max(0, int((when - start).total_seconds() / total * width)))

    header = [" "] * width
    hour = dt_util.as_local(start).replace(minute=0, second=0, microsecond=0)
    if hour < start:
        hour += timedelta(hours=1)
    last = -3
    while hour <= end:
        c = col(hour)
        label = f"{hour.hour}h"
        if c - last >= len(label) + 1 and c + len(label) <= width:
            header[c : c + len(label)] = list(label)
            last = c
        hour += timedelta(hours=1)
    lines = [" " * (NAME_WIDTH + 1) + "".join(header).rstrip()]

    for light in settings.lights:
        row = ["·"] * width
        for ev in plan:
            if ev.entity_id != light or ev.end is None:
                continue
            for c in range(col(ev.start), max(col(ev.start) + 1, col(ev.end))):
                row[c] = _shade(ev.brightness)
        name = _short(friendly_name(hass, light)).ljust(NAME_WIDTH)
        lines.append(f"{name} {''.join(row)}")

    sounds = [ev for ev in plan if ev.kind == "sound"]
    if sounds:
        row = [" "] * width
        for ev in sounds:
            row[col(ev.start)] = "♪"
        lines.append(f"{'Sons'.ljust(NAME_WIDTH)} {''.join(row).rstrip()}")
    return "\n".join(lines)


def render_preview(
    hass: HomeAssistant,
    settings: Settings,
    *,
    now: datetime | None = None,
    rng: random.Random | None = None,
) -> str:
    """Sorteia um exemplo de noite e descreve em markdown."""
    now = now or dt_util.now()
    window = compute_window(now, settings, sunset_getter(hass))
    if window is None:
        return "⚠️ Nenhum dia da semana marcado: o simulador nunca vai rodar."
    plan = build_plan(
        settings, window, rng or random.Random(), dimmable=dimmable_getter(hass)
    )
    start, end = window
    local_start = dt_util.as_local(start)
    day = f"{WEEKDAY_LONG_PT[local_start.weekday()]} {local_start:%d/%m}"
    lights = [e for e in plan if e.kind == "light"]
    sounds = [e for e in plan if e.kind == "sound"]

    title = "Exemplo desta noite" if start <= now else "Exemplo da próxima noite"
    lit_minutes = sum(((e.end or e.start) - e.start).total_seconds() for e in lights) / 60
    parts = [
        f"**🌙 {title}: {day}, {hhmm(start)} → {hhmm(end)}**"
        f" ({_duration(end - start)})",
        "",
        f"💡 {len(lights)} vezes acendendo luzes · 🔊 {len(sounds)} sons · "
        f"⏱️ {_duration(timedelta(minutes=lit_minutes))} de luz acesa no total",
        "",
        "```",
        _timeline(hass, settings, window, plan),
        "```",
        "_░ fraca · ▒ média · ▓ forte · █ máxima · ♪ som_",
        "",
        "| Hora | O que acontece | Brilho |",
        "|:--|:--|:--|",
    ]
    for ev in plan[:MAX_ROWS]:
        name = friendly_name(hass, ev.entity_id).replace("|", "/")
        if ev.kind == "light" and ev.end:
            what = (
                f"💡 **{name}** acende por {_duration(ev.end - ev.start)}"
                f" (apaga {hhmm(ev.end)})"
            )
            parts.append(f"| {hhmm(ev.start)} | {what} | {_bar(ev.brightness)} |")
        else:
            parts.append(
                f"| {hhmm(ev.start)} | 🔊 **{name}** toca {ev.sound_label} | — |"
            )
    if len(plan) > MAX_ROWS:
        parts.append(f"| … | e mais {len(plan) - MAX_ROWS} ações até {hhmm(end)} | |")
    if not settings.sounds_enabled:
        parts += ["", "🔇 Sons desligados (nenhuma caixa de som ou nenhum som escolhido)."]
    parts += [
        "",
        "_Cada noite é sorteada de novo, sempre dentro dessas regras. "
        "O card mostra o plano real da noite assim que você ativar._",
    ]
    return "\n".join(parts)
