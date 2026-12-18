"""Sorteio da noite e cálculo do horário."""

from datetime import date, datetime, timedelta
import random
from zoneinfo import ZoneInfo

from custom_components.simulador_presenca.const import (
    CONF_DAYS,
    CONF_END_TIME,
    CONF_LIGHTS,
    CONF_MAX_SIMULTANEOUS,
    CONF_MEDIA_PLAYERS,
    CONF_SOUNDS_MAX,
    CONF_SOUNDS_MIN,
    CONF_START_MODE,
    CONF_START_TIME,
    CONF_SUNSET_OFFSET,
    CONF_TTS_ENTITY,
    CONF_TTS_MESSAGES,
    EV_ACTIVE,
    EV_DONE,
    START_SUNSET,
)
from custom_components.simulador_presenca.planner import (
    SOUND_BUILTIN,
    SOUND_TTS,
    Settings,
    build_plan,
    compute_window,
    next_action,
    trim_plan,
)

TZ = ZoneInfo("America/Sao_Paulo")
LIGHTS = ["light.sala", "light.cozinha", "light.quarto", "switch.abajur"]


def at(y, mo, d, h, mi=0):
    return datetime(y, mo, d, h, mi, tzinfo=TZ)


def settings(**over):
    return Settings.from_options({CONF_LIGHTS: LIGHTS, **over})


def test_window_today_and_next_day():
    s = settings()
    # Antes do horário: janela de hoje.
    assert compute_window(at(2026, 12, 18, 12), s) == (
        at(2026, 12, 18, 18, 30),
        at(2026, 12, 18, 23, 30),
    )
    # Depois do fim: janela de amanhã.
    assert compute_window(at(2026, 12, 18, 23, 45), s)[0] == at(2026, 12, 19, 18, 30)


def test_window_crossing_midnight_belongs_to_start_day():
    s = settings(**{CONF_START_TIME: "20:00:00", CONF_END_TIME: "01:30:00"})
    start, end = compute_window(at(2026, 12, 19, 0, 30), s)
    assert start == at(2026, 12, 18, 20)
    assert end == at(2026, 12, 19, 1, 30)


def test_window_respects_weekdays():
    # 18/12/2026 é sexta. Só sábado marcado.
    s = settings(**{CONF_DAYS: ["sat"]})
    start, _ = compute_window(at(2026, 12, 18, 10), s)
    assert start.date() == date(2026, 12, 19)
    assert compute_window(at(2026, 12, 18, 10), settings(**{CONF_DAYS: []})) is None


def test_window_sunset_with_offset():
    s = settings(**{CONF_START_MODE: START_SUNSET, CONF_SUNSET_OFFSET: 20})

    def sunset(day):
        return datetime.combine(day, datetime.min.time(), tzinfo=TZ) + timedelta(
            hours=18, minutes=47
        )

    start, end = compute_window(at(2026, 12, 18, 9), s, sunset)
    assert start == at(2026, 12, 18, 19, 7)
    assert end == at(2026, 12, 18, 23, 30)


def test_plan_respects_rules():
    s = settings(**{CONF_MAX_SIMULTANEOUS: 2})
    window = (at(2026, 12, 18, 18, 30), at(2026, 12, 18, 23, 30))
    for seed in range(40):
        plan = build_plan(s, window, random.Random(seed))
        lights = [e for e in plan if e.kind == "light"]
        assert len(lights) >= 5
        assert {e.entity_id for e in lights} <= set(LIGHTS)
        for e in lights:
            assert window[0] <= e.start < e.end <= window[1]
            if e.entity_id.startswith("switch."):
                assert e.brightness is None  # tomada só liga e desliga
            else:
                assert s.brightness_min <= e.brightness <= s.brightness_max
            assert e.end - e.start <= timedelta(minutes=s.on_max)
        # Nunca mais que 2 acesas ao mesmo tempo, nem a mesma luz duas vezes.
        for e in lights:
            overlapping = [o for o in lights if o.start <= e.start < o.end]
            assert len(overlapping) <= 2
            assert len([o for o in overlapping if o.entity_id == e.entity_id]) == 1
        # Todas as luzes participam ao longo da noite.
        assert {e.entity_id for e in lights} == set(LIGHTS)


