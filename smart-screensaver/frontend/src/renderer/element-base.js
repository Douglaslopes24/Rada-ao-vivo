// Base dos elementos desenhados no palco.
import { LitElement, css } from "lit";
import { autoFit, nextFitSize } from "../shared/fit.js";

export class SsvElement extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    editor: { type: Boolean },
  };

  static baseStyles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }
    .empty {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      font: 500 16px system-ui, sans-serif;
      color: rgba(255, 255, 255, 0.75);
      background: repeating-linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.06) 0 10px,
        rgba(255, 255, 255, 0.12) 10px 20px
      );
      border: 1px dashed rgba(255, 255, 255, 0.4);
      border-radius: 8px;
      text-align: center;
      padding: 8px;
      box-sizing: border-box;
      text-shadow: none;
    }
    /* Ajuste à caixa: o conteúdo (.fit) fica no tamanho natural e a fonte é
       recalculada para ele caber na caixa, alinhado como o texto. */
    :host([fit]) {
      display: flex;
      flex-direction: row;
      justify-content: inherit;
      align-items: inherit;
    }
    :host([fit]) .fit {
      flex: none;
      width: max-content;
      max-width: none;
    }
    :host([fit="height"]) .fit {
      flex: 1 1 auto;
      width: auto;
      min-width: 0;
    }
  `;

  get props() {
    return this.config?.props || {};
  }

  get styleConfig() {
    return this.config?.style || {};
  }

  constructor() {
    super();
    this._onFonts = () => this._fit();
  }

  connectedCallback() {
    super.connectedCallback();
    // Só a caixa é observada: mudar a fonte do conteúdo não muda a caixa,
    // então não há laço de redimensionamento.
    this._fitObserver = new ResizeObserver(() => this._fit());
    this._fitObserver.observe(this);
    document.fonts?.addEventListener?.("loadingdone", this._onFonts);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._fitObserver?.disconnect();
    this._fitObserver = undefined;
    document.fonts?.removeEventListener?.("loadingdone", this._onFonts);
  }

  /** "both": cabe na largura e na altura; "height": só na altura (largura fluida). */
  fitAxis() {
    return "both";
  }

  update(changed) {
    super.update(changed);
    const on = autoFit(this.config);
    if (on) this.setAttribute("fit", this.fitAxis());
    else this.removeAttribute("fit");
    this._fit();
  }

  _fit() {
    const box = this.renderRoot?.querySelector?.(".fit");
    if (!box) return;
    if (!this.hasAttribute("fit")) {
      box.style.fontSize = "";
      return;
    }
    const W = this.clientWidth;
    const H = this.clientHeight;
    const heightOnly = this.getAttribute("fit") === "height";
    // Poucas iterações: o conteúdo é quase todo em "em", então converge rápido.
    for (let i = 0; i < 4; i++) {
      const current = parseFloat(box.style.fontSize) || parseFloat(getComputedStyle(this).fontSize) || 32;
      const w = heightOnly ? null : box.offsetWidth;
      const next = nextFitSize(current, w, box.offsetHeight, W, H);
      if (next === undefined) return;
      box.style.fontSize = `${next}px`;
    }
  }

  /** Entidades que, ao mudar, exigem redesenho. */
  watchedEntities() {
    return [];
  }

  /** Evita redesenhar a cada mudança de estado irrelevante do Home Assistant. */
  shouldUpdate(changed) {
    if (changed.size === 1 && changed.has("hass")) {
      const old = changed.get("hass");
      if (!old || !this.hass) return true;
      return this.watchedEntities().some((id) => old.states?.[id] !== this.hass.states?.[id]);
    }
    return true;
  }
}
