// Aba "Mídia": biblioteca própria de imagens e vídeos (enviados ao Home Assistant).
import { LitElement, css, html, nothing } from "lit";
import { errorMessage } from "../shared/hass.js";
import { t } from "../shared/i18n.js";
import { icon } from "../shared/icons.js";
import { define, formatBytes } from "../shared/util.js";
import { api, notify } from "./api.js";
import "./media-picker.js";
import { editorStyles } from "./styles.js";
import { ACCEPT, uploadFile } from "./upload.js";

class SsvMediaLibrary extends LitElement {
  static properties = {
    hass: { attribute: false },
    data: { attribute: false },
    _uploads: { state: true },
    _filter: { state: true },
    _over: { state: true },
  };

  static styles = [
    editorStyles,
    css`
      :host {
        display: block;
        height: 100%;
        overflow: auto;
        padding: 20px;
      }
      .head {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        margin-bottom: 16px;
      }
      .head h2 {
        margin: 0;
        flex: 1;
      }
      .drop {
        border: 2px dashed var(--ssv-border);
        border-radius: 12px;
        padding: 22px;
        text-align: center;
        color: var(--ssv-muted);
        margin-bottom: 18px;
        transition: border-color 0.15s, background 0.15s;
      }
      .drop.over {
        border-color: var(--ssv-accent);
        background: color-mix(in srgb, var(--ssv-accent) 10%, transparent);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 14px;
      }
      .item {
        background: var(--ssv-card);
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .item ssv-thumb {
        aspect-ratio: 16 / 10;
        border-radius: 0;
      }
      .item .body {
        padding: 8px 10px 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .item input {
        padding: 4px 6px;
        font-size: 13px;
      }
      .meta {
        display: flex;
        gap: 6px;
        align-items: center;
        flex-wrap: wrap;
        font-size: 12px;
        color: var(--ssv-muted);
      }
      .progress {
        height: 4px;
        background: rgba(127, 127, 127, 0.2);
        border-radius: 4px;
        overflow: hidden;
        margin-top: 6px;
      }
      .progress > div {
        height: 100%;
        background: var(--ssv-accent);
        transition: width 0.2s;
      }
      .uploads {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-bottom: 16px;
      }
      .upload {
        background: var(--ssv-card);
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        padding: 8px 12px;
        font-size: 13px;
      }
      .upload.error {
        border-color: var(--ssv-danger);
        color: var(--ssv-danger);
      }
      input[type="file"] {
        display: none;
      }
    `,
  ];

  constructor() {
    super();
    this._uploads = [];
    this._filter = "all";
  }

  get items() {
    return Object.values(this.data?.media || {})
      .filter((item) => this._filter === "all" || item.kind === this._filter)
      .sort((a, b) => b.created_at - a.created_at);
  }

  /** Telas que usam cada arquivo (busca simples pelo id no JSON da tela). */
  _usage(mediaId) {
    return Object.values(this.data?.layouts || {})
      .filter((layout) => JSON.stringify(layout).includes(mediaId))
      .map((layout) => layout.name);
  }

  async _upload(files) {
    for (const file of files) {
      const entry = { name: file.name, progress: 0, error: "" };
      this._uploads = [...this._uploads, entry];
      try {
        await uploadFile(this.hass, file, (p) => {
          entry.progress = p;
          this.requestUpdate();
        });
        this._uploads = this._uploads.filter((u) => u !== entry);
      } catch (err) {
        entry.error = errorMessage(err);
        this._uploads = [...this._uploads];
        setTimeout(() => (this._uploads = this._uploads.filter((u) => u !== entry)), 8000);
      }
    }
  }

