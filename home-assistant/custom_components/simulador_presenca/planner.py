"""Sorteio do plano da noite.

Este módulo não fala com o Home Assistant: recebe as configurações e devolve
uma lista de eventos com horário, luz, brilho e som. Por isso ele serve tanto
para o simulador de verdade quanto para a prévia mostrada na configuração.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable, Mapping
from dataclasses import dataclass, field, fields, replace
from datetime import date, datetime, time, timedelta
import hashlib
import json
import random
from typing import Any
from urllib.parse import unquote, urlparse
import uuid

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
    DEFAULTS,
    EV_ACTIVE,
    EV_PENDING,
    EVENT_LIGHT,
    EVENT_SOUND,
    START_SUNSET,
    WEEKDAYS,
)

SOUND_BUILTIN = "builtin"  # arquivo que vem com a integração
SOUND_URL = "url"  # URL, caminho do HA (/local/...) ou media-source://
SOUND_TTS = "tts"  # frase falada por um serviço de voz

# Uma luz não é acesa por menos que isso (fica estranho piscar).
MIN_LIGHT_DURATION = timedelta(minutes=2)
# Folga entre dois sons para não parecer alarme.
MIN_SOUND_SPACING = timedelta(minutes=12)
# Opções que não mudam o sorteio (só como ele é executado).
_NOT_IN_PLAN = {"transition", "turn_off_at_end", "volume", "sound_max_seconds"}


def _parse_time(value: Any, fallback: str) -> time:
    if isinstance(value, time):
        return value
    for candidate in (value, fallback):
        if not candidate:
            continue
        parts = [int(p) for p in str(candidate).split(":")]
        while len(parts) < 3:
            parts.append(0)
        return time(parts[0], parts[1], parts[2])
    return time(0, 0)


def _lines(value: Any) -> tuple[str, ...]:
    if not value:
        return ()
    items = value.splitlines() if isinstance(value, str) else list(value)
    return tuple(s.strip() for s in items if s and s.strip())


@dataclass(frozen=True, slots=True)
class SoundSource:
    """Algo que pode tocar na caixa de som."""

    kind: str  # SOUND_BUILTIN | SOUND_URL | SOUND_TTS
    content: str  # nome do arquivo, URL ou frase
    label: str


@dataclass(frozen=True, slots=True)
class Settings:
    """Configuração já validada e com valores padrão."""

    lights: tuple[str, ...]
    start_mode: str
    start_time: time
    sunset_offset: int
    end_time: time
    days: tuple[str, ...]
    brightness_min: int
    brightness_max: int
    on_min: int
    on_max: int
    gap_min: int
    gap_max: int
    max_simultaneous: int
    transition: int
    turn_off_at_end: bool
    media_players: tuple[str, ...]
    sounds: tuple[str, ...]
    custom_sounds: tuple[str, ...]
    tts_entity: str | None
    tts_messages: tuple[str, ...]
    volume: int
    sounds_min: int
    sounds_max: int
    sound_max_seconds: int

    @classmethod
    def from_options(cls, options: Mapping[str, Any]) -> Settings:
        """Lê as opções da entrada de configuração."""
        o = {**DEFAULTS, **{k: v for k, v in options.items() if v is not None}}

        def num(key: str) -> int:
            return int(round(float(o[key])))

        b_min, b_max = sorted((num(CONF_BRIGHTNESS_MIN), num(CONF_BRIGHTNESS_MAX)))
        on_min, on_max = sorted((max(1, num(CONF_ON_MIN)), max(1, num(CONF_ON_MAX))))
        gap_min, gap_max = sorted((max(1, num(CONF_GAP_MIN)), max(1, num(CONF_GAP_MAX))))
        s_min, s_max = sorted((max(0, num(CONF_SOUNDS_MIN)), max(0, num(CONF_SOUNDS_MAX))))
        return cls(
            lights=tuple(o[CONF_LIGHTS] or ()),
            start_mode=o[CONF_START_MODE],
            start_time=_parse_time(o[CONF_START_TIME], DEFAULTS[CONF_START_TIME]),
            sunset_offset=num(CONF_SUNSET_OFFSET),
            end_time=_parse_time(o[CONF_END_TIME], DEFAULTS[CONF_END_TIME]),
            days=tuple(d for d in WEEKDAYS if d in (o[CONF_DAYS] or ())),
            brightness_min=max(1, min(100, b_min)),
            brightness_max=max(1, min(100, b_max)),
            on_min=on_min,
            on_max=on_max,
            gap_min=gap_min,
            gap_max=gap_max,
            max_simultaneous=max(1, num(CONF_MAX_SIMULTANEOUS)),
            transition=max(0, num(CONF_TRANSITION)),
            turn_off_at_end=bool(o[CONF_TURN_OFF_AT_END]),
            media_players=tuple(o[CONF_MEDIA_PLAYERS] or ()),
            sounds=tuple(s for s in (o[CONF_SOUNDS] or ()) if s in BUILTIN_SOUNDS),
            custom_sounds=_lines(o[CONF_CUSTOM_SOUNDS]),
            tts_entity=o.get(CONF_TTS_ENTITY) or None,
            tts_messages=_lines(o[CONF_TTS_MESSAGES]),
            volume=max(0, min(100, num(CONF_VOLUME))),
            sounds_min=s_min,
            sounds_max=s_max,
            sound_max_seconds=max(0, num(CONF_SOUND_MAX_SECONDS)),
        )

    def sound_sources(self) -> list[SoundSource]:
        """Lista de tudo que pode tocar, na ordem da configuração."""
        sources = [
            SoundSource(SOUND_BUILTIN, BUILTIN_SOUNDS[key][0], BUILTIN_SOUNDS[key][1])
            for key in self.sounds
        ]
        for url in self.custom_sounds:
            name = unquote(urlparse(url).path.rsplit("/", 1)[-1]) or url
            sources.append(SoundSource(SOUND_URL, url, name))
        if self.tts_entity:
            sources.extend(
                SoundSource(SOUND_TTS, msg, f"Fala: “{msg}”") for msg in self.tts_messages
            )
        return sources

    @property
    def sounds_enabled(self) -> bool:
        return bool(self.media_players and self.sound_sources() and self.sounds_max > 0)

    def fingerprint(self) -> str:
        """Muda quando algo que afeta o plano muda."""
        relevant = {
            f.name: getattr(self, f.name)
            for f in fields(self)
            if f.name not in _NOT_IN_PLAN
        }
        raw = json.dumps(relevant, sort_keys=True, default=str)
        return hashlib.sha1(raw.encode()).hexdigest()[:12]


@dataclass(slots=True)
class PlanEvent:
    """Uma ação do plano: acender uma luz por um tempo ou tocar um som."""

    kind: str
    entity_id: str
    start: datetime
    end: datetime | None = None
    brightness: int | None = None
    sound_kind: str | None = None
    sound_content: str | None = None
    sound_label: str | None = None
    status: str = EV_PENDING
    note: str | None = None
    id: str = field(default_factory=lambda: uuid.uuid4().hex[:8])

    def as_dict(self) -> dict[str, Any]:
        data: dict[str, Any] = {
            "id": self.id,
            "type": self.kind,
            "entity_id": self.entity_id,
            "start": self.start.isoformat(),
            "end": self.end.isoformat() if self.end else None,
            "status": self.status,
        }
        if self.kind == EVENT_LIGHT:
            data["brightness"] = self.brightness
        else:
            data["sound"] = self.sound_label
            data["sound_kind"] = self.sound_kind
        if self.note:
            data["note"] = self.note
        return data

    def to_store(self) -> dict[str, Any]:
        data = self.as_dict()
        data["sound_content"] = self.sound_content
        return data

    @classmethod
    def from_store(cls, data: Mapping[str, Any]) -> PlanEvent:
        return cls(
            id=data["id"],
            kind=data["type"],
            entity_id=data["entity_id"],
            start=datetime.fromisoformat(data["start"]),
            end=datetime.fromisoformat(data["end"]) if data.get("end") else None,
            brightness=data.get("brightness"),
            sound_kind=data.get("sound_kind"),
            sound_content=data.get("sound_content"),
            sound_label=data.get("sound"),
            status=data.get("status", EV_PENDING),
            note=data.get("note"),
        )


def compute_window(
    now: datetime,
    settings: Settings,
    sunset_for: Callable[[date], datetime | None] | None = None,
) -> tuple[datetime, datetime] | None:
    """Janela em andamento ou a próxima, em horário local.

    Janelas que passam da meia-noite (ex.: 19:00 → 01:00) pertencem ao dia em
    que começam; é esse dia que precisa estar marcado em "dias da semana".
    """
    if not settings.days:
        return None
    tz = now.tzinfo
    for offset in range(-1, 9):
        day = now.date() + timedelta(days=offset)
        if WEEKDAYS[day.weekday()] not in settings.days:
            continue
        start = None
        if settings.start_mode == START_SUNSET and sunset_for is not None:
            sunset = sunset_for(day)
            if sunset is not None:
                start = sunset.astimezone(tz) + timedelta(minutes=settings.sunset_offset)
                start = start.replace(second=0, microsecond=0)
        if start is None:
            start = datetime.combine(day, settings.start_time, tzinfo=tz)
        end = datetime.combine(day, settings.end_time, tzinfo=tz)
        if end <= start:
            end += timedelta(days=1)
        if end > now:
            return start, end
    return None


def _minutes(rng: random.Random, low: float, high: float) -> timedelta:
    return timedelta(seconds=int(rng.uniform(low, high) * 60))


def _round_brightness(value: float, low: int, high: int) -> int:
    rounded = int(round(value / 5.0) * 5)
    return max(low, min(high, max(1, rounded)))


def build_plan(
    settings: Settings,
    window: tuple[datetime, datetime],
    rng: random.Random | None = None,
    *,
    not_before: datetime | None = None,
    keep: Iterable[PlanEvent] = (),
    dimmable: Callable[[str], bool] | None = None,
) -> list[PlanEvent]:
    """Sorteia a noite inteira.

    `not_before` corta o começo (quando o simulador é ligado no meio da janela).
    `keep` são eventos que já estão acontecendo e continuam no plano novo.
    `dimmable` diz se a luz aceita brilho; tomadas (switch.*) nunca aceitam.
    """
    rng = rng or random.Random()
    w_start, w_end = window
    begin = max(w_start, not_before) if not_before else w_start
    kept = [e for e in keep]
    events: list[PlanEvent] = list(kept)

    lights = list(dict.fromkeys(settings.lights))
    if lights and w_end - begin > MIN_LIGHT_DURATION:
        uses = {light: 0 for light in lights}
        busy_until = {light: begin for light in lights}
        for ev in kept:
            if ev.kind == EVENT_LIGHT and ev.entity_id in busy_until and ev.end:
                busy_until[ev.entity_id] = ev.end + _minutes(rng, 2, 6)
                uses[ev.entity_id] += 1

        # A primeira luz acende logo: casa com gente não fica escura no começo.
        t = begin + _minutes(rng, 0.5, min(4.0, settings.gap_max / 2 + 0.5))
        guard = 0
        while t < w_end - MIN_LIGHT_DURATION and guard < 2000:
            guard += 1
            on_now = [
                e
                for e in events
                if e.kind == EVENT_LIGHT and e.end and e.start <= t < e.end
            ]
            if len(on_now) >= settings.max_simultaneous:
                t = min(e.end for e in on_now) + _minutes(rng, 0.5, 4)
                continue
            free = [light for light in lights if busy_until[light] <= t]
            if not free:
                t = min(busy_until.values()) + _minutes(rng, 0.5, 3)
                continue
            weights = [1.0 / (1 + uses[light]) ** 1.5 for light in free]
            light = rng.choices(free, weights=weights, k=1)[0]
            end = min(t + _minutes(rng, settings.on_min, settings.on_max), w_end)
            if end - t < MIN_LIGHT_DURATION:
                break
            brightness = _round_brightness(
                rng.uniform(settings.brightness_min, settings.brightness_max),
                settings.brightness_min,
                settings.brightness_max,
            )
            if not light.startswith("light.") or (dimmable and not dimmable(light)):
                brightness = None
            events.append(
                PlanEvent(
                    kind=EVENT_LIGHT,
                    entity_id=light,
                    start=t.replace(microsecond=0),
                    end=end.replace(microsecond=0),
                    brightness=brightness,
                )
            )
            uses[light] += 1
            busy_until[light] = end + _minutes(rng, 2, 8)
            t = t + _minutes(rng, settings.gap_min, settings.gap_max)

    if settings.sounds_enabled:
        sources = settings.sound_sources()
        count = rng.randint(settings.sounds_min, settings.sounds_max)
        lo = begin + timedelta(minutes=8)
        hi = w_end - timedelta(minutes=8)
        chosen: list[datetime] = [
            e.start for e in kept if e.kind == EVENT_SOUND
        ]
        tries = 0
        while count > 0 and hi > lo and tries < 400:
            tries += 1
            candidate = lo + (hi - lo) * rng.random()
            if all(abs(candidate - c) >= MIN_SOUND_SPACING for c in chosen):
                chosen.append(candidate)
                source = rng.choice(sources)
                events.append(
                    PlanEvent(
                        kind=EVENT_SOUND,
                        entity_id=rng.choice(settings.media_players),
                        start=candidate.replace(microsecond=0),
                        sound_kind=source.kind,
                        sound_content=source.content,
                        sound_label=source.label,
                    )
                )
                count -= 1

    events.sort(key=lambda e: (e.start, e.kind))
    return events


def trim_plan(
    plan: list[PlanEvent], now: datetime, rng: random.Random | None = None
) -> list[PlanEvent]:
    """Ajusta um plano que começou antes de `now`.

    - O que já aconteceu (feito, pulado, aceso agora) continua, para o histórico.
    - Luz que já deveria estar acesa acende em segundos e apaga no horário certo.
    - Som que ficou para trás sai do plano.
    """
    rng = rng or random.Random()
    out: list[PlanEvent] = []
    for ev in plan:
        if ev.status != EV_PENDING or ev.start >= now:
            out.append(ev)
            continue
        if ev.kind == EVENT_LIGHT and ev.end and ev.end - now >= MIN_LIGHT_DURATION:
            out.append(
                replace(ev, start=(now + timedelta(seconds=rng.randint(5, 40))).replace(microsecond=0))
            )
    out.sort(key=lambda e: (e.start, e.kind))
    return out


def next_action(plan: Iterable[PlanEvent], now: datetime) -> tuple[datetime, str, PlanEvent] | None:
    """Próxima coisa que vai acontecer: ("on" | "off" | "sound")."""
    best: tuple[datetime, str, PlanEvent] | None = None
    for ev in plan:
        if ev.status == EV_PENDING:
            when, what = ev.start, ("on" if ev.kind == EVENT_LIGHT else "sound")
        elif ev.status == EV_ACTIVE and ev.end:
            when, what = ev.end, "off"
        else:
            continue
        if when < now - timedelta(minutes=1):
            continue
        if best is None or when < best[0]:
            best = (when, what, ev)
    return best
