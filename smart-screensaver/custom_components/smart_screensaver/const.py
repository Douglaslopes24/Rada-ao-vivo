"""Constantes da integração Smart Screensaver."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "smart_screensaver"
NAME: Final = "Smart Screensaver"
VERSION: Final = "1.0.3"

# Armazenamento próprio (config/.storage/smart_screensaver.data)
STORAGE_KEY: Final = f"{DOMAIN}.data"
STORAGE_VERSION: Final = 1
STORAGE_MINOR_VERSION: Final = 1
SAVE_DELAY: Final = 2

# Painel do editor e arquivos estáticos
PANEL_URL_PATH: Final = "smart-screensaver"
PANEL_COMPONENT: Final = "smart-screensaver-panel"
PANEL_ICON: Final = "mdi:monitor-shimmer"
STATIC_URL: Final = "/smart_screensaver_static"
RUNTIME_JS: Final = "smart-screensaver.js"
PANEL_JS: Final = "smart-screensaver-panel.js"

# Mídia enviada pelo editor (config/smart_screensaver/media)
MEDIA_DIR: Final = "smart_screensaver/media"
MEDIA_URL: Final = "/api/smart_screensaver/media"
MAX_IMAGE_BYTES: Final = 25 * 1024 * 1024
MAX_VIDEO_BYTES: Final = 200 * 1024 * 1024
IMAGE_TYPES: Final = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/avif": ".avif",
}
VIDEO_TYPES: Final = {
    "video/mp4": ".mp4",
    "video/webm": ".webm",
}

# Opções da entrada de configuração
CONF_SIDEBAR_TITLE: Final = "sidebar_title"
CONF_SHOW_IN_SIDEBAR: Final = "show_in_sidebar"
DEFAULT_SIDEBAR_TITLE: Final = "Descanso de tela"

# Eventos do barramento do Home Assistant
EVENT_ACTIVATED: Final = f"{DOMAIN}_activated"
EVENT_DEACTIVATED: Final = f"{DOMAIN}_deactivated"

# Sinais internos (dispatcher)
SIGNAL_DEVICE_UPDATED: Final = f"{DOMAIN}_device_updated_{{}}"
SIGNAL_DEVICE_REGISTERED: Final = f"{DOMAIN}_device_registered"
SIGNAL_DEVICE_REMOVED: Final = f"{DOMAIN}_device_removed"
SIGNAL_DATA_CHANGED: Final = f"{DOMAIN}_data_changed"

# Serviços
SERVICE_ACTIVATE: Final = "activate"
SERVICE_DEACTIVATE: Final = "deactivate"
SERVICE_TOGGLE: Final = "toggle"
SERVICE_SET_LAYOUT: Final = "set_layout"
SERVICE_SHOW_MESSAGE: Final = "show_message"
SERVICE_RELOAD_BROWSER: Final = "reload_browser"

ATTR_LAYOUT: Final = "layout"
ATTR_DURATION: Final = "duration"
ATTR_MESSAGE: Final = "message"
ATTR_TITLE: Final = "title"

# Motivos de ativação/desativação relatados pelo tablet ou pelo backend
REASON_IDLE: Final = "idle"
REASON_TOUCH: Final = "touch"
REASON_SCHEDULE: Final = "schedule"
REASON_ENTITY: Final = "entity"
REASON_COMMAND: Final = "command"
REASON_PREVIEW: Final = "preview"

# Comandos enviados ao tablet
CMD_ACTIVATE: Final = "activate"
CMD_DEACTIVATE: Final = "deactivate"
CMD_TOGGLE: Final = "toggle"
CMD_MESSAGE: Final = "message"
CMD_IDENTIFY: Final = "identify"
CMD_PREVIEW: Final = "preview"
CMD_RELOAD: Final = "reload"

# Navegadores que nunca foram registrados como tablet somem após este prazo
PENDING_DEVICE_TTL_DAYS: Final = 30
