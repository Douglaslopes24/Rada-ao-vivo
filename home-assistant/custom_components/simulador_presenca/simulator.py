"""Executor do plano: acende, apaga e toca na hora certa."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import date, datetime, timedelta
import logging
import random
from typing import Any

from homeassistant.components.light import brightness_supported
from homeassistant.components.media_player import async_process_play_media_url
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    ATTR_ENTITY_ID,
    STATE_ON,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
    SUN_EVENT_SUNSET,
)
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
    split_entity_id,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import (
    async_call_later,
    async_track_point_in_time,
    async_track_state_change_event,
)
from homeassistant.helpers.network import NoURLAvailableError, get_url
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.helpers.sun import get_astral_event_date
from homeassistant.util import dt as dt_util

from .const import (
    DOMAIN,
    EV_ACTIVE,
    EV_DONE,
    EV_PENDING,
    EV_SKIPPED,
    EVENT_LIGHT,
    EVENT_SOUND,
    STATUS_NO_DAYS,
    STATUS_OFF,
    STATUS_RUNNING,
    STATUS_WAITING,
    URL_SOUNDS,
    WEEKDAY_SHORT_PT,
    WEEKDAYS,
)
from .planner import (
    SOUND_BUILTIN,
    SOUND_TTS,
    PlanEvent,
    Settings,
    SoundSource,
    build_plan,
    compute_window,
    next_action,
    trim_plan,
)

_LOGGER = logging.getLogger(__name__)

STORE_VERSION = 1
SUPPORT_VOLUME_SET = 4  # MediaPlayerEntityFeature.VOLUME_SET


def sunset_getter(hass: HomeAssistant) -> Callable[[date], datetime | None]:
    """Pôr do sol de um dia, na localização da casa."""

    def _sunset(day: date) -> datetime | None:
        try:
            return get_astral_event_date(hass, SUN_EVENT_SUNSET, day)
        except ValueError:
            return None

    return _sunset


def dimmable_getter(hass: HomeAssistant) -> Callable[[str], bool]:
    """Luz aceita brilho? Se ainda não carregou, supõe que sim."""

    def _dimmable(entity_id: str) -> bool:
        state = hass.states.get(entity_id)
        if state is None or "supported_color_modes" not in state.attributes:
            return True
        return brightness_supported(state.attributes["supported_color_modes"])

    return _dimmable


def friendly_name(hass: HomeAssistant, entity_id: str) -> str:
    """Nome que aparece na tela para uma entidade."""
    state = hass.states.get(entity_id)
    if state is not None and state.name:
        return state.name
    return entity_id.split(".", 1)[-1].replace("_", " ").capitalize()


def hhmm(value: datetime) -> str:
    return dt_util.as_local(value).strftime("%H:%M")


def describe_event(hass: HomeAssistant, ev: PlanEvent, what: str) -> str:
    """Frase curta, em português, sobre uma ação."""
    name = friendly_name(hass, ev.entity_id)
    if ev.kind == EVENT_SOUND:
        return f"{name} toca {ev.sound_label}"
    if what == "off":
        return f"{name} apaga"
    minutes = int(((ev.end or ev.start) - ev.start).total_seconds() // 60)
    bright = f" com {ev.brightness}%" if ev.brightness is not None else ""
    return f"{name} acende{bright} por {minutes} min"


class PresenceSimulator:
    """Guarda o plano da noite e executa cada ação no horário."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.settings = Settings.from_options(entry.options)
        self.active = False
        self.status = STATUS_OFF
        self.window: tuple[datetime, datetime] | None = None
        self.plan: list[PlanEvent] = []
        self.owned: set[str] = set()
        self.last_action: str | None = None
        self.last_action_at: datetime | None = None
        self._plan_fingerprint: str | None = None
        self._rng = random.Random()
        self._timers: list[CALLBACK_TYPE] = []
        # Volta do volume: não é cancelada quando o plano é reagendado.
        self._sound_timers: list[CALLBACK_TYPE] = []
        self._unsub_started: CALLBACK_TYPE | None = None
        self._ha_started = False
        self._lock = asyncio.Lock()
        self._unsub_lights: CALLBACK_TYPE | None = None
        self._just_activated = False
        self._listeners: list[Callable[[], None]] = []
        self._store: Store[dict[str, Any]] = Store(
            hass, STORE_VERSION, f"{DOMAIN}.{entry.entry_id}"
        )
        self._sunset = sunset_getter(hass)

    # ------------------------------------------------------------------ setup
    async def async_load(self) -> None:
        """Recupera o que estava acontecendo antes de reiniciar o HA."""
        data = await self._store.async_load() or {}
        self.owned = set(data.get("owned") or [])
        self.last_action = data.get("last_action")
        if data.get("last_action_at"):
            self.last_action_at = datetime.fromisoformat(data["last_action_at"])
        window = data.get("window")
        if (
            window
            and data.get("fingerprint") == self.settings.fingerprint()
            and datetime.fromisoformat(window[1]) > dt_util.now()
        ):
            self.window = (
                datetime.fromisoformat(window[0]),
                datetime.fromisoformat(window[1]),
            )
            self.plan = [PlanEvent.from_store(e) for e in data.get("plan") or []]
            self._plan_fingerprint = data.get("fingerprint")
        # Monta a prévia (ou retoma) assim que o HA terminar de subir.
        self._unsub_started = async_at_started(self.hass, self._async_on_started)

    async def _async_on_started(self, _hass: HomeAssistant) -> None:
        self._ha_started = True
        if self.settings.lights:
            self._unsub_lights = async_track_state_change_event(
                self.hass, list(self.settings.lights), self._async_light_changed
            )
        await self._async_arm()

    @callback
    def _async_light_changed(self, event: Event[EventStateChangedData]) -> None:
        """Alguém apagou na mão uma luz que o simulador tinha acendido."""
        entity_id = event.data["entity_id"]
        new = event.data["new_state"]
        if entity_id not in self.owned or new is None or new.state == STATE_ON:
            return
        if new.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            return
        self.owned.discard(entity_id)
        for ev in self.plan:
            if ev.entity_id == entity_id and ev.status == EV_ACTIVE:
                ev.status = EV_DONE
                ev.note = "apagada antes da hora (fora do simulador)"
        self._notify()

    async def async_unload(self) -> None:
        """Para os timers sem mexer nas luzes (é só um recarregamento)."""
        if self._unsub_started:
            self._unsub_started()
            self._unsub_started = None
        if self._unsub_lights:
            self._unsub_lights()
            self._unsub_lights = None
        self._ha_started = False
        self._cancel_timers()
        while self._sound_timers:
            self._sound_timers.pop()()
        await self._store.async_save(self._store_data())

    # -------------------------------------------------------------- listeners
    @callback
    def async_add_listener(self, update: Callable[[], None]) -> CALLBACK_TYPE:
        self._listeners.append(update)

        @callback
        def _remove() -> None:
            if update in self._listeners:
                self._listeners.remove(update)

        return _remove

    @callback
    def _notify(self) -> None:
        for update in list(self._listeners):
            update()
        self._store.async_delay_save(self._store_data, 2)

    def _store_data(self) -> dict[str, Any]:
        return {
            "window": [self.window[0].isoformat(), self.window[1].isoformat()]
            if self.window
            else None,
            "fingerprint": self._plan_fingerprint,
            "plan": [e.to_store() for e in self.plan],
            "owned": sorted(self.owned),
            "last_action": self.last_action,
            "last_action_at": self.last_action_at.isoformat()
            if self.last_action_at
            else None,
        }

    # ---------------------------------------------------------------- comandos
    async def async_start(self, *, restored: bool = False) -> None:
        """Liga o simulador (botão do card / switch).

        `restored` = estava ligado antes de reiniciar o HA: segue o plano salvo.
        """
        if self.active:
            return
        self.active = True
        self._just_activated = not restored
        if self._ha_started:
            await self._async_arm()
        else:
            self._notify()

    async def async_stop(self) -> None:
        """Desliga o simulador e, se configurado, apaga o que ele acendeu."""
        if not self.active:
            return
        self.active = False
        self._cancel_timers()
        if self.settings.turn_off_at_end:
            await self._async_turn_off_owned("simulador desativado")
        self.owned.clear()
        self.plan = []
        if self._ha_started:
            await self._async_arm()
        else:
            self._notify()

    async def async_regenerate(self) -> None:
        """Sorteia de novo. O que está aceso agora continua até a hora dele."""
        now = dt_util.now()
        if self.active and self.window and self.window[0] <= now < self.window[1]:
            keep = [e for e in self.plan if e.status == EV_ACTIVE]
            history = [e for e in self.plan if e.status in (EV_DONE, EV_SKIPPED)]
            new = build_plan(
                self.settings,
                self.window,
                self._rng,
                not_before=now,
                keep=keep,
                dimmable=dimmable_getter(self.hass),
            )
            self.plan = sorted(history + new, key=lambda e: (e.start, e.kind))
            self._plan_fingerprint = self.settings.fingerprint()
            self._set_last_action("Novo plano sorteado")
            await self._async_arm()
            return
        self.plan = []
        await self._async_arm()

    async def async_test_sound(self) -> None:
        """Toca um som agora, em todas as caixas escolhidas."""
        sources = self.settings.sound_sources()
        if not sources or not self.settings.media_players:
            raise HomeAssistantError(
                "Escolha pelo menos uma caixa de som e um som nas opções."
            )
        source = self._rng.choice(sources)
        for player in self.settings.media_players:
            await self._async_play(player, source)
        self._set_last_action(f"Teste: {source.label}")
        self._notify()

    # ----------------------------------------------------------------- agenda
    def _cancel_timers(self) -> None:
        while self._timers:
            self._timers.pop()()

    def _at(self, when: datetime, action: Callable[[datetime], Any]) -> None:
        self._timers.append(async_track_point_in_time(self.hass, action, when))

    async def _async_arm(self) -> None:
        """Calcula a janela, monta (ou reaproveita) o plano e agenda tudo."""
        async with self._lock:
            await self._async_arm_locked()

    async def _async_arm_locked(self) -> None:
        self._cancel_timers()
        now = dt_util.now()
        window = compute_window(now, self.settings, self._sunset)
        if window is None:
            self.window = None
            self.plan = []
            self.status = STATUS_NO_DAYS
            await self._async_release_orphans()
            self._notify()
            return

        fingerprint = self.settings.fingerprint()
        if (
            window != self.window
            or not self.plan
            or fingerprint != self._plan_fingerprint
        ):
            self.window = window
            self.plan = build_plan(
                self.settings,
                window,
                self._rng,
                not_before=now if self.active else None,
                dimmable=dimmable_getter(self.hass),
            )
            self._plan_fingerprint = fingerprint

        if not self.active:
            # Só prévia: mostra a noite inteira e renova quando a janela passar.
            self.status = STATUS_OFF
            self._at(window[1], self._async_refresh_preview)
            await self._async_release_orphans()
            self._notify()
            return

        self.plan = trim_plan(self.plan, now, self._rng)
        just_activated, self._just_activated = self._just_activated, False
        if just_activated and window[0] <= now and not self._light_soon(now):
            # Ligou no meio de um "intervalo" do sorteio: sorteia o resto da noite
            # para alguma luz acender logo e a casa não ficar escura.
            history = [e for e in self.plan if e.status in (EV_DONE, EV_SKIPPED)]
            self.plan = sorted(
                history
                + build_plan(
                    self.settings,
                    window,
                    self._rng,
                    not_before=now,
                    keep=[e for e in self.plan if e.status == EV_ACTIVE],
                    dimmable=dimmable_getter(self.hass),
                ),
                key=lambda e: (e.start, e.kind),
            )
        await self._async_release_orphans()

        start, end = window
        if now < start:
            self.status = STATUS_WAITING
            self._at(start, self._async_window_started)
        else:
            self.status = STATUS_RUNNING

        for ev in self.plan:
            if ev.status == EV_PENDING:
                handler = (
                    self._async_light_on if ev.kind == EVENT_LIGHT else self._async_sound
                )
                self._at(max(ev.start, now), self._bind(handler, ev))
            elif ev.status == EV_ACTIVE and ev.end:
                self._at(max(ev.end, now), self._bind(self._async_light_off, ev))
        self._at(end, self._async_window_ended)
        self._notify()

    def _light_soon(self, now: datetime) -> bool:
        """Tem luz acesa agora ou acendendo nos próximos minutos?"""
        soon = now + timedelta(minutes=5)
        return any(
            e.kind == EVENT_LIGHT
            and (e.status == EV_ACTIVE or (e.status == EV_PENDING and e.start <= soon))
            for e in self.plan
        )

    @staticmethod
    def _bind(handler: Callable[[PlanEvent], Any], ev: PlanEvent):
        async def _run(_now: datetime) -> None:
            await handler(ev)

        return _run

    async def _async_refresh_preview(self, _now: datetime) -> None:
        self.plan = []
        await self._async_arm()

    async def _async_window_started(self, _now: datetime) -> None:
        self.status = STATUS_RUNNING
        self._set_last_action("Começou o horário da simulação")
        self._notify()

    async def _async_window_ended(self, _now: datetime) -> None:
        for ev in self.plan:
            if ev.status == EV_ACTIVE:
                await self._async_light_off(ev, notify=False)
            elif ev.status == EV_PENDING:
                ev.status = EV_SKIPPED
                ev.note = "fim do horário"
        if self.settings.turn_off_at_end:
            await self._async_turn_off_owned("fim do horário")
        self.owned.clear()
        self._set_last_action("Fim do horário: casa em silêncio")
        self.plan = []
        self.window = None
        await self._async_arm()

    async def _async_release_orphans(self) -> None:
        """Luz que o simulador acendeu e que não está mais no plano."""
        in_use = {
            e.entity_id
            for e in self.plan
            if e.kind == EVENT_LIGHT and e.status == EV_ACTIVE
        }
        orphans = self.owned - in_use
        if not orphans:
            return
        if self.settings.turn_off_at_end:
            for entity_id in orphans:
                await self._async_switch(entity_id, False)
        self.owned -= orphans

    # ---------------------------------------------------------------- ações
    def _set_last_action(self, text: str) -> None:
        self.last_action_at = dt_util.now()
        self.last_action = text

    async def _async_light_on(self, ev: PlanEvent) -> None:
        if ev.status != EV_PENDING or not self.active:
            return
        state = self.hass.states.get(ev.entity_id)
        if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            ev.status, ev.note = EV_SKIPPED, "luz indisponível"
        elif state.state == STATE_ON and ev.entity_id not in self.owned:
            # Alguém (ou outra automação) acendeu: não mexe.
            ev.status, ev.note = EV_SKIPPED, "já estava acesa"
        else:
            try:
                await self._async_switch(ev.entity_id, True, ev.brightness)
            except HomeAssistantError as err:
                ev.status, ev.note = EV_SKIPPED, f"erro: {err}"
            else:
                ev.status = EV_ACTIVE
                self.owned.add(ev.entity_id)
                self._set_last_action(describe_event(self.hass, ev, "on"))
                if ev.end:
                    self._at(ev.end, self._bind(self._async_light_off, ev))
        self._notify()

    async def _async_light_off(self, ev: PlanEvent, notify: bool = True) -> None:
        if ev.status != EV_ACTIVE:
            return
        ev.status = EV_DONE
        still_used = any(
            e is not ev
            and e.entity_id == ev.entity_id
            and e.status == EV_ACTIVE
            for e in self.plan
        )
        if ev.entity_id in self.owned and not still_used:
            try:
                await self._async_switch(ev.entity_id, False)
            except HomeAssistantError as err:
                _LOGGER.warning("Não consegui apagar %s: %s", ev.entity_id, err)
            self.owned.discard(ev.entity_id)
            self._set_last_action(describe_event(self.hass, ev, "off"))
        if notify:
            self._notify()

    async def _async_sound(self, ev: PlanEvent) -> None:
        if ev.status != EV_PENDING or not self.active:
            return
        state = self.hass.states.get(ev.entity_id)
        if state is None or state.state == STATE_UNAVAILABLE:
            ev.status, ev.note = EV_SKIPPED, "caixa de som indisponível"
        else:
            source = SoundSource(
                ev.sound_kind or SOUND_BUILTIN,
                ev.sound_content or "",
                ev.sound_label or "",
            )
            try:
                await self._async_play(ev.entity_id, source)
            except HomeAssistantError as err:
                ev.status, ev.note = EV_SKIPPED, f"erro: {err}"
            else:
                ev.status = EV_DONE
                self._set_last_action(describe_event(self.hass, ev, "sound"))
        self._notify()

    async def _async_switch(
        self, entity_id: str, on: bool, brightness: int | None = None
    ) -> None:
        domain = split_entity_id(entity_id)[0]
        data: dict[str, Any] = {ATTR_ENTITY_ID: entity_id}
        if domain == "light":
            if on and brightness is not None:
                data["brightness_pct"] = brightness
            if self.settings.transition:
                data["transition"] = self.settings.transition
            service_domain = "light"
        else:
            service_domain = "homeassistant"
        await self.hass.services.async_call(
            service_domain, "turn_on" if on else "turn_off", data, blocking=True
        )

    async def _async_turn_off_owned(self, reason: str) -> None:
        for entity_id in sorted(self.owned):
            try:
                await self._async_switch(entity_id, False)
            except HomeAssistantError as err:
                _LOGGER.warning("Não consegui apagar %s (%s): %s", entity_id, reason, err)
        for ev in self.plan:
            if ev.status == EV_ACTIVE:
                ev.status = EV_DONE

    async def _async_play(self, player: str, source: SoundSource) -> None:
        state = self.hass.states.get(player)
        previous_volume = state.attributes.get("volume_level") if state else None
        features = int(state.attributes.get("supported_features", 0)) if state else 0
        new_volume: float | None = None
        if self.settings.volume and features & SUPPORT_VOLUME_SET:
            new_volume = round(self.settings.volume / 100, 2)
            await self.hass.services.async_call(
                "media_player",
                "volume_set",
                {ATTR_ENTITY_ID: player, "volume_level": new_volume},
                blocking=True,
            )

        if source.kind == SOUND_TTS:
            if not self.settings.tts_entity:
                raise HomeAssistantError("nenhum serviço de voz configurado")
            await self.hass.services.async_call(
                "tts",
                "speak",
                {
                    ATTR_ENTITY_ID: self.settings.tts_entity,
                    "media_player_entity_id": player,
                    "message": source.content,
                    "cache": True,
                },
                blocking=True,
            )
        else:
            url, mime = await self._async_resolve_url(player, source)
            await self.hass.services.async_call(
                "media_player",
                "play_media",
                {
                    ATTR_ENTITY_ID: player,
                    "media_content_id": url,
                    "media_content_type": mime,
                },
                blocking=True,
            )

        stop_after = self.settings.sound_max_seconds
        restore_after = stop_after or 25

        async def _finish(_now: datetime) -> None:
            current = self.hass.states.get(player)
            if current is None:
                return
            try:
                if stop_after:
                    await self.hass.services.async_call(
                        "media_player",
                        "media_stop",
                        {ATTR_ENTITY_ID: player},
                        blocking=True,
                    )
                # Só volta o volume se ninguém mexeu nele nesse meio tempo.
                if (
                    new_volume is not None
                    and previous_volume is not None
                    and current.attributes.get("volume_level") == new_volume
                ):
                    await self.hass.services.async_call(
                        "media_player",
                        "volume_set",
                        {ATTR_ENTITY_ID: player, "volume_level": previous_volume},
                        blocking=True,
                    )
            except HomeAssistantError as err:
                _LOGGER.debug("Falha ao finalizar o som em %s: %s", player, err)

        if stop_after or (new_volume is not None and previous_volume is not None):
            unsub: CALLBACK_TYPE | None = None

            async def _finish_once(now: datetime) -> None:
                if unsub in self._sound_timers:
                    self._sound_timers.remove(unsub)
                await _finish(now)

            unsub = async_call_later(self.hass, restore_after, _finish_once)
            self._sound_timers.append(unsub)

    async def _async_resolve_url(
        self, player: str, source: SoundSource
    ) -> tuple[str, str]:
        """Endereço completo que a caixa de som consegue baixar."""
        content = source.content
        if source.kind == SOUND_BUILTIN:
            # Pasta pública: não precisa de assinatura, a URL fica curta.
            try:
                base = get_url(self.hass)
            except NoURLAvailableError as err:
                raise HomeAssistantError(
                    "configure a URL interna do Home Assistant em Configurações > Sistema > Rede"
                ) from err
            return f"{base}{URL_SOUNDS}/{content}", "music"
        if content.startswith("media-source://"):
            from homeassistant.components import media_source  # noqa: PLC0415

            item = await media_source.async_resolve_media(self.hass, content, player)
            return async_process_play_media_url(self.hass, item.url), item.mime_type
        return async_process_play_media_url(self.hass, content), "music"

    # ------------------------------------------------------------- exibição
    def next_action(self) -> tuple[datetime, str, PlanEvent] | None:
        if self.status in (STATUS_OFF, STATUS_NO_DAYS):
            return None
        return next_action(self.plan, dt_util.now())

    def next_action_text(self) -> str | None:
        nxt = self.next_action()
        if nxt is None:
            return None
        when, what, ev = nxt
        return f"{hhmm(when)} · {describe_event(self.hass, ev, what)}"

    def attributes(self) -> dict[str, Any]:
        """Tudo que o card precisa para desenhar a noite."""
        nxt = self.next_action()
        window = self.window
        settings = self.settings
        return {
            "status": self.status,
            "config_entry_id": self.entry.entry_id,
            "window_start": window[0].isoformat() if window else None,
            "window_end": window[1].isoformat() if window else None,
            "preview": not self.active,
            "next_action": {
                "at": nxt[0].isoformat(),
                "action": nxt[1],
                "event_id": nxt[2].id,
                "text": describe_event(self.hass, nxt[2], nxt[1]),
            }
            if nxt
            else None,
            "last_action": self.last_action,
            "last_action_at": self.last_action_at.isoformat()
            if self.last_action_at
            else None,
            "lights": list(settings.lights),
            "lit_by_simulator": sorted(self.owned),
            "media_players": list(settings.media_players),
            "plan": [e.as_dict() for e in self.plan],
            "settings": {
                "brightness": [settings.brightness_min, settings.brightness_max],
                "on_minutes": [settings.on_min, settings.on_max],
                "gap_minutes": [settings.gap_min, settings.gap_max],
                "max_simultaneous": settings.max_simultaneous,
                "sounds_per_night": [settings.sounds_min, settings.sounds_max]
                if settings.sounds_enabled
                else [0, 0],
                "days": [
                    WEEKDAY_SHORT_PT[i]
                    for i, d in enumerate(WEEKDAYS)
                    if d in settings.days
                ],
                "start_mode": settings.start_mode,
                "sunset_offset": settings.sunset_offset,
                "turn_off_at_end": settings.turn_off_at_end,
            },
        }
