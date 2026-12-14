"""API WebSocket, regras com entidades, serviços e entidades criadas."""

from __future__ import annotations

from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
import homeassistant.util.dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.smart_screensaver.const import DOMAIN
from custom_components.smart_screensaver.util import find_ha_device

DEVICE = "ssv_tablet_sala"
INFO = {
    "user_agent": "Mozilla/5.0 (Linux; Android 13; SM-X200) Chrome/120",
    "screen_width": 1280,
    "screen_height": 800,
}


class Runtime:
    """Um navegador conectado (simulado) e as mensagens que recebeu."""

    def __init__(self, client, msg_id: int) -> None:
        self.client = client
        self.msg_id = msg_id

    async def next(self, kind: str | None = None) -> dict:
        while True:
            msg = await self.client.receive_json()
            if msg.get("type") != "event" or msg["id"] != self.msg_id:
                continue
            event = msg["event"]
            if kind is None or event["type"] == kind:
                return event


async def connect(hass_ws_client, hass, device_id=DEVICE, info=INFO) -> Runtime:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {"type": "smart_screensaver/runtime/connect", "device_id": device_id, "info": info}
    )
    result = await client.receive_json()
    assert result["success"], result
    runtime = Runtime(client, result["id"])
    config = await runtime.next("config")
    runtime.config = config
    return runtime


async def call(client, msg: dict) -> dict:
    await client.send_json_auto_id(msg)
    while True:
        reply = await client.receive_json()
        if reply.get("type") == "result":
            return reply


async def register(hass, device_id=DEVICE, **changes) -> dict:
    manager = hass.data[DOMAIN]
    device = manager.store.async_update_device(device_id, {"registered": True, **changes})
    await hass.async_block_till_done()
    return device


async def test_runtime_connect_creates_pending_device(
    hass: HomeAssistant, setup_integration, hass_ws_client
) -> None:
    runtime = await connect(hass_ws_client, hass)
    config = runtime.config
    assert config["device"]["id"] == DEVICE
    assert config["device"]["registered"] is False
    assert config["context"]["allowed"] is False
    assert config["layout"]["elements"]
    assert "/smart-screensaver" in config["excluded_paths"]
    manager = hass.data[DOMAIN]
    device = manager.store.devices[DEVICE]
    assert device["name"].startswith("Tablet Samsung") or "Android" in device["name"]
    # Navegador não registrado não vira dispositivo no Home Assistant.
    assert not find_ha_device(hass, DEVICE)


async def test_register_creates_ha_device_and_entities(
    hass: HomeAssistant, setup_integration, hass_ws_client
) -> None:
    runtime = await connect(hass_ws_client, hass)
    await register(hass, name="Tablet da sala")
    config = await runtime.next("config")
    assert config["device"]["registered"] is True
    assert config["context"]["allowed"] is True

    device_entry = find_ha_device(hass, DEVICE)
    assert device_entry is not None and device_entry.name == "Tablet da sala"
    entities = er.async_entries_for_device(er.async_get(hass), device_entry.id)
    domains = sorted(entry.domain for entry in entities)
    assert domains == [
        "binary_sensor",
        "binary_sensor",
        "button",
        "button",
        "number",
        "select",
        "switch",
    ]

    active = next(
        e for e in entities if e.domain == "binary_sensor" and e.translation_key == "active"
    )
    assert hass.states.get(active.entity_id).state == "off"

    # O tablet informa que entrou em descanso.
    reply = await call(
        runtime.client,
        {
            "type": "smart_screensaver/runtime/report",
            "device_id": DEVICE,
            "active": True,
            "reason": "idle",
        },
    )
    assert reply["success"]
    await hass.async_block_till_done()
    state = hass.states.get(active.entity_id)
    assert state.state == "on" and state.attributes["reason"] == "idle"


