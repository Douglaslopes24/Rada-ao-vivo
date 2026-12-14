// Camada de tela cheia que mostra o descanso por cima do painel.
// O painel continua carregado por baixo, então a volta é imediata.
import { LitElement, css, html, nothing } from "lit";
import { callService } from "../shared/hass.js";
import { t } from "../shared/i18n.js";
import { define, navigate } from "../shared/util.js";
import "../renderer/stage.js";

const EASE_IN = "cubic-bezier(.2,.7,.2,1)";

export const TRANSITIONS = {
  none: null,
  fade: [{ opacity: 0 }, { opacity: 1 }],
  slide_up: [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
  slide_down: [{ transform: "translateY(-100%)" }, { transform: "translateY(0)" }],
  zoom: [
    { opacity: 0, transform: "scale(1.08)" },
    { opacity: 1, transform: "scale(1)" },
  ],
  blur: [
    { opacity: 0, filter: "blur(24px)" },
    { opacity: 1, filter: "blur(0)" },
  ],
};

const HINTS = {
  double_tap: "Toque duas vezes para voltar ao painel",
  hold: "Mantenha pressionado para voltar ao painel",
  swipe: "Deslize para voltar ao painel",
};

class SsvOverlay extends LitElement {
  static properties = {
    hass: { attribute: false },
    layout: { attribute: false },
    behavior: { attribute: false },
    dim: { type: Number },
    _visible: { state: true },
    _shift: { state: true },
    _toast: { state: true },
    _identify: { state: true },
    _hint: { state: true },
  };

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 2147483000;
      pointer-events: none;
      contain: layout style;
    }
    .screen {
      position: absolute;
      inset: 0;
      pointer-events: auto;
      background: #000;
      touch-action: none;
      cursor: none;
      overflow: hidden;
    }
    .screen.shield {
      background: transparent;
    }
    ssv-stage {
      position: absolute;
      inset: 0;
    }
    .dim {
      position: absolute;
      inset: 0;
      background: #000;
      pointer-events: none;
      transition: opacity 2s ease;
    }
    .toast {
      position: absolute;
      left: 50%;
      bottom: 6vh;
      transform: translateX(-50%);
      min-width: min(420px, 80vw);
      max-width: 90vw;
      padding: 18px 24px;
      border-radius: 18px;
      background: rgba(20, 22, 28, 0.82);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      color: #fff;
      font: 400 20px/1.35 system-ui, sans-serif;
      box-shadow: 0 16px 50px rgba(0, 0, 0, 0.45);
      pointer-events: auto;
      animation: rise 0.35s ease-out both;
    }
    .toast b {
      display: block;
      font-size: 1.1em;
      margin-bottom: 4px;
    }
    .identify {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 12px;
      background: rgba(3, 169, 244, 0.9);
      color: #fff;
      font: 600 clamp(28px, 7vw, 96px) / 1.1 system-ui, sans-serif;
      text-align: center;
      animation: rise 0.3s ease-out both;
    }
    .identify small {
      font-size: 0.3em;
      font-weight: 400;
      opacity: 0.9;
    }
    .hint {
      position: absolute;
      left: 50%;
      bottom: 4vh;
      transform: translateX(-50%);
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.6);
      color: #fff;
      font: 500 16px system-ui, sans-serif;
      pointer-events: none;
      animation: rise 0.25s ease-out both;
    }
    @keyframes rise {
      from {
        opacity: 0;
        translate: 0 16px;
      }
    }
  `;

  constructor() {
    super();
    this._visible = false;
    this._shift = { x: 0, y: 0 };
    this.dim = 0;
    this.behavior = {};
    this._shield = false;
    this._leaving = null;
  }

  get visible() {
    return this._visible;
  }

  // ------------------------------------------------------------- exibição

  async show(layout, { refresh } = {}) {
    this.layout = layout;
    if (this._visible && !this._leaving) return;
    this._cancelLeave();
    const alreadyVisible = this._visible;
    this._visible = true;
    this._startTimers();
    await this.updateComplete;
    if (refresh || alreadyVisible) return;
    const screen = this.renderRoot.querySelector(".screen");
    const frames = TRANSITIONS[this.behavior?.transition_in || "fade"];
    const duration = Number(this.behavior?.duration_in ?? 900);
    if (screen && frames && duration > 0) {
      const anim = screen.animate(frames, { duration, easing: EASE_IN, fill: "none" });
      await anim.finished.catch(() => {});
    }
    this._afterShown();
  }

  hide() {
    if (!this._visible || this._leaving) return;
    this._stopTimers();
    const screen = this.renderRoot.querySelector(".screen");
    const frames = TRANSITIONS[this.behavior?.transition_out || "fade"];
    const duration = Number(this.behavior?.duration_out ?? 250);
    if (screen && frames && duration > 0) {
      const anim = screen.animate([...frames].reverse(), {
        duration,
        easing: "ease-in",
        fill: "forwards",
      });
      this._leaving = anim;
      anim.finished.then(
        () => this._finishLeave(anim),
        () => {},
      );
    } else {
      if (screen) screen.style.opacity = "0";
      this._leaving = true;
      this._finishLeave(true);
    }
  }

  _finishLeave(anim) {
    if (this._leaving !== anim) return;
    if (this._shield) {
      // Ainda há um dedo na tela: espera soltar para não "clicar" no painel.
      this._pendingFinish = anim;
      return;
    }
    this._leaving = null;
    this._visible = false;
    this.layout = undefined;
  }

  _cancelLeave() {
    if (this._leaving && this._leaving !== true) this._leaving.cancel();
    this._leaving = null;
    this._pendingFinish = null;
  }

  _afterShown() {
    const path = this.behavior?.return_path;
    if (path && this._visible && !this._leaving && location.pathname !== path) {
      // Prepara o painel por baixo para a volta ser instantânea.
      navigate(path, true);
    }
    if (this.behavior?.wake_lock) this._requestWakeLock();
  }

  _startTimers() {
    clearInterval(this._shiftTimer);
    if (this.behavior?.burn_in_shift !== false) {
      this._shiftTimer = setInterval(() => {
        this._shift = {
          x: Math.round((Math.random() - 0.5) * 24),
          y: Math.round((Math.random() - 0.5) * 24),
        };
      }, 60000);
    }
  }

  _stopTimers() {
    clearInterval(this._shiftTimer);
    this._releaseWakeLock();
  }

  async _requestWakeLock() {
    try {
      if (navigator.wakeLock && !this._wakeLock) {
        this._wakeLock = await navigator.wakeLock.request("screen");
        this._wakeLock.addEventListener("release", () => (this._wakeLock = null));
      }
    } catch (_err) {
      this._wakeLock = null;
    }
  }

  _releaseWakeLock() {
    this._wakeLock?.release().catch(() => {});
    this._wakeLock = null;
  }

  // ------------------------------------------------------------ avisos

  toast(title, message, duration = 10) {
    clearTimeout(this._toastTimer);
    this._toast = { title, message };
    this._toastTimer = setTimeout(() => (this._toast = null), Math.max(1, duration) * 1000);
  }

  identify(name, detail) {
    clearTimeout(this._identifyTimer);
    this._identify = { name, detail };
    this._identifyTimer = setTimeout(() => (this._identify = null), 6000);
  }

  _showHint() {
    const text = HINTS[this.behavior?.dismiss];
    if (!text) return;
    clearTimeout(this._hintTimer);
    this._hint = t(text);
    this._hintTimer = setTimeout(() => (this._hint = null), 2200);
  }

  // ----------------------------------------------------------- gestos

  _dismiss(then) {
    this._shield = true;
    clearTimeout(this._shieldTimer);
    // Segurança: mesmo sem pointerup, libera em 1,5 s.
    this._shieldTimer = setTimeout(() => this._releaseShield(), 1500);
    this.dispatchEvent(new CustomEvent("ssv-dismiss", { detail: { then } }));
  }

  _releaseShield() {
    clearTimeout(this._shieldTimer);
    this._shield = false;
    if (this._pendingFinish) {
      const anim = this._pendingFinish;
      this._pendingFinish = null;
      this._finishLeave(anim);
    }
  }

  _elementFor(event) {
    for (const node of event.composedPath()) {
      if (node === this) break;
      const id = node?.dataset?.id;
      if (id && node.dataset.action && node.dataset.action !== "default") {
        return (this.layout?.elements || []).find((el) => el.id === id) || null;
      }
    }
    return null;
  }

  _onPointerDown(event) {
    if (this._leaving) {
      event.preventDefault();
      return;
    }
    const element = this._elementFor(event);
    const action = element?.tap_action?.action;
    if (action === "none") return;
    if (action === "toggle" || action === "call_service") {
      this._pendingAction = { element, x: event.clientX, y: event.clientY };
      return;
    }
    if (action === "dismiss" || action === "navigate") {
      event.preventDefault();
      const path = action === "navigate" ? element.tap_action.navigation_path : null;
      this._dismiss(path ? () => navigate(path) : null);
      return;
    }
    const mode = this.behavior?.dismiss || "tap";
    const now = Date.now();
    if (mode === "tap") {
      event.preventDefault();
      this._dismiss();
    } else if (mode === "double_tap") {
      const last = this._lastTap;
      this._lastTap = { t: now, x: event.clientX, y: event.clientY };
      if (last && now - last.t < 450 && Math.hypot(event.clientX - last.x, event.clientY - last.y) < 80) {
        event.preventDefault();
        this._lastTap = null;
        this._dismiss();
      } else {
        this._showHint();
      }
    } else if (mode === "hold") {
      clearTimeout(this._holdTimer);
      this._holdStart = { x: event.clientX, y: event.clientY };
      this._holdTimer = setTimeout(() => {
        this._holdStart = null;
        this._dismiss();
      }, 650);
    } else if (mode === "swipe") {
      this._swipeStart = { x: event.clientX, y: event.clientY };
    }
  }

  _onPointerMove(event) {
    if (this._swipeStart) {
      const dist = Math.hypot(event.clientX - this._swipeStart.x, event.clientY - this._swipeStart.y);
      if (dist > 80) {
        this._swipeStart = null;
        this._dismiss();
      }
    }
    if (this._holdStart) {
      const dist = Math.hypot(event.clientX - this._holdStart.x, event.clientY - this._holdStart.y);
      if (dist > 30) {
        clearTimeout(this._holdTimer);
        this._holdStart = null;
      }
    }
  }

  _onPointerUp(event) {
    if (this._holdStart) {
      clearTimeout(this._holdTimer);
      this._holdStart = null;
      this._showHint();
    }
    if (this._swipeStart) {
      this._swipeStart = null;
      this._showHint();
    }
    if (this._pendingAction) {
      const { element, x, y } = this._pendingAction;
      this._pendingAction = null;
      if (Math.hypot(event.clientX - x, event.clientY - y) < 20) this._runAction(element);
    }
    if (this._shield) setTimeout(() => this._releaseShield(), 400);
  }

  _runAction(element) {
    const action = element.tap_action || {};
    if (action.action === "toggle" && action.entity_id) {
      callService(this.hass, "homeassistant", "toggle", { entity_id: action.entity_id }).catch((err) =>
        this.toast(t("Erro"), err?.message || String(err), 5),
      );
    } else if (action.action === "call_service" && action.service) {
      const [domain, service] = action.service.split(".");
      callService(this.hass, domain, service, action.data || {}).catch((err) =>
        this.toast(t("Erro"), err?.message || String(err), 5),
      );
    }
  }

  _onTouchStart(event) {
    // Evita que o toque que fecha o descanso vire clique no painel.
    if (this._shield || this._leaving) event.preventDefault();
  }

  render() {
    return html`${this._visible
      ? html`<div
          class="screen ${this._leaving && this._shield ? "shield" : ""}"
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
          @touchstart=${{ handleEvent: (e) => this._onTouchStart(e), passive: false }}
          @click=${(e) => e.stopPropagation()}
          @contextmenu=${(e) => e.preventDefault()}
        >
          ${this.layout
            ? html`<ssv-stage
                .hass=${this.hass}
                .layout=${this.layout}
                .shift=${this._shift}
                mode="runtime"
                animate
              ></ssv-stage>`
            : nothing}
          <div class="dim" style="opacity:${Math.min(0.95, Number(this.dim) || 0)}"></div>
          ${this._hint ? html`<div class="hint">${this._hint}</div>` : nothing}
        </div>`
      : nothing}
    ${this._toast
      ? html`<div class="toast" @click=${() => (this._toast = null)}>
          ${this._toast.title ? html`<b>${this._toast.title}</b>` : nothing}${this._toast.message}
        </div>`
      : nothing}
    ${this._identify
      ? html`<div class="identify">
          ${this._identify.name}<small>${this._identify.detail || ""}</small>
        </div>`
      : nothing}`;
  }
}

define("ssv-overlay", SsvOverlay);
