// Estado de uma entidade (temperatura, porta, luz...).
import { css, html } from "lit";
import { entityName, stateDisplay } from "../../shared/hass.js";
import { t } from "../../shared/i18n.js";
import { icon } from "../../shared/icons.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

class SsvEntity extends SsvElement {
  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        display: flex;
        align-items: center;
        gap: 0.3em;
        min-width: 0;
      }
      :host([layout="column"]) {
        flex-direction: column;
        gap: 0.1em;
      }
      .text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .name {
        font-size: 0.42em;
        opacity: 0.8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .state {
        white-space: nowrap;
        line-height: 1.05;
      }
      ha-state-icon,
      ha-icon {
        --mdc-icon-size: 1em;
        width: 1em;
        height: 1em;
        display: inline-flex;
        color: var(--ssv-icon-color, currentColor);
      }
    `,
  ];

  watchedEntities() {
    return this.props.entity ? [this.props.entity] : [];
  }

  updated() {
    this.setAttribute("layout", this.props.layout || "row");
  }

  _icon(stateObj) {
    const p = this.props;
    const color = p.icon_color || "currentColor";
    if (customElements.get("ha-state-icon")) {
      return html`<ha-state-icon
        style="--ssv-icon-color:${color}"
        .hass=${this.hass}
        .stateObj=${stateObj}
        .icon=${p.icon || undefined}
      ></ha-state-icon>`;
    }
    if (p.icon && customElements.get("ha-icon")) {
      return html`<ha-icon style="--ssv-icon-color:${color}" .icon=${p.icon}></ha-icon>`;
    }
    return icon("entity", "1em", color);
  }

  render() {
    const p = this.props;
    const stateObj = this.hass?.states?.[p.entity];
    if (!stateObj) {
      return html`<div class="empty">${p.entity ? t("Entidade não encontrada") : t("Escolha uma entidade")}</div>`;
    }
    let value = stateDisplay(this.hass, stateObj);
    if (p.attribute) {
      const raw = stateObj.attributes?.[p.attribute];
      value = raw === undefined ? "—" : `${raw}${p.suffix || ""}`;
    }
    return html`${p.show_icon !== false ? this._icon(stateObj) : ""}
      <div class="text">
        ${p.show_name !== false
          ? html`<div class="name">${p.name || entityName(this.hass, stateObj)}</div>`
          : ""}
        ${p.show_state !== false ? html`<div class="state">${value}</div>` : ""}
      </div>`;
  }
}

define("ssv-el-entity", SsvEntity);
