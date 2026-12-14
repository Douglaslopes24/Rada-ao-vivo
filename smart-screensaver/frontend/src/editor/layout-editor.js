// Editor de telas: paleta, camadas, canvas ao vivo, inspetor e barra de ferramentas.
import { LitElement, css, html, nothing } from "lit";
import { errorMessage } from "../shared/hass.js";
import { t } from "../shared/i18n.js";
import { icon } from "../shared/icons.js";
import { clone, deepEqual, define, getPath, setPath, uid } from "../shared/util.js";
import "../runtime/overlay.js";
import { api, notify } from "./api.js";
import { DRAG_TYPE } from "./canvas.js";
import "./canvas.js";
import { CATALOG, createElement } from "./catalog.js";
import { alignBox, rescaleElements } from "./geometry.js";
import { History } from "./history.js";
import "./inspector.js";
import { editorStyles } from "./styles.js";
import { TEMPLATES } from "./templates.js";

const ZOOMS = [0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.25, 1.5, 2];

class SsvLayoutEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    data: { attribute: false },
    narrow: { type: Boolean },
    _layoutId: { state: true },
    _draft: { state: true },
    _selectedId: { state: true },
    _zoom: { state: true },
    _grid: { state: true },
    _snap: { state: true },
    _showGrid: { state: true },
    _saving: { state: true },
    _dialog: { state: true },
    _panel: { state: true },
  };

  static styles = [
    editorStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: 240px minmax(0, 1fr) 320px;
        height: 100%;
        min-height: 0;
      }
      :host([narrow]) {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr) auto;
      }
      aside {
        min-height: 0;
        overflow: auto;
        border-right: 1px solid var(--ssv-border);
        background: var(--ssv-card);
      }
      aside.right {
        border-right: none;
        border-left: 1px solid var(--ssv-border);
      }
      :host([narrow]) aside {
        display: none;
      }
      :host([narrow]) aside.show {
        display: block;
        position: fixed;
        inset: 56px 0 0 0;
        z-index: 20;
      }
      .side-section {
        padding: 12px;
        border-bottom: 1px solid var(--ssv-border);
      }
      .side-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--ssv-muted);
        margin-bottom: 8px;
      }
      .layout-item,
      .layer {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 8px;
        border-radius: 8px;
        cursor: pointer;
        min-width: 0;
      }
      .layout-item:hover,
      .layer:hover {
        background: rgba(127, 127, 127, 0.12);
      }
      .layout-item.on,
      .layer.on {
        background: color-mix(in srgb, var(--ssv-accent) 20%, transparent);
      }
      .layout-item span,
      .layer .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .layer .tool {
        opacity: 0.5;
        background: none;
        border: none;
        cursor: pointer;
        padding: 2px;
        display: flex;
      }
      .layer .tool:hover {
        opacity: 1;
      }
      .palette {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }
      .tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 10px 4px;
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        cursor: grab;
        font-size: 12px;
        text-align: center;
        background: transparent;
        user-select: none;
      }
      .tile:hover {
        border-color: var(--ssv-accent);
        background: color-mix(in srgb, var(--ssv-accent) 10%, transparent);
      }
      main {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        container-type: inline-size;
      }
      @container (max-width: 800px) {
        .toolbar .lbl {
          display: none;
        }
        .toolbar .dirty {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ffa726;
          overflow: hidden;
          text-indent: 20px;
          white-space: nowrap;
        }
      }
      @container (max-width: 700px) {
        .toolbar .grid-select,
        .toolbar .sep {
          display: none;
        }
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 10px;
        border-bottom: 1px solid var(--ssv-border);
        background: var(--ssv-card);
        flex-wrap: wrap;
      }
      .sep {
        width: 1px;
        height: 24px;
        background: var(--ssv-border);
        margin: 0 4px;
      }
      .dirty {
        font-size: 12px;
        color: #ffa726;
      }
      ssv-editor-canvas {
        flex: 1;
        min-height: 0;
      }
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .dialog {
        width: min(720px, 100%);
        max-height: 88vh;
        overflow: auto;
        background: var(--ssv-card);
        border-radius: 14px;
        padding: 20px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
      }
      .templates {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 10px;
        margin: 12px 0;
      }
      .template {
        border: 2px solid var(--ssv-border);
        border-radius: 12px;
        padding: 6px;
        cursor: pointer;
        background: transparent;
        text-align: left;
      }
      .template.on {
        border-color: var(--ssv-accent);
      }
      .template ssv-stage {
        aspect-ratio: 16 / 10;
        height: auto;
        border-radius: 8px;
      }
      .template b {
        display: block;
        margin: 6px 2px 2px;
      }
      .template small {
        color: var(--ssv-muted);
        display: block;
        margin: 0 2px 4px;
      }
      .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 16px;
      }
      .device-option {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        margin-bottom: 8px;
        cursor: pointer;
      }
      .device-option.on {
        border-color: var(--ssv-accent);
      }
      .mobile-bar {
        display: none;
      }
      :host([narrow]) .mobile-bar {
        display: flex;
        gap: 6px;
        padding: 8px;
        border-top: 1px solid var(--ssv-border);
        background: var(--ssv-card);
        overflow-x: auto;
      }
    `,
  ];

  constructor() {
    super();
    this._history = new History(120);
    this._zoom = 0;
    this._grid = 10;
    this._snap = true;
    this._showGrid = false;
    this._onKey = this._onKey.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
    this._beforeUnload = (e) => {
      if (this.dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", this._beforeUnload);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
    window.removeEventListener("beforeunload", this._beforeUnload);
  }

  // ------------------------------------------------------------ dados

  get layouts() {
    return Object.values(this.data?.layouts || {}).sort((a, b) => a.name.localeCompare(b.name));
  }

  get saved() {
    return this.data?.layouts?.[this._layoutId];
  }

  get dirty() {
    return Boolean(this._draft && this.saved && !deepEqual(this._normalize(this._draft), this._normalize(this.saved)));
  }

  _normalize(layout) {
    const { updated_at: _u, ...rest } = layout;
    return rest;
  }

  willUpdate(changed) {
    if (changed.has("narrow")) this.toggleAttribute("narrow", this.narrow);
    if (!changed.has("data") || !this.data) return;
    const layouts = this.data.layouts || {};
    if (!this._layoutId || !layouts[this._layoutId]) {
      const first = this.data.settings?.default_layout_id;
      this._open(layouts[first] ? first : Object.keys(layouts)[0], true);
      return;
    }
    // Outra janela salvou esta tela: atualiza se não houver edição pendente.
    const previous = changed.get("data")?.layouts?.[this._layoutId];
    if (previous && !deepEqual(previous, layouts[this._layoutId]) && !this._dirtyAgainst(previous)) {
      this._open(this._layoutId, true);
    }
  }

  _dirtyAgainst(reference) {
    return this._draft && !deepEqual(this._normalize(this._draft), this._normalize(reference));
  }

  _open(layoutId, force = false) {
    if (!force && this.dirty && !confirm(t("Há alterações não salvas. Descartar?"))) return;
    const layout = this.data?.layouts?.[layoutId];
    this._layoutId = layoutId;
    this._draft = layout ? clone(layout) : null;
    this._selectedId = null;
    this._history.reset(this._draft);
  }

  // --------------------------------------------------------- edição

  _apply(draft, commit = true) {
    this._draft = draft;
    if (commit) this._history.push(draft);
    else this.requestUpdate();
  }

  _updateElement(id, updater, commit = true) {
    const elements = this._draft.elements.map((el) => (el.id === id ? updater(el) : el));
    this._apply({ ...this._draft, elements }, commit);
  }

  _addElement(type, at) {
    if (!this._draft) return;
    const el = createElement(type, this.hass, at, this._draft);
    this._apply({ ...this._draft, elements: [...this._draft.elements, el] });
    this._selectedId = el.id;
  }

  _onElementChange(e) {
    const { id, changes, commit } = e.detail;
    if (!Object.keys(changes).length) {
      if (commit) this._history.push(this._draft);
      this.requestUpdate();
      return;
    }
    this._updateElement(id, (el) => ({ ...el, ...changes }), commit);
  }

  _onFieldChange(e) {
    const { target, id, path, value, commit } = e.detail;
    if (target === "element") {
      this._updateElement(id, (el) => setPath(el, path, value), commit);
    } else {
      this._apply(setPath(this._draft, path, value), commit);
    }
  }

  _onAction(e) {
    const { action, id } = e.detail;
    const elements = this._draft.elements;
    const index = elements.findIndex((el) => el.id === id);
    switch (action) {
      case "duplicate":
        this._duplicate(id);
        break;
      case "delete":
        this._delete(id);
        break;
      case "forward":
      case "backward": {
        const target = action === "forward" ? index + 1 : index - 1;
        if (index < 0 || target < 0 || target >= elements.length) return;
        const next = [...elements];
        [next[index], next[target]] = [next[target], next[index]];
        this._apply({ ...this._draft, elements: next });
        break;
      }
      case "align":
        this._updateElement(id, (el) => ({ ...el, ...alignBox(el, this._draft, e.detail.where) }));
        break;
      case "resolution": {
        const { width, height } = e.detail;
        if (width === this._draft.width && height === this._draft.height) return;
        const rescaled = rescaleElements(this._draft.elements, this._draft, { width, height });
        this._apply({ ...this._draft, width, height, elements: rescaled });
        break;
      }
      default:
    }
  }

  _duplicate(id) {
    const source = this._draft.elements.find((el) => el.id === id);
    if (!source) return;
    const copy = { ...clone(source), id: uid("el_"), x: source.x + 20, y: source.y + 20, locked: false };
    this._apply({ ...this._draft, elements: [...this._draft.elements, copy] });
    this._selectedId = copy.id;
  }

  _delete(id) {
    if (!id) return;
    this._apply({ ...this._draft, elements: this._draft.elements.filter((el) => el.id !== id) });
    if (this._selectedId === id) this._selectedId = null;
  }

  _undo() {
    const state = this._history.undo();
    if (state) this._draft = state;
  }

  _redo() {
    const state = this._history.redo();
    if (state) this._draft = state;
  }

  _onKey(e) {
    if (!this.isConnected || !this._draft || this._dialog || this.offsetParent === null) return;
    const target = e.composedPath()[0];
    if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (mod && key === "s") {
      e.preventDefault();
      this._save();
    } else if (mod && key === "z" && !e.shiftKey) {
      e.preventDefault();
      this._undo();
    } else if (mod && (key === "y" || (key === "z" && e.shiftKey))) {
      e.preventDefault();
      this._redo();
    } else if (mod && key === "d" && this._selectedId) {
      e.preventDefault();
      this._duplicate(this._selectedId);
    } else if ((e.key === "Delete" || e.key === "Backspace") && this._selectedId) {
      e.preventDefault();
      this._delete(this._selectedId);
    } else if (e.key === "Escape") {
      this._selectedId = null;
    } else if (e.key.startsWith("Arrow") && this._selectedId) {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
      const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
      this._updateElement(this._selectedId, (el) => (el.locked ? el : { ...el, x: el.x + dx, y: el.y + dy }));
    }
  }

  // ----------------------------------------------------------- servidor

  async _save() {
    if (!this._draft || this._saving) return;
    this._saving = true;
    const sent = clone(this._draft);
    try {
      const saved = await api.saveLayout(this.hass, sent);
      if (deepEqual(sent, this._draft)) {
        this._draft = clone(saved);
        this._history.replacePresent(saved);
      }
      notify(this, t("Tela salva"));
    } catch (err) {
      notify(this, `${t("Não foi possível salvar")}: ${errorMessage(err)}`);
    } finally {
      this._saving = false;
    }
  }

  async _createFromTemplate(templateId, name) {
    const template = TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0];
    const layout = template.build(this.hass, name || t(template.label));
    try {
      const saved = await api.saveLayout(this.hass, layout);
      this._dialog = null;
      this.data = { ...this.data, layouts: { ...this.data.layouts, [saved.id]: saved } };
      this._open(saved.id, true);
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  async _duplicateLayout() {
    if (!this.saved) return;
    try {
      const copy = await api.createLayout(this.hass, `${this.saved.name} (${t("cópia")})`, this.saved.id);
      this.data = { ...this.data, layouts: { ...this.data.layouts, [copy.id]: copy } };
      this._open(copy.id);
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  async _deleteLayout() {
    if (!this.saved || !confirm(t("Excluir a tela \"{name}\"?", { name: this.saved.name }))) return;
    try {
      await api.deleteLayout(this.hass, this.saved.id);
      this._layoutId = null;
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  async _sendPreview(deviceId, duration) {
    try {
      const result = await api.preview(this.hass, deviceId, this._draft, duration);
      notify(this, result.delivered ? t("Prévia enviada ao tablet") : t("O tablet não está conectado"));
      this._dialog = null;
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  _previewHere() {
    const overlay = this.renderRoot.querySelector("ssv-overlay");
    if (!overlay) return;
    overlay.hass = this.hass;
    overlay.behavior = { transition_in: "fade", duration_in: 700, transition_out: "fade", duration_out: 250, dismiss: "tap", burn_in_shift: false };
    overlay.show(clone(this._draft));
  }

  // ----------------------------------------------------------- desenho

  _sidebar() {
    const elements = this._draft?.elements || [];
    return html`<div class="side-section">
        <div class="side-title">
          ${t("Telas")}
          <span class="row" style="gap:4px">
            <button class="btn small icon-only" title=${t("Nova tela")} @click=${() => (this._dialog = { type: "new", template: "clock_weather", name: "" })}>
              ${icon("add", 16)}
            </button>
            <button class="btn small icon-only" title=${t("Duplicar tela")} @click=${this._duplicateLayout}>${icon("copy", 16)}</button>
            <button class="btn small icon-only danger" title=${t("Excluir tela")} @click=${this._deleteLayout} ?disabled=${this.layouts.length < 2}>
              ${icon("delete", 16)}
            </button>
          </span>
        </div>
        ${this.layouts.map(
          (layout) => html`<div class="layout-item ${layout.id === this._layoutId ? "on" : ""}" @click=${() => this._open(layout.id)}>
            ${icon("layouts", 18)}
            <span>${layout.name}</span>
            ${this.data.settings?.default_layout_id === layout.id ? html`<span class="badge accent">${t("padrão")}</span>` : nothing}
          </div>`,
        )}
      </div>
      <div class="side-section">
        <div class="side-title">${t("Elementos")}</div>
        <div class="palette">
          ${Object.entries(CATALOG).map(
            ([type, def]) => html`<div
              class="tile"
              draggable="true"
              role="button"
              tabindex="0"
              title=${t("Arraste para a tela ou clique para adicionar")}
              @keydown=${(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this._addElement(type))}
              @dragstart=${(e) => {
                e.dataTransfer.setData(DRAG_TYPE, type);
                e.dataTransfer.effectAllowed = "copy";
              }}
              @click=${() => this._addElement(type)}
            >
              ${icon(def.icon, 22)}<span>${t(def.label)}</span>
            </div>`,
          )}
        </div>
      </div>
      <div class="side-section">
        <div class="side-title">${t("Camadas")}</div>
        ${elements.length === 0 ? html`<div class="help">${t("Nenhum elemento ainda.")}</div>` : nothing}
        ${[...elements].reverse().map((el) => {
          const def = CATALOG[el.type] || {};
          return html`<div class="layer ${el.id === this._selectedId ? "on" : ""}" @click=${() => (this._selectedId = el.id)}>
            ${icon(def.icon || "shape", 16)}
            <span class="name" style=${el.hidden ? "opacity:.5" : ""}>${el.name || t(def.label || el.type)}</span>
            <button
              class="tool"
              title=${el.hidden ? t("Mostrar") : t("Ocultar")}
              @click=${(e) => {
                e.stopPropagation();
                this._updateElement(el.id, (x) => ({ ...x, hidden: !x.hidden }));
              }}
            >
              ${icon(el.hidden ? "eyeOff" : "eye", 16)}
            </button>
            <button
              class="tool"
              title=${el.locked ? t("Destravar") : t("Travar posição")}
              @click=${(e) => {
                e.stopPropagation();
                this._updateElement(el.id, (x) => ({ ...x, locked: !x.locked }));
              }}
            >
              ${icon(el.locked ? "lock" : "unlock", 16)}
            </button>
          </div>`;
        })}
      </div>`;
  }

  _toolbar() {
    const zoomIndex = ZOOMS.findIndex((z) => z >= (this._zoom || 0.5));
    return html`<div class="toolbar">
      <button class="btn icon-only" title=${t("Desfazer (Ctrl+Z)")} ?disabled=${!this._history.canUndo} @click=${this._undo}>${icon("undo", 18)}</button>
      <button class="btn icon-only" title=${t("Refazer (Ctrl+Y)")} ?disabled=${!this._history.canRedo} @click=${this._redo}>${icon("redo", 18)}</button>
      <span class="sep"></span>
      <button class="btn icon-only" title=${t("Diminuir zoom")} @click=${() => (this._zoom = ZOOMS[Math.max(0, zoomIndex - 1)])}>
        ${icon("zoomOut", 18)}
      </button>
      <button class="btn small ${this._zoom ? "" : "active"}" @click=${() => (this._zoom = 0)}>${t("Ajustar")}</button>
      <button class="btn icon-only" title=${t("Aumentar zoom")} @click=${() => (this._zoom = ZOOMS[Math.min(ZOOMS.length - 1, zoomIndex + 1)])}>
        ${icon("zoomIn", 18)}
      </button>
      <span class="sep"></span>
      <button class="btn icon-only ${this._showGrid ? "active" : ""}" title=${t("Mostrar grade")} @click=${() => (this._showGrid = !this._showGrid)}>
        ${icon("grid", 18)}
      </button>
      <button class="btn icon-only ${this._snap ? "active" : ""}" title=${t("Guias inteligentes (segure Alt para ignorar)")} @click=${() => (this._snap = !this._snap)}>
        ${icon("magnet", 18)}
      </button>
      <select class="grid-select" style="width:auto" title=${t("Grade")} @change=${(e) => (this._grid = Number(e.target.value))}>
        ${[0, 5, 10, 20, 40].map((g) => html`<option value=${g} ?selected=${g === this._grid}>${g ? `${g}px` : t("sem grade")}</option>`)}
      </select>
      <span class="grow"></span>
      ${this.dirty ? html`<span class="dirty" title=${t("Alterações não salvas")}>${t("Alterações não salvas")}</span>` : nothing}
      <button class="btn" title=${t("Ver como no tablet (toque para sair)")} @click=${this._previewHere}>${icon("play", 18)}<span class="lbl">${t("Prévia")}</span></button>
      <button class="btn" title=${t("Mostrar esta tela num tablet sem salvar")} @click=${() => (this._dialog = { type: "send", device: null, duration: 30 })}>
        ${icon("cast", 18)}<span class="lbl">${t("Enviar ao tablet")}</span>
      </button>
      <button class="btn primary" ?disabled=${!this.dirty || this._saving} @click=${this._save}>${icon("save", 18)} ${t("Salvar")}</button>
    </div>`;
  }

  _dialogView() {
    const dialog = this._dialog;
    if (!dialog) return nothing;
    const close = () => (this._dialog = null);
    if (dialog.type === "new") {
      return html`<div class="backdrop" @click=${(e) => e.target === e.currentTarget && close()}>
        <div class="dialog">
          <h2>${t("Nova tela")}</h2>
          <label class="field">
            <span class="label">${t("Nome")}</span>
            <input .value=${dialog.name} placeholder=${t("Ex.: Sala de estar")} @input=${(e) => (dialog.name = e.target.value)} />
          </label>
          <div class="templates">
            ${TEMPLATES.map((template) => {
              dialog.previews ||= {};
              dialog.previews[template.id] ||= template.build(this.hass, "");
              const preview = dialog.previews[template.id];
              return html`<button
                class="template ${dialog.template === template.id ? "on" : ""}"
                @click=${() => (this._dialog = { ...dialog, template: template.id })}
              >
                <ssv-stage .hass=${this.hass} .layout=${preview} mode="thumb"></ssv-stage>
                <b>${t(template.label)}</b>
                <small>${t(template.description)}</small>
              </button>`;
            })}
          </div>
          <div class="dialog-actions">
            <button class="btn" @click=${close}>${t("Cancelar")}</button>
            <button class="btn primary" @click=${() => this._createFromTemplate(dialog.template, dialog.name.trim())}>${t("Criar")}</button>
          </div>
        </div>
      </div>`;
    }
    if (dialog.type === "send") {
      const devices = Object.values(this.data.devices || {}).filter((d) => d.registered);
      const runtime = this.data.runtime || {};
      return html`<div class="backdrop" @click=${(e) => e.target === e.currentTarget && close()}>
        <div class="dialog" style="width:min(480px,100%)">
          <h2>${t("Enviar prévia ao tablet")}</h2>
          <p class="help">${t("A tela aparece no tablet como descanso, sem ser salva. Toque no tablet para sair.")}</p>
          ${devices.length === 0 ? html`<div class="empty-state">${t("Nenhum tablet registrado ainda. Veja a aba Tablets.")}</div>` : nothing}
          ${devices.map(
            (device) => html`<div
              class="device-option ${dialog.device === device.id ? "on" : ""}"
              @click=${() => (this._dialog = { ...dialog, device: device.id })}
            >
              <span class="dot ${runtime[device.id]?.connected ? "on" : ""}"></span>
              <span class="grow">${device.name}</span>
              <span class="muted">${runtime[device.id]?.connected ? t("conectado") : t("desconectado")}</span>
            </div>`,
          )}
          <label class="field">
            <span class="label">${t("Duração (segundos)")}</span>
            <input type="number" min="3" max="3600" .value=${String(dialog.duration)} @change=${(e) => (dialog.duration = Number(e.target.value) || 30)} />
          </label>
          <div class="dialog-actions">
            <button class="btn" @click=${close}>${t("Cancelar")}</button>
            <button class="btn primary" ?disabled=${!dialog.device} @click=${() => this._sendPreview(dialog.device, dialog.duration)}>
              ${t("Enviar")}
            </button>
          </div>
        </div>
      </div>`;
    }
    return nothing;
  }

  render() {
    if (!this._draft) return html`<div class="empty-state">${t("Carregando…")}</div>`;
    return html`<aside class=${this._panel === "left" ? "show" : ""}>${this._sidebar()}</aside>
      <main>
        ${this._toolbar()}
        <ssv-editor-canvas
          .hass=${this.hass}
          .layout=${this._draft}
          .selectedId=${this._selectedId}
          .zoom=${this._zoom}
          .grid=${this._grid}
          .snap=${this._snap}
          .showGrid=${this._showGrid}
          @ssv-select=${(e) => (this._selectedId = e.detail.id)}
          @ssv-element-change=${this._onElementChange}
          @ssv-element-add=${(e) => this._addElement(e.detail.type, e.detail.at)}
        ></ssv-editor-canvas>
      </main>
      <aside class="right ${this._panel === "right" ? "show" : ""}">
        <ssv-inspector
          .hass=${this.hass}
          .layout=${this._draft}
          .selectedId=${this._selectedId}
          .media=${this.data.media}
          @ssv-field-change=${this._onFieldChange}
          @ssv-action=${this._onAction}
        ></ssv-inspector>
      </aside>
      <div class="mobile-bar">
        <button class="btn small ${this._panel === "left" ? "active" : ""}" @click=${() => (this._panel = this._panel === "left" ? null : "left")}>
          ${icon("layouts", 16)} ${t("Telas e elementos")}
        </button>
        <button class="btn small ${this._panel === "right" ? "active" : ""}" @click=${() => (this._panel = this._panel === "right" ? null : "right")}>
          ${icon("edit", 16)} ${t("Propriedades")}
        </button>
      </div>
      ${this._dialogView()}
      <ssv-overlay @ssv-dismiss=${(e) => e.currentTarget.hide()}></ssv-overlay>`;
  }

  /** Valor de um campo do rascunho (usado nos testes). */
  value(path) {
    return getPath(this._draft, path);
  }
}

define("ssv-layout-editor", SsvLayoutEditor);