def test_sounds_only_with_speakers():
    window = (at(2026, 12, 18, 18, 30), at(2026, 12, 18, 23, 30))
    assert not [e for e in build_plan(settings(), window) if e.kind == "sound"]

    s = settings(
        **{
            CONF_MEDIA_PLAYERS: ["media_player.sala"],
            CONF_SOUNDS_MIN: 3,
            CONF_SOUNDS_MAX: 3,
            CONF_TTS_ENTITY: "tts.google",
            CONF_TTS_MESSAGES: "Já vou!\nQuem é?",
        }
    )
    kinds = set()
    for seed in range(20):
        sounds = [e for e in build_plan(s, window, random.Random(seed)) if e.kind == "sound"]
        assert len(sounds) == 3
        starts = sorted(e.start for e in sounds)
        assert all(b - a >= timedelta(minutes=12) for a, b in zip(starts, starts[1:], strict=False))
        kinds |= {e.sound_kind for e in sounds}
    assert kinds == {SOUND_BUILTIN, SOUND_TTS}


def test_not_before_and_trim():
    s = settings()
    window = (at(2026, 12, 18, 18, 30), at(2026, 12, 18, 23, 30))
    now = at(2026, 12, 18, 21)
    late = build_plan(s, window, random.Random(1), not_before=now)
    assert all(e.start >= now for e in late)

    full = build_plan(s, window, random.Random(2))
    trimmed = trim_plan(full, now, random.Random(3))
    assert all(e.start >= now for e in trimmed)
    # Luz que já deveria estar acesa às 21h acende em segundos.
    should_be_on = [e for e in full if e.start < now and e.end - now >= timedelta(minutes=2)]
    assert len([e for e in trimmed if e.start < now + timedelta(minutes=1)]) == len(should_be_on)


def test_regenerate_keeps_active_lights():
    s = settings(**{CONF_MAX_SIMULTANEOUS: 1})
    window = (at(2026, 12, 18, 18, 30), at(2026, 12, 18, 23, 30))
    now = at(2026, 12, 18, 20)
    active = build_plan(s, window, random.Random(5), not_before=now)[0]
    active.status = EV_ACTIVE
    plan = build_plan(s, window, random.Random(6), not_before=now, keep=[active])
    assert plan[0] is active
    # Com no máximo 1 luz, a próxima só acende depois que essa apagar.
    assert all(e.start >= active.end for e in plan[1:] if e.kind == "light")


def test_next_action_prefers_turning_off():
    s = settings()
    window = (at(2026, 12, 18, 18, 30), at(2026, 12, 18, 23, 30))
    plan = build_plan(s, window, random.Random(9))
    first = plan[0]
    first.status = EV_ACTIVE
    when, what, ev = next_action(plan, first.start)
    assert ev is first or when <= first.end
    first.status = EV_DONE
    assert next_action(plan, first.start)[2] is not first


def test_store_roundtrip():
    s = settings(**{CONF_MEDIA_PLAYERS: ["media_player.sala"]})
    window = (at(2026, 12, 18, 18, 30), at(2026, 12, 18, 23, 30))
    from custom_components.simulador_presenca.planner import PlanEvent

    for e in build_plan(s, window, random.Random(1)):
        again = PlanEvent.from_store(e.to_store())
        assert again == e


def test_brightness_only_for_dimmable_lights():
    window = (at(2026, 12, 18, 18, 30), at(2026, 12, 18, 23, 30))
    plan = build_plan(
        settings(),
        window,
        random.Random(1),
        dimmable=lambda entity_id: entity_id != "light.quarto",
    )
    for e in plan:
        if e.entity_id in ("switch.abajur", "light.quarto"):
            assert e.brightness is None
        else:
            assert e.brightness is not None
