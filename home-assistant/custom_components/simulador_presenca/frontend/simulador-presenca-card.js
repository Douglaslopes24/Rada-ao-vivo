/*
 * Card do Simulador de Presença.
 * Carregado sozinho pela integração: não precisa cadastrar recurso.
 */

const DOMAIN = "simulador_presenca";
const CARD_TYPE = "simulador-presenca-card";

const STATUS = {
  off: { text: "Desativado", icon: "mdi:home-outline" },
  waiting: { text: "Ativado · aguardando o horário", icon: "mdi:timer-sand" },
  running: { text: "Simulando agora", icon: "mdi:home-lightbulb" },
  no_days: { text: "Nenhum dia da semana marcado", icon: "mdi:calendar-remove" },
};

const EV_STATUS = {
  pending: { text: "agendado", cls: "pending" },
  active: { text: "acesa agora", cls: "active" },
  done: { text: "feito", cls: "done" },
  skipped: { text: "pulado", cls: "skipped" },
};

const num = (value, fallback = 0) => (Number.isFinite(Number(value)) ? Number(value) : fallback);

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);

class SimuladorPresencaCard extends HTMLElement {
  static getConfigForm() {
    return {
      schema: [
        {
          name: "entity",
          required: true,
          selector: { entity: { domain: "switch", integration: DOMAIN } },
        },
        { name: "title", selector: { text: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "show_timeline", selector: { boolean: {} } },
            { name: "show_lights", selector: { boolean: {} } },
            { name: "show_list", selector: { boolean: {} } },
          ],
        },
      ],
      computeLabel: (s) =>
        ({
          entity: "Simulador",
          title: "Título (opcional)",
          show_timeline: "Linha do tempo",
          show_lights: "Luzes",
          show_list: "Lista de ações",
        })[s.name],
    };
  }

  static getStubConfig(hass) {
    const fromRegistry = Object.values(hass.entities || {}).find(
      (e) => e.platform === DOMAIN && e.entity_id.startsWith("switch."),
    );
    const fromState = Object.keys(hass.states).find(
      (id) => id.startsWith("switch.") && hass.states[id].attributes.plan !== undefined,
    );
    return { entity: fromRegistry?.entity_id || fromState || "" };
  }

  setConfig(config) {
    if (!config || !config.entity) {
      throw new Error("Escolha o switch do Simulador de Presença em 'entity'.");
    }
    this._config = {
      show_timeline: true,
      show_lights: true,
      show_list: true,
      ...config,
    };
    this._lastKey = undefined;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const key = this._key();
    if (key !== this._lastKey) {
      this._lastKey = key;
      this._render();
    }
  }

  connectedCallback() {
    this._timer = setInterval(() => this._render(), 30000);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
  }

  getCardSize() {
    return this._config?.show_timeline === false ? 3 : 8;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  // ------------------------------------------------------------ helpers
  _key() {
    const hass = this._hass;
    const st = hass?.states[this._config?.entity];
    if (!st) return "missing";
    const lights = (st.attributes.lights || [])
      .map((id) => {
        const l = hass.states[id];
        return l ? `${l.state}:${l.attributes.brightness ?? ""}:${l.attributes.friendly_name ?? ""}` : "-";
      })
      .join("|");
    return `${st.last_updated}|${st.state}|${lights}`;
  }

  _name(entityId) {
    const st = this._hass.states[entityId];
    return st?.attributes.friendly_name || entityId.split(".").pop().replace(/_/g, " ");
  }

  _fmt(date) {
    if (!this._timeFmt || this._timeFmtZone !== this._hass.config.time_zone) {
      this._timeFmtZone = this._hass.config.time_zone;
      this._timeFmt = new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: this._timeFmtZone,
      });
    }
    return this._timeFmt.format(date);
  }

  _minuteOfHour(date) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      minute: "2-digit",
      timeZone: this._hass.config.time_zone,
    }).formatToParts(date);
    return Number(parts.find((p) => p.type === "minute")?.value || 0);
  }

  _hourLabel(date) {
    return this._fmt(date).slice(0, 2).replace(/^0/, "") + "h";
  }

  _countdown(target, now) {
    const mins = Math.round((target - now) / 60000);
    if (mins <= 0) return "agora";
    if (mins < 60) return `em ${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `em ${h} h ${String(m).padStart(2, "0")}` : `em ${h} h`;
  }

  _duration(a, b) {
    const mins = Math.round((b - a) / 60000);
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`;
  }

  _call(service, data) {
    return this._hass.callService(DOMAIN, service, data).catch((err) => {
      this.dispatchEvent(
        new CustomEvent("hass-notification", {
          detail: { message: err?.message || String(err) },
          bubbles: true,
          composed: true,
        }),
      );
    });
  }

  _moreInfo(entityId) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId },
        bubbles: true,
        composed: true,
      }),
    );
  }

  _onClick(ev) {
    const target = ev.composedPath().find((el) => el.dataset && el.dataset.action);
    if (!target) return;
    const st = this._hass.states[this._config.entity];
    const entryId = st?.attributes.config_entry_id;
    switch (target.dataset.action) {
      case "toggle":
        this._hass.callService("switch", st.state === "on" ? "turn_off" : "turn_on", {
          entity_id: this._config.entity,
        });
        this.dispatchEvent(new CustomEvent("haptic", { detail: "light", bubbles: true, composed: true }));
        break;
      case "regenerate":
        if (entryId) this._call("regenerate_plan", { config_entry_id: entryId });
        break;
      case "test":
        if (entryId) this._call("test_sound", { config_entry_id: entryId });
        break;
      case "expand":
        this._expanded = !this._expanded;
        this._render();
        break;
      case "more-info":
        this._moreInfo(target.dataset.entity);
        break;
      default:
    }
  }

  // ------------------------------------------------------------- render
  _render() {
    if (!this._config || !this._hass) return;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    }
    const st = this._hass.states[this._config.entity];
    if (!st) {
      this.shadowRoot.innerHTML = `${STYLE}<ha-card><div class="missing">
        <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
        Entidade <b>${esc(this._config.entity)}</b> não encontrada.</div></ha-card>`;
      return;
    }
    const a = st.attributes;
    const on = st.state === "on";
    const status = STATUS[a.status] || STATUS.off;
    const now = new Date();
    const wStart = a.window_start ? new Date(a.window_start) : null;
    const wEnd = a.window_end ? new Date(a.window_end) : null;
    const plan = (a.plan || []).map((e) => ({
      ...e,
      brightness: e.brightness == null ? null : num(e.brightness, 100),
      s: new Date(e.start),
      e: e.end ? new Date(e.end) : null,
    }));
    const title = this._config.title || a.friendly_name || "Simulador de Presença";

    let sub = status.text;
    if (a.status === "running" && wEnd) sub += ` · até ${this._fmt(wEnd)}`;
    if (a.status === "waiting" && wStart) sub += ` · começa ${this._fmt(wStart)}`;
    if (a.status === "off" && wStart && wEnd)
      sub += ` · horário ${this._fmt(wStart)}–${this._fmt(wEnd)}`;

    this.shadowRoot.innerHTML = `${STYLE}
      <ha-card class="${on ? "is-on" : "is-off"} st-${esc(a.status)}">
        <div class="header">
          <div class="house"><ha-icon icon="${status.icon}"></ha-icon></div>
          <div class="titles">
            <div class="title">${esc(title)}</div>
            <div class="sub">${esc(sub)}</div>
          </div>
        </div>

        <button class="big-toggle" data-action="toggle" aria-pressed="${on}">
          <ha-icon icon="${on ? "mdi:shield-home" : "mdi:power"}"></ha-icon>
          <span class="bt-text">
            <span class="bt-main">${on ? "Simulação ativada" : "Ativar simulação"}</span>
            <span class="bt-sub">${on ? "toque para desativar" : "a casa vai parecer ocupada"}</span>
          </span>
          <span class="knob"><span></span></span>
        </button>

        ${this._nextBlock(a, now, on)}
        ${this._config.show_timeline !== false ? this._timeline(a, plan, wStart, wEnd, now, on) : ""}
        ${this._config.show_lights !== false ? this._lights(a) : ""}
        ${this._config.show_list !== false ? this._list(plan, on) : ""}
        ${this._footer(a)}
      </ha-card>`;
  }

  _nextBlock(a, now, on) {
    if (a.status === "no_days") {
      return `<div class="next warn"><ha-icon icon="mdi:calendar-alert"></ha-icon>
        <div>Marque pelo menos um dia da semana nas opções da integração.</div></div>`;
    }
    if (!on) {
      return `<div class="next preview"><ha-icon icon="mdi:eye-outline"></ha-icon>
        <div><b>Prévia</b>: é assim que a próxima noite vai ficar quando você ativar.</div></div>`;
    }
    const n = a.next_action;
    if (!n) {
      return `<div class="next"><ha-icon icon="mdi:check-all"></ha-icon><div>Nada mais planejado.</div></div>`;
    }
    const at = new Date(n.at);
    const icon =
      n.action === "sound" ? "mdi:music-note" : n.action === "off" ? "mdi:lightbulb-off-outline" : "mdi:lightbulb-on";
    return `<div class="next">
        <div class="next-icon ${esc(n.action)}"><ha-icon icon="${icon}"></ha-icon></div>
        <div class="next-text">
          <div class="label">Próxima ação</div>
          <div class="what"><b>${this._fmt(at)}</b> · ${esc(n.text)}</div>
        </div>
        <div class="count">${this._countdown(at, now)}</div>
      </div>
      ${a.last_action ? `<div class="last"><ha-icon icon="mdi:history"></ha-icon>${esc(a.last_action)}</div>` : ""}`;
  }

  _timeline(a, plan, wStart, wEnd, now, on) {
    if (!wStart || !wEnd) return "";
    const total = wEnd - wStart;
    const pct = (d) => Math.max(0, Math.min(100, ((d - wStart) / total) * 100));
    const lights = a.lights || [];

    const rows = lights
      .map((id) => {
        const bars = plan
          .filter((e) => e.type === "light" && e.entity_id === id && e.e)
          .map((e) => {
            const left = pct(e.s);
            const width = Math.max(0.8, pct(e.e) - left);
            const b = e.brightness ?? 100;
            const label = e.brightness == null ? "liga" : `${b}%`;
            const alpha = (0.35 + 0.65 * (b / 100)).toFixed(2);
            const tip = `${this._fmt(e.s)}–${this._fmt(e.e)} · ${label}${e.note ? ` · ${e.note}` : ""}`;
            return `<div class="bar ev-${esc(e.status)}" style="left:${left}%;width:${width}%;--a:${alpha}"
              title="${esc(tip)}">${width > 9 ? `<span>${label}</span>` : ""}</div>`;
          })
          .join("");
        return `<div class="row">
          <div class="row-name" data-action="more-info" data-entity="${esc(id)}">${esc(this._name(id))}</div>
          <div class="track">${bars}</div></div>`;
      })
      .join("");

    const sounds = plan.filter((e) => e.type === "sound");
    const soundRow = sounds.length
      ? `<div class="row">
          <div class="row-name">Sons</div>
          <div class="track sounds">${sounds
            .map(
              (e) => `<div class="note ev-${esc(e.status)}" style="left:${pct(e.s)}%"
                title="${esc(`${this._fmt(e.s)} · ${this._name(e.entity_id)} · ${e.sound}`)}">
                <ha-icon icon="mdi:music-note"></ha-icon></div>`,
            )
            .join("")}</div></div>`
      : "";

    // Marcas de hora cheia no fuso do Home Assistant.
    const ticks = [];
    const firstOffset = (60 - this._minuteOfHour(wStart)) % 60;
    const first = new Date(wStart.getTime() + firstOffset * 60000);
    first.setSeconds(0, 0);
    const hours = total / 3600000;
    const step = hours > 12 ? 3 : hours > 7 ? 2 : 1;
    for (let t = first, i = 0; t <= wEnd; t = new Date(t.getTime() + 3600000), i++) {
      if (i % step === 0) ticks.push(`<span style="left:${pct(t)}%">${this._hourLabel(t)}</span>`);
    }

    const nowLine =
      now >= wStart && now <= wEnd
        ? `<div class="now" style="left:calc(var(--name-w) + (100% - var(--name-w)) * ${pct(now) / 100})"><span>agora</span></div>`
        : "";

    return `<div class="section">
        <div class="section-title">
          <span>${on ? "A noite" : "Prévia da noite"}</span>
          <span class="range">${this._fmt(wStart)} → ${this._fmt(wEnd)}</span>
        </div>
        <div class="timeline ${on ? "" : "dim"}">
          ${rows}${soundRow}
          <div class="row ticks-row"><div class="row-name"></div><div class="ticks">${ticks.join("")}</div></div>
          ${nowLine}
        </div>
        <div class="legend">
          <span><i class="lg lg-low"></i>brilho baixo</span>
          <span><i class="lg lg-high"></i>brilho alto</span>
          <span><i class="lg lg-active"></i>acesa agora</span>
          <span><i class="lg lg-done"></i>já passou</span>
        </div>
      </div>`;
  }

  _lights(a) {
    const owned = new Set(a.lit_by_simulator || []);
    const chips = (a.lights || [])
      .map((id) => {
        const l = this._hass.states[id];
        const isOn = l?.state === "on";
        const unavailable = !l || l.state === "unavailable";
        const bri = isOn && l.attributes.brightness != null ? Math.round((l.attributes.brightness / 255) * 100) : null;
        const detail = unavailable ? "indisponível" : isOn ? (bri != null ? `${bri}%` : "acesa") : "apagada";
        return `<div class="chip ${isOn ? "on" : ""} ${unavailable ? "unavail" : ""}" data-action="more-info" data-entity="${esc(id)}"
            style="${bri != null ? `--b:${bri}%` : ""}">
          <ha-icon icon="${isOn ? "mdi:lightbulb-on" : "mdi:lightbulb-outline"}"></ha-icon>
          <span class="chip-name">${esc(this._name(id))}</span>
          <span class="chip-detail">${detail}${owned.has(id) ? " · simulador" : ""}</span>
        </div>`;
      })
      .join("");
    return `<div class="section"><div class="section-title"><span>Luzes agora</span></div>
      <div class="chips">${chips}</div></div>`;
  }

  _list(plan, on) {
    if (!plan.length) return "";
    const items = plan
      .map((e) => {
        const st = EV_STATUS[e.status] || EV_STATUS.pending;
        const name = esc(this._name(e.entity_id));
        let what;
        let extra = "";
        if (e.type === "light") {
          what = `<ha-icon icon="mdi:lightbulb-on-outline"></ha-icon><span><b>${name}</b> acende por ${this._duration(e.s, e.e)}
            <small>apaga ${this._fmt(e.e)}</small></span>`;
          extra =
            e.brightness == null
              ? `<span class="pct wide">liga/desliga</span>`
              : `<span class="mini"><span style="width:${e.brightness}%"></span></span><span class="pct">${e.brightness}%</span>`;
        } else {
          what = `<ha-icon icon="mdi:speaker"></ha-icon><span><b>${name}</b> toca ${esc(e.sound)}</span>`;
        }
        const badge = on
          ? `<span class="badge ${st.cls}" title="${esc(e.note || "")}">${st.text}${e.note && e.status === "skipped" ? `: ${esc(e.note)}` : ""}</span>`
          : `<span class="badge pending">prévia</span>`;
        return `<div class="item ev-${esc(e.status)}"><span class="time">${this._fmt(e.s)}</span>
          <span class="what">${what}</span><span class="extra">${extra}</span>${badge}</div>`;
      })
      .join("");
    const lights = plan.filter((e) => e.type === "light").length;
    const sounds = plan.length - lights;
    return `<div class="section">
      <div class="section-title clickable" data-action="expand">
        <span><ha-icon icon="${this._expanded ? "mdi:chevron-down" : "mdi:chevron-right"}"></ha-icon>
        ${this._expanded ? "Esconder" : "Ver"} as ${plan.length} ações (${lights} de luz, ${sounds} de som)</span>
      </div>
      ${this._expanded ? `<div class="list">${items}</div>` : ""}
    </div>`;
  }

  _footer(a) {
    const raw = a.settings || {};
    const pair = (v) => (Array.isArray(v) ? [num(v[0]), num(v[1])] : null);
    const s = {
      days: Array.isArray(raw.days) ? raw.days : [],
      brightness: pair(raw.brightness),
      on_minutes: pair(raw.on_minutes),
      sounds_per_night: pair(raw.sounds_per_night),
    };
    const days = (s.days || []).length === 7 ? "todo dia" : (s.days || []).join(", ");
    const spn = s.sounds_per_night || [0, 0];
    const facts = [
      `<span><ha-icon icon="mdi:calendar-week"></ha-icon>${esc(days || "—")}</span>`,
      s.brightness ? `<span><ha-icon icon="mdi:brightness-6"></ha-icon>${s.brightness[0]}–${s.brightness[1]}%</span>` : "",
      s.on_minutes ? `<span><ha-icon icon="mdi:timer-outline"></ha-icon>${s.on_minutes[0]}–${s.on_minutes[1]} min</span>` : "",
      `<span><ha-icon icon="mdi:music-note"></ha-icon>${spn[1] ? `${spn[0]}–${spn[1]} sons` : "sem sons"}</span>`,
    ].join("");
    const hasSound = (a.media_players || []).length > 0;
    return `<div class="footer">
      <div class="facts">${facts}</div>
      <div class="actions">
        <button class="small" data-action="regenerate"><ha-icon icon="mdi:dice-multiple"></ha-icon>Sortear outro plano</button>
        ${hasSound ? `<button class="small" data-action="test"><ha-icon icon="mdi:bell-ring-outline"></ha-icon>Testar som</button>` : ""}
      </div>
    </div>`;
  }
}

