// Página web incorporada.
import { css, html } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { t } from "../../shared/i18n.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

class SsvIframe extends SsvElement {
  static properties = { ...SsvElement.properties, _nonce: { state: true } };

  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
      iframe {
        width: 100%;
        height: 100%;
        border: 0;
        display: block;
        border-radius: inherit;
        background: transparent;
      }
    `,
  ];

  constructor() {
    super();
    this._nonce = 0;
  }

  connectedCallback() {
    super.connectedCallback();
    this._arm();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._timer);
  }

  updated(changed) {
    if (changed.has("config")) this._arm();
  }

  _arm() {
    clearInterval(this._timer);
    const minutes = Number(this.props.refresh_minutes) || 0;
    if (minutes > 0) {
      this._timer = setInterval(() => this._nonce++, minutes * 60000);
    }
  }

  render() {
    const url = this.props.url;
    if (!url || !/^(https?:\/\/|\/)/.test(url)) {
      return html`<div class="empty">${t("Informe o endereço da página")}</div>`;
    }
    return keyed(
      this._nonce,
      html`<iframe
      src=${url}
      loading="lazy"
      referrerpolicy="no-referrer"
      sandbox="allow-scripts allow-same-origin allow-forms"
      style="pointer-events:${this.props.interactive ? "auto" : "none"}"
    ></iframe>`,
    );
  }
}

define("ssv-el-iframe", SsvIframe);
