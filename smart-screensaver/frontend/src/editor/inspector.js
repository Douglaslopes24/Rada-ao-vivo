// Painel de propriedades: do elemento selecionado ou da tela (fundo e resolução).
import { LitElement, css, html, nothing } from "lit";
import { autoFit, fitSupported } from "../shared/fit.js";
import { t } from "../shared/i18n.js";
import { icon } from "../shared/icons.js";
import { define } from "../shared/util.js";
import {
  ANIMATION_FIELDS,
  BOX_FIELDS,
  CATALOG,
  RESOLUTIONS,
  SOURCE_FIELDS,
  TAP_FIELDS,
  TEXT_FIELDS,
} from "./catalog.js";
import { renderFields } from "./fields.js";
import { editorStyles } from "./styles.js";

const POSITION_FIELDS = [
  { key: "x", label: "X", type: "number", required: true },
  { key: "y", label: "Y", type: "number", required: true },
  { key: "w", label: "Largura", type: "number", min: 8, required: true },
  { key: "h", label: "Altura", type: "number", min: 8, required: true },
  { key: "rotation", label: "Rotação (°)", type: "number", min: -360, max: 360 },
  { key: "opacity", label: "Opacidade", type: "number", min: 0, max: 1, step: 0.05 },
];

const BACKGROUND_FIELDS = [
  {
    key: "background.type",
    label: "Tipo de fundo",
    type: "select",
    options: [
      ["color", "Cor sólida"],
      ["gradient", "Gradiente"],
      ["image", "Imagem"],
      ["slideshow", "Apresentação de fotos"],
      ["video", "Vídeo"],
    ],
  },
  { key: "background.color", label: "Cor de fundo", type: "color" },
  { key: "background.gradient.from", label: "Gradiente: cor inicial", type: "color", when: (g) => g("background.type") === "gradient" },
  { key: "background.gradient.via", label: "Gradiente: cor do meio (opcional)", type: "color", when: (g) => g("background.type") === "gradient" },
  { key: "background.gradient.to", label: "Gradiente: cor final", type: "color", when: (g) => g("background.type") === "gradient" },
  {
    key: "background.gradient.kind",
    label: "Forma do gradiente",
    type: "select",
    options: [
      ["linear", "Linear"],
      ["radial", "Radial"],
    ],
    when: (g) => g("background.type") === "gradient",
  },
  { key: "background.gradient.angle", label: "Ângulo", type: "number", min: 0, max: 360, when: (g) => g("background.type") === "gradient" && g("background.gradient.kind") !== "radial" },
  { key: "background.src", label: "Imagem de fundo", type: "media", kind: "image", when: (g) => g("background.type") === "image" },
  { key: "background.kenburns", label: "Movimento lento (Ken Burns)", type: "boolean", when: (g) => g("background.type") === "image" },
  ...SOURCE_FIELDS("background.slideshow.").map((field) => ({
    ...field,
    when: (g) => g("background.type") === "slideshow" && (!field.when || field.when(g)),
  })),
  { key: "background.video", label: "Vídeo de fundo", type: "media", kind: "video", when: (g) => g("background.type") === "video" },
  {
    key: "background.fit",
    label: "Enquadramento do fundo",
    type: "select",
    options: [
      ["cover", "Preencher a tela"],
      ["contain", "Mostrar inteiro"],
    ],
    when: (g) => ["image", "slideshow", "video"].includes(g("background.type")),
  },
  { key: "background.dim", label: "Escurecer", type: "range", min: 0, max: 0.9, step: 0.05, factor: 100, unit: "%" },
  { key: "background.blur", label: "Desfoque (px)", type: "number", min: 0, max: 60 },
];

class SsvInspector extends LitElement {
  static properties = {
    hass: { attribute: false },
    layout: { attribute: false },
    selectedId: { type: String },
    media: { attribute: false },
  };

  static styles = [
    editorStyles,
    css`
      :host {
        display: block;
        padding: 14px 14px 40px;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
      }
      .head h3 {
        margin: 0;
        flex: 1;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 12px;
      }
      .grid3 {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 0 8px;
      }
      .res {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0 8px;
      }
    `,
  ];

  _emit(target, path, value, commit) {
    this.dispatchEvent(
      new CustomEvent("ssv-field-change", {
        detail: { target, id: this.selectedId, path, value, commit },
        bubbles: true,
        composed: true,
      }),
    );
  }

  _action(action, extra = {}) {
    this.dispatchEvent(
      new CustomEvent("ssv-action", { detail: { action, id: this.selectedId, ...extra }, bubbles: true, composed: true }),
    );
  }

  _ctx() {
    return { hass: this.hass, media: this.media };
  }

  _section(title, content, open = false) {
    return html`<details class="section" ?open=${open}>
      <summary>${t(title)}</summary>
      ${content}
    </details>`;
  }

