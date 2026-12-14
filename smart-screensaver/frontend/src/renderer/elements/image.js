// Imagem única (biblioteca, Media Source ou URL).
import { css, html } from "lit";
import { t } from "../../shared/i18n.js";
import { resolveSrc } from "../../shared/media.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

class SsvImage extends SsvElement {
  static properties = { ...SsvElement.properties, _url: { state: true } };

  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
      img {
        width: 100%;
        height: 100%;
        display: block;
        border-radius: inherit;
      }
    `,
  ];

  willUpdate(changed) {
    const src = this.props.src;
    if ((changed.has("config") || changed.has("hass")) && src !== this._resolved && this.hass) {
      this._resolved = src;
      resolveSrc(this.hass, src)
        .then((url) => {
          if (this._resolved === src) this._url = url;
        })
        .catch(() => (this._url = ""));
    }
  }

  render() {
    if (!this.props.src || !this._url) {
      return html`<div class="empty">${this.props.src ? "" : t("Escolha uma imagem")}</div>`;
    }
    return html`<img src=${this._url} alt="" style="object-fit:${this.props.fit || "cover"}" />`;
  }
}

define("ssv-el-image", SsvImage);
