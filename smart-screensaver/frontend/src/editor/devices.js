// Aba "Tablets": registro, regras de ativação, horários e comportamento.
import { LitElement, css, html, nothing } from "lit";
import { errorMessage } from "../shared/hass.js";
import { language, t } from "../shared/i18n.js";
import { icon } from "../shared/icons.js";
import { clone, deepEqual, define, setPath, uid } from "../shared/util.js";
import { api, notify } from "./api.js";
import { entityDatalist, renderFields } from "./fields.js";
import { editorStyles } from "./styles.js";

const IDLE_PRESETS = [
  [30, "30 segundos"],
  [60, "1 minuto"],
  [120, "2 minutos"],
  [300, "5 minutos"],
  [600, "10 minutos"],
  [900, "15 minutos"],
  [1800, "30 minutos"],
  [3600, "1 hora"],
];

const TRANSITION_OPTIONS = [
  ["fade", "Esmaecer"],
  ["slide_up", "Subir"],
  ["slide_down", "Descer"],
  ["zoom", "Zoom"],
  ["blur", "Desfocar"],
  ["none", "Nenhuma"],
];

const ACTIVATION_FIELDS = [
  { key: "activation.idle_enabled", label: "Ativar por inatividade", type: "boolean" },
  {
    key: "activation.idle_timeout",
    label: "Tempo sem toque (segundos)",
    type: "number",
    min: 5,
    max: 86400,
    when: (g) => g("activation.idle_enabled"),
  },
  {
    key: "activation.touch_gesture",
    label: "Ativar por toque (gesto no painel)",
    type: "select",
    options: [
      ["none", "Desligado"],
      ["corner_hold", "Segurar 1,5 s num canto"],
      ["corner_double_tap", "Toque duplo num canto"],
    ],
  },
  {
    key: "activation.touch_corner",
    label: "Canto",
    type: "select",
    options: [
      ["top_right", "Superior direito"],
      ["top_left", "Superior esquerdo"],
      ["bottom_right", "Inferior direito"],
      ["bottom_left", "Inferior esquerdo"],
    ],
    when: (g) => g("activation.touch_gesture") !== "none",
  },
];

const BEHAVIOR_FIELDS = [
  {
    key: "behavior.dismiss",
    label: "Como sair do descanso",
    type: "select",
    options: [
      ["tap", "Um toque (mais rápido)"],
      ["double_tap", "Toque duplo"],
      ["hold", "Tocar e segurar"],
      ["swipe", "Deslizar o dedo"],
    ],
    help: "O toque que encerra o descanso nunca é repassado ao painel.",
  },
  { key: "behavior.transition_in", label: "Transição de entrada", type: "select", options: TRANSITION_OPTIONS },
  { key: "behavior.duration_in", label: "Duração da entrada (ms)", type: "number", min: 0, max: 10000, step: 50 },
  { key: "behavior.transition_out", label: "Transição de saída", type: "select", options: TRANSITION_OPTIONS },
  { key: "behavior.duration_out", label: "Duração da saída (ms)", type: "number", min: 0, max: 5000, step: 50 },
  {
    key: "behavior.return_path",
    label: "Ao entrar em descanso, deixar pronto o painel",
    type: "path",
    help: "Vazio: volta para a página em que estava. Ex.: /lovelace/0",
  },
  { key: "behavior.dim", label: "Escurecer a tela", type: "range", min: 0, max: 0.9, step: 0.05, factor: 100, unit: "%" },
  { key: "behavior.burn_in_shift", label: "Proteção contra marcas na tela (move o conteúdo aos poucos)", type: "boolean" },
  { key: "behavior.wake_lock", label: "Impedir que a tela do tablet apague (Wake Lock)", type: "boolean", help: "Requer HTTPS." },
  { key: "behavior.reload_hours", label: "Recarregar a página a cada (horas, 0 = nunca)", type: "number", min: 0, max: 168 },
];

