// Gerador de formulários a partir de descrições de campos.
import { html, nothing } from "lit";
import { live } from "lit/directives/live.js";
import { FONTS } from "../shared/fonts.js";
import { entitiesByDomain, entityName } from "../shared/hass.js";
import { t } from "../shared/i18n.js";
import { getPath } from "../shared/util.js";
import "./icon-picker.js";
import "./media-picker.js";

export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const DAY_LABELS = { mon: "Seg", tue: "Ter", wed: "Qua", thu: "Qui", fri: "Sex", sat: "Sáb", sun: "Dom" };

const HEX = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i;

function splitColor(value) {
  const match = HEX.exec(value || "");
  if (!match) return { hex: "#000000", alpha: 100, valid: false };
  const alpha = match[2] ? Math.round((parseInt(match[2], 16) / 255) * 100) : 100;
  return { hex: `#${match[1]}`, alpha, valid: true };
}

function joinColor(hex, alpha) {
  if (alpha >= 100) return hex;
  const a = Math.round((Math.max(0, alpha) / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${a}`;
}

const listId = (key) => `dl-${key.replace(/[^a-z0-9]/gi, "_")}`;

export function entityDatalist(hass, key, domains) {
  return html`<datalist id=${listId(key)}>
    ${entitiesByDomain(hass, domains).map(
      (id) => html`<option value=${id}>${entityName(hass, hass.states[id])}</option>`,
    )}
  </datalist>`;
}

export function dashboardPaths(hass) {
  const panels = Object.values(hass?.panels || {});
  return panels
    .filter((panel) => panel.component_name === "lovelace" || panel.url_path === "lovelace")
    .map((panel) => `/${panel.url_path}`)
    .sort();
}

/**
 * Desenha os campos visíveis.
 * target: objeto de onde os valores são lidos
 * onChange(path, value, { commit }): commit=false para digitação em andamento
 * ctx: { hass, media }
 */
export function renderFields(fields, target, onChange, ctx) {
  const get = (path) => getPath(target, path);
  return fields
    .filter((field) => !field.when || field.when(get))
    .map((field) => {
      // `get` calcula o valor efetivo (ex.: opções antigas); `default` vale
      // enquanto o campo não foi preenchido.
      let value = field.get ? field.get(get) : get(field.key);
      if (value === undefined && field.default !== undefined) {
        value = typeof field.default === "function" ? field.default(get) : field.default;
      }
      return renderField(field, value, onChange, ctx);
    });
}

export function renderField(field, value, onChange, ctx) {
  const set = (v, commit = true) => onChange(field.key, v, { commit });
  const label = html`<span class="label">${t(field.label)}</span>`;
  const help = field.help ? html`<span class="help">${t(field.help)}</span>` : nothing;
  switch (field.type) {
    case "boolean":
      return html`<label class="switch">
        <span>${t(field.label)}</span>
        <input type="checkbox" .checked=${live(Boolean(value))} @change=${(e) => set(e.target.checked)} />
      </label>${field.help ? html`<span class="help" style="display:block;margin:-4px 0 10px">${t(field.help)}</span>` : nothing}`;
    case "number":
      return html`<label class="field">
        ${label}
        <input
          type="number"
          .value=${live(value ?? "")}
          min=${field.min ?? ""}
          max=${field.max ?? ""}
          step=${field.step ?? 1}
          placeholder=${field.placeholder || ""}
          @input=${(e) => {
            if (e.target.value === "") return;
            const n = Number(e.target.value);
            // Valores intermediários da digitação ("1" a caminho de "120")
            // abaixo do mínimo não são aplicados ao vivo.
            if (Number.isNaN(n) || (field.min !== undefined && n < field.min)) return;
            set(n, false);
          }}
          @change=${(e) => {
            if (e.target.value === "") {
              // Campos obrigatórios (posição e tamanho) voltam ao valor atual.
              if (field.required) {
                e.target.value = value ?? "";
                return undefined;
              }
              return set(undefined);
            }
            let n = Number(e.target.value);
            if (Number.isNaN(n)) return;
            if (field.min !== undefined) n = Math.max(field.min, n);
            if (field.max !== undefined) n = Math.min(field.max, n);
            set(n);
          }}
        />
        ${help}
      </label>`;
    case "range":
      return html`<label class="field">
        <span class="label">${t(field.label)}: ${Math.round((value ?? field.min ?? 0) * (field.factor || 1))}${field.unit || ""}</span>
        <input
          type="range"
          .value=${live(String(value ?? field.min ?? 0))}
          min=${field.min ?? 0}
          max=${field.max ?? 1}
          step=${field.step ?? 0.01}
          @input=${(e) => set(Number(e.target.value), false)}
          @change=${(e) => set(Number(e.target.value))}
        />
        ${help}
      </label>`;
    case "select":
      return html`<label class="field">
        ${label}
        <select
          @change=${(e) => {
            const option = field.options[e.target.selectedIndex];
            set(option ? option[0] : e.target.value);
          }}
        >
          ${field.options.map(
            ([optValue, optLabel]) =>
              html`<option value=${String(optValue)} ?selected=${String(optValue) === String(value ?? field.options[0][0])}>
                ${t(optLabel)}
              </option>`,
          )}
        </select>
        ${help}
      </label>`;
    case "segmented":
      return html`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${label}
        <div class="segmented">
          ${field.options.map(
            ([optValue, optLabel]) =>
              html`<button class=${(value ?? field.options[0][0]) === optValue ? "on" : ""} @click=${() => set(optValue)}>
                ${t(optLabel)}
              </button>`,
          )}
        </div>
      </div>`;
    case "textarea":
      return html`<label class="field">
        ${label}
        <textarea
          rows="3"
          .value=${live(value ?? "")}
          @input=${(e) => set(e.target.value, false)}
          @change=${(e) => set(e.target.value)}
        ></textarea>
        ${help}
      </label>`;
    case "lines":
      return html`<label class="field">
        ${label}
        <textarea
          rows="4"
          .value=${live((value || []).join("\n"))}
          @change=${(e) =>
            set(
              e.target.value
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean),
            )}
        ></textarea>
        ${help}
      </label>`;
    case "json":
      return html`<label class="field">
        ${label}
        <textarea
          rows="3"
          .value=${live(value && Object.keys(value).length ? JSON.stringify(value, null, 2) : "")}
          placeholder='{"entity_id": "light.sala"}'
          @change=${(e) => {
            const text = e.target.value.trim();
            try {
              set(text ? JSON.parse(text) : {});
              e.target.style.borderColor = "";
            } catch (_err) {
              e.target.style.borderColor = "var(--ssv-danger)";
            }
          }}
        ></textarea>
      </label>`;
    case "color": {
      const color = splitColor(value);
      return html`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${label}
        <div class="row">
          <input
            type="color"
            style="width:42px;height:34px;padding:2px;flex:none"
            .value=${live(color.hex)}
            @input=${(e) => set(joinColor(e.target.value, color.valid ? color.alpha : 100), false)}
            @change=${(e) => set(joinColor(e.target.value, color.valid ? color.alpha : 100))}
          />
          <input
            class="grow"
            .value=${live(value ?? "")}
            placeholder=${t("vazio")}
            @change=${(e) => set(e.target.value.trim() || undefined)}
          />
          ${value
            ? html`<button class="btn small icon-only" title=${t("Limpar")} @click=${() => set(undefined)}>×</button>`
            : nothing}
        </div>
        ${color.valid
          ? html`<div class="row">
              <span class="label" style="width:70px">${t("Opacidade")}</span>
              <input
                type="range"
                min="0"
                max="100"
                .value=${live(String(color.alpha))}
                @input=${(e) => set(joinColor(color.hex, Number(e.target.value)), false)}
                @change=${(e) => set(joinColor(color.hex, Number(e.target.value)))}
              />
              <span class="label" style="width:36px;text-align:right">${color.alpha}%</span>
            </div>`
          : nothing}
      </div>`;
    }
    case "font":
      return html`<label class="field">
        ${label}
        <select @change=${(e) => set(e.target.value)}>
          ${FONTS.map(
            (font) =>
              html`<option value=${font.value} ?selected=${(value || "system-ui") === font.value}>
                ${t(font.label)}${font.google ? " ☁" : ""}
              </option>`,
          )}
        </select>
        <span class="help">${t("☁ = fonte do Google, precisa de internet no tablet")}</span>
      </label>`;
    case "entity":
      return html`<label class="field">
        ${label}
        <input
          list=${listId(field.key)}
          .value=${live(value ?? "")}
          placeholder=${field.domains ? `${field.domains[0]}.…` : "domínio.entidade"}
          @change=${(e) => set(e.target.value.trim())}
        />
        ${entityDatalist(ctx.hass, field.key, field.domains)}
        ${value && ctx.hass?.states && !ctx.hass.states[value]
          ? html`<span class="help" style="color:var(--ssv-danger)">${t("Entidade não encontrada")}</span>`
          : help}
      </label>`;
    case "entities": {
      const list = Array.isArray(value) ? value : value ? [value] : [];
      return html`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:6px">
        ${label}
        ${list.map(
          (id, index) => html`<div class="row">
            <span class="grow" style="overflow:hidden;text-overflow:ellipsis">${id}</span>
            <button class="btn small icon-only" @click=${() => set(list.filter((_, i) => i !== index))}>×</button>
          </div>`,
        )}
        <input
          list=${listId(field.key)}
          placeholder=${t("Adicionar…")}
          @change=${(e) => {
            const id = e.target.value.trim();
            e.target.value = "";
            if (id && !list.includes(id)) set([...list, id]);
          }}
        />
        ${entityDatalist(ctx.hass, field.key, field.domains)}
      </div>`;
    }
    case "path":
      return html`<label class="field">
        ${label}
        <input
          list=${listId(field.key)}
          .value=${live(value ?? "")}
          placeholder="/lovelace/0"
          @change=${(e) => set(e.target.value.trim())}
        />
        <datalist id=${listId(field.key)}>
          ${dashboardPaths(ctx.hass).map((path) => html`<option value=${path}></option>`)}
        </datalist>
        ${help}
      </label>`;
    case "media":
    case "media-list":
      return html`<div class="field" style="margin-bottom:12px;display:flex;flex-direction:column;gap:6px">
        ${label}
        <ssv-media-field
          .hass=${ctx.hass}
          .media=${ctx.media}
          .value=${field.type === "media-list" ? (value || []).map((id) => `media:${id}`) : value}
          ?multiple=${field.type === "media-list"}
          kind=${field.kind || ""}
          @value-changed=${(e) =>
            set(
              field.type === "media-list"
                ? e.detail.value.map((ref) => ref.replace(/^media:/, ""))
                : e.detail.value,
            )}
        ></ssv-media-field>
        ${help}
      </div>`;
    case "chips": {
      const list = Array.isArray(value) ? value : [];
      return html`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${label}
        <div class="chips">
          ${field.options.map(
            ([optValue, optLabel]) =>
              html`<button
                class=${list.includes(optValue) ? "on" : ""}
                @click=${() => {
                  const next = list.includes(optValue) ? list.filter((v) => v !== optValue) : [...list, optValue];
                  // Mantém a ordem das opções.
                  set(field.options.map(([v]) => v).filter((v) => next.includes(v)));
                }}
              >
                ${t(optLabel)}
              </button>`,
          )}
        </div>
        ${help}
      </div>`;
    }
    case "icon":
      return html`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${label}
        <ssv-icon-field .value=${value || ""} @value-changed=${(e) => set(e.detail.value || undefined)}></ssv-icon-field>
        ${help}
      </div>`;
    case "days": {
      const days = value && value.length ? value : DAY_KEYS;
      return html`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${label}
        <div class="segmented">
          ${DAY_KEYS.map(
            (day) =>
              html`<button
                class=${days.includes(day) ? "on" : ""}
                @click=${() => {
                  const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
                  set(DAY_KEYS.filter((d) => next.includes(d)));
                }}
              >
                ${t(DAY_LABELS[day])}
              </button>`,
          )}
        </div>
      </div>`;
    }
    case "text":
    default:
      return html`<label class="field">
        ${label}
        <input
          type=${field.input || "text"}
          .value=${live(value ?? "")}
          placeholder=${field.placeholder || ""}
          @input=${(e) => set(e.target.value, false)}
          @change=${(e) => set(e.target.value)}
        />
        ${help}
      </label>`;
  }
}