  async _rename(item, name) {
    name = name.trim();
    if (!name || name === item.name) return;
    try {
      await api.renameMedia(this.hass, item.id, name);
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  async _delete(item) {
    const used = this._usage(item.id);
    const warning = used.length
      ? t("\"{name}\" é usado em: {layouts}. Essas telas ficarão sem a imagem. Apagar mesmo assim?", {
          name: item.name,
          layouts: used.join(", "),
        })
      : t("Apagar \"{name}\"?", { name: item.name });
    if (!confirm(warning)) return;
    try {
      await api.deleteMedia(this.hass, item.id);
    } catch (err) {
      notify(this, errorMessage(err));
    }
  }

  _drop(event) {
    event.preventDefault();
    this._over = false;
    const files = [...(event.dataTransfer?.files || [])];
    if (files.length) this._upload(files);
  }

  render() {
    const all = Object.values(this.data?.media || {});
    const total = all.reduce((sum, item) => sum + (item.size || 0), 0);
    return html`
      <div class="head">
        <h2>${t("Biblioteca de mídia")}</h2>
        <span class="muted">${t("{n} arquivos · {size}", { n: all.length, size: formatBytes(total) })}</span>
        <div class="segmented" style="width:auto">
          ${[
            ["all", "Tudo"],
            ["image", "Imagens"],
            ["video", "Vídeos"],
          ].map(
            ([value, label]) => html`<button class=${this._filter === value ? "on" : ""} style="padding:6px 12px" @click=${() => (this._filter = value)}>
              ${t(label)}
            </button>`,
          )}
        </div>
        <button class="btn primary" @click=${() => this.renderRoot.querySelector("input[type=file]").click()}>
          ${icon("upload", 18)} ${t("Enviar arquivos")}
        </button>
        <input
          type="file"
          multiple
          accept=${ACCEPT}
          @change=${(e) => {
            this._upload([...e.target.files]);
            e.target.value = "";
          }}
        />
      </div>
      <div
        class="drop ${this._over ? "over" : ""}"
        @dragover=${(e) => {
          e.preventDefault();
          this._over = true;
        }}
        @dragleave=${() => (this._over = false)}
        @drop=${this._drop}
      >
        ${icon("upload", 28)}
        <div>${t("Arraste fotos e vídeos para cá")}</div>
        <div class="help">${t("JPG, PNG, WebP, GIF, AVIF (até 25 MB) · MP4, WebM (até 200 MB). Os arquivos ficam em /config/smart_screensaver/media.")}</div>
      </div>
      ${this._uploads.length
        ? html`<div class="uploads">
            ${this._uploads.map(
              (u) => html`<div class="upload ${u.error ? "error" : ""}">
                <div class="row">
                  <span class="grow">${u.name}</span>
                  <span>${u.error ? u.error : `${Math.round(u.progress * 100)}%`}</span>
                </div>
                ${u.error ? nothing : html`<div class="progress"><div style="width:${u.progress * 100}%"></div></div>`}
              </div>`,
            )}
          </div>`
        : nothing}
      ${this.items.length
        ? html`<div class="grid">
            ${this.items.map((item) => {
              const used = this._usage(item.id);
              return html`<div class="item">
                <ssv-thumb .hass=${this.hass} src=${`media:${item.id}`} kind=${item.kind}></ssv-thumb>
                <div class="body">
                  <input .value=${item.name} title=${t("Renomear")} @change=${(e) => this._rename(item, e.target.value)} />
                  <div class="meta">
                    <span class="badge">${item.kind === "video" ? t("vídeo") : t("imagem")}</span>
                    <span>${formatBytes(item.size || 0)}</span>
                    ${used.length
                      ? html`<span class="badge accent" title=${used.join(", ")}>${t("em uso ({n})", { n: used.length })}</span>`
                      : nothing}
                    <span class="grow"></span>
                    <button class="btn small icon-only danger" title=${t("Apagar")} @click=${() => this._delete(item)}>${icon("delete", 16)}</button>
                  </div>
                </div>
              </div>`;
            })}
          </div>`
        : html`<div class="empty-state">
            ${icon("photos", 48)}
            <p>${t("Nenhum arquivo ainda.")}</p>
            <p class="help">${t("Você também pode usar fotos da Mídia do Home Assistant (media-source) ou endereços da internet nos elementos.")}</p>
          </div>`}
    `;
  }
}

define("ssv-media-library", SsvMediaLibrary);
