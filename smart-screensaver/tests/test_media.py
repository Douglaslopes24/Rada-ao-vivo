"""Biblioteca de mídia: envio, entrega protegida e exclusão."""

from __future__ import annotations

from datetime import timedelta
import os
import struct
import zlib

import aiohttp
from homeassistant.components.http.auth import async_sign_path
from homeassistant.core import HomeAssistant

from custom_components.smart_screensaver.const import DOMAIN


def png_bytes() -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + kind
            + data
            + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
        )

    raw = b"".join(b"\x00" + b"\x10\x20\x30" * 4 for _ in range(4))
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", 4, 4, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw))
        + chunk(b"IEND", b"")
    )


def form(name: str, payload: bytes, content_type: str) -> aiohttp.FormData:
    data = aiohttp.FormData()
    data.add_field("file", payload, filename=name, content_type=content_type)
    return data


async def test_upload_serve_delete(
    hass: HomeAssistant, setup_integration, hass_client, hass_ws_client, media_path
) -> None:
    client = await hass_client()
    response = await client.post(
        "/api/smart_screensaver/media", data=form("praia.png", png_bytes(), "image/png")
    )
    assert response.status == 200, await response.text()
    record = await response.json()
    assert record["kind"] == "image" and record["name"] == "praia.png"
    store = hass.data[DOMAIN].store
    assert record["id"] in store.media
    path = os.path.join(media_path, "smart_screensaver", "media", record["filename"])
    assert os.path.isfile(path)

    # Sem assinatura nem login: recusado.
    url = f"/api/smart_screensaver/media/{record['id']}"
    anonymous = await hass_client(access_token="invalid")
    assert (await anonymous.get(url)).status == 401

    # Com caminho assinado (o que o tablet usa): entregue com cabeçalhos seguros.
    signed = async_sign_path(hass, url, timedelta(minutes=5))
    response = await anonymous.get(signed)
    assert response.status == 200
    assert response.headers["Content-Type"] == "image/png"
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert "sandbox" in response.headers["Content-Security-Policy"]

    ws = await hass_ws_client(hass)
    await ws.send_json_auto_id(
        {
            "type": "smart_screensaver/media/rename",
            "media_id": record["id"],
            "name": "Praia",
        }
    )
    assert (await ws.receive_json())["success"]
    assert store.media[record["id"]]["name"] == "Praia"

    await ws.send_json_auto_id(
        {"type": "smart_screensaver/media/delete", "media_id": record["id"]}
    )
    assert (await ws.receive_json())["success"]
    assert record["id"] not in store.media
    assert not os.path.exists(path)
    assert (await client.get(url)).status == 404


async def test_upload_rejects_disguised_files(
    hass: HomeAssistant, setup_integration, hass_client
) -> None:
    client = await hass_client()
    svg = b"<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>"
    response = await client.post(
        "/api/smart_screensaver/media", data=form("foto.png", svg, "image/png")
    )
    assert response.status == 415
    html = b"<html><script>alert(1)</script></html>"
    response = await client.post(
        "/api/smart_screensaver/media", data=form("x.jpg", html, "image/jpeg")
    )
    assert response.status == 415
    assert not hass.data[DOMAIN].store.media


async def test_upload_requires_admin(
    hass: HomeAssistant, setup_integration, hass_client, hass_read_only_access_token
) -> None:
    client = await hass_client(access_token=hass_read_only_access_token)
    response = await client.post(
        "/api/smart_screensaver/media", data=form("a.png", png_bytes(), "image/png")
    )
    assert response.status in (401, 403)
    assert not hass.data[DOMAIN].store.media


async def test_path_traversal_ids_rejected(
    hass: HomeAssistant, setup_integration, hass_client
) -> None:
    client = await hass_client()
    for media_id in ("..%2F..%2Fconfiguration.yaml", "abc", "../secrets"):
        response = await client.get(f"/api/smart_screensaver/media/{media_id}")
        assert response.status in (400, 404)


async def test_remove_entry_deletes_data(
    hass: HomeAssistant, setup_integration, hass_client, media_path
) -> None:
    client = await hass_client()
    response = await client.post(
        "/api/smart_screensaver/media", data=form("a.png", png_bytes(), "image/png")
    )
    assert response.status == 200
    folder = os.path.join(media_path, "smart_screensaver", "media")
    assert os.listdir(folder)
    assert await hass.config_entries.async_remove(setup_integration.entry_id)
    await hass.async_block_till_done()
    assert not os.path.exists(folder)
