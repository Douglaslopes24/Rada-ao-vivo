// Sensor/entidade: ícone, nome e valor em várias disposições (linha, coluna,
// só ícone, medidor e barra), com cores por estado ou por faixa de valor.
import { css, html, nothing, svg } from "lit";
import { entityName, locale, stateDisplay } from "../../shared/hass.js";
import { t } from "../../shared/i18n.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";
import { entityIcon, formatNumber, fraction, numericValue, rawValue, sensorColor } from "../sensor.js";

const LAYOUTS = new Set(["row", "column", "icon", "gauge", "bar"]);
const ALIGN = { left: "flex-start", center: "center", right: "flex-end" };

// Arco do medidor: 240°, de baixo à esquerda até baixo à direita.
const GAUGE = { cx: 50, cy: 50, r: 40, start: 150, sweep: 240 };

function arcPath(from, to) {
  const { cx, cy, r } = GAUGE;
  const point = (deg) => {
    const rad = (deg * Math.PI) / 180;
    return `${(cx + r * Math.cos(rad)).toFixed(2)} ${(cy + r * Math.sin(rad)).toFixed(2)}`;
  };
  const large = to - from > 180 ? 1 : 0;
  return `M${point(from)}A${r} ${r} 0 ${large} 1 ${point(to)}`;
}

class SsvEntity extends SsvElement {
  static styles = [
    SsvElement.baseStyles,
    css`
      /* Sem o ajuste à caixa, a disposição das versões anteriores. */
      :host {
        display: flex;
        align-items: center;
        min-width: 0;
      }
      .fit {
        display: flex;
        align-items: center;
        gap: 0.3em;
        min-width: 0;
      }
      .fit.column,
      .fit.icon {
        flex-direction: column;
        gap: 0.08em;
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
      .column .state {
        font-size: 0.6em;
      }
      .column .name,
      .icon .name {
        font-size: 0.3em;
      }
      .icon .state {
        font-size: 0.35em;
      }
      .ent-icon,
      ha-state-icon,
      ha-icon {
        --mdc-icon-size: 1em;
        width: 1em;
        height: 1em;
        flex: none;
        display: inline-flex;
        color: var(--ssv-icon-color, currentColor);
      }
      /* O tamanho do ícone muda pela fonte do próprio ícone: assim o "1em"
         vale o mesmo dentro dos componentes do HA. */
      .column .ent-icon {
        font-size: 0.9em;
      }
      /* Medidor */
      .fit.gauge {
        flex-direction: column;
        gap: 0;
      }
      .dial {
        position: relative;
        width: 4em;
        height: 3.3em;
      }
      .dial svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .dial .center {
        position: absolute;
        inset: 0.55em 0 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.04em;
        line-height: 1;
      }
      .dial .ent-icon {
        font-size: 0.55em;
      }
      .dial .value {
        font-size: 0.75em;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .dial .unit,
      .bar .unit {
        font-size: 0.5em;
        opacity: 0.75;
        margin-left: 0.1em;
      }
      .gauge .name {
        font-size: 0.32em;
        max-width: 12em;
        margin-top: -0.2em;
        text-align: center;
      }
      /* Barra */
      .fit.bar {
        gap: 0.25em;
      }
      .bar-body {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.12em;
      }
      .bar-top {
        display: flex;
        align-items: baseline;
        gap: 0.4em;
        line-height: 1.1;
      }
      .bar-top .name {
        flex: 1 1 auto;
      }
      .bar-top .value {
        font-size: 0.55em;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .track {
        height: 0.2em;
        border-radius: 0.1em;
        background: rgba(255, 255, 255, 0.18);
        overflow: hidden;
      }
      .track > div {
        height: 100%;
        border-radius: inherit;
        background: var(--ssv-bar, #4fc3f7);
        transition: width 0.6s ease;
      }
    `,
  ];

  watchedEntities() {
    return this.props.entity ? [this.props.entity] : [];
  }

  fitAxis() {
    return this.props.layout === "bar" ? "height" : "both";
  }

  get _layout() {
    return LAYOUTS.has(this.props.layout) ? this.props.layout : "row";
  }