async def test_switch_and_number_update_device(
    hass: HomeAssistant, setup_integration, hass_ws_client
) -> None:
    await connect(hass_ws_client, hass)
    await register(hass)
    registry = er.async_get(hass)
    device_entry = find_ha_device(hass, DEVICE)
    entities = {
        e.domain: e.entity_id
        for e in er.async_entries_for_device(registry, device_entry.id)
    }

    await hass.services.async_call(
        "number", "set_value", {"entity_id": entities["number"], "value": 45}, blocking=True
    )
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": entities["switch"]}, blocking=True
    )
    device = hass.data[DOMAIN].store.devices[DEVICE]
    assert device["activation"]["idle_timeout"] == 45
    assert device["enabled"] is False


async def test_services_send_commands(
    hass: HomeAssistant, setup_integration, hass_ws_client
) -> None:
    runtime = await connect(hass_ws_client, hass)
    await register(hass)
    await runtime.next("config")

    await hass.services.async_call(DOMAIN, "activate", {"duration": 60}, blocking=True)
    command = await runtime.next("command")
    assert command["command"] == "activate" and command["duration"] == 60

    await hass.services.async_call(
        DOMAIN, "show_message", {"message": "Olá", "title": "Aviso"}, blocking=True
    )
    command = await runtime.next("command")
    assert command["command"] == "message" and command["message"] == "Olá"

    device_entry = find_ha_device(hass, DEVICE)
    await hass.services.async_call(
        DOMAIN, "deactivate", {"device_id": device_entry.id}, blocking=True
    )
    command = await runtime.next("command")
    assert command["command"] == "deactivate"

    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "set_layout", {"layout": "não existe"}, blocking=True
        )

    layout = next(iter(hass.data[DOMAIN].store.layouts.values()))
    await hass.services.async_call(
        DOMAIN, "set_layout", {"layout": layout["name"]}, blocking=True
    )
    assert hass.data[DOMAIN].store.devices[DEVICE]["layout_id"] == layout["id"]


async def test_entity_rules(hass: HomeAssistant, setup_integration, hass_ws_client) -> None:
    hass.states.async_set("binary_sensor.presenca", "on")
    hass.states.async_set("media_player.tv", "off")
    runtime = await connect(hass_ws_client, hass)
    await register(
        hass,
        activation={
            "activate_when": [
                {"entity_id": "binary_sensor.presenca", "state": "off", "for": 60}
            ],
            "wake_when": [{"entity_id": "binary_sensor.presenca", "state": "on"}],
            "block_when": [{"entity_id": "media_player.tv", "state": "playing"}],
        },
    )
    await runtime.next("config")

    # Presença desligada: só ativa depois do tempo mínimo.
    hass.states.async_set("binary_sensor.presenca", "off")
    await hass.async_block_till_done()
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=61))
    await hass.async_block_till_done()
    command = await runtime.next("command")
    assert command["command"] == "activate" and command["reason"] == "entity"

    # Presença de volta: acorda.
    hass.states.async_set("binary_sensor.presenca", "on")
    await hass.async_block_till_done()
    command = await runtime.next("command")
    assert command["command"] == "deactivate"

    # TV tocando: bloqueia.
    hass.states.async_set("media_player.tv", "playing")
    await hass.async_block_till_done()
    config = await runtime.next("config")
    assert (
        config["context"]["blocked"] is True
        and config["context"]["blocked_by_entity"] is True
    )


async def test_editor_requires_admin(
    hass: HomeAssistant, setup_integration, hass_ws_client, hass_read_only_access_token
) -> None:
    client = await hass_ws_client(hass, hass_read_only_access_token)
    reply = await call(client, {"type": "smart_screensaver/editor/subscribe"})
    assert not reply["success"] and reply["error"]["code"] == "unauthorized"
    reply = await call(
        client,
        {"type": "smart_screensaver/layout/save", "layout": {"id": "lay_x", "name": "x"}},
    )
    assert not reply["success"]


