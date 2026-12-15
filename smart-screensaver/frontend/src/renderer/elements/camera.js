// Câmera: imagem atualizada periodicamente, MJPEG ou transmissão ao vivo.
import { css, html } from "lit";
import { entityName } from "../../shared/hass.js";
import { t } from "../../shared/i18n.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

// Tempo para o player do HA mostrar algo antes de cairmos para MJPEG.
const STREAM_TIMEOUT = 12000;

// Procura, atravessando shadow roots, um vídeo ou imagem que já tenha conteúdo.
function hasMedia(node, depth = 0) {
  const root = node.shadowRoot;
  if (!root || depth > 6) return false;
  for (const el of root.querySelectorAll("*")) {
    if (el.tagName === "VIDEO" && el.readyState >= 2) return true;
    if (el.tagName === "IMG" && el.naturalWidth > 0) return true;
    if (el.shadowRoot && hasMedia(el, depth + 1)) return true;
  }
  return false;
}

class SsvCamera extends SsvElement {
  static properties = {
    ...SsvElement.properties,
    _src: { state: true },
    _hls: { state: true },
    _failed: { state: true },
  };

  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        position: relative;
        overflow: hidden;
        border-radius: inherit;
        background: #000;
      }
      img,
      video,
      ha-camera-stream {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: inherit;
      }
      ha-camera-stream {
        --video-max-height: 100%;
      }
      .label {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 0.4em 0.7em;
        font-size: 0.45em;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.65));
        color: #fff;
        text-align: left;
      }
    `,
  ];

  watchedEntities() {
    return this.props.entity ? [this.props.entity] : [];
  }

  connectedCallback() {
    super.connectedCallback();
    this._restart();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._timer);
    clearTimeout(this._watchdog);
    this._timer = undefined;
  }

  updated(changed) {
    if (changed.has("config")) {
      this._streamFailed = false;
      this._restart();
    }
    else if (changed.has("hass") && (!this._src || this._failed) && !this._hls) this._restart();
  }

  get _mode() {
    return this.props.mode || "snapshot";
  }

  _restart() {
    clearInterval(this._timer);
    clearTimeout(this._watchdog);
    this._timer = undefined;
    this._failed = false;
    const stateObj = this.hass?.states?.[this.props.entity];
    if (!stateObj) {
      this._src = undefined;
      return;
    }
    const mode = this._mode;
    if (mode === "mjpeg" || (mode === "live" && !this._canStream())) {
      if (mode === "live" && this._canHls()) {
        this._startHls();
        return;
      }
      const token = stateObj.attributes.access_token;
      this._src = `/api/camera_proxy_stream/${stateObj.entity_id}?token=${token}`;
      return;
    }
    if (mode === "live") {
      this._watchStream();
      return;
    }
    this._refreshSnapshot();
    const seconds = Math.max(1, Number(this.props.refresh) || 5);
    this._timer = setInterval(() => this._refreshSnapshot(), seconds * 1000);
  }

  _canStream() {
    return !this._streamFailed && Boolean(customElements.get("ha-camera-stream"));
  }

  // O player do HA depende de detalhes internos do frontend, que mudam entre
  // versões. Se ele não mostrar imagem a tempo, usa o MJPEG (ou HLS nativo).
  _watchStream() {
    this._watchdog = setTimeout(() => {
      const player = this.renderRoot.querySelector("ha-camera-stream");
      if (!player || hasMedia(player)) return;
      this._streamFailed = true;
      this._restart();
      this.requestUpdate();
    }, STREAM_TIMEOUT);
  }

  _canHls() {
    const video = document.createElement("video");
    return Boolean(video.canPlayType("application/vnd.apple.mpegurl"));
  }

  async _startHls() {
    try {
      const result = await this.hass.callWS({
        type: "camera/stream",
        entity_id: this.props.entity,
      });
      this._hls = result.url;
    } catch (_err) {
      const stateObj = this.hass?.states?.[this.props.entity];
      this._src = `/api/camera_proxy_stream/${this.props.entity}?token=${stateObj?.attributes?.access_token}`;
    }
  }

  _refreshSnapshot() {
    const stateObj = this.hass?.states?.[this.props.entity];
    const picture = stateObj?.attributes?.entity_picture;
    if (!picture) return;
    const url = `${picture}${picture.includes("?") ? "&" : "?"}t=${Date.now()}`;
    // Carrega antes de trocar, para não piscar.
    const img = new Image();
    img.onload = () => {
      this._src = url;
      this._failed = false;
    };
    img.onerror = () => {
      this._failed = true;
    };
    img.src = url;
  }

  render() {
    const p = this.props;
    const stateObj = this.hass?.states?.[p.entity];
    if (!stateObj) {
      return html`<div class="empty">${p.entity ? t("Câmera não encontrada") : t("Escolha uma câmera")}</div>`;
    }
    const fit = p.fit || "cover";
    let body;
    if (this._mode === "live" && this._canStream()) {
      body = html`<ha-camera-stream
        .hass=${this.hass}
        .stateObj=${stateObj}
        muted
        style="object-fit:${fit}"
      ></ha-camera-stream>`;
    } else if (this._hls) {
      body = html`<video
        src=${this._hls}
        autoplay
        muted
        playsinline
        style="object-fit:${fit}"
      ></video>`;
    } else if (this._src) {
      body = html`<img
        src=${this._src}
        alt=""
        style="object-fit:${fit}"
        @error=${() => (this._failed = true)}
      />`;
    } else {
      body = html`<div class="empty">${this._failed ? t("Câmera indisponível") : t("Carregando…")}</div>`;
    }
    return html`${body}
      ${p.show_name ? html`<div class="label">${p.name || entityName(this.hass, stateObj)}</div>` : ""}`;
  }
}

define("ssv-el-camera", SsvCamera);
