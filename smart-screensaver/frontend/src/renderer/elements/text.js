// Texto livre, com suporte a templates do Home Assistant ({{ ... }}).
import { css, html } from "lit";
import { t } from "../../shared/i18n.js";
import { define, isTemplate } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

class SsvText extends SsvElement {
  static properties = {
    ...SsvElement.properties,
    _result: { state: true },
    _error: { state: true },
  };

  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        display: block;
        overflow: hidden;
      }
      .text {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        width: 100%;
      }
      :host([fit]) .text {
        white-space: pre;
        overflow-wrap: normal;
      }
      .marquee {
        white-space: nowrap;
        display: inline-block;
        padding-left: 100%;
        animation: marquee var(--ssv-marquee, 20s) linear infinite;
      }
      @keyframes marquee {
        to {
          transform: translateX(-100%);
        }
      }
      .error {
        font-size: 14px;
        color: #ffab91;
      }
    `,
  ];

  updated(changed) {
    if (changed.has("config") || changed.has("hass")) this._subscribe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubscribe();
  }

  _subscribe() {
    const text = this.props.text || "";
    const connection = this.hass?.connection;
    if (!isTemplate(text) || !connection) {
      this._unsubscribe();
      return;
    }
    if (this._template === text && this._unsub) return;
    this._unsubscribe();
    this._template = text;
    clearTimeout(this._debounce);
    // Ao digitar no editor, espera uma pausa antes de pedir ao servidor.
    this._debounce = setTimeout(
      () => {
        this._unsub = connection
          .subscribeMessage(
            (msg) => {
              if (msg.error) {
                this._error = msg.error;
              } else {
                this._error = undefined;
                this._result = msg.result;
              }
            },
            { type: "render_template", template: text, report_errors: this.editor },
          )
          .catch((err) => {
            this._error = err?.message || String(err);
            this._unsub = undefined;
          });
      },
      this.editor ? 400 : 0,
    );
  }

  _unsubscribe() {
    clearTimeout(this._debounce);
    if (this._unsub) {
      const pending = this._unsub;
      this._unsub = undefined;
      pending.then((unsub) => unsub && unsub()).catch(() => {});
    }
    this._template = undefined;
  }

  render() {
    const text = this.props.text ?? "";
    if (!text && this.editor) return html`<div class="empty">${t("Texto")}</div>`;
    let value = text;
    if (isTemplate(text)) {
      if (this._error && this.editor) {
        return html`<div class="error">${t("Erro no template")}: ${this._error}</div>`;
      }
      value = this._result === undefined ? "" : String(this._result);
    }
    if (this.props.scroll) {
      const speed = Math.max(4, Number(this.props.scroll_seconds) || 20);
      return html`<div class="marquee" style="--ssv-marquee:${speed}s">${value}</div>`;
    }
    return html`<div class="fit text">${value}</div>`;
  }
}

define("ssv-el-text", SsvText);