async def test_editor_layout_and_device_flow(
    hass: HomeAssistant, setup_integration, hass_ws_client
) -> None:
    runtime = await connect(hass_ws_client, hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "smart_screensaver/editor/subscribe"})
    sub = await client.receive_json()
    assert sub["success"]
    data = (await client.receive_json())["event"]["data"]
    assert DEVICE in data["devices"] and data["runtime"][DEVICE]["connected"] is True

    reply = await call(client, {"type": "smart_screensaver/layout/create", "name": "Noite"})
    assert reply["success"]
    night = reply["result"]
    night["elements"] = [
        {"id": "el_clock", "type": "clock", "x": 10, "y": 10, "w": 400, "h": 200}
    ]
    reply = await call(client, {"type": "smart_screensaver/layout/save", "layout": night})
    assert reply["success"] and reply["result"]["elements"][0]["id"] == "el_clock"

    reply = await call(
        client, {"type": "smart_screensaver/layout/save", "layout": {**night, "fit": "bad"}}
    )
    assert not reply["success"] and reply["error"]["code"] == "invalid_layout"

    reply = await call(
        client,
        {
            "type": "smart_screensaver/device/update",
            "device_id": DEVICE,
            "changes": {"registered": True, "layout_id": night["id"]},
        },
    )
    assert reply["success"]
    # Criar/salvar telas também gera configurações (lista de telas mudou).
    config = await runtime.next("config")
    while not config["device"]["registered"]:
        config = await runtime.next("config")
    assert config["layout"]["id"] == night["id"]

    reply = await call(
        client,
        {
            "type": "smart_screensaver/device/command",
            "device_id": DEVICE,
            "command": "identify",
        },
    )
    assert reply["result"]["delivered"] is True
    assert (await runtime.next("command"))["command"] == "identify"

    reply = await call(
        client,
        {
            "type": "smart_screensaver/device/preview",
            "device_id": DEVICE,
            "layout": night,
            "duration": 20,
        },
    )
    assert reply["success"]
    command = await runtime.next("command")
    assert command["command"] == "preview" and command["layout"]["id"] == night["id"]

    # A tela usada pelo tablet pode ser excluída; o tablet volta para a padrão.
    reply = await call(
        client, {"type": "smart_screensaver/layout/delete", "layout_id": night["id"]}
    )
    assert reply["success"]
    assert hass.data[DOMAIN].store.devices[DEVICE]["layout_id"] is None

    # A última tela não pode ser excluída.
    last = next(iter(hass.data[DOMAIN].store.layouts))
    reply = await call(
        client, {"type": "smart_screensaver/layout/delete", "layout_id": last}
    )
    assert not reply["success"]

    reply = await call(
        client, {"type": "smart_screensaver/device/delete", "device_id": DEVICE}
    )
    assert reply["success"]
    assert DEVICE not in hass.data[DOMAIN].store.devices
    # O navegador ainda aberto é mandado se reconectar.
    assert (await runtime.next("reload"))["type"] == "reload"


async def test_disconnect_grace(
    hass: HomeAssistant, setup_integration, hass_ws_client
) -> None:
    runtime = await connect(hass_ws_client, hass)
    await register(hass)
    manager = hass.data[DOMAIN]
    assert manager.get_runtime(DEVICE).connected
    await runtime.client.close()
    await hass.async_block_till_done()
    # Continua "conectado" por alguns segundos (troca de página, rede instável).
    assert manager.get_runtime(DEVICE).connected
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=60))
    await hass.async_block_till_done()
    assert not manager.get_runtime(DEVICE).connected


async def test_data_persists(
    hass: HomeAssistant, setup_integration, hass_ws_client, hass_storage
) -> None:
    await connect(hass_ws_client, hass)
    await register(hass, name="Cozinha")
    entry = setup_integration
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    device = hass.data[DOMAIN].store.devices[DEVICE]
    assert device["name"] == "Cozinha" and device["registered"]
