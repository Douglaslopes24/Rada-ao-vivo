// Relógio digital, analógico ou somente data.
import { css, html, svg } from "lit";
import { locale, resolveTimeZone } from "../../shared/hass.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

const DATE_FORMATS = {
  weekday_long: { weekday: "long", day: "numeric", month: "long" },
  long: { day: "numeric", month: "long", year: "numeric" },
  full: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
  short: { day: "2-digit", month: "2-digit", year: "numeric" },
  weekday: { weekday: "long" },
  day_month: { day: "numeric", month: "short" },
};

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** Horas/minutos/segundos no fuso escolhido (para o relógio analógico). */
export function timeParts(date, timeZone) {
  if (!timeZone) {
    return { h: date.getHours(), m: date.getMinutes(), s: date.getSeconds() };
  }
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
  return { h: get("hour"), m: get("minute"), s: get("second") };
}

export function formatTime(date, { lang, hour12, seconds, timeZone }) {
  return new Intl.DateTimeFormat(lang, {
    hour: "2-digit",
    minute: "2-digit",
    second: seconds ? "2-digit" : undefined,
    hour12,
    timeZone,
  }).format(date);
}

export function formatDate(date, { lang, preset, timeZone }) {
  const options = DATE_FORMATS[preset] || DATE_FORMATS.weekday_long;
  return capitalize(new Intl.DateTimeFormat(lang, { ...options, timeZone }).format(date));
}

class SsvClock extends SsvElement {
  static properties = { ...SsvElement.properties, _now: { state: true } };

  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        justify-content: inherit;
        white-space: nowrap;
      }
      .time {
        font-variant-numeric: tabular-nums;
        line-height: 1;
      }
      .ampm {
        font-size: 0.35em;
        margin-left: 0.15em;
        opacity: 0.8;
      }
      .date {
        font-size: 0.28em;
        margin-top: 0.25em;
        opacity: 0.85;
      }
      svg {
        width: 100%;
        height: 100%;
        overflow: visible;
      }
    `,
  ];

  constructor() {
    super();
    this._now = new Date();
  }

  connectedCallback() {
    super.connectedCallback();
    this._timer = setInterval(() => {
      this._now = new Date();
    }, 1000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._timer);
  }

  render() {
    const p = this.props;
    const lang = locale(this.hass);
    const timeZone = resolveTimeZone(this.hass, p.timezone);
    if (p.style === "analog") return this._analog(timeZone);
    if (p.style === "date") {
      return html`<div>${formatDate(this._now, { lang, preset: p.date_format, timeZone })}</div>`;
    }
    const hour12 = p.format === "12h";
    let text = formatTime(this._now, { lang, hour12, seconds: p.show_seconds, timeZone });
    let ampm = "";
    if (hour12) {
      const match = text.match(/\s?([AaPp]\.?\s?[Mm]\.?)$/);
      if (match) {
        ampm = match[1];
        text = text.slice(0, -match[0].length);
      }
    }
    return html`<div class="time">${text}${ampm ? html`<span class="ampm">${ampm}</span>` : ""}</div>
      ${p.show_date
        ? html`<div class="date">${formatDate(this._now, { lang, preset: p.date_format, timeZone })}</div>`
        : ""}`;
  }

  _analog(timeZone) {
    const p = this.props;
    const { h, m, s } = timeParts(this._now, timeZone);
    const hourAngle = (h % 12) * 30 + m * 0.5;
    const minuteAngle = m * 6 + s * 0.1;
    const secondAngle = s * 6;
    const color = "currentColor";
    const accent = p.accent || "#ff5252";
    const ticks = [];
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      if (!major && !p.minute_ticks) continue;
      ticks.push(
        svg`<line x1="50" y1=${major ? 4 : 5} x2="50" y2=${major ? 11 : 8}
          stroke=${color} stroke-width=${major ? 2.2 : 0.8} stroke-linecap="round"
          transform="rotate(${i * 6} 50 50)" opacity=${major ? 1 : 0.6}></line>`,
      );
    }
    const numbers = p.show_numbers
      ? [12, 3, 6, 9].map((n) => {
          const a = ((n % 12) * 30 * Math.PI) / 180;
          return svg`<text x=${50 + Math.sin(a) * 33} y=${50 - Math.cos(a) * 33 + 4}
            text-anchor="middle" font-size="11" fill=${color} style="text-shadow:none">${n}</text>`;
        })
      : "";
    return html`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      ${svg`
        <circle cx="50" cy="50" r="48" fill=${p.face_color || "transparent"}
          stroke=${color} stroke-width=${p.ring === false ? 0 : 1.5} opacity="0.9"></circle>
        ${ticks}
        ${numbers}
        <line x1="50" y1="50" x2="50" y2="26" stroke=${color} stroke-width="4"
          stroke-linecap="round" transform="rotate(${hourAngle} 50 50)"></line>
        <line x1="50" y1="50" x2="50" y2="14" stroke=${color} stroke-width="2.6"
          stroke-linecap="round" transform="rotate(${minuteAngle} 50 50)"></line>
        ${p.show_seconds !== false
          ? svg`<line x1="50" y1="58" x2="50" y2="10" stroke=${accent} stroke-width="1"
              stroke-linecap="round" transform="rotate(${secondAngle} 50 50)"></line>`
          : ""}
        <circle cx="50" cy="50" r="2.6" fill=${accent}></circle>
      `}
    </svg>`;
  }
}

define("ssv-el-clock", SsvClock);
