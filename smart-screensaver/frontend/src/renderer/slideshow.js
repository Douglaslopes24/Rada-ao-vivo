// Apresentação de imagens com transição suave (usada no fundo e no elemento Fotos).
import { LitElement, css, html } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { t } from "../shared/i18n.js";
import { expandSources, preload, resolveSrc } from "../shared/media.js";
import { define, deepEqual, shuffle } from "../shared/util.js";

const KB_ORIGINS = ["0% 0%", "100% 0%", "0% 100%", "100% 100%", "50% 50%", "30% 70%", "70% 30%"];

class SsvSlideshow extends LitElement {
  static properties = {
    hass: { attribute: false },
    spec: { attribute: false },
    editor: { type: Boolean },
    _layers: { state: true },
    _active: { state: true },
    _empty: { state: true },
  };

  static styles = css`
    :host {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      overflow: hidden;
      border-radius: inherit;
    }
    .layer {
      position: absolute;
      inset: 0;
      z-index: 0;
    }
    .layer.on {
      z-index: 1;
      animation: fadeIn var(--dur, 1500ms) ease-in-out both;
    }
    .slide .layer.on {
      animation-name: slideIn;
    }
    .slide .layer.off {
      animation: slideOut var(--dur, 1500ms) ease-in-out both;
    }
    .layer img {
      width: 100%;
      height: 100%;
      display: block;
    }
    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    @keyframes slideIn {
      from {
        transform: translateX(100%);
      }
      to {
        transform: none;
      }
    }
    @keyframes slideOut {
      from {
        transform: none;
      }
      to {
        transform: translateX(-100%);
      }
    }
    .kb img {
      animation: kenburns var(--kb-duration, 20s) ease-in-out forwards;
    }
    @keyframes kenburns {
      from {
        transform: scale(1);
      }
      to {
        transform: scale(1.18);
      }
    }
    .empty {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(255, 255, 255, 0.75);
      font: 500 16px system-ui, sans-serif;
      background: repeating-linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.06) 0 10px,
        rgba(255, 255, 255, 0.12) 10px 20px
      );
      text-align: center;
    }
  `;

  constructor() {
    super();
    this._layers = [null, null];
    this._active = 0;
    this._refs = [];
    this._index = -1;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._timer);
    this._timer = undefined;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this._refs.length) this._schedule(0);
  }

  willUpdate(changed) {
    if (changed.has("spec") && !deepEqual(changed.get("spec"), this.spec)) {
      this._load();
    } else if (changed.has("hass") && !changed.get("hass") && this.spec) {
      this._load();
    }
  }

  async _load() {
    if (!this.hass) return;
    const token = (this._loadToken = Symbol("load"));
    let refs = await expandSources(this.hass, this.spec || {});
    if (token !== this._loadToken) return;
    if (this.spec?.shuffle) refs = shuffle(refs);
    this._refs = refs;
    this._index = -1;
    this._empty = refs.length === 0;
    clearTimeout(this._timer);
    if (refs.length) this._next();
  }

  _schedule(delay) {
    clearTimeout(this._timer);
    if (!this.isConnected || this._refs.length < 2) return;
    this._timer = setTimeout(() => this._next(), delay);
  }

  get _interval() {
    return Math.max(3, Number(this.spec?.interval) || 20) * 1000;
  }

  async _next() {
    if (!this._refs.length) return;
    let attempts = 0;
    while (attempts < Math.min(this._refs.length, 5)) {
      attempts++;
      this._index = (this._index + 1) % this._refs.length;
      if (this._index === 0 && this.spec?.shuffle && this._refs.length > 2) {
        this._refs = shuffle(this._refs);
      }
      let url;
      try {
        url = await resolveSrc(this.hass, this._refs[this._index]);
      } catch (_err) {
        continue;
      }
      if (!url || !(await preload(url))) continue;
      if (!this.isConnected) return;
      const next = this._layers[this._active] ? 1 - this._active : this._active;
      const layers = [...this._layers];
      layers[next] = {
        url,
        key: `${this._index}-${Date.now()}`,
        origin: KB_ORIGINS[Math.floor(Math.random() * KB_ORIGINS.length)],
      };
      this._layers = layers;
      this._previous = this._active;
      this._active = next;
      break;
    }
    this._schedule(this._interval);
  }

  render() {
    const spec = this.spec || {};
    if (this._empty) {
      return html`<div class="empty">${this.editor ? t("Nenhuma imagem na origem escolhida") : ""}</div>`;
    }
    const transition = spec.transition || "fade";
    const duration = transition === "none" ? 0 : Math.max(0, Number(spec.transition_ms) || 1500);
    const kb = spec.kenburns || transition === "kenburns";
    const fit = spec.fit || "cover";
    return html`<div class=${`${transition === "slide" ? "slide" : ""} ${kb ? "kb" : ""}`}>
      ${this._layers.map((layer, i) =>
        layer
          ? keyed(
              layer.key,
              html`<div
                class=${`layer ${i === this._active ? "on" : "off"}`}
                style="--dur:${duration}ms"
              >
                <img
                  src=${layer.url}
                  alt=""
                  style="object-fit:${fit};transform-origin:${layer.origin};--kb-duration:${(this._interval + duration) / 1000}s"
                />
              </div>`,
            )
          : "",
      )}
    </div>`;
  }
}

define("ssv-slideshow", SsvSlideshow);
