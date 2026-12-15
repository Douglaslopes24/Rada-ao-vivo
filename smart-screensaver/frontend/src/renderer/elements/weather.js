// Clima atual e previsão (weather.subscribe_forecast).
import { css, html, nothing } from "lit";
import { conditionLabel, locale } from "../../shared/hass.js";
import { t } from "../../shared/i18n.js";
import { WEATHER_COLORS, WEATHER_ICONS, icon } from "../../shared/icons.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";
import { weatherArt, weatherArtStyles } from "../weather-art.js";

const FEATURE_DAILY = 1;
const FEATURE_HOURLY = 2;
const FEATURE_TWICE_DAILY = 4;

const ALIGN = { left: "flex-start", center: "center", right: "flex-end" };
const CARDINAL = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
const CARDINAL_EN = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

function conditionIcon(condition, night) {
  if (condition === "partlycloudy" && night) return WEATHER_ICONS["partlycloudy-night"];
  if (condition === "sunny" && night) return WEATHER_ICONS["clear-night"];
  return WEATHER_ICONS[condition] || WEATHER_ICONS.cloudy;
}

/** Estilo dos ícones, respeitando layouts salvos antes da opção existir. */
export function weatherIconStyle(props = {}) {
  if (props.icon_style) return props.icon_style;
  return props.colored_icons === false ? "mono" : "colored";
}

/** Detalhes escolhidos (layouts antigos tinham só "Umidade e vento"). */
export function weatherDetails(props = {}) {
  if (Array.isArray(props.details)) return props.details;
  return props.show_details ? ["humidity", "wind"] : [];
}

function cardinal(bearing, lang) {
  if (typeof bearing !== "number") return typeof bearing === "string" ? bearing : "";
  const names = String(lang).startsWith("pt") ? CARDINAL : CARDINAL_EN;
  return names[Math.round((((bearing % 360) + 360) % 360) / 45) % 8];
}

class SsvWeather extends SsvElement {
  static properties = { ...SsvElement.properties, _forecast: { state: true } };

