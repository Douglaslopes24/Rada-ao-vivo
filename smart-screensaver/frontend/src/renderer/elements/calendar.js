// Próximos eventos de um ou mais calendários (calendar.get_events).
import { css, html } from "lit";
import { locale } from "../../shared/hass.js";
import { t } from "../../shared/i18n.js";
import { define, deepEqual } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

const REFRESH_MS = 10 * 60 * 1000;

function startOf(event) {
  const value = event.start;
  return new Date(value.length === 10 ? `${value}T00:00:00` : value);
}

class SsvCalendar extends SsvElement {
  static properties = {
    ...SsvElement.properties,
    _events: { state: true },
    _error: { state: true },
  };

  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: 0.35em;
        overflow: hidden;
        font-size: 1em;
      }
      .title {
        font-size: 0.8em;
        opacity: 0.75;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .event {
        display: flex;
        gap: 0.6em;
        align-items: baseline;
        min-width: 0;
      }
      .when {
        flex: none;
        opacity: 0.75;
        font-size: 0.8em;
        min-width: 5.5em;
        font-variant-numeric: tabular-nums;
      }
      .what {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .bar {
        width: 0.25em;
        align-self: stretch;
        border-radius: 0.2em;
        background: var(--c, #4fc3f7);
        flex: none;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this._timer = setInterval(() => this._fetch(), REFRESH_MS);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._timer);
  }

  willUpdate(changed) {
    if (changed.has("config") && !deepEqual(changed.get("config")?.props, this.props)) {
      this._fetch();
    } else if (changed.has("hass") && !changed.get("hass")) {
      this._fetch();
    }
  }

  get _entities() {
    const value = this.props.entities;
    if (Array.isArray(value)) return value.filter(Boolean);
    return value ? String(value).split(",").map((s) => s.trim()).filter(Boolean) : [];
  }

  async _fetch() {
    const entities = this._entities;
    if (!this.hass || !entities.length) {
      this._events = [];
      return;
    }
    const days = Math.max(1, Math.min(31, Number(this.props.days) || 3));
    try {
      const result = await this.hass.callWS({
        type: "call_service",
        domain: "calendar",
        service: "get_events",
        target: { entity_id: entities },
        service_data: { duration: { hours: days * 24 } },
        return_response: true,
      });
      const response = result?.response || {};
      const events = [];
      entities.forEach((entity, index) => {
        for (const event of response[entity]?.events || []) {
          events.push({ ...event, color: index });
        }
      });
      events.sort((a, b) => startOf(a) - startOf(b));
      this._events = events;
      this._error = undefined;
    } catch (err) {
      this._error = err?.message || String(err);
    }
  }

  _when(event, lang) {
    const start = startOf(event);
    const allDay = event.start.length === 10;
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 86400000);
    const sameDay = (a, b) => a.toDateString() === b.toDateString();
    let day;
    if (sameDay(start, today)) day = t("Hoje");
    else if (sameDay(start, tomorrow)) day = t("Amanhã");
    else day = new Intl.DateTimeFormat(lang, { weekday: "short", day: "numeric" }).format(start);
    if (allDay) return day;
    const time = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit" }).format(start);
    return sameDay(start, today) ? time : `${day} ${time}`;
  }

  render() {
    if (!this._entities.length) return html`<div class="empty">${t("Escolha um calendário")}</div>`;
    if (this._error && this.editor) return html`<div class="empty">${this._error}</div>`;
    const lang = locale(this.hass);
    const max = Math.max(1, Number(this.props.max_events) || 5);
    const events = (this._events || []).slice(0, max);
    const colors = ["#4fc3f7", "#ffb74d", "#81c784", "#f06292", "#ba68c8"];
    return html`${this.props.title ? html`<div class="title">${this.props.title}</div>` : ""}
      ${events.length
        ? events.map(
            (event) => html`<div class="event">
              <span class="bar" style="--c:${colors[event.color % colors.length]}"></span>
              <span class="when">${this._when(event, lang)}</span>
              <span class="what">${event.summary}</span>
            </div>`,
          )
        : html`<div class="what" style="opacity:.7">${t("Nenhum evento")}</div>`}`;
  }
}

define("ssv-el-calendar", SsvCalendar);
