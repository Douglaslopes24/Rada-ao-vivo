// Área de edição: prévia ao vivo + seleção, arrastar, redimensionar e guias.
import { LitElement, css, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../shared/util.js";
import "../renderer/stage.js";
import { autoFit } from "../shared/fit.js";
import { CATALOG } from "./catalog.js";
import { containsPoint, resizeRotated, scaleTextStyle, snapMove, snapResize } from "./geometry.js";

// Laterais primeiro: os cantos ficam por cima quando as alças se encostam.
const HANDLES = ["n", "e", "s", "w", "nw", "ne", "se", "sw"];
// Abaixo deste tamanho na tela (px) só os cantos aparecem.
const MIN_SIDE_HANDLES = 40;

export const DRAG_TYPE = "application/x-ssv-element";

class SsvEditorCanvas extends LitElement {
  static properties = {
    hass: { attribute: false },
    layout: { attribute: false },
    selectedId: { type: String },
    zoom: { type: Number }, // 0 = ajustar à área
    grid: { type: Number },
    showGrid: { type: Boolean },
    snap: { type: Boolean },
    _size: { state: true },
    _guides: { state: true },
    _hoverId: { state: true },
    _dropping: { state: true },
  };

  static styles = css`
    :host {
      display: block;
      position: relative;
      overflow: auto;
      background:
        radial-gradient(circle at 1px 1px, rgba(127, 127, 127, 0.18) 1px, transparent 0) 0 0 / 22px 22px,
        var(--ssv-canvas-bg, #0d0f13);
      outline: none;
    }
    .center {
      min-width: 100%;
      min-height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px;
      box-sizing: border-box;
    }
    .frame {
      position: relative;
      flex: none;
      box-shadow:
        0 0 0 1px rgba(255, 255, 255, 0.08),
        0 20px 60px rgba(0, 0, 0, 0.5);
      border-radius: 4px;
    }
    ssv-stage {
      position: absolute;
      inset: 0;
    }
    .overlay {
      position: absolute;
      inset: 0;
      touch-action: none;
    }
    .overlay.dropping {
      outline: 2px dashed var(--ssv-accent, #03a9f4);
      outline-offset: 4px;
    }
    .gridlines {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.07) 1px, transparent 1px);
    }
    .box {
      position: absolute;
      box-sizing: border-box;
      cursor: move;
    }
    .box.locked {
      cursor: default;
    }
    .box.hover {
      outline: 1px solid rgba(3, 169, 244, 0.6);
    }
    .box.selected {
      outline: 2px solid var(--ssv-accent, #03a9f4);
    }
    .handle {
      position: absolute;
      width: 12px;
      height: 12px;
      margin: -6px 0 0 -6px;
      background: #fff;
      border: 2px solid var(--ssv-accent, #03a9f4);
      border-radius: 3px;
      box-sizing: border-box;
      z-index: 2;
      touch-action: none;
    }
    /* Área de toque maior que a alça, voltada para fora da caixa, para as
       alças de um elemento pequeno não disputarem o mesmo ponto. */
    .handle::after {
      content: "";
      position: absolute;
      inset: -4px;
    }
    .handle.nw::after {
      inset: -12px -2px -2px -12px;
    }
    .handle.ne::after {
      inset: -12px -12px -2px -2px;
    }
    .handle.se::after {
      inset: -2px -12px -12px -2px;
    }
    .handle.sw::after {
      inset: -2px -2px -12px -12px;
    }
    .handle.n::after {
      inset: -12px -6px -2px -6px;
    }
    .handle.s::after {
      inset: -2px -6px -12px -6px;
    }
    .handle.e::after {
      inset: -6px -12px -6px -2px;
    }
    .handle.w::after {
      inset: -6px -2px -6px -12px;
    }
    @media (pointer: coarse) {
      .handle {
        width: 18px;
        height: 18px;
        margin: -9px 0 0 -9px;
        border-radius: 50%;
      }
    }
    .handle.nw,
    .handle.se {
      cursor: nwse-resize;
    }
    .handle.ne,
    .handle.sw {
      cursor: nesw-resize;
    }
    .handle.n,
    .handle.s {
      cursor: ns-resize;
    }
    .handle.e,
    .handle.w {
      cursor: ew-resize;
    }
    .size {
      position: absolute;
      left: 50%;
      top: 100%;
      transform: translate(-50%, 8px);
      background: var(--ssv-accent, #03a9f4);
      color: #fff;
      font: 600 11px system-ui, sans-serif;
      padding: 2px 6px;
      border-radius: 4px;
      white-space: nowrap;
      pointer-events: none;
    }
    .guide {
      position: absolute;
      background: #ff4081;
      pointer-events: none;
      z-index: 3;
    }
    .guide.x {
      top: -10000px;
      bottom: -10000px;
      width: 1px;
    }
    .guide.y {
      left: -10000px;
      right: -10000px;
      height: 1px;
    }
    .frame-label {
      position: absolute;
      top: -22px;
      left: 0;
      font: 12px system-ui, sans-serif;
      color: rgba(255, 255, 255, 0.55);
      white-space: nowrap;
    }
  `;

  constructor() {
    super();
    this.zoom = 0;
    this.grid = 10;
    this.snap = true;
    this._size = { width: 800, height: 600 };
    this._guides = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this.tabIndex = 0;
    this._observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      this._size = { width, height };
    });
    this._observer.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._observer?.disconnect();
  }

  /** Escala efetiva (ajustada à área ou zoom fixo). */
  get scale() {
    if (this.zoom) return this.zoom;
    const layout = this.layout;
    if (!layout) return 1;
    const pad = 64;
    return Math.max(
      0.05,
      Math.min((this._size.width - pad) / layout.width, (this._size.height - pad) / layout.height),
    );
  }

  _emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  // ----------------------------------------------------------- ponteiro

  _toLayout(event) {
    const rect = this.renderRoot.querySelector(".overlay").getBoundingClientRect();
    const s = this.scale;
    return { x: (event.clientX - rect.left) / s, y: (event.clientY - rect.top) / s };
  }

  _elementAt(point) {
    const elements = this.layout?.elements || [];
    for (let i = elements.length - 1; i >= 0; i--) {
      if (containsPoint(elements[i], point)) return elements[i];
    }
    return null;
  }

  _onPointerDown(event) {
    if (event.button !== 0) return;
    this.focus({ preventScroll: true });
    const handle = event.target.dataset?.handle;
    const point = this._toLayout(event);
    const selected = this.layout.elements.find((el) => el.id === this.selectedId);
    let target = null;
    if (handle && selected) {
      target = selected;
    } else {
      // Clique repetido no elemento selecionado mantém a seleção mesmo sob outro.
      target =
        selected && this._contains(selected, point) && !event.altKey ? selected : this._elementAt(point);
    }
    if (!target) {
      this._emit("ssv-select", { id: null });
      return;
    }
    if (target.id !== this.selectedId) this._emit("ssv-select", { id: target.id });
    if (target.locked) return;
    event.preventDefault();
    this.renderRoot.querySelector(".overlay").setPointerCapture(event.pointerId);
    this._drag = {
      id: target.id,
      handle: handle || null,
      start: { x: target.x, y: target.y, w: target.w, h: target.h },
      rotation: Number(target.rotation) || 0,
      type: target.type,
      style: target.style || {},
      // Canto de um elemento de texto: escala tudo junto, fonte inclusive.
      scaleText: Boolean(handle && handle.length === 2 && CATALOG[target.type]?.text),
      origin: point,
      moved: false,
    };
  }

  _contains(el, point) {
    return containsPoint(el, point);
  }

  _onPointerMove(event) {
    const point = this._toLayout(event);
    if (!this._drag) {
      const hover = this._elementAt(point);
      const id = hover ? hover.id : null;
      if (id !== this._hoverId) this._hoverId = id;
      return;
    }
    const drag = this._drag;
    const dx = point.x - drag.origin.x;
    const dy = point.y - drag.origin.y;
    if (!drag.moved && Math.hypot(dx, dy) * this.scale < 3) return;
    drag.moved = true;
    const others = this.layout.elements.filter((el) => el.id !== drag.id);
    const canvas = { width: this.layout.width, height: this.layout.height };
    const options = {
      threshold: 6 / this.scale,
      grid: event.altKey ? 0 : this.grid,
      snap: this.snap && !event.altKey,
    };
    let box;
    let style;
    if (drag.handle) {
      const keepRatio = drag.scaleText || event.shiftKey;
      const resized = resizeRotated(drag.start, drag.rotation, drag.handle, dx, dy, { keepRatio });
      if (keepRatio || drag.rotation) {
        // Proporção travada ou elemento girado: sem guias, que puxariam só uma borda.
        box = {
          x: Math.round(resized.x),
          y: Math.round(resized.y),
          w: Math.round(resized.w),
          h: Math.round(resized.h),
          guides: [],
        };
      } else {
        box = snapResize(resized, drag.handle, others, canvas, options);
      }
      if (drag.scaleText) style = scaleTextStyle(drag.type, drag.style, resized.w / drag.start.w);
    } else {
      let x = drag.start.x + dx;
      let y = drag.start.y + dy;
      if (event.shiftKey) {
        // Shift: trava no eixo dominante.
        if (Math.abs(dx) > Math.abs(dy)) y = drag.start.y;
        else x = drag.start.x;
      }
      const moved = snapMove({ x, y, w: drag.start.w, h: drag.start.h }, others, canvas, options);
      box = { ...moved, w: drag.start.w, h: drag.start.h };
    }
    this._guides = box.guides;
    const { guides: _g, ...geometry } = box;
    const changes = style ? { ...geometry, style } : geometry;
    this._emit("ssv-element-change", { id: drag.id, changes, commit: false });
  }

  _onPointerUp() {
    const drag = this._drag;
    this._drag = null;
    this._guides = [];
    if (drag?.moved) this._emit("ssv-element-change", { id: drag.id, changes: {}, commit: true });
  }

  // ----------------------------------------------------- arrastar da paleta

  _onDragOver(event) {
    if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    this._dropping = true;
  }

  _onDrop(event) {
    this._dropping = false;
    const type = event.dataTransfer.getData(DRAG_TYPE);
    if (!type) return;
    event.preventDefault();
    this._emit("ssv-element-add", { type, at: this._toLayout(event) });
  }

  // --------------------------------------------------------------- desenho

  _box(el, s) {
    const selected = el.id === this.selectedId;
    const style = `left:${el.x * s}px;top:${el.y * s}px;width:${el.w * s}px;height:${el.h * s}px;${
      el.rotation ? `transform:rotate(${el.rotation}deg);` : ""
    }`;
    return html`<div
      class="box ${selected ? "selected" : ""} ${el.id === this._hoverId && !selected ? "hover" : ""} ${el.locked
        ? "locked"
        : ""}"
      style=${style}
    >
      ${selected && !el.locked
        ? HANDLES.map((handle) => {
            // Num elemento pequeno as alças laterais encostariam nos cantos.
            if ((handle === "n" || handle === "s") && el.w * s < MIN_SIDE_HANDLES) return nothing;
            if ((handle === "e" || handle === "w") && el.h * s < MIN_SIDE_HANDLES) return nothing;
            const left = handle.includes("w") ? 0 : handle.includes("e") ? 100 : 50;
            const top = handle.includes("n") ? 0 : handle.includes("s") ? 100 : 50;
            return html`<div class="handle ${handle}" data-handle=${handle} style="left:${left}%;top:${top}%"></div>`;
          })
        : nothing}
      ${selected && this._drag?.moved
        ? html`<div class="size">
            ${Math.round(el.x)}, ${Math.round(el.y)} · ${Math.round(el.w)}×${Math.round(el.h)}${this._drag.scaleText && !autoFit(el)
              ? ` · ${el.style?.font_size}px`
              : ""}
          </div>`
        : nothing}
    </div>`;
  }

  render() {
    const layout = this.layout;
    if (!layout) return nothing;
    const s = this.scale;
    const width = layout.width * s;
    const height = layout.height * s;
    const gridPx = (this.grid || 10) * s;
    return html`<div class="center">
      <div class="frame" style="width:${width}px;height:${height}px">
        <div class="frame-label">${layout.width}×${layout.height} · ${Math.round(s * 100)}%</div>
        <ssv-stage .hass=${this.hass} .layout=${layout} mode="editor" .scale=${s}></ssv-stage>
        ${this.showGrid && gridPx >= 4
          ? html`<div class="gridlines" style="background-size:${gridPx}px ${gridPx}px"></div>`
          : nothing}
        <div
          class="overlay ${this._dropping ? "dropping" : ""}"
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
          @pointerleave=${() => (this._hoverId = null)}
          @dragover=${this._onDragOver}
          @dragleave=${() => (this._dropping = false)}
          @drop=${this._onDrop}
        >
          ${repeat(
            layout.elements,
            (el) => el.id,
            (el) => this._box(el, s),
          )}
          ${this._guides.map(
            (guide) =>
              html`<div
                class="guide ${guide.axis}"
                style=${guide.axis === "x" ? `left:${guide.pos * s}px` : `top:${guide.pos * s}px`}
              ></div>`,
          )}
        </div>
      </div>
    </div>`;
  }
}

define("ssv-editor-canvas", SsvEditorCanvas);