  static styles = [
    SsvElement.baseStyles,
    weatherArtStyles,
    css`
      /* Sem o ajuste à caixa, a disposição das versões anteriores. */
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
        gap: 0.04em;
        width: 100%;
        min-width: 0;
      }
      .main {
        display: flex;
        align-items: center;
        gap: 0.15em;
        line-height: 1;
      }
      .column .main {
        flex-direction: column;
        gap: 0.05em;
      }
      .temp {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .unit {
        font-size: 0.5em;
        vertical-align: top;
        opacity: 0.8;
      }
      .cond {
        font-size: 0.3em;
        opacity: 0.9;
        white-space: nowrap;
      }
      .range {
        font-size: 0.26em;
        opacity: 0.85;
        white-space: nowrap;
      }
      .details {
        font-size: 0.24em;
        opacity: 0.85;
        display: flex;
        flex-wrap: wrap;
        justify-content: var(--ssv-align, flex-start);
        gap: 0.2em 0.8em;
        align-items: center;
        margin-top: 0.15em;
      }
      .details span {
        display: inline-flex;
        align-items: center;
        gap: 0.2em;
        white-space: nowrap;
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
        white-space: nowrap;
      }
      .low,
      .pop {
        opacity: 0.65;
      }
      .pop {
        font-size: 0.8em;
        color: #8ecbff;
        opacity: 0.9;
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
    const wanted = this.props.show_forecast ? this.props.forecast_type || "daily" : "daily";
    const map = { daily: FEATURE_DAILY, hourly: FEATURE_HOURLY, twice_daily: FEATURE_TWICE_DAILY };
    if (features & map[wanted]) return wanted;
    return ["daily", "twice_daily", "hourly"].find((type) => features & map[type]);
  }

  _subscribe() {
    const entity = this.props.entity;
    const stateObj = this.hass?.states?.[entity];
    const wanted = this.props.show_forecast || this.props.show_range || weatherDetails(this.props).includes("precipitation");
    const type = wanted ? this._forecastType(stateObj) : undefined;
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
    const style = weatherIconStyle(this.props);
    if (style === "animated" || style === "illustrated") {
      return weatherArt(condition, night, size, style === "animated");
    }
    const color = style === "colored" ? WEATHER_COLORS[condition] || "currentColor" : "currentColor";
    return icon(conditionIcon(condition, night), size, color);
  }

  _details(a, lang) {
    const items = {
      feels_like: () =>
        a.apparent_temperature !== undefined
          ? [icon("thermometer", "1.1em"), `${t("Sensação")} ${Math.round(a.apparent_temperature)}°`]
          : undefined,
      humidity: () => (a.humidity !== undefined ? [icon("humidity", "1.1em"), `${Math.round(a.humidity)}%`] : undefined),
      wind: () =>
        a.wind_speed !== undefined
          ? [icon("wind", "1.1em"), `${Math.round(a.wind_speed)} ${a.wind_speed_unit || ""} ${cardinal(a.wind_bearing, lang)}`.trim()]
          : undefined,
      pressure: () =>
        a.pressure !== undefined ? [icon("pressure", "1.1em"), `${Math.round(a.pressure)} ${a.pressure_unit || ""}`.trim()] : undefined,
      uv: () => (a.uv_index !== undefined ? [icon("uv", "1.1em"), `UV ${Math.round(a.uv_index)}`] : undefined),
      visibility: () =>
        a.visibility !== undefined ? [icon("visibility", "1.1em"), `${a.visibility} ${a.visibility_unit || ""}`.trim()] : undefined,
      precipitation: () => {
        const pop = this._forecast?.[0]?.precipitation_probability;
        return pop !== undefined && pop !== null ? [icon("precipitation", "1.1em"), `${Math.round(pop)}%`] : undefined;
      },
    };
    const shown = weatherDetails(this.props)
      .map((key) => items[key]?.())
      .filter(Boolean);
    if (!shown.length) return nothing;
    return html`<div class="details">${shown.map(([ic, text]) => html`<span>${ic}${text}</span>`)}</div>`;
  }

  render() {
    const p = this.props;
    const stateObj = this.hass?.states?.[p.entity];
    if (!stateObj) {
      return html`<div class="empty">${p.entity ? t("Entidade não encontrada") : t("Escolha uma entidade de clima")}</div>`;
    }
    const a = stateObj.attributes;
    const night = this.hass.states["sun.sun"]?.state === "below_horizon";
    const unit = a.temperature_unit || "°";
    const temp = a.temperature !== undefined ? Math.round(a.temperature) : "—";
    const align = ALIGN[this.styleConfig.text_align || "left"];
    const layout = p.layout === "column" ? "column" : "row";
    const lang = locale(this.hass);
    const days = Math.max(1, Math.min(10, Number(p.days) || 4));
    const forecast = p.show_forecast ? (this._forecast || []).slice(0, days) : [];
    const hourly = this._key?.endsWith("|hourly");
    const today = !hourly ? this._forecast?.[0] : undefined;
    return html`<div class="fit wrap ${layout}" style="--ssv-align:${layout === "column" ? "center" : align}">
      <div class="main">
        ${p.show_icon !== false ? this._icon(stateObj.state, layout === "column" ? "1.25em" : "1.1em", night) : nothing}
        <span class="temp">${temp}<span class="unit">${unit}</span></span>
      </div>
      ${p.show_condition !== false ? html`<div class="cond">${conditionLabel(stateObj.state)}</div>` : nothing}
      ${p.show_range && today?.temperature !== undefined
        ? html`<div class="range">
            ↑ ${Math.round(today.temperature)}°${today.templow !== undefined && today.templow !== null
              ? html` &nbsp;↓ ${Math.round(today.templow)}°`
              : nothing}
          </div>`
        : nothing}
      ${this._details(a, lang)}
      ${forecast.length
        ? html`<div class="forecast">
            ${forecast.map((item) => {
              const date = new Date(item.datetime);
              const label = hourly
                ? new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit" }).format(date)
                : new Intl.DateTimeFormat(lang, { weekday: "short" }).format(date).replace(".", "");
              const pop = item.precipitation_probability;
              return html`<div class="day">
                <span>${label}</span>
                ${this._icon(item.condition, "1.75em", item.is_daytime === false)}
                <span
                  >${Math.round(item.temperature)}°${item.templow !== undefined && item.templow !== null
                    ? html` <span class="low">${Math.round(item.templow)}°</span>`
                    : nothing}</span
                >
                ${p.forecast_precip && pop !== undefined && pop !== null ? html`<span class="pop">${Math.round(pop)}%</span>` : nothing}
              </div>`;
            })}
          </div>`
        : nothing}
    </div>`;
  }
}

define("ssv-el-weather", SsvWeather);
