// Relógio: digital, flip, LED, por extenso, anéis, analógico ou somente data.
import { css, html, nothing, svg } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { locale, resolveTimeZone } from "../../shared/hass.js";
import { define } from "../../shared/util.js";
import { timeInWords } from "../clock-words.js";
import { SsvElement } from "../element-base.js";

const DATE_FORMATS = {
  weekday_long: { weekday: "long", day: "numeric", month: "long" },
  long: { day: "numeric", month: "long", year: "numeric" },
  full: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
  short: { day: "2-digit", month: "2-digit", year: "numeric" },
  weekday: { weekday: "long" },
  day_month: { day: "numeric", month: "short" },
  day_month_long: { day: "numeric", month: "long" },
  weekday_short: { weekday: "short", day: "numeric", month: "short" },
  weekday_numeric: { weekday: "short", day: "2-digit", month: "2-digit" },
  month_year: { month: "long", year: "numeric" },
};

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** Horas/minutos/segundos no fuso escolhido. */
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

/**
 * Partes do horário digital: { hh, mm, ss, ampm }.
 * format: "24h" | "12h" (com AM/PM) | "12h_plain" (sem AM/PM).
 */
export function clockDigits(date, { format = "24h", leadingZero = true, timeZone } = {}) {
  const { h, m, s } = timeParts(date, timeZone);
  const twelve = format === "12h" || format === "12h_plain";
  const hour = twelve ? h % 12 || 12 : h;
  const pad = (n) => String(n).padStart(2, "0");
  return {
    hh: leadingZero && !twelve ? pad(hour) : String(hour),
    mm: pad(m),
    ss: pad(s),
    ampm: format === "12h" ? (h < 12 ? "AM" : "PM") : "",
  };
}

export function formatDate(date, { lang, preset, timeZone }) {
  if (preset === "iso") {
    const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone }).formatToParts(date);
    const get = (type) => parts.find((p) => p.type === type)?.value;
    return `${get("year")}-${get("month")}-${get("day")}`;
  }
  const options = DATE_FORMATS[preset] || DATE_FORMATS.weekday_long;
  return capitalize(new Intl.DateTimeFormat(lang, { ...options, timeZone }).format(date));
}

// ------------------------------------------------------------ LED (7 segmentos)

export const SEGMENTS = {
  0: "abcdef",
  1: "bc",
  2: "abged",
  3: "abgcd",
  4: "fgbc",
  5: "afgcd",
  6: "afgedc",
  7: "abc",
  8: "abcdefg",
  9: "abcdfg",
};

const hSeg = (y, x1 = 11, x2 = 49) => `${x1},${y} ${x1 + 5},${y - 5} ${x2 - 5},${y - 5} ${x2},${y} ${x2 - 5},${y + 5} ${x1 + 5},${y + 5}`;
const vSeg = (x, y1, y2) => `${x},${y1} ${x + 5},${y1 + 5} ${x + 5},${y2 - 5} ${x},${y2} ${x - 5},${y2 - 5} ${x - 5},${y1 + 5}`;
const SEGMENT_SHAPES = {
  a: hSeg(7),
  g: hSeg(50),
  d: hSeg(93),
  f: vSeg(8, 10, 47),
  b: vSeg(52, 10, 47),
  e: vSeg(8, 53, 90),
  c: vSeg(52, 53, 90),
};

function ledDigit(char) {
  const on = SEGMENTS[char] || "";
  return html`<svg class="seg" viewBox="0 0 60 100" aria-hidden="true">
    ${Object.entries(SEGMENT_SHAPES).map(
      ([name, points]) => svg`<polygon points=${points} class=${on.includes(name) ? "on" : "off"}></polygon>`,
    )}
  </svg>`;
}

const ledColon = () =>
  html`<svg class="seg colon" viewBox="0 0 20 100" aria-hidden="true">
    <circle cx="10" cy="32" r="5.5" class="on"></circle>
    <circle cx="10" cy="70" r="5.5" class="on"></circle>
  </svg>`;

const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
const JUSTIFY = { left: "flex-start", center: "center", right: "flex-end" };

class SsvClock extends SsvElement {
  static properties = { ...SsvElement.properties, _now: { state: true } };

