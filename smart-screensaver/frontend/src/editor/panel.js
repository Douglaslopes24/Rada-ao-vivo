// Painel lateral "Smart Screensaver": aplicação própria, fora do Lovelace.
import { LitElement, css, html, nothing } from "lit";
import { errorMessage } from "../shared/hass.js";
import { languageFromHass, setLanguage, t } from "../shared/i18n.js";
import { icon } from "../shared/icons.js";
import { define, navigate } from "../shared/util.js";
import { api } from "./api.js";
import "./devices.js";
import "./layout-editor.js";
import "./media-library.js";
import "./settings.js";
import { editorStyles } from "./styles.js";

const TABS = [
  ["layouts", "Telas", "layouts"],
  ["devices", "Tablets", "tablet"],
  ["media", "Mídia", "photos"],
  ["settings", "Configurações", "cog"],
];

const MENU_PATH = "M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z";

class SmartScreensaverPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    route: { attribute: false },
    panel: { attribute: false },
    _data: { state: true },
    _error: { state: true },
    _visited: { state: true },
  };

  static styles = [
    editorStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        /* Desde o Home Assistant 2026 o contêiner do painel tem altura
           automática e já desconta as áreas seguras (barra de status). */
        height: 100%;
        height: calc(
          100dvh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px)
        );
        background: var(--ssv-bg);
      }
      header {
        display: flex;
        align-items: center;
        gap: 6px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        background: var(--app-header-background-color, var(--ssv-card));
        color: var(--app-header-text-color, var(--ssv-text));
        border-bottom: 1px solid var(--app-header-border-bottom, var(--ssv-border));
        flex: none;
      }
      .title {
        font-size: 20px;
        font-weight: 400;
        margin-right: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
        white-space: nowrap;
      }
      nav {
        display: flex;
        gap: 2px;
        height: 100%;
        overflow-x: auto;
        scrollbar-width: none;
      }
      nav a {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 14px;
        color: inherit;
        text-decoration: none;
        opacity: 0.75;
        border-bottom: 2px solid transparent;
        white-space: nowrap;
        cursor: pointer;
      }
      nav a.on {
        opacity: 1;
        border-bottom-color: var(--ssv-accent);
      }
      :host([narrow]) nav a span {
        display: none;
      }
      :host([narrow]) .title span {
        display: none;
      }
      .menu {
        background: none;
        border: none;
        color: inherit;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .menu:hover {
        background: rgba(127, 127, 127, 0.15);
      }
      .content {
        flex: 1;
        min-height: 0;
        position: relative;
      }
      .content > * {
        position: absolute;
        inset: 0;
      }
      .content > [hidden] {
        display: none !important;
      }
      .center {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        height: 100%;
        color: var(--ssv-muted);
        text-align: center;
        padding: 20px;
      }
    `,
  ];

  constructor() {
    super();
    this._visited = new Set();
    this._retry = 0;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hass && !this._unsub) this._subscribe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubscribe();
    clearTimeout(this._retryTimer);
  }

  get tab() {
    const segment = (this.route?.path || "").split("/")[1];
    return TABS.some(([id]) => id === segment) ? segment : "layouts";
  }

  willUpdate(changed) {
    if (changed.has("narrow")) this.toggleAttribute("narrow", this.narrow);
    if (changed.has("hass") && this.hass) {
      setLanguage(languageFromHass(this.hass));
      if (!changed.get("hass") && !this._unsub && this.isConnected) this._subscribe();
    }
    // As abas ficam montadas depois da primeira visita (não perdem edição).
    if (!this._visited.has(this.tab)) this._visited = new Set([...this._visited, this.tab]);
  }

  async _subscribe() {
    if (this._subscribing) return;
    this._subscribing = true;
    try {
      this._unsub = await api.subscribe(this.hass, (message) => this._onMessage(message));
      this._error = null;
      this._retry = 0;
    } catch (err) {
      this._error = errorMessage(err);
      this._scheduleRetry();
    } finally {
      this._subscribing = false;
    }
  }

  _unsubscribe() {
    const unsub = this._unsub;
    this._unsub = null;
    if (unsub) unsub().catch?.(() => {});
  }

  _scheduleRetry() {
    clearTimeout(this._retryTimer);
    const delay = Math.min(30000, 1000 * 2 ** this._retry++);
    this._retryTimer = setTimeout(() => this.isConnected && this._subscribe(), delay);
  }

  _onMessage(message) {
    if (message.type === "data") {
      this._data = message.data;
    } else if (message.type === "runtime" && this._data) {
      this._data = {
        ...this._data,
        runtime: { ...this._data.runtime, [message.device_id]: message.runtime },
      };
    } else if (message.type === "reload") {
      // A integração foi recarregada: assina de novo quando ela voltar.
      this._unsubscribe();
      this._retry = 0;
      this._scheduleRetry();
    }
  }

  _go(tab) {
    const base = `/${this.route?.prefix?.replace(/^\//, "") || this.panel?.url_path || "smart-screensaver"}`;
    navigate(`${base}/${tab}`, true);
  }

  _menuButton() {
    if (!this.narrow) return nothing;
    if (customElements.get("ha-menu-button")) {
      return html`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`;
    }
    return html`<button
      class="menu"
      title=${t("Menu")}
      @click=${() => this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true }))}
    >
      <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d=${MENU_PATH}></path></svg>
    </button>`;
  }

  _content() {
    if (!this._data) {
      return html`<div class="center">
        ${this._error
          ? html`${icon("alert", 40)}
              <div>${t("Não foi possível carregar o Smart Screensaver")}</div>
              <div class="help">${this._error}</div>
              <button class="btn" @click=${() => this._subscribe()}>${t("Tentar de novo")}</button>`
          : html`${icon("logo", 40)}<div>${t("Carregando…")}</div>`}
      </div>`;
    }
    const tab = this.tab;
    const show = (id) => this._visited.has(id);
    return html`
      ${show("layouts")
        ? html`<ssv-layout-editor .hass=${this.hass} .data=${this._data} .narrow=${this.narrow} ?hidden=${tab !== "layouts"}></ssv-layout-editor>`
        : nothing}
      ${show("devices")
        ? html`<ssv-devices .hass=${this.hass} .data=${this._data} .narrow=${this.narrow} ?hidden=${tab !== "devices"}></ssv-devices>`
        : nothing}
      ${show("media") ? html`<ssv-media-library .hass=${this.hass} .data=${this._data} ?hidden=${tab !== "media"}></ssv-media-library>` : nothing}
      ${show("settings") ? html`<ssv-settings .hass=${this.hass} .data=${this._data} ?hidden=${tab !== "settings"}></ssv-settings>` : nothing}
    `;
  }

  render() {
    const tab = this.tab;
    const pending = Object.values(this._data?.devices || {}).filter((d) => !d.registered).length;
    return html`
      <header>
        ${this._menuButton()}
        <div class="title">${icon("logo", 24)}<span>${t(this.panel?.title || "Smart Screensaver")}</span></div>
        <nav>
          ${TABS.map(
            ([id, label, iconName]) => html`<a class=${tab === id ? "on" : ""} @click=${() => this._go(id)} title=${t(label)}>
              ${icon(iconName, 20)}<span>${t(label)}</span>
              ${id === "devices" && pending && !Object.values(this._data?.devices || {}).some((d) => d.registered)
                ? html`<span class="badge accent">${pending}</span>`
                : nothing}
            </a>`,
          )}
        </nav>
      </header>
      <div class="content">${this._content()}</div>
    `;
  }
}

define("smart-screensaver-panel", SmartScreensaverPanel);
