// Clima atual e previsão (weather.subscribe_forecast).
import { css, html } from "lit";
import { conditionLabel, locale } from "../../shared/hass.js";
import { t } from "../../shared/i18n.js";
import { WEATHER_COLORS, WEATHER_ICONS, icon } from "../../shared/icons.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

const FEATURE_DAILY = 1;
const FEATURE_HOURLY = 2;
const FEATURE_TWICE_DAILY = 4;

function conditionIcon(condition, night) {
  if (condition === "partlycloudy" && night) return WEATHER_ICONS["partlycloudy-night"];
  if (condition === "sunny" && night) return WEATHER_ICONS["clear-night"];
  return WEATHER_ICONS[condition] || WEATHER_ICONS.cloudy;
}

class SsvWeather extends SsvElement {
  static properties = { ...SsvElement.properties, _forecast: { state: true } };

  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: 0.12em;
        align-items: inherit;
      }
      .wrap {
        display: flex;
        flex-direction: column;
        align-items: var(--ssv-align, flex-start);
        width: 100%;
      }
      .main {
        display: flex;
        align-items: center;
        gap: 0.15em;
        line-height: 1;
      }
      .temp {
        font-variant-numeric: tabular-nums;
      }
      .unit {
        font-size: 0.5em;
        vertical-align: top;
        opacity: 0.8;
      }
      .cond {
        font-size: 0.3em;
        opacity: 0.9;
      }
      .details {
        font-size: 0.24em;
        opacity: 0.8;
        display: flex;
        gap: 0.8em;
        align-items: center;
      }
      .details span {
        display: inline-flex;
        align-items: center;
        gap: 0.2em;
      }
      .forecast {
        display: flex;
        gap: 0.5em;
        margin-top: 0.25em;
        font-size: 0.24em;
      }
      .day {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.15em;
        min-width: 2.6em;
      }
      .low {
        opacity: 0.65;
      }
      svg.icon {
        filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.3));
      }
    `,
  ];

  watchedEntities() {
    return this.props.entity ? [this.props.entity] : [];
  }

  updated(changed) {
    if (changed.has("config") || changed.has("hass")) this._subscribe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubscribe();
  }

  _forecastType(stateObj) {
    const features = stateObj?.attributes?.supported_features || 0;
    const wanted = this.props.forecast_type || "daily";
    const map = { daily: FEATURE_DAILY, hourly: FEATURE_HOURLY, twice_daily: FEATURE_TWICE_DAILY };
    if (features & map[wanted]) return wanted;
    return ["daily", "twice_daily", "hourly"].find((type) => features & map[type]);
  }

  _subscribe() {
    const entity = this.props.entity;
    const stateObj = this.hass?.states?.[entity];
    const type = this.props.show_forecast ? this._forecastType(stateObj) : undefined;
    const key = type ? `${entity}|${type}` : undefined;
    if (key === this._key) return;
    this._unsubscribe();
    this._key = key;
    if (!key || !this.hass?.connection) return;
    this._unsub = this.hass.connection
      .subscribeMessage((event) => (this._forecast = event.forecast || []), {
        type: "weather/subscribe_forecast",
        forecast_type: type,
        entity_id: entity,
      })
      .catch(() => (this._unsub = undefined));
  }

  _unsubscribe() {
    if (this._unsub) this._unsub.then((unsub) => unsub && unsub()).catch(() => {});
    this._unsub = undefined;
    this._key = undefined;
    this._forecast = undefined;
  }

  _icon(condition, size, night) {
    const color = this.props.colored_icons ? WEATHER_COLORS[condition] || "currentColor" : "currentColor";
    return icon(conditionIcon(condition, night), size, color);
  }

  render() {
    const p = this.props;
    const stateObj = this.hass?.states?.[p.entity];
    if (!stateObj) {
      return html`<div class="empty">${p.entity ? t("Entidade não encontrada") : t("Escolha uma entidade de clima")}</div>`;
    }
    const a = stateObj.attributes;
    const size = Number(this.styleConfig.font_size) || 64;
    const night = this.hass.states["sun.sun"]?.state === "below_horizon";
    const unit = a.temperature_unit || "°";
    const temp = a.temperature !== undefined ? Math.round(a.temperature) : "—";
    const align = { left: "flex-start", center: "center", right: "flex-end" }[
      this.styleConfig.text_align || "left"
    ];
    const lang = locale(this.hass);
    const days = Math.max(1, Math.min(10, Number(p.days) || 4));
    const forecast = (this._forecast || []).slice(0, days);
    const hourly = this._key?.endsWith("|hourly");
    return html`<div class="wrap" style="--ssv-align:${align}">
      <div class="main">
        ${p.show_icon !== false ? this._icon(stateObj.state, size * 1.1, night) : ""}
        <span class="temp">${temp}<span class="unit">${unit}</span></span>
      </div>
      ${p.show_condition !== false ? html`<div class="cond">${conditionLabel(stateObj.state)}</div>` : ""}
      ${p.show_details
        ? html`<div class="details">
            ${a.humidity !== undefined
              ? html`<span>${icon("humidity", size * 0.26)}${Math.round(a.humidity)}%</span>`
              : ""}
            ${a.wind_speed !== undefined
              ? html`<span>${icon("wind", size * 0.26)}${Math.round(a.wind_speed)} ${a.wind_speed_unit || ""}</span>`
              : ""}
          </div>`
        : ""}
      ${p.show_forecast && forecast.length
        ? html`<div class="forecast">
            ${forecast.map((item) => {
              const date = new Date(item.datetime);
              const label = hourly
                ? new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit" }).format(date)
                : new Intl.DateTimeFormat(lang, { weekday: "short" }).format(date).replace(".", "");
              return html`<div class="day">
                <span>${label}</span>
                ${this._icon(item.condition, size * 0.42, item.is_daytime === false)}
                <span
                  >${Math.round(item.temperature)}°${item.templow !== undefined && item.templow !== null
                    ? html` <span class="low">${Math.round(item.templow)}°</span>`
                    : ""}</span
                >
              </div>`;
            })}
          </div>`
        : ""}
    </div>`;
  }
}

define("ssv-el-weather", SsvWeather);