const STYLE = `<style>
  :host { --sp-amber: #ffb74d; --sp-orange: #ff8a65; --sp-violet: #9575cd; --name-w: 92px; }
  ha-card { padding: 16px; overflow: hidden; }
  .missing { display: flex; gap: 8px; align-items: center; color: var(--error-color); }
  .header { display: flex; align-items: center; gap: 12px; }
  .house {
    width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; flex: none;
    background: var(--secondary-background-color); color: var(--secondary-text-color);
    transition: background .3s, color .3s;
  }
  .is-on .house { background: linear-gradient(135deg, var(--sp-amber), var(--sp-orange)); color: #fff; }
  .st-running .house { animation: glow 2.4s ease-in-out infinite; }
  @keyframes glow {
    0%, 100% { box-shadow: 0 0 0 0 rgba(255, 167, 38, .55); }
    50% { box-shadow: 0 0 0 10px rgba(255, 167, 38, 0); }
  }
  .titles { min-width: 0; }
  .title { font-size: 1.15em; font-weight: 600; color: var(--primary-text-color); }
  .sub { color: var(--secondary-text-color); font-size: .9em; }

  .big-toggle {
    margin-top: 14px; width: 100%; display: flex; align-items: center; gap: 12px;
    padding: 12px 14px; border-radius: 14px; cursor: pointer; font: inherit; text-align: left;
    border: 2px dashed var(--divider-color); background: transparent; color: var(--primary-text-color);
    transition: background .25s, border-color .25s, transform .1s;
  }
  .big-toggle:active { transform: scale(.98); }
  .big-toggle:hover { border-color: var(--sp-amber); }
  .is-on .big-toggle {
    border: 2px solid transparent; color: #3e2400;
    background: linear-gradient(135deg, var(--sp-amber), var(--sp-orange));
    box-shadow: 0 4px 14px rgba(255, 138, 101, .35);
  }
  .bt-text { display: flex; flex-direction: column; flex: 1; }
  .bt-main { font-weight: 700; font-size: 1.05em; }
  .bt-sub { font-size: .82em; opacity: .75; }
  .knob { width: 46px; height: 26px; border-radius: 13px; background: var(--divider-color); position: relative; flex: none; }
  .knob span {
    position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%;
    background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: left .25s;
  }
  .is-on .knob { background: rgba(255,255,255,.45); }
  .is-on .knob span { left: 23px; }

  .next {
    margin-top: 14px; display: flex; align-items: center; gap: 12px; padding: 10px 12px;
    border-radius: 12px; background: var(--secondary-background-color);
  }
  .next.preview, .next.warn { font-size: .92em; color: var(--secondary-text-color); }
  .next.warn { color: var(--warning-color); }
  .next-icon { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; flex: none;
    background: rgba(255, 183, 77, .2); color: #f57c00; }
  .next-icon.sound { background: rgba(149, 117, 205, .2); color: var(--sp-violet); }
  .next-icon.off { background: var(--divider-color); color: var(--secondary-text-color); }
  .next-text { flex: 1; min-width: 0; }
  .label { font-size: .75em; text-transform: uppercase; letter-spacing: .06em; color: var(--secondary-text-color); }
  .what { color: var(--primary-text-color); }
  .count { font-weight: 600; color: var(--primary-color); white-space: nowrap; }
  .last { display: flex; gap: 6px; align-items: center; font-size: .82em; color: var(--secondary-text-color); margin: 6px 4px 0; }
  .last ha-icon { --mdc-icon-size: 16px; }

  .section { margin-top: 16px; }
  .section-title {
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;
    font-size: .78em; text-transform: uppercase; letter-spacing: .07em; color: var(--secondary-text-color); font-weight: 600;
  }
  .section-title.clickable { cursor: pointer; text-transform: none; letter-spacing: 0; font-size: .9em; }
  .section-title.clickable span { display: flex; align-items: center; gap: 4px; }
  .range { text-transform: none; letter-spacing: 0; }

  .timeline { position: relative; }
  .timeline.dim .bar, .timeline.dim .note { filter: saturate(.55); }
  .row { display: flex; align-items: center; height: 26px; }
  .row-name {
    width: var(--name-w); flex: none; font-size: .82em; color: var(--primary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 8px; cursor: pointer;
  }
  .track {
    position: relative; flex: 1; height: 18px; border-radius: 6px;
    background: var(--secondary-background-color);
  }
  .bar {
    position: absolute; top: 0; bottom: 0; border-radius: 5px;
    background: rgba(255, 167, 38, var(--a)); display: flex; align-items: center; justify-content: center;
    font-size: 10px; color: #4e2c00; overflow: hidden; white-space: nowrap;
  }
  .bar.ev-active { box-shadow: 0 0 8px rgba(255, 167, 38, .9); outline: 1px solid #fff8; }
  .bar.ev-done { opacity: .4; }
  .bar.ev-skipped { background: repeating-linear-gradient(45deg, var(--divider-color) 0 4px, transparent 4px 8px); }
  .track.sounds { background: transparent; border-top: 1px dashed var(--divider-color); border-radius: 0; height: 0; }
  .note {
    position: absolute; top: -11px; transform: translateX(-50%); width: 22px; height: 22px; border-radius: 50%;
    background: var(--sp-violet); color: #fff; display: grid; place-items: center;
  }
  .note ha-icon { --mdc-icon-size: 14px; }
  .note.ev-done { opacity: .45; }
  .note.ev-skipped { background: var(--disabled-text-color, #999); }
  .ticks-row { height: 18px; }
  .ticks { position: relative; flex: 1; height: 100%; }
  .ticks span {
    position: absolute; transform: translateX(-50%); font-size: .72em; color: var(--secondary-text-color);
  }
  .ticks span::before {
    content: ""; position: absolute; left: 50%; top: -4px; height: 3px; border-left: 1px solid var(--divider-color);
  }
  .now { position: absolute; top: -4px; bottom: 16px; border-left: 2px solid var(--primary-color); pointer-events: none; }
  .now span {
    position: absolute; top: -14px; left: -16px; font-size: 10px; color: var(--primary-color); font-weight: 600;
  }
  .legend { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 6px; font-size: .74em; color: var(--secondary-text-color); }
  .legend span { display: flex; align-items: center; gap: 4px; }
  .lg { display: inline-block; width: 14px; height: 8px; border-radius: 3px; }
  .lg-low { background: rgba(255, 167, 38, .45); }
  .lg-high { background: rgba(255, 167, 38, 1); }
  .lg-active { background: rgba(255, 167, 38, 1); box-shadow: 0 0 6px rgba(255, 167, 38, .9); }
  .lg-done { background: rgba(255, 167, 38, .35); opacity: .6; }

  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip {
    display: flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 18px; cursor: pointer;
    background: var(--secondary-background-color); font-size: .85em; color: var(--secondary-text-color);
    border: 1px solid transparent;
  }
  .chip ha-icon { --mdc-icon-size: 18px; }
  .chip.on {
    color: var(--primary-text-color); border-color: rgba(255, 167, 38, .6);
    background: linear-gradient(90deg, rgba(255, 183, 77, .35) var(--b, 100%), var(--secondary-background-color) var(--b, 100%));
  }
  .chip.on ha-icon { color: #f57c00; }
  .chip.unavail { opacity: .5; }
  .chip-name { font-weight: 600; }
  .chip-detail { opacity: .8; }

  .list { display: flex; flex-direction: column; gap: 2px; max-height: 320px; overflow: auto; }
  .item {
    display: grid; grid-template-columns: 44px 1fr auto auto; align-items: center; gap: 8px;
    padding: 6px 4px; border-bottom: 1px solid var(--divider-color); font-size: .86em;
  }
  .item.ev-done { opacity: .6; }
  .time { font-variant-numeric: tabular-nums; font-weight: 600; }
  .item .what { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .item .what ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); flex: none; }
  .item small { color: var(--secondary-text-color); margin-left: 4px; }
  .extra { display: flex; align-items: center; gap: 6px; }
  .mini { width: 46px; height: 6px; border-radius: 3px; background: var(--divider-color); overflow: hidden; }
  .mini span { display: block; height: 100%; background: var(--sp-amber); }
  .pct { font-size: .85em; color: var(--secondary-text-color); width: 34px; text-align: right; }
  .pct.wide { width: auto; }
  .badge { font-size: .75em; padding: 2px 8px; border-radius: 10px; white-space: nowrap; background: var(--divider-color); }
  .badge.active { background: rgba(255, 167, 38, .3); color: #e65100; }
  .badge.done { background: rgba(76, 175, 80, .2); color: var(--success-color, #2e7d32); }
  .badge.skipped { background: rgba(244, 67, 54, .15); color: var(--error-color); }

  .footer { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; align-items: center; }
  .facts { display: flex; flex-wrap: wrap; gap: 12px; font-size: .8em; color: var(--secondary-text-color); }
  .facts span { display: flex; align-items: center; gap: 4px; }
  .facts ha-icon { --mdc-icon-size: 16px; }
  .actions { display: flex; gap: 8px; flex-wrap: wrap; }
  button.small {
    display: flex; align-items: center; gap: 6px; font: inherit; font-size: .85em; cursor: pointer;
    padding: 6px 12px; border-radius: 16px; border: 1px solid var(--divider-color);
    background: transparent; color: var(--primary-text-color);
  }
  button.small:hover { border-color: var(--primary-color); color: var(--primary-color); }
  button.small ha-icon { --mdc-icon-size: 18px; }
  @media (prefers-reduced-motion: reduce) { .st-running .house { animation: none; } }
</style>`;

function registerCard() {
  // `customElements` é lido de novo aqui de propósito: pode ter sido trocado.
  if (customElements.get(CARD_TYPE)) return;
  customElements.define(CARD_TYPE, SimuladorPresencaCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === CARD_TYPE)) {
    window.customCards.push({
      type: CARD_TYPE,
      name: "Simulador de Presença",
      description: "Botão para ativar e a noite planejada: qual luz acende, quando, com que brilho e os sons.",
      preview: true,
    });
  }
}

// A integração carrega este arquivo logo no começo da página, às vezes antes do
// app do HA. O app instala um registro de componentes próprio (polyfill de
// "scoped custom element registries") e o que foi registrado antes dele não
// aparece para o Lovelace. Por isso o card espera o app definir <home-assistant>.
if (customElements.get("home-assistant")) {
  registerCard();
} else {
  Promise.race([
    customElements.whenDefined("home-assistant"),
    new Promise((resolve) => setTimeout(resolve, 15000)),
  ]).then(registerCard);
}
