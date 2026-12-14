"""Biblioteca de mídia: envio pelo editor e entrega autenticada aos tablets.

Os arquivos ficam em ``config/smart_screensaver/media`` (fora de ``www``),
então não são públicos: o tablet usa um caminho assinado pelo próprio Home
Assistant (``auth/sign_path``) para carregar cada imagem ou vídeo.
"""

from __future__ import annotations

import contextlib
import logging
import os
import shutil
import time
from typing import Any

from aiohttp import BodyPartReader, web
from homeassistant.components.http import KEY_HASS_USER, HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.helpers.http import KEY_HASS

from .const import (
    IMAGE_TYPES,
    MAX_IMAGE_BYTES,
    MAX_VIDEO_BYTES,
    MEDIA_DIR,
    MEDIA_URL,
    VIDEO_TYPES,
)
from .model import ID_RE, new_id
from .util import get_manager

_LOGGER = logging.getLogger(__name__)
CHUNK = 256 * 1024


def media_dir(hass: HomeAssistant) -> str:
    """Pasta onde os arquivos ficam guardados."""
    return hass.config.path(*MEDIA_DIR.split("/"))


def sniff_content_type(head: bytes) -> str | None:
    """Descobre o tipo real do arquivo pelos primeiros bytes.

    O tipo declarado pelo navegador não é confiável; só aceitamos formatos
    de imagem e vídeo conhecidos (SVG fica de fora por poder conter scripts).
    """
    if head.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if head[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "image/webp"
    if head[4:8] == b"ftyp":
        brand = head[8:12]
        if brand in (b"avif", b"avis"):
            return "image/avif"
        return "video/mp4"
    if head.startswith(b"\x1a\x45\xdf\xa3"):
        return "video/webm"
    return None


def _safe_name(name: str) -> str:
    base = os.path.basename(name or "").strip() or "arquivo"
    return "".join(ch for ch in base if ch.isprintable())[:120]


class MediaUploadView(HomeAssistantView):
    """POST multipart com o campo ``file`` (somente administradores)."""

    url = MEDIA_URL
    name = "api:smart_screensaver:media_upload"
    requires_auth = True

    async def post(self, request: web.Request) -> web.Response:
        """Recebe um arquivo em partes, validando tipo e tamanho."""
        user = request[KEY_HASS_USER]
        if not user.is_admin:
            return self.json_message("Somente administradores", 403)
        hass: HomeAssistant = request.app[KEY_HASS]
        manager = get_manager(hass)

        try:
            reader = await request.multipart()
        except (AssertionError, ValueError):
            return self.json_message("Envio multipart esperado", 400)

        part = await reader.next()
        while part is not None and (
            not isinstance(part, BodyPartReader) or part.name != "file"
        ):
            part = await reader.next()
        if part is None:
            return self.json_message("Campo 'file' ausente", 400)

        folder = media_dir(hass)
        await hass.async_add_executor_job(lambda: os.makedirs(folder, exist_ok=True))
        media_id = new_id("med_")
        tmp_path = os.path.join(folder, f".{media_id}.part")
        handle = await hass.async_add_executor_job(open, tmp_path, "wb")
        size = 0
        content_type: str | None = None
        limit = MAX_VIDEO_BYTES
        try:
            while chunk := await part.read_chunk(CHUNK):
                if content_type is None:
                    content_type = sniff_content_type(chunk[:32])
                    if content_type is None:
                        raise _Rejected(UNSUPPORTED, 415)
                    limit = (
                        MAX_IMAGE_BYTES if content_type in IMAGE_TYPES else MAX_VIDEO_BYTES
                    )
                size += len(chunk)
                if size > limit:
                    raise _Rejected(
                        f"Arquivo grande demais (limite de {limit // (1024 * 1024)} MB)",
                        413,
                    )
                await hass.async_add_executor_job(handle.write, chunk)
        except _Rejected as err:
            await hass.async_add_executor_job(handle.close)
            await hass.async_add_executor_job(_remove_quietly, tmp_path)
            return self.json_message(err.message, err.status)
        except Exception:
            await hass.async_add_executor_job(handle.close)
            await hass.async_add_executor_job(_remove_quietly, tmp_path)
            raise
        await hass.async_add_executor_job(handle.close)

        if content_type is None or size == 0:
            await hass.async_add_executor_job(_remove_quietly, tmp_path)
            return self.json_message("Arquivo vazio", 400)

        extension = IMAGE_TYPES.get(content_type) or VIDEO_TYPES[content_type]
        filename = f"{media_id}{extension}"
        await hass.async_add_executor_job(
            os.replace, tmp_path, os.path.join(folder, filename)
        )
        record: dict[str, Any] = {
            "id": media_id,
            "name": _safe_name(part.filename or filename),
            "filename": filename,
            "content_type": content_type,
            "kind": "image" if content_type in IMAGE_TYPES else "video",
            "size": size,
            "created_at": time.time(),
        }
        manager.store.async_add_media(record)
        return self.json(record)


class MediaFileView(HomeAssistantView):
    """Entrega um arquivo da biblioteca (exige login ou caminho assinado)."""

    url = MEDIA_URL + "/{media_id}"
    name = "api:smart_screensaver:media_file"
    requires_auth = True

    async def get(self, request: web.Request, media_id: str) -> web.StreamResponse:
        """Procura pelo id (nunca por caminho), evitando acesso a outros arquivos."""
        hass: HomeAssistant = request.app[KEY_HASS]
        if not ID_RE.match(media_id):
            return web.Response(status=404)
        record = get_manager(hass).store.media.get(media_id)
        if record is None:
            return web.Response(status=404)
        path = os.path.join(media_dir(hass), os.path.basename(record["filename"]))
        if not await hass.async_add_executor_job(os.path.isfile, path):
            return web.Response(status=404)
        return web.FileResponse(
            path,
            headers={
                "Content-Type": record["content_type"],
                "Cache-Control": "private, max-age=604800, immutable",
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy": "default-src 'none'; sandbox",
            },
        )


UNSUPPORTED = "Formato não suportado (use JPG, PNG, WebP, GIF, AVIF, MP4 ou WebM)"


class _Rejected(Exception):
    def __init__(self, message: str, status: int) -> None:
        super().__init__(message)
        self.message = message
        self.status = status


def _remove_quietly(path: str) -> None:
    with contextlib.suppress(FileNotFoundError):
        os.remove(path)


async def async_delete_media_file(hass: HomeAssistant, record: dict[str, Any]) -> None:
    """Apaga o arquivo de um item removido da biblioteca."""
    path = os.path.join(media_dir(hass), os.path.basename(record["filename"]))
    await hass.async_add_executor_job(_remove_quietly, path)


async def async_delete_all_media(hass: HomeAssistant) -> None:
    """Apaga a pasta inteira (integração removida)."""
    folder = hass.config.path(MEDIA_DIR.split("/")[0])
    await hass.async_add_executor_job(lambda: shutil.rmtree(folder, ignore_errors=True))