const SCREEN_FIELDS = [
  {
    key: "behavior.screen_entity",
    label: "Entidade da tela (Browser Mod, Fully Kiosk...)",
    type: "entity",
    domains: ["light", "switch", "input_boolean"],
    help: "Opcional. Liga/desliga a tela física do tablet.",
  },
  {
    key: "behavior.screen_off_after",
    label: "Desligar a tela após (minutos em descanso, 0 = nunca)",
    type: "number",
    min: 0,
    max: 1440,
    when: (g) => g("behavior.screen_entity"),
  },
  { key: "behavior.screen_on_wake", label: "Religar a tela ao sair do descanso", type: "boolean", when: (g) => g("behavior.screen_entity") },
];

const SCHEDULE_MODES = [
  ["allow", "Permitir descanso só neste horário"],
  ["force", "Manter em descanso (modo noturno)"],
  ["block", "Manter o painel visível (bloquear)"],
];

const CONDITION_LISTS = [
  ["activate_when", "Ativar o descanso quando", "Ex.: sensor de presença desligado por 5 minutos."],
  ["wake_when", "Acordar (voltar ao painel) quando", "Ex.: movimento detectado ou campainha tocando. Também religa a tela."],
  ["block_when", "Impedir o descanso enquanto", "Ex.: TV ligada ou alarme disparado."],
];

const REASONS = {
  idle: "inatividade",
  touch: "toque",
  schedule: "horário",
  entity: "entidade",
  command: "comando",
  preview: "prévia",
};

const OPERATORS = [
  ["eq", "é igual a"],
  ["ne", "é diferente de"],
  ["lt", "é menor que"],
  ["gt", "é maior que"],
];

function timeAgo(timestamp) {
  if (!timestamp) return "—";
  const seconds = Math.max(0, Date.now() / 1000 - timestamp);
  const rtf = new Intl.RelativeTimeFormat(language() === "pt" ? "pt-BR" : "en", { numeric: "auto" });
  if (seconds < 60) return rtf.format(-Math.round(seconds), "second");
  if (seconds < 3600) return rtf.format(-Math.round(seconds / 60), "minute");
  if (seconds < 86400) return rtf.format(-Math.round(seconds / 3600), "hour");
  return rtf.format(-Math.round(seconds / 86400), "day");
}

class SsvDevices extends LitElement {
  static properties = {
    hass: { attribute: false },
    data: { attribute: false },
    narrow: { type: Boolean },
    _selected: { state: true },
    _draft: { state: true },
    _saving: { state: true },
    _bmEntities: { state: true },
    _showPending: { state: true },
  };

