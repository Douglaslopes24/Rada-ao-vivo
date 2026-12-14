// Forma decorativa: retângulo, círculo ou painel de vidro (fundo para outros elementos).
import { css, html } from "lit";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

class SsvShape extends SsvElement {
  static styles = [
    SsvElement.baseStyles,
    css`
      .fill {
        width: 100%;
        height: 100%;
        border-radius: inherit;
      }
    `,
  ];

  render() {
    const p = this.props;
    const background = p.gradient_to
      ? `linear-gradient(${Number(p.gradient_angle) || 135}deg, ${p.fill || "#ffffff22"}, ${p.gradient_to})`
      : p.fill || "transparent";
    return html`<div
      class="fill"
      style="background:${background};${p.kind === "circle" ? "border-radius:50%" : ""}"
    ></div>`;
  }
}

define("ssv-el-shape", SsvShape);
