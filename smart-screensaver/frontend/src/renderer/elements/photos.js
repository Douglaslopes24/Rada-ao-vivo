// Porta-retratos: apresentação de fotos da biblioteca, de uma pasta ou de URLs.
import { css, html } from "lit";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";
import "../slideshow.js";

class SsvPhotos extends SsvElement {
  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
    `,
  ];

  render() {
    return html`<ssv-slideshow .hass=${this.hass} .spec=${this.props} ?editor=${this.editor}></ssv-slideshow>`;
  }
}

define("ssv-el-photos", SsvPhotos);