  /** Valor como texto e, para números, as partes separadas (número e unidade). */
  _value(stateObj) {
    const p = this.props;
    const lang = locale(this.hass);
    const n = numericValue(stateObj, p.attribute);
    const unit = p.unit ?? (p.attribute ? p.suffix || "" : stateObj.attributes?.unit_of_measurement || "");
    const custom = (p.decimals !== undefined && p.decimals !== "") || p.unit !== undefined;
    if (n !== undefined && custom) {
      const number = formatNumber(n, lang, p.decimals);
      return { text: `${number}${unit ? ` ${unit}` : ""}`, number, unit, n };
    }
    if (p.attribute) {
      const raw = rawValue(stateObj, p.attribute);
      const text = raw === undefined ? "—" : `${raw}${p.suffix || ""}`;
      return { text, number: raw === undefined ? "—" : String(raw), unit: p.suffix || "", n };
    }
    const number = n !== undefined ? formatNumber(n, lang) : stateDisplay(this.hass, stateObj);
    return { text: stateDisplay(this.hass, stateObj), number, unit: n !== undefined ? unit : "", n };
  }

  render() {
    const p = this.props;
    const stateObj = this.hass?.states?.[p.entity];
    if (!stateObj) {
      return html`<div class="empty">${p.entity ? t("Entidade não encontrada") : t("Escolha uma entidade")}</div>`;
    }
    const layout = this._layout;
    const color = sensorColor(p, stateObj);
    const value = this._value(stateObj);
    const name = p.name || entityName(this.hass, stateObj);
    const valueStyle = p.color_value && color ? `color:${color}` : "";
    const ic = () => entityIcon(this.hass, stateObj, p.icon, color);
    if (layout === "gauge") return this._gauge(stateObj, value, name, color, valueStyle, ic);
    if (layout === "bar") return this._bar(value, name, color, valueStyle, ic);
    const showIcon = layout === "icon" || p.show_icon !== false;
    const showName = p.show_name !== false;
    const showState = layout === "icon" ? p.show_state === true : p.show_state !== false;
    const align = ALIGN[this.styleConfig.text_align || "left"];
    if (layout === "row") {
      return html`<div class="fit row">
        ${showIcon ? ic() : nothing}
        <div class="text" style="align-items:${align}">
          ${showName ? html`<div class="name">${name}</div>` : nothing}
          ${showState ? html`<div class="state" style=${valueStyle}>${value.text}</div>` : nothing}
        </div>
      </div>`;
    }
    return html`<div class="fit ${layout}" style="align-items:${align}">
      ${showIcon ? ic() : nothing}
      ${showState ? html`<div class="state" style=${valueStyle}>${value.text}</div>` : nothing}
      ${showName && layout === "column" ? html`<div class="name">${name}</div>` : nothing}
      ${showName && layout === "icon" && p.show_name === true ? html`<div class="name">${name}</div>` : nothing}
    </div>`;
  }

  _gauge(stateObj, value, name, color, valueStyle, ic) {
    const p = this.props;
    const min = p.min ?? 0;
    const max = p.max ?? 100;
    const part = fraction(value.n, min, max);
    const { start, sweep } = GAUGE;
    const fill = color || p.bar_color || "#4fc3f7";
    return html`<div class="fit gauge">
      <div class="dial">
        <svg viewBox="0 0 100 82" aria-hidden="true">
          ${svg`<path d=${arcPath(start, start + sweep)} fill="none" stroke="currentColor" stroke-opacity="0.18"
            stroke-width="9" stroke-linecap="round"></path>`}
          ${value.n !== undefined && part > 0
            ? svg`<path d=${arcPath(start, start + Math.max(0.5, sweep * part))} fill="none" stroke=${fill}
                stroke-width="9" stroke-linecap="round"></path>`
            : nothing}
        </svg>
        <div class="center">
          ${p.show_icon !== false ? ic() : nothing}
          <div class="value" style=${valueStyle}>${value.number}${value.unit ? html`<span class="unit">${value.unit}</span>` : nothing}</div>
        </div>
      </div>
      ${p.show_name !== false ? html`<div class="name">${name}</div>` : nothing}
    </div>`;
  }

  _bar(value, name, color, valueStyle, ic) {
    const p = this.props;
    const part = fraction(value.n, p.min ?? 0, p.max ?? 100);
    const fill = color || p.bar_color || "#4fc3f7";
    return html`<div class="fit bar">
      ${p.show_icon !== false ? ic() : nothing}
      <div class="bar-body">
        <div class="bar-top">
          <span class="name">${p.show_name !== false ? name : ""}</span>
          <span class="value" style=${valueStyle}>${value.number}${value.unit ? html`<span class="unit">${value.unit}</span>` : nothing}</span>
        </div>
        <div class="track"><div style="width:${part * 100}%;--ssv-bar:${fill}"></div></div>
      </div>
    </div>`;
  }
}

define("ssv-el-entity", SsvEntity);