  _elementPanel(el) {
    const def = CATALOG[el.type] || { label: el.type, fields: [] };
    const change = (path, value, { commit }) => this._emit("element", path, value, commit);
    return html`<div class="head">
        ${icon(def.icon || "shape", 22)}
        <h3>${t(def.label)}</h3>
        <button class="btn small icon-only" title=${t("Duplicar (Ctrl+D)")} @click=${() => this._action("duplicate")}>
          ${icon("copy", 16)}
        </button>
        <button class="btn small icon-only danger" title=${t("Excluir (Del)")} @click=${() => this._action("delete")}>
          ${icon("delete", 16)}
        </button>
      </div>
      <div class="actions">
        ${[
          ["left", "alignLeft", "Alinhar à esquerda"],
          ["center", "alignCenter", "Centralizar na horizontal"],
          ["right", "alignRight", "Alinhar à direita"],
          ["top", "alignTop", "Alinhar ao topo"],
          ["middle", "alignMiddle", "Centralizar na vertical"],
          ["bottom", "alignBottom", "Alinhar à base"],
        ].map(
          ([where, ic, label]) =>
            html`<button class="btn small icon-only" title=${t(label)} @click=${() => this._action("align", { where })}>
              ${icon(ic, 16)}
            </button>`,
        )}
        <button class="btn small icon-only" title=${t("Trazer para frente")} @click=${() => this._action("forward")}>
          ${icon("forward", 16)}
        </button>
        <button class="btn small icon-only" title=${t("Enviar para trás")} @click=${() => this._action("backward")}>
          ${icon("backward", 16)}
        </button>
        <button
          class="btn small icon-only ${el.locked ? "active" : ""}"
          title=${el.locked ? t("Destravar") : t("Travar posição")}
          @click=${() => this._emit("element", "locked", !el.locked, true)}
        >
          ${icon(el.locked ? "lock" : "unlock", 16)}
        </button>
        <button
          class="btn small icon-only ${el.hidden ? "active" : ""}"
          title=${el.hidden ? t("Mostrar") : t("Ocultar")}
          @click=${() => this._emit("element", "hidden", !el.hidden, true)}
        >
          ${icon(el.hidden ? "eyeOff" : "eye", 16)}
        </button>
      </div>
      ${renderFields([{ key: "name", label: "Nome na lista de camadas", type: "text", placeholder: t(def.label) }], el, change, this._ctx())}
      ${renderFields(def.fields, el, change, this._ctx())}
      ${this._section("Posição e tamanho", html`<div class="grid3">${renderFields(POSITION_FIELDS, el, change, this._ctx())}</div>`)}
      ${(def.extra || []).map((section) => this._section(section.title, renderFields(section.fields, el, change, this._ctx())))}
      ${def.text ? this._section("Texto", renderFields(this._textFields(el), el, change, this._ctx()), true) : nothing}
      ${this._section("Caixa e efeitos", renderFields(BOX_FIELDS, el, change, this._ctx()))}
      ${this._section("Animação", renderFields(ANIMATION_FIELDS, el, change, this._ctx()))}
      ${this._section("Ao tocar", renderFields(TAP_FIELDS, el, change, this._ctx()))}`;
  }

  /** Campos de texto, com "Ajustar ao tamanho da caixa" quando o tipo aceita. */
  _textFields(el) {
    if (!fitSupported(el)) return TEXT_FIELDS;
    const fit = autoFit(el);
    return [
      {
        key: "style.auto_fit",
        label: "Ajustar ao tamanho da caixa",
        type: "boolean",
        get: () => fit,
        help: fit
          ? "O conteúdo cresce e diminui junto com a caixa, por qualquer alça."
          : "Ligue para que o conteúdo, ícones incluídos, cresça e diminua junto com a caixa.",
      },
      ...TEXT_FIELDS.filter((field) => !(fit && field.key === "style.font_size")),
    ];
  }

  _layoutPanel(layout) {
    const change = (path, value, { commit }) => this._emit("layout", path, value, commit);
    const current = `${layout.width}x${layout.height}`;
    const preset = RESOLUTIONS.find(([w, h]) => `${w}x${h}` === current);
    return html`<div class="head">${icon("layouts", 22)}<h3>${t("Tela")}</h3></div>
      ${renderFields([{ key: "name", label: "Nome da tela", type: "text" }], layout, change, this._ctx())}
      ${this._section(
        "Resolução",
        html`<label class="field">
            <span class="label">${t("Modelo")}</span>
            <select
              @change=${(e) => {
                const [w, h] = e.target.value.split("x").map(Number);
                if (w && h) this._action("resolution", { width: w, height: h });
              }}
            >
              ${preset ? nothing : html`<option selected value="">${t("Personalizada")} (${layout.width}×${layout.height})</option>`}
              ${RESOLUTIONS.map(
                ([w, h, label]) => html`<option value="${w}x${h}" ?selected=${`${w}x${h}` === current}>${t(label)}</option>`,
              )}
            </select>
          </label>
          <div class="res">
            ${["width", "height"].map(
              (key) => html`<label class="field">
                <span class="label">${key === "width" ? t("Largura") : t("Altura")}</span>
                <input
                  type="number"
                  min="200"
                  max="7680"
                  .value=${String(layout[key])}
                  @change=${(e) => {
                    const value = Math.max(200, Math.min(7680, Number(e.target.value) || layout[key]));
                    this._action("resolution", {
                      width: key === "width" ? value : layout.width,
                      height: key === "height" ? value : layout.height,
                    });
                  }}
                />
              </label>`,
            )}
          </div>
          <span class="help">${t("Ao mudar a resolução, os elementos são reposicionados proporcionalmente.")}</span>
          ${renderFields(
            [
              {
                key: "fit",
                label: "Em telas com outra proporção",
                type: "select",
                options: [
                  ["contain", "Encaixar sem cortar (recomendado)"],
                  ["cover", "Preencher, podendo cortar as bordas"],
                  ["stretch", "Esticar"],
                ],
              },
            ],
            layout,
            change,
            this._ctx(),
          )}`,
        true,
      )}
      ${this._section("Papel de parede", renderFields(BACKGROUND_FIELDS, layout, change, this._ctx()), true)}
      <p class="help">${t("Clique num elemento para editá-lo, ou arraste um item da paleta para a tela.")}</p>`;
  }

  render() {
    if (!this.layout) return nothing;
    const el = this.layout.elements.find((item) => item.id === this.selectedId);
    return el ? this._elementPanel(el) : this._layoutPanel(this.layout);
  }
}

define("ssv-inspector", SsvInspector);
