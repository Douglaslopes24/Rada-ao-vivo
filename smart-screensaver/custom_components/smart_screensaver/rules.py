"""Motor de regras: janelas de horário e condições de entidades.

Funções puras, sem dependência do Home Assistant em execução, para que
possam ser testadas isoladamente. O gerenciador (manager.py) chama
`compute_context` sempre que o relógio, uma entidade observada ou a
configuração mudam, e envia o resultado ao tablet.

Semântica das janelas de horário:

* ``allow`` – o descanso por inatividade só acontece dentro destas janelas
  (se não houver nenhuma janela ``allow``, ele pode acontecer a qualquer hora);
* ``force`` – o descanso entra assim que a janela começa e volta depois de
  ``idle_timeout`` segundos sem toque (modo noturno, por exemplo);
* ``block`` – o painel fica visível: nada ativa o descanso e, no início da
  janela, um descanso em andamento é encerrado.

Prioridade quando janelas se sobrepõem: block > force > allow.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Any

from .model import DAYS

MODE_PRIORITY = {"block": 3, "force": 2, "allow": 1}


def _minutes(value: str) -> int:
    hours, minutes = value.split(":")
    return int(hours) * 60 + int(minutes)


def window_active(window: dict[str, Any], now: datetime) -> bool:
    """Indica se a janela de horário está valendo neste instante.

    Janelas que atravessam a meia-noite (ex.: 22:00 às 06:00) pertencem ao
    dia em que começam: segunda 22:00 vai até terça 06:00.
    """
    start = _minutes(window["start"])
    end = _minutes(window["end"])
    current = now.hour * 60 + now.minute
    days = window.get("days") or list(DAYS)
    today = DAYS[now.weekday()]
    yesterday = DAYS[(now.weekday() - 1) % 7]

    if start == end:
        return today in days
    if start < end:
        return today in days and start <= current < end
    return (today in days and current >= start) or (yesterday in days and current < end)


@dataclass
class ScheduleResult:
    """Resultado da avaliação das janelas de horário."""

    has_allow_windows: bool = False
    allow: bool = False
    force: bool = False
    block: bool = False
    windows: list[dict[str, Any]] = field(default_factory=list)

    @property
    def top_window(self) -> dict[str, Any] | None:
        """Janela de maior prioridade ativa agora."""
        if not self.windows:
            return None
        return max(self.windows, key=lambda w: MODE_PRIORITY[w.get("mode", "allow")])

    def first_with(self, key: str) -> Any:
        """Primeiro valor não vazio de `key`, respeitando a prioridade."""
        for window in sorted(
            self.windows,
            key=lambda w: MODE_PRIORITY[w.get("mode", "allow")],
            reverse=True,
        ):
            value = window.get(key)
            if value not in (None, ""):
                return value
        return None


def evaluate_schedule(schedule: list[dict[str, Any]], now: datetime) -> ScheduleResult:
    """Avalia todas as janelas de horário de um tablet."""
    result = ScheduleResult()
    for window in schedule:
        mode = window.get("mode", "allow")
        if mode == "allow":
            result.has_allow_windows = True
        if not window_active(window, now):
            continue
        result.windows.append(window)
        if mode == "allow":
            result.allow = True
        elif mode == "force":
            result.force = True
        elif mode == "block":
            result.block = True
    return result


def _as_float(value: Any) -> float | None:
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def condition_matches(condition: dict[str, Any], state: str | None) -> bool:
    """Compara o estado atual de uma entidade com a condição configurada.

    O tempo mínimo (``for``) é tratado pelo gerenciador, não aqui.
    """
    if state is None or state in ("unavailable", "unknown"):
        return False
    operator = condition.get("operator", "eq")
    expected = str(condition.get("state", ""))
    if operator == "eq":
        return state.casefold() == expected.casefold()
    if operator == "ne":
        return state.casefold() != expected.casefold()
    current = _as_float(state)
    target = _as_float(expected)
    if current is None or target is None:
        return False
    if operator == "lt":
        return current < target
    if operator == "gt":
        return current > target
    return False


def resolve_layout_id(candidates: list[str | None], layouts: dict[str, Any]) -> str | None:
    """Primeira tela existente da lista; senão, a primeira tela cadastrada."""
    for candidate in candidates:
        if candidate and candidate in layouts:
            return candidate
    if layouts:
        return next(iter(layouts))
    return None


def compute_context(
    device: dict[str, Any],
    layouts: dict[str, Any],
    settings: dict[str, Any],
    now: datetime,
    blocked_by_entity: bool,
) -> dict[str, Any]:
    """Calcula o contexto que o tablet usa para decidir quando entrar em descanso."""
    activation = device["activation"]
    behavior = device["behavior"]
    schedule = evaluate_schedule(activation.get("schedule", []), now)
    enabled = bool(device.get("registered") and device.get("enabled"))

    blocked = schedule.block or blocked_by_entity
    forced = enabled and schedule.force and not blocked
    # Sem janelas "allow", o descanso por inatividade vale o dia todo.
    in_window = schedule.allow or schedule.force or not schedule.has_allow_windows
    allowed = enabled and not blocked and in_window

    window_layout = schedule.first_with("layout_id")
    layout_id = resolve_layout_id(
        [window_layout, device.get("layout_id"), settings.get("default_layout_id")],
        layouts,
    )
    idle_timeout = schedule.first_with("idle_timeout") or activation["idle_timeout"]
    window_dim = schedule.first_with("dim")
    dim = window_dim if window_dim is not None else behavior.get("dim", 0)
    top = schedule.top_window

    return {
        "enabled": enabled,
        "allowed": allowed,
        "forced": forced,
        "blocked": blocked,
        "blocked_by_schedule": schedule.block,
        "blocked_by_entity": blocked_by_entity,
        "idle_enabled": bool(activation.get("idle_enabled", True)) or forced,
        "idle_timeout": int(idle_timeout),
        "layout_id": layout_id,
        "dim": float(dim or 0),
        "window_id": top.get("id") if top else None,
        "window_mode": top.get("mode") if top else None,
    }