  static styles = [
    SsvElement.baseStyles,
    css`
      /* Sem o ajuste à caixa, a mesma disposição das versões anteriores
         (para telas antigas não mudarem); com ele, vale a da base. */
      :host {
        display: flex;
        flex-direction: column;
        justify-content: inherit;
        white-space: nowrap;
      }
      .fit {
        display: flex;
        flex-direction: column;
        min-width: 0;
        line-height: 1;
      }
      .time {
        display: flex;
        align-items: baseline;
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
      .date.above {
        margin: 0 0 0.25em;
      }
      .blink .sep {
        animation: blink 1s steps(1) infinite;
      }
      @keyframes blink {
        50% {
          opacity: 0.15;
        }
      }
      /* Flip */
      .flip {
        display: flex;
        gap: 0.08em;
        align-items: center;
      }
      .card {
        position: relative;
        display: inline-block;
        padding: 0.06em 0.12em;
        border-radius: 0.1em;
        background: var(--ssv-flip-card, #1d1d1fe6);
        box-shadow: 0 0.04em 0.12em rgba(0, 0, 0, 0.45);
        font-variant-numeric: tabular-nums;
        animation: flip 0.45s ease-out;
        text-shadow: none;
      }
      .card::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: 0.025em;
        min-height: 1px;
        background: rgba(0, 0, 0, 0.55);
      }
      .flip .sep {
        font-size: 0.7em;
        opacity: 0.8;
        padding: 0 0.04em;
      }
      @keyframes flip {
        from {
          transform: perspective(4em) rotateX(-80deg);
          opacity: 0.4;
        }
      }
      /* LED */
      .led {
        display: flex;
        gap: 0.07em;
        align-items: center;
      }
      .seg {
        height: 1em;
        width: 0.6em;
        transform: skewX(-6deg);
        overflow: visible;
      }
      .seg.colon {
        width: 0.2em;
      }
      .seg .on {
        fill: currentColor;
      }
      .seg .off {
        fill: currentColor;
        opacity: 0.08;
      }
      .glow .seg .on {
        filter: drop-shadow(0 0 0.06em currentColor);
      }
      .led .ampm {
        align-self: flex-end;
      }
      .words {
        line-height: 1.1;
      }
      svg.face {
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
    const style = p.style || "digital";
    if (style === "analog") return this._analog(timeZone);
    if (style === "ring") return this._ring(timeZone, lang);
    const justify = JUSTIFY[this.styleConfig.text_align || "left"];
    if (style === "date") {
      return html`<div class="fit">${formatDate(this._now, { lang, preset: p.date_format, timeZone })}</div>`;
    }
    if (style === "words") {
      const { h, m } = timeParts(this._now, timeZone);
      return html`<div class="fit words" style="align-items:${justify}">
        <div>${timeInWords(h, m, lang)}</div>
        ${this._date(lang, timeZone)}
      </div>`;
    }
    const above = p.date_position === "above";
    let time;
    if (style === "flip") time = this._flip(timeZone);
    else if (style === "led") time = this._led(timeZone);
    else time = this._digital(lang, timeZone);
    return html`<div class="fit" style="align-items:${justify}">
      ${above ? this._date(lang, timeZone, true) : nothing} ${time} ${above ? nothing : this._date(lang, timeZone)}
    </div>`;
  }

  _date(lang, timeZone, above = false) {
    if (!this.props.show_date) return nothing;
    return html`<div class="date ${above ? "above" : ""}">
      ${formatDate(this._now, { lang, preset: this.props.date_format, timeZone })}
    </div>`;
  }

  _digits(timeZone) {
    const p = this.props;
    return clockDigits(this._now, { format: p.format, leadingZero: p.leading_zero !== false, timeZone });
  }

  _digital(lang, timeZone) {
    const p = this.props;
    // Sem ajustes, usa o formato do idioma (ex.: "14:05" ou "2:05 PM").
    if (!p.blink && p.leading_zero !== false && (p.format || "24h") !== "12h_plain") {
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
      return html`<div class="time">${text}${ampm ? html`<span class="ampm">${ampm}</span>` : nothing}</div>`;
    }
    const d = this._digits(timeZone);
    const sep = html`<span class="sep">:</span>`;
    return html`<div class="time ${p.blink ? "blink" : ""}">
      ${d.hh}${sep}${d.mm}${p.show_seconds ? html`${sep}${d.ss}` : nothing}
      ${d.ampm ? html`<span class="ampm">${d.ampm}</span>` : nothing}
    </div>`;
  }

  _flip(timeZone) {
    const p = this.props;
    const d = this._digits(timeZone);
    // Um cartão novo a cada mudança de valor dispara a animação de virada.
    const card = (value, slot) => keyed(`${slot}${value}`, html`<span class="card">${value}</span>`);
    const sep = html`<span class="sep">:</span>`;
    return html`<div class="flip ${p.blink ? "blink" : ""}" style=${p.card_color ? `--ssv-flip-card:${p.card_color}` : ""}>
      ${card(d.hh, "h")}${sep}${card(d.mm, "m")}${p.show_seconds ? html`${sep}${card(d.ss, "s")}` : nothing}
      ${d.ampm ? html`<span class="ampm">${d.ampm}</span>` : nothing}
    </div>`;
  }

  _led(timeZone) {
    const p = this.props;
    const d = this._digits(timeZone);
    const digits = (text) => [...text].map((char) => ledDigit(char));
    return html`<div class="led ${p.blink ? "blink" : ""} ${p.glow !== false ? "glow" : ""}">
      ${digits(d.hh)}<span class="sep">${ledColon()}</span>${digits(d.mm)}
      ${p.show_seconds ? html`<span class="sep">${ledColon()}</span>${digits(d.ss)}` : nothing}
      ${d.ampm ? html`<span class="ampm">${d.ampm}</span>` : nothing}
    </div>`;
  }

  _ring(timeZone, lang) {
    const p = this.props;
    const { h, m, s } = timeParts(this._now, timeZone);
    const d = this._digits(timeZone);
    const rings = [
      { r: 46, value: ((h % 12) + m / 60) / 12, color: p.ring_hours || "#4fc3f7" },
      { r: 39, value: (m + s / 60) / 60, color: p.ring_minutes || "#81c784" },
    ];
    if (p.show_seconds !== false) rings.push({ r: 32, value: s / 60, color: p.accent || "#ffb74d" });
    const arc = ({ r, value, color }) => {
      const length = 2 * Math.PI * r;
      return svg`<circle cx="50" cy="50" r=${r} fill="none" stroke=${color} stroke-width="5" opacity="0.18"></circle>
        <circle cx="50" cy="50" r=${r} fill="none" stroke=${color} stroke-width="5" stroke-linecap="round"
          stroke-dasharray="${Math.max(0.01, value) * length} ${length}" transform="rotate(-90 50 50)"></circle>`;
    };
    const date = p.show_date ? formatDate(this._now, { lang, preset: p.date_format || "day_month", timeZone }) : "";
    return html`<svg class="face" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      ${rings.map(arc)}
      ${svg`<text x="50" y=${date ? 52 : 55.5} text-anchor="middle" font-size="15" fill="currentColor"
        style="font-variant-numeric:tabular-nums">${d.hh}:${d.mm}</text>`}
      ${date ? svg`<text x="50" y="62" text-anchor="middle" font-size="5" fill="currentColor" opacity="0.8">${date}</text>` : ""}
      ${d.ampm ? svg`<text x="50" y=${date ? 69 : 64} text-anchor="middle" font-size="5" fill="currentColor" opacity="0.8">${d.ampm}</text>` : ""}
    </svg>`;
  }

  _analog(timeZone) {
    const p = this.props;
    const face = p.face || "classic";
    const { h, m, s } = timeParts(this._now, timeZone);
    const hourAngle = (h % 12) * 30 + m * 0.5;
    const minuteAngle = m * 6 + s * 0.1;
    const secondAngle = s * 6;
    const color = "currentColor";
    const accent = p.accent || "#ff5252";
    const minimal = face === "minimal";
    const marks = [];
    if (face === "classic") {
      for (let i = 0; i < 60; i++) {
        const major = i % 5 === 0;
        if (!major && !p.minute_ticks) continue;
        marks.push(
          svg`<line x1="50" y1=${major ? 4 : 5} x2="50" y2=${major ? 11 : 8}
            stroke=${color} stroke-width=${major ? 2.2 : 0.8} stroke-linecap="round"
            transform="rotate(${i * 6} 50 50)" opacity=${major ? 1 : 0.6}></line>`,
        );
      }
    } else if (face === "dots") {
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 * Math.PI) / 180;
        marks.push(svg`<circle cx=${50 + Math.sin(a) * 42} cy=${50 - Math.cos(a) * 42} r=${i % 3 === 0 ? 2.6 : 1.4} fill=${color}></circle>`);
      }
    } else if (face === "numbers" || face === "roman") {
      const roman = face === "roman";
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 * Math.PI) / 180;
        marks.push(
          svg`<text x=${50 + Math.sin(a) * 38} y=${50 - Math.cos(a) * 38 + (roman ? 3 : 3.6)} text-anchor="middle"
            font-size=${roman ? 8 : 10} fill=${color} style="text-shadow:none"
            font-family=${roman ? "Georgia, 'Times New Roman', serif" : "inherit"}>${roman ? ROMAN[i] : String(i || 12)}</text>`,
        );
      }
    }
    const numbers =
      face === "classic" && p.show_numbers
        ? [12, 3, 6, 9].map((n) => {
            const a = ((n % 12) * 30 * Math.PI) / 180;
            return svg`<text x=${50 + Math.sin(a) * 33} y=${50 - Math.cos(a) * 33 + 4}
              text-anchor="middle" font-size="11" fill=${color} style="text-shadow:none">${n}</text>`;
          })
        : "";
    const ring = !minimal && p.ring !== false;
    return html`<svg class="face" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      ${svg`
        <circle cx="50" cy="50" r="48" fill=${p.face_color || "transparent"}
          stroke=${color} stroke-width=${ring ? 1.5 : 0} opacity="0.9"></circle>
        ${marks}
        ${numbers}
        <line x1="50" y1="50" x2="50" y2=${minimal ? 24 : 26} stroke=${color} stroke-width=${minimal ? 3 : 4}
          stroke-linecap="round" transform="rotate(${hourAngle} 50 50)"></line>
        <line x1="50" y1="50" x2="50" y2=${minimal ? 10 : 14} stroke=${color} stroke-width=${minimal ? 1.8 : 2.6}
          stroke-linecap="round" transform="rotate(${minuteAngle} 50 50)"></line>
        ${p.show_seconds !== false
          ? svg`<line x1="50" y1="58" x2="50" y2="10" stroke=${accent} stroke-width="1"
              stroke-linecap="round" transform="rotate(${secondAngle} 50 50)"></line>`
          : ""}
        <circle cx="50" cy="50" r=${minimal ? 2 : 2.6} fill=${accent}></circle>
      `}
    </svg>`;
  }
}

define("ssv-el-clock", SsvClock);
