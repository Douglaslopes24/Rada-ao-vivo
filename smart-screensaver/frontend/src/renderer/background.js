// Papel de parede: cor, gradiente, imagem, apresentação de fotos ou vídeo.
import { LitElement, css, html } from "lit";
import { resolveSrc } from "../shared/media.js";
import { define } from "../shared/util.js";
import "./slideshow.js";

export function gradientCss(gradient = {}) {
  const stops = [gradient.from || "#0f2027", gradient.via, gradient.to || "#2c5364"].filter(Boolean);
  if (gradient.kind === "radial") return `radial-gradient(circle at center, ${stops.join(", ")})`;
  return `linear-gradient(${Number(gradient.angle ?? 135)}deg, ${stops.join(", ")})`;
}

class SsvBackground extends LitElement {
  static properties = {
    hass: { attribute: false },
    background: { attribute: false },
    editor: { type: Boolean },
    _url: { state: true },
  };

  static styles = css`
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
      display: block;
    }
    .fill,
    img,
    video,
    ssv-slideshow {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .kb {
      animation: kb 40s ease-in-out infinite alternate;
    }
    @keyframes kb {
      from {
        transform: scale(1) translate(0, 0);
      }
      to {
        transform: scale(1.15) translate(-2%, -1%);
      }
    }
    .dim {
      position: absolute;
      inset: 0;
      background: #000;
      pointer-events: none;
    }
  `;

  willUpdate(changed) {
    if (!changed.has("background") && !(changed.has("hass") && !changed.get("hass"))) return;
    const bg = this.background || {};
    const ref = bg.type === "image" ? bg.src : bg.type === "video" ? bg.video : undefined;
    if (ref === this._ref) return;
    this._ref = ref;
    this._url = undefined;
    if (ref && this.hass) {
      resolveSrc(this.hass, ref)
        .then((url) => {
          if (this._ref === ref) this._url = url;
        })
        .catch(() => {});
    }
  }

  shouldUpdate(changed) {
    // Mudanças de estado do Home Assistant não afetam o fundo.
    return !(changed.size === 1 && changed.has("hass") && changed.get("hass"));
  }

  _content(bg) {
    const fit = bg.fit || "cover";
    const blur = Number(bg.blur) || 0;
    const filter = blur ? `filter:blur(${blur}px);transform:scale(1.05)` : "";
    switch (bg.type) {
      case "gradient":
        return html`<div class="fill" style="background:${gradientCss(bg.gradient)}"></div>`;
      case "image":
        return this._url
          ? html`<img class=${bg.kenburns ? "kb" : ""} src=${this._url} alt="" style="object-fit:${fit};${filter}" />`
          : html``;
      case "slideshow":
        return html`<ssv-slideshow
          style=${filter}
          .hass=${this.hass}
          .spec=${{ fit, ...(bg.slideshow || {}) }}
          ?editor=${this.editor}
        ></ssv-slideshow>`;
      case "video":
        return this._url
          ? html`<video
              src=${this._url}
              autoplay
              muted
              loop
              playsinline
              disablepictureinpicture
              style="object-fit:${fit};${filter}"
            ></video>`
          : html``;
      default:
        return html``;
    }
  }

  render() {
    const bg = this.background || { type: "color", color: "#000000" };
    const dim = Math.min(0.95, Math.max(0, Number(bg.dim) || 0));
    return html`<div class="fill" style="background:${bg.color || "#000"}"></div>
      ${this._content(bg)}
      ${dim ? html`<div class="dim" style="opacity:${dim}"></div>` : ""}`;
  }
}

define("ssv-background", SsvBackground);