  static styles = [
    editorStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: 340px minmax(0, 1fr);
        height: 100%;
        min-height: 0;
      }
      :host([narrow]) {
        grid-template-columns: 1fr;
      }
      .list {
        border-right: 1px solid var(--ssv-border);
        overflow: auto;
        background: var(--ssv-card);
        padding: 12px;
      }
      :host([narrow]) .list.hidden,
      :host([narrow]) .detail.hidden {
        display: none;
      }
      .device {
        display: flex;
        gap: 10px;
        align-items: center;
        padding: 10px;
        border-radius: 10px;
        cursor: pointer;
        margin-bottom: 4px;
      }
      .device:hover {
        background: rgba(127, 127, 127, 0.12);
      }
      .device.on {
        background: color-mix(in srgb, var(--ssv-accent) 18%, transparent);
      }
      .device .info {
        flex: 1;
        min-width: 0;
      }
      .device .name {
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .device .sub {
        font-size: 12px;
        color: var(--ssv-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .group-title {
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--ssv-muted);
        margin: 14px 4px 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .detail {
        overflow: auto;
        padding: 20px;
        padding-bottom: 90px;
      }
      .detail-head {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 16px;
      }
      .detail-head h2 {
        margin: 0;
        flex: 1;
        min-width: 200px;
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
        gap: 16px;
      }
      .window,
      .condition {
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        padding: 12px;
        margin-bottom: 10px;
      }
      .condition {
        display: grid;
        grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) 84px 34px;
        gap: 6px;
        align-items: end;
        padding: 8px;
      }
      .condition label.field {
        margin: 0;
      }
      .condition .entity {
        grid-column: 1 / -1;
      }
      .times {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .savebar {
        position: sticky;
        bottom: 0;
        margin: 20px -20px -90px;
        padding: 12px 20px;
        background: var(--ssv-card);
        border-top: 1px solid var(--ssv-border);
        display: flex;
        gap: 8px;
        align-items: center;
        justify-content: flex-end;
      }
      .status {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 16px;
      }
      .test {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .bm {
        font-size: 12px;
        margin-top: 8px;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
    `,
  ];

  willUpdate(changed) {
    if (changed.has("narrow")) this.toggleAttribute("narrow", this.narrow);
    if (changed.has("data") && this._selected) {
      const device = this.data?.devices?.[this._selected];
      if (!device) {
        this._selected = null;
        this._draft = null;
        return;
      }
      const previous = changed.get("data")?.devices?.[this._selected];
      if (!this.dirty && previous && !deepEqual(previous, device)) this._draft = clone(device);
    }
  }

  get thisDeviceId() {
    try {
      return window.__smartScreensaver?.deviceId || localStorage.getItem("smart_screensaver_device_id");
    } catch {
      return null;
    }
  }

  get device() {
    return this.data?.devices?.[this._selected];
  }

  get dirty() {
    if (!this._draft || !this.device) return false;
    const pick = (d) => ({ name: d.name, layout_id: d.layout_id, activation: d.activation, behavior: d.behavior, enabled: d.enabled });
    return !deepEqual(pick(this._draft), pick(this.device));
  }

  _select(id) {
    if (this.dirty && !confirm(t("Há alterações não salvas. Descartar?"))) return;
    this._selected = id;
    this._draft = clone(this.data.devices[id]);
    this._bmEntities = null;
    const bm = this._draft.info?.browser_mod_id;
    if (bm && this.data.browser_mod) {
      api.browserModEntities(this.hass, bm).then(
        (list) => (this._bmEntities = list),
        () => (this._bmEntities = []),
      );
    }
  }

  _set(path, value) {
    this._draft = setPath(this._draft, path, value);
  }

  async _save() {
    if (!this._draft) return;
    this._saving = true;
    const { name, layout_id, behavior, enabled } = this._draft;
    const activation = { ...this._draft.activation };
    for (const [key] of CONDITION_LISTS) {
      activation[key] = (activation[key] || []).filter((c) => c.entity_id && c.entity_id.includes("."));
    }
    try {
      const saved = await api.updateDevice(this.hass, this._selected, { name, layout_id, activation, behavior, enabled });
      this._draft = clone(saved);
      notify(this, t("Tablet salvo"));
    } catch (err) {
      notify(this, `${t("Não foi possível salvar")}: ${errorMessage(err)}`);
    } finally {
      this._saving = false;
    }
  }

  async _register(id, registered) {
    try {
      await api.updateDevice(this.hass, id, { registered });
      if (registered) this._select(id);
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  async _remove() {
    if (!confirm(t("Esquecer \"{name}\"? Se o navegador abrir o Home Assistant de novo, ele reaparece como não registrado.", { name: this.device.name }))) return;
    try {
      await api.deleteDevice(this.hass, this._selected);
      this._selected = null;
      this._draft = null;
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  async _command(command, extra) {
    try {
      const result = await api.command(this.hass, this._selected, command, extra);
      if (!result.delivered) notify(this, t("O tablet não está conectado"));
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  // ------------------------------------------------------------- lista

  _deviceRow(device) {
    const runtime = this.data.runtime?.[device.id] || {};
    const isThis = device.id === this.thisDeviceId;
    const screen = device.info?.screen_width ? `${device.info.screen_width}×${device.info.screen_height}` : "";
    return html`<div class="device ${device.id === this._selected ? "on" : ""}" @click=${() => this._select(device.id)}>
      <span class="dot ${runtime.connected ? "on" : ""}" title=${runtime.connected ? t("conectado") : t("desconectado")}></span>
      <div class="info">
        <div class="name">${device.name}</div>
        <div class="sub">${[screen, runtime.connected ? t("conectado") : timeAgo(device.last_seen)].filter(Boolean).join(" · ")}</div>
      </div>
      ${isThis ? html`<span class="badge accent">${t("este")}</span>` : nothing}
      ${runtime.active ? html`<span class="badge ok">${t("em descanso")}</span>` : nothing}
      ${device.registered && !device.enabled ? html`<span class="badge warn">${t("pausado")}</span>` : nothing}
    </div>`;
  }

  _list() {
    const devices = Object.values(this.data?.devices || {}).sort((a, b) => b.last_seen - a.last_seen);
    const registered = devices.filter((d) => d.registered);
    const pending = devices.filter((d) => !d.registered);
    const thisId = this.thisDeviceId;
    const thisPending = pending.find((d) => d.id === thisId);
    return html`<div class="list ${this._selected ? "hidden" : ""}">
      <div class="group-title">${t("Tablets registrados")} <span>${registered.length}</span></div>
      ${registered.length
        ? registered.map((d) => this._deviceRow(d))
        : html`<p class="help" style="margin:4px">${t("Nenhum ainda. Abra o Home Assistant no tablet e registre-o abaixo.")}</p>`}
      ${thisPending
        ? html`<div class="card" style="margin:12px 0">
            <div style="font-weight:600;margin-bottom:6px">${t("Este navegador não está registrado")}</div>
            <div class="help" style="margin-bottom:10px">${t("Registre se este aparelho for um tablet de parede.")}</div>
            <button class="btn primary small" @click=${() => this._register(thisPending.id, true)}>${icon("add", 16)} ${t("Registrar este navegador")}</button>
          </div>`
        : nothing}
      <div class="group-title">
        ${t("Navegadores detectados")}
        <button class="btn small" @click=${() => (this._showPending = !this._showPending)}>
          ${this._showPending ? t("ocultar") : t("mostrar ({n})", { n: pending.length })}
        </button>
      </div>
      ${this._showPending
        ? pending.map(
            (device) => html`<div class="device">
              <span class="dot ${this.data.runtime?.[device.id]?.connected ? "on" : ""}"></span>
              <div class="info">
                <div class="name">${device.name}${device.id === thisId ? html` <span class="badge accent">${t("este")}</span>` : nothing}</div>
                <div class="sub">${device.info?.screen_width}×${device.info?.screen_height} · ${timeAgo(device.last_seen)}</div>
              </div>
              <button class="btn small" @click=${() => this._register(device.id, true)}>${t("Registrar")}</button>
            </div>`,
          )
        : html`<p class="help" style="margin:4px">${t("Todo navegador que abre o Home Assistant aparece aqui. Só os registrados entram em descanso.")}</p>`}
    </div>`;
  }

  // ---------------------------------------------------------- detalhes

  _ctx() {
    return { hass: this.hass, media: this.data.media };
  }

  _fields(fields) {
    return renderFields(fields, this._draft, (path, value) => this._set(path, value), this._ctx());
  }

  _scheduleCard() {
    const windows = this._draft.activation.schedule || [];
    const layouts = Object.values(this.data.layouts || {});
    const update = (index, path, value) => {
      const list = windows.map((w, i) => (i === index ? setPath(w, path, value) : w));
      this._set("activation.schedule", list);
    };
    return html`<div class="card">
      <h3>${t("Horários")}</h3>
      <p class="help">${t("Sem nenhuma janela \"Permitir\", o descanso por inatividade vale o dia todo. Janelas que passam da meia-noite (22:00–06:00) são aceitas.")}</p>
      ${windows.map(
        (w, index) => html`<div class="window">
          <div class="row" style="margin-bottom:8px">
            <input class="grow" .value=${w.name || ""} placeholder=${t("Nome (opcional)")} @change=${(e) => update(index, "name", e.target.value)} />
            <button class="btn small icon-only danger" title=${t("Remover")} @click=${() => this._set("activation.schedule", windows.filter((_, i) => i !== index))}>
              ${icon("delete", 16)}
            </button>
          </div>
          ${renderFields(
            [
              { key: "mode", label: "Modo", type: "select", options: SCHEDULE_MODES },
              { key: "days", label: "Dias", type: "days" },
            ],
            w,
            (path, value) => update(index, path, value),
            this._ctx(),
          )}
          <div class="times">
            ${renderFields(
              [
                { key: "start", label: "Início", type: "text", input: "time" },
                { key: "end", label: "Fim", type: "text", input: "time" },
              ],
              w,
              (path, value, { commit }) => commit && value && update(index, path, value),
              this._ctx(),
            )}
          </div>
          ${w.mode !== "block"
            ? html`<div class="times">
                <label class="field">
                  <span class="label">${t("Tela neste horário")}</span>
                  <select @change=${(e) => update(index, "layout_id", e.target.value || null)}>
                    <option value="" ?selected=${!w.layout_id}>${t("A mesma de sempre")}</option>
                    ${layouts.map((l) => html`<option value=${l.id} ?selected=${w.layout_id === l.id}>${l.name}</option>`)}
                  </select>
                </label>
                <label class="field">
                  <span class="label">${t("Inatividade (s)")}</span>
                  <input
                    type="number"
                    min="5"
                    placeholder=${t("padrão")}
                    .value=${w.idle_timeout ?? ""}
                    @change=${(e) => update(index, "idle_timeout", e.target.value ? Math.max(5, Number(e.target.value) || 5) : null)}
                  />
                </label>
              </div>
              ${renderFields(
                [{ key: "dim", label: "Escurecer neste horário", type: "range", min: 0, max: 0.9, step: 0.05, factor: 100, unit: "%" }],
                { dim: w.dim ?? 0 },
                (path, value, { commit }) => commit && update(index, "dim", value || null),
                this._ctx(),
              )}`
            : nothing}
        </div>`,
      )}
      <button
        class="btn small"
        @click=${() =>
          this._set("activation.schedule", [
            ...windows,
            { id: uid("win_"), name: "", mode: "force", days: [], start: "22:00", end: "06:30", layout_id: null, idle_timeout: 30, dim: 0.3 },
          ])}
      >
        ${icon("add", 16)} ${t("Adicionar horário")}
      </button>
    </div>`;
  }

  _conditionList(key, title, help) {
    const list = this._draft.activation[key] || [];
    const update = (index, field, value) => {
      const next = list.map((c, i) => (i === index ? { ...c, [field]: value } : c));
      this._set(`activation.${key}`, next);
    };
    const suggestions = (this._bmEntities || []).filter((e) => e.domain === "binary_sensor");
    return html`<div style="margin-bottom:14px">
      <div style="font-weight:600;margin-bottom:4px">${t(title)}</div>
      <div class="help" style="margin-bottom:8px">${t(help)}</div>
      ${list.map(
        (c, index) => html`<div class="condition">
          <label class="field entity">
            <span class="label">${t("Entidade")}</span>
            <input list=${`dl-cond_${key}_${index}`} .value=${c.entity_id} @change=${(e) => update(index, "entity_id", e.target.value.trim())} />
            ${entityDatalist(this.hass, `cond_${key}_${index}`)}
          </label>
          <label class="field">
            <span class="label">${t("Condição")}</span>
            <select @change=${(e) => update(index, "operator", e.target.value)}>
              ${OPERATORS.map(([v, l]) => html`<option value=${v} ?selected=${c.operator === v}>${t(l)}</option>`)}
            </select>
          </label>
          <label class="field">
            <span class="label">${t("Estado")}</span>
            <input .value=${c.state} placeholder="on" list="states-${key}-${index}" @change=${(e) => update(index, "state", e.target.value.trim())} />
            <datalist id="states-${key}-${index}">
              ${["on", "off", "home", "not_home", "playing", "idle", "armed_away", "triggered"].map((s) => html`<option value=${s}></option>`)}
            </datalist>
          </label>
          <label class="field">
            <span class="label">${t("Por (s)")}</span>
            <input type="number" min="0" .value=${String(c.for || 0)} @change=${(e) => update(index, "for", Number(e.target.value) || 0)} />
          </label>
          <button class="btn small icon-only danger" title=${t("Remover")} @click=${() => this._set(`activation.${key}`, list.filter((_, i) => i !== index))}>
            ${icon("delete", 16)}
          </button>
        </div>
        ${c.entity_id && this.hass.states[c.entity_id]
          ? html`<div class="help" style="margin:-6px 0 8px 8px">${t("Estado atual")}: <b>${this.hass.states[c.entity_id].state}</b></div>`
          : nothing}`,
      )}
      <div class="row" style="flex-wrap:wrap">
        <button
          class="btn small"
          @click=${() =>
            this._set(`activation.${key}`, [
              ...list,
              { entity_id: "", operator: "eq", state: key === "activate_when" ? "off" : "on", for: key === "activate_when" ? 300 : 0 },
            ])}
        >
          ${icon("add", 16)} ${t("Adicionar condição")}
        </button>
        ${suggestions.map(
          (s) => html`<button
            class="btn small"
            title=${t("Sensor do Browser Mod")}
            @click=${() =>
              this._set(`activation.${key}`, [
                ...list,
                { entity_id: s.entity_id, operator: "eq", state: key === "activate_when" ? "off" : "on", for: key === "activate_when" ? 300 : 0 },
              ])}
          >
            + ${s.name}
          </button>`,
        )}
      </div>
    </div>`;
  }

  _detail() {
    const device = this.device;
    const draft = this._draft;
    if (!device || !draft) {
      return html`<div class="detail hidden"><div class="empty-state">${icon("tablet", 48)}<p>${t("Escolha um tablet à esquerda.")}</p></div></div>`;
    }
    const runtime = this.data.runtime?.[device.id] || {};
    const ctx = runtime.context || {};
    const layouts = Object.values(this.data.layouts || {});
    const info = device.info || {};
    const screens = (this._bmEntities || []).filter((e) => e.domain === "light");
    return html`<div class="detail">
      <div class="detail-head">
        ${this.narrow ? html`<button class="btn icon-only" @click=${() => (this._selected = null)}>←</button>` : nothing}
        <h2>${device.name}</h2>
        ${device.registered
          ? html`<button class="btn small" @click=${() => this._register(device.id, false)}>${t("Cancelar registro")}</button>`
          : html`<button class="btn small primary" @click=${() => this._register(device.id, true)}>${t("Registrar como tablet")}</button>`}
        <button class="btn small danger" @click=${this._remove}>${icon("delete", 16)} ${t("Esquecer")}</button>
      </div>
      <div class="status">
        <span class="badge ${runtime.connected ? "ok" : ""}"><span class="dot ${runtime.connected ? "on" : ""}"></span>${runtime.connected ? t("conectado") : t("desconectado")}</span>
        ${runtime.active ? html`<span class="badge ok">${t("em descanso")}${runtime.reason ? ` (${t(REASONS[runtime.reason] || runtime.reason)})` : ""}</span>` : nothing}
        ${ctx.blocked ? html`<span class="badge warn">${t("bloqueado agora")}</span>` : nothing}
        ${ctx.forced ? html`<span class="badge accent">${t("modo forçado agora")}</span>` : nothing}
        ${info.screen_width ? html`<span class="badge">${info.screen_width}×${info.screen_height} @${info.pixel_ratio}x</span>` : nothing}
        ${runtime.user ? html`<span class="badge">${t("usuário")}: ${runtime.user}</span>` : nothing}
        ${info.browser_mod_id ? html`<span class="badge accent">Browser Mod: ${info.browser_mod_id}</span>` : nothing}
        <span class="badge" title=${info.user_agent || ""}>ID: ${device.id}</span>
      </div>
      ${device.registered
        ? html`<div class="cards">
              <div class="card">
                <h3>${t("Geral")}</h3>
                <label class="field">
                  <span class="label">${t("Nome")}</span>
                  <input .value=${draft.name} @input=${(e) => this._set("name", e.target.value)} />
                </label>
                <label class="switch">
                  <span>${t("Descanso de tela automático")}</span>
                  <input type="checkbox" .checked=${draft.enabled} @change=${(e) => this._set("enabled", e.target.checked)} />
                </label>
                <label class="field">
                  <span class="label">${t("Tela")}</span>
                  <select @change=${(e) => this._set("layout_id", e.target.value || null)}>
                    <option value="" ?selected=${!draft.layout_id}>${t("Padrão")} (${this.data.layouts[this.data.settings.default_layout_id]?.name || "—"})</option>
                    ${layouts.map((l) => html`<option value=${l.id} ?selected=${draft.layout_id === l.id}>${l.name}</option>`)}
                  </select>
                </label>
                <div class="label" style="margin:12px 0 6px">${t("Testar no tablet")}</div>
                <div class="test">
                  <button class="btn small" @click=${() => this._command("activate")}>${icon("play", 16)} ${t("Ativar agora")}</button>
                  <button class="btn small" @click=${() => this._command("deactivate")}>${t("Sair")}</button>
                  <button class="btn small" @click=${() => this._command("identify")}>${t("Identificar")}</button>
                  <button class="btn small" @click=${() => this._command("message", { message: t("Mensagem de teste do Smart Screensaver"), duration: 8 })}>
                    ${t("Mensagem")}
                  </button>
                  <button class="btn small" @click=${() => this._command("reload")}>${icon("refresh", 16)} ${t("Recarregar")}</button>
                </div>
              </div>
              <div class="card">
                <h3>${t("Ativação")}</h3>
                ${this._fields(ACTIVATION_FIELDS)}
                ${draft.activation.idle_enabled
                  ? html`<div class="row" style="flex-wrap:wrap;margin:-4px 0 10px">
                      ${IDLE_PRESETS.map(
                        ([seconds, label]) => html`<button
                          class="btn small ${draft.activation.idle_timeout === seconds ? "active" : ""}"
                          @click=${() => this._set("activation.idle_timeout", seconds)}
                        >
                          ${t(label)}
                        </button>`,
                      )}
                    </div>`
                  : nothing}
                <p class="help">${t("Também é possível ativar por automações: serviço smart_screensaver.activate, botões e interruptores do dispositivo.")}</p>
              </div>
              ${this._scheduleCard()}
              <div class="card">
                <h3>${t("Movimento e entidades")}</h3>
                ${CONDITION_LISTS.map(([key, title, help]) => this._conditionList(key, title, help))}
              </div>
              <div class="card">
                <h3>${t("Comportamento")}</h3>
                ${this._fields(BEHAVIOR_FIELDS)}
                <label class="field">
                  <span class="label">${t("Não ativar nestas páginas (uma por linha)")}</span>
                  <textarea
                    rows="2"
                    .value=${(draft.behavior.excluded_paths || []).join("\n")}
                    placeholder="/lovelace/cameras"
                    @change=${(e) =>
                      this._set(
                        "behavior.excluded_paths",
                        e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter((s) => s.startsWith("/")),
                      )}
                  ></textarea>
                </label>
              </div>
              <div class="card">
                <h3>${t("Tela física (opcional)")}</h3>
                ${this._fields(SCREEN_FIELDS)}
                ${this.data.browser_mod
                  ? html`<div class="bm">
                      ${info.browser_mod_id
                        ? screens.length
                          ? screens.map(
                              (s) => html`<button class="btn small" @click=${() => this._set("behavior.screen_entity", s.entity_id)}>
                                ${t("Usar")} ${s.entity_id}
                              </button>`,
                            )
                          : html`<span class="help">${t("Nenhuma entidade de tela do Browser Mod para este navegador.")}</span>`
                        : html`<span class="help">${t("Browser Mod instalado, mas este navegador não está registrado nele. O Smart Screensaver funciona do mesmo jeito.")}</span>`}
                    </div>`
                  : html`<p class="help">${t("Browser Mod não detectado. Ele é opcional: sem ele, tudo funciona; só não há controle da tela física por ele.")}</p>`}
              </div>
            </div>
            ${this.dirty
              ? html`<div class="savebar">
                  <span class="dirty grow" style="color:#ffa726">${t("Alterações não salvas")}</span>
                  <button class="btn" @click=${() => (this._draft = clone(device))}>${t("Descartar")}</button>
                  <button class="btn primary" ?disabled=${this._saving} @click=${this._save}>${icon("save", 18)} ${t("Salvar")}</button>
                </div>`
              : nothing}`
        : html`<div class="card">
            <p>${t("Este navegador abriu o Home Assistant, mas ainda não é um tablet do Smart Screensaver. Registre-o para configurar o descanso de tela e criar as entidades no Home Assistant.")}</p>
            <p class="help">${info.user_agent}</p>
          </div>`}
    </div>`;
  }

  render() {
    return html`${this._list()}${this._detail()}`;
  }
}

define("ssv-devices", SsvDevices);
