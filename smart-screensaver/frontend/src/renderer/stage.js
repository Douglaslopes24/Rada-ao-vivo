// Palco: desenha uma tela (fundo + elementos) em qualquer resolução.
// O mesmo componente é usado no tablet, na prévia do editor e nas miniaturas,
// então o que se vê no editor é exatamente o que o tablet mostra.
import { LitElement, css, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { styleMap } from "lit/directives/style-map.js";
import { html as staticHtml, unsafeStatic } from "lit/static-html.js";
import { define } from "../shared/util.js";
import "./background.js";
import "./elements/calendar.js";
import "./elements/camera.js";
import "./elements/clock.js";
import "./elements/entity.js";
import "./elements/iframe.js";
import "./elements/image.js";
import "./elements/media.js";
import "./elements/photos.js";
import "./elements/shape.js";
import "./elements/text.js";
import "./elements/weather.js";
import { boxStyle, textStyle } from "./style.js";

export const ELEMENT_TAGS = {
  clock: "ssv-el-clock",
  text: "ssv-el-text",
  weather: "ssv-el-weather",
  camera: "ssv-el-camera",
  photos: "ssv-el-photos",
  image: "ssv-el-image",
  entity: "ssv-el-entity",
  media: "ssv-el-media",
  shape: "ssv-el-shape",
  iframe: "ssv-el-iframe",
  calendar: "ssv-el-calendar",
};

const CLIP_TYPES = new Set(["camera", "photos", "image", "iframe", "media", "shape", "calendar"]);

/** Escala e deslocamento para encaixar o layout no espaço disponível. */
export function computeFit(layout, width, height, fit = "contain") {
  const W = layout?.width || 1280;
  const H = layout?.height || 800;
  if (!width || !height) return { sx: 1, sy: 1, ox: 0, oy: 0 };
  let sx;
  let sy;
  if (fit === "stretch") {
    sx = width / W;
    sy = height / H;
  } else {
    const s = fit === "cover" ? Math.max(width / W, height / H) : Math.min(width / W, height / H);
    sx = s;
    sy = s;
  }
  return { sx, sy, ox: (width - W * sx) / 2, oy: (height - H * sy) / 2 };
}

class SsvStage extends LitElement {
  static properties = {
    hass: { attribute: false },
    layout: { attribute: false },
    mode: { type: String },
    scale: { type: Number },
    fit: { type: String },
    shift: { attribute: false },
    animate: { type: Boolean },
    _size: { state: true },
  };

  static styles = css`
    :host {
      position: relative;
      display: block;
      overflow: hidden;
      width: 100%;
      height: 100%;
      background: #000;
      contain: strict;
      user-select: none;
      -webkit-user-select: none;
    }
    .box {
      position: absolute;
      left: 0;
      top: 0;
      transform-origin: 0 0;
      transition: transform 3s ease-in-out;
    }
    :host([mode="editor"]) .box,
    :host([mode="thumb"]) .box {
      transition: none;
    }
    .el {
      position: absolute;
      display: flex;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }
    .el > * {
      flex: 1 1 auto;
    }
    .clip {
      overflow: hidden;
    }
    :host([mode="editor"]) .el,
    :host([mode="thumb"]) .el {
      pointer-events: none;
    }
    .ghost {
      opacity: 0.25 !important;
      outline: 1px dashed rgba(255, 255, 255, 0.6);
    }
    .anim {
      animation-fill-mode: both;
      animation-timing-function: cubic-bezier(0.2, 0.7, 0.2, 1);
    }
    .anim-fade {
      animation-name: a-fade;
    }
    .anim-slide_up {
      animation-name: a-slide-up;
    }
    .anim-slide_left {
      animation-name: a-slide-left;
    }
    .anim-zoom {
      animation-name: a-zoom;
    }
    .anim-float {
      animation: a-float 9s ease-in-out infinite alternate;
    }
    @keyframes a-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes a-slide-up {
      from {
        opacity: 0;
        translate: 0 40px;
      }
    }
    @keyframes a-slide-left {
      from {
        opacity: 0;
        translate: 60px 0;
      }
    }
    @keyframes a-zoom {
      from {
        opacity: 0;
        scale: 0.85;
      }
    }
    @keyframes a-float {
      from {
        translate: 0 -6px;
      }
      to {
        translate: 0 6px;
      }
    }
  `;

  constructor() {
    super();
    this.mode = "runtime";
    this.scale = 1;
    this._size = { width: 0, height: 0 };
  }

  connectedCallback() {
    super.connectedCallback();
    this._observer = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      if (rect.width !== this._size.width || rect.height !== this._size.height) {
        this._size = { width: rect.width, height: rect.height };
      }
    });
    this._observer.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._observer?.disconnect();
    this._observer = undefined;
  }

  get metrics() {
    if (this.mode === "editor") return { sx: this.scale, sy: this.scale, ox: 0, oy: 0 };
    return computeFit(this.layout, this._size.width, this._size.height, this.fit || this.layout?.fit);
  }

  _element(el, index) {
    const editor = this.mode === "editor";
    if (el.hidden && !editor) return nothing;
    const tag = ELEMENT_TAGS[el.type];
    if (!tag) return nothing;
    const style = {
      left: `${el.x}px`,
      top: `${el.y}px`,
      width: `${el.w}px`,
      height: `${el.h}px`,
      "z-index": String(index + 1),
      opacity: String(el.opacity ?? 1),
      ...textStyle(el.style),
      ...boxStyle(el.style),
    };
    if (el.rotation) style.transform = `rotate(${el.rotation}deg)`;
    const classes = ["el"];
    if (CLIP_TYPES.has(el.type) || el.style?.radius) classes.push("clip");
    if (el.hidden) classes.push("ghost");
    const anim = el.animation || {};
    if (this.animate && anim.type && anim.type !== "none") {
      classes.push("anim", `anim-${anim.type}`);
      if (anim.type !== "float") {
        style["animation-duration"] = `${Number(anim.duration) || 900}ms`;
        style["animation-delay"] = `${Number(anim.delay) || 0}ms`;
      }
    }
    const tagName = unsafeStatic(tag);
    return html`<div
      class=${classes.join(" ")}
      style=${styleMap(style)}
      data-id=${el.id}
      data-action=${el.tap_action?.action || "default"}
    >
      ${staticHtml`<${tagName} .hass=${this.hass} .config=${el} ?editor=${editor}></${tagName}>`}
    </div>`;
  }

  render() {
    const layout = this.layout;
    if (!layout) return html``;
    const { sx, sy, ox, oy } = this.metrics;
    const shift = this.shift || { x: 0, y: 0 };
    const boxStyleMap = {
      width: `${layout.width}px`,
      height: `${layout.height}px`,
      transform: `translate(${ox + shift.x}px, ${oy + shift.y}px) scale(${sx}, ${sy})`,
    };
    return html`<ssv-background
        .hass=${this.hass}
        .background=${layout.background}
        ?editor=${this.mode === "editor"}
      ></ssv-background>
      <div class="box" style=${styleMap(boxStyleMap)}>
        ${repeat(
          layout.elements || [],
          (el) => el.id,
          (el, index) => this._element(el, index),
        )}
      </div>`;
  }

  updated(changed) {
    if (changed.has("mode")) this.setAttribute("mode", this.mode);
  }
}

define("ssv-stage", SsvStage);
