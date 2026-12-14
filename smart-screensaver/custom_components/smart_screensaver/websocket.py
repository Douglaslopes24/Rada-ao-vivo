"""API WebSocket usada pelo editor (admin) e pelo runtime dos tablets."""

from __future__ import annotations

from functools import wraps
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant, callback
import voluptuous as vol

from .const import (
    CMD_ACTIVATE,
    CMD_DEACTIVATE,
    CMD_IDENTIFY,
    CMD_MESSAGE,
    CMD_RELOAD,
    REASON_COMMAND,
)
from .media import async_delete_media_file
from .model import ID_RE, ident
from .store import StoreError
from .util import get_manager


def _device_id(value: Any) -> str:
    if not isinstance(value, str) or not ID_RE.match(value):
        raise vol.Invalid("identificador de dispositivo inválido")
    return value


def _handle_errors(func):
    """Converte StoreError/vol.Invalid em respostas de erro do WebSocket."""

    @wraps(func)
    def _wrapper(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
        try:
            func(hass, connection, msg)
        except StoreError as err:
            connection.send_error(msg["id"], err.code, str(err))
        except vol.Invalid as err:
            connection.send_error(msg["id"], "invalid_format", str(err))

    return _wrapper


@callback
def async_register_websocket(hass: HomeAssistant) -> None:
    """Registra todos os comandos."""
    for handler in (
        ws_runtime_connect,
        ws_runtime_report,
        ws_editor_subscribe,
        ws_layout_save,
        ws_layout_create,
        ws_layout_delete,
        ws_device_update,
        ws_device_delete,
        ws_device_command,
        ws_device_preview,
        ws_settings_update,
        ws_media_rename,
        ws_media_delete,
        ws_browser_mod_entities,
    ):
        websocket_api.async_register_command(hass, handler)


# ------------------------------------------------------------------ runtime


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/runtime/connect",
        vol.Required("device_id"): _device_id,
        vol.Optional("info", default={}): dict,
    }
)
@callback
@_handle_errors
def ws_runtime_connect(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """O navegador se apresenta e passa a receber configuração e comandos."""
    manager = get_manager(hass)
    msg_id = msg["id"]
    # Eventos gerados antes da resposta ficam guardados: o cliente precisa
    # receber primeiro o "result" e depois a configuração inicial.
    pending: list[dict[str, Any]] | None = []

    @callback
    def _send(event: dict[str, Any]) -> None:
        if pending is not None:
            pending.append(event)
            return
        connection.send_message(websocket_api.event_message(msg_id, event))

    user_name = connection.user.name if connection.user else None
    connection.subscriptions[msg_id] = manager.async_connect(
        msg["device_id"], msg["info"], _send, user_name
    )
    connection.send_result(msg_id)
    queued, pending = pending, None
    for event in queued:
        _send(event)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/runtime/report",
        vol.Required("device_id"): _device_id,
        vol.Required("active"): bool,
        vol.Optional("reason"): vol.All(str, vol.Length(max=32)),
    }
)
@callback
@_handle_errors
def ws_runtime_report(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """O tablet entrou ou saiu do descanso."""
    get_manager(hass).async_report(msg["device_id"], msg["active"], msg.get("reason"))
    connection.send_result(msg["id"])


# ------------------------------------------------------------------- editor


@websocket_api.websocket_command(
    {vol.Required("type"): "smart_screensaver/editor/subscribe"}
)
@websocket_api.require_admin
@callback
def ws_editor_subscribe(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Assinatura dos dados completos e do estado ao vivo dos tablets."""
    msg_id = msg["id"]

    @callback
    def _send(event: dict[str, Any]) -> None:
        connection.send_message(websocket_api.event_message(msg_id, event))

    connection.send_result(msg_id)
    connection.subscriptions[msg_id] = get_manager(hass).async_subscribe_editor(_send)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/layout/save",
        vol.Required("layout"): dict,
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_layout_save(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Salva uma tela editada."""
    layout = get_manager(hass).store.async_save_layout(msg["layout"])
    connection.send_result(msg["id"], layout)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/layout/create",
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=80)),
        vol.Optional("copy_from"): ident,
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_layout_create(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Cria uma tela vazia ou duplica uma existente."""
    store = get_manager(hass).store
    template = None
    if source := msg.get("copy_from"):
        template = store.layouts.get(source)
        if template is None:
            raise StoreError("not_found", "Tela de origem não encontrada")
    layout = store.async_create_layout(msg["name"], template)
    connection.send_result(msg["id"], layout)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/layout/delete",
        vol.Required("layout_id"): ident,
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_layout_delete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Remove uma tela."""
    get_manager(hass).store.async_delete_layout(msg["layout_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/device/update",
        vol.Required("device_id"): _device_id,
        vol.Required("changes"): dict,
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_device_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Altera nome, tela, regras ou comportamento de um tablet."""
    device = get_manager(hass).store.async_update_device(msg["device_id"], msg["changes"])
    connection.send_result(msg["id"], device)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/device/delete",
        vol.Required("device_id"): _device_id,
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_device_delete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Esquece um navegador."""
    get_manager(hass).store.async_delete_device(msg["device_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/device/command",
        vol.Required("device_id"): _device_id,
        vol.Required("command"): vol.In(
            [CMD_ACTIVATE, CMD_DEACTIVATE, CMD_IDENTIFY, CMD_MESSAGE, CMD_RELOAD]
        ),
        vol.Optional("message"): vol.All(str, vol.Length(max=500)),
        vol.Optional("duration"): vol.All(vol.Coerce(int), vol.Range(min=1, max=86400)),
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_device_command(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Botões de teste do editor (ativar, sair, identificar...)."""
    data: dict[str, Any] = {"reason": REASON_COMMAND, "force": True}
    for key in ("message", "duration"):
        if key in msg:
            data[key] = msg[key]
    delivered = get_manager(hass).async_send_command(
        msg["device_id"], msg["command"], **data
    )
    connection.send_result(msg["id"], {"delivered": delivered})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/device/preview",
        vol.Required("device_id"): _device_id,
        vol.Required("layout"): dict,
        vol.Optional("duration", default=30): vol.All(
            vol.Coerce(int), vol.Range(min=3, max=3600)
        ),
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_device_preview(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Envia ao tablet a tela que está aberta no editor, sem salvar."""
    delivered = get_manager(hass).async_preview(
        msg["device_id"], msg["layout"], msg["duration"]
    )
    connection.send_result(msg["id"], {"delivered": delivered})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/settings/update",
        vol.Required("settings"): dict,
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_settings_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Atualiza as configurações globais."""
    settings = get_manager(hass).store.async_update_settings(msg["settings"])
    connection.send_result(msg["id"], settings)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/media/rename",
        vol.Required("media_id"): ident,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=120)),
    }
)
@websocket_api.require_admin
@callback
@_handle_errors
def ws_media_rename(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Renomeia um arquivo da biblioteca."""
    record = get_manager(hass).store.async_rename_media(msg["media_id"], msg["name"])
    connection.send_result(msg["id"], record)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/media/delete",
        vol.Required("media_id"): ident,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_media_delete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Apaga um arquivo da biblioteca e do disco."""
    try:
        record = get_manager(hass).store.async_remove_media(msg["media_id"])
    except StoreError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    await async_delete_media_file(hass, record)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "smart_screensaver/browser_mod/entities",
        vol.Required("browser_id"): vol.All(str, vol.Length(max=128)),
    }
)
@websocket_api.require_admin
@callback
def ws_browser_mod_entities(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Sugestões de entidades do Browser Mod para um tablet (opcional)."""
    connection.send_result(
        msg["id"], get_manager(hass).browser_mod_entities(msg["browser_id"])
    )
