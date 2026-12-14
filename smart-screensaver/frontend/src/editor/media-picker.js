// Seletor de mídia: biblioteca (com envio), URL ou Media Source.
import { LitElement, css, html, nothing } from "lit";
import { t } from "../shared/i18n.js";
import { icon } from "../shared/icons.js";
import { isMediaRef, mediaIdFromRef, mediaRef, resolveSrc } from "../shared/media.js";
import { define } from "../shared/util.js";
import { editorStyles } from "./styles.js";
import { ACCEPT, uploadFile } from "./upload.js";

/** Miniatura que resolve o endereço assinado sozinha. */
class SsvThumb extends LitElement {
  static properties = {
    hass: { attribute: false },
    src: { type: String },
    kind: { type: String },
    _url: { state: true },
  };

  static styles = css`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: rgba(127, 127, 127, 0.15);
      border-radius: 8px;
    }
    img,
    video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  `;

  willUpdate(changed) {
    if (changed.has("src") && this.hass) {
      const src = this.src;
      resolveSrc(this.hass, src)
        .then((url) => {
          if (src === this.src) this._url = url;
        })
        .catch(() => {});
    }
  }

  render() {
    if (!this._url) return nothing;
    if (this.kind === "video") {
      return html`<video src=${this._url} muted preload="metadata" playsinline></video>`;
    }
    return html`<img src=${this._url} alt="" loading="lazy" />`;
  }
}
define("ssv-thumb", SsvThumb);

class SsvMediaDialog extends LitElement {
  static properties = {
    hass: { attribute: false },
    media: { attribute: false },
    multiple: { type: Boolean },
    kind: { type: String },
    _selected: { state: true },
    _tab: { state: true },
    _url: { state: true },
    _uploads: { state: true },
    _error: { state: true },
  };

  static styles = [
    editorStyles,
    css`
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
        width: min(900px, 100%);
        max-height: min(86vh, 900px);
        display: flex;
        flex-direction: column;
        background: var(--ssv-card);
        border-radius: 14px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        overflow: hidden;
      }
      header,
      footer {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        border-bottom: 1px solid var(--ssv-border);
      }
      footer {
        border-top: 1px solid var(--ssv-border);
        border-bottom: none;
        justify-content: flex-end;
      }
      header h3 {
        margin: 0;
        flex: 1;
      }
      .body {
        padding: 16px;
        overflow: auto;
        flex: 1;
      }
      .tabs {
        display: flex;
        gap: 6px;
        margin-bottom: 14px;
        flex-wrap: wrap;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
        gap: 10px;
      }
      .item {
        position: relative;
        cursor: pointer;
        border-radius: 10px;
        border: 2px solid transparent;
        padding: 2px;
      }
      .item.on {
        border-color: var(--ssv-accent);
      }
      .item ssv-thumb {
        aspect-ratio: 4 / 3;
      }
      .item .name {
        font-size: 11px;
        color: var(--ssv-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 4px;
      }
      .check {
        position: absolute;
        top: 8px;
        right: 8px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: var(--ssv-accent);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tag {
        position: absolute;
        left: 8px;
        top: 8px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
        border-radius: 6px;
        padding: 1px 6px;
        font-size: 11px;
      }
      .upload {
        border: 2px dashed var(--ssv-border);
        border-radius: 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        color: var(--ssv-muted);
        cursor: pointer;
        aspect-ratio: 4 / 3;
        font-size: 12px;
        text-align: center;
        padding: 8px;
      }
      .upload.drag {
        border-color: var(--ssv-accent);
        color: var(--ssv-accent);
      }
      .progress {
        font-size: 12px;
        color: var(--ssv-muted);
        margin-bottom: 10px;
      }
      .error {
        color: var(--ssv-danger);
        margin-bottom: 10px;
      }
    `,
  ];

  constructor() {
    super();
    this._selected = [];
    this._tab = "library";
    this._url = "";
    this._uploads = [];
  }

  open(value) {
    const refs = this.multiple ? value || [] : value ? [value] : [];
    this._selected = refs.filter(isMediaRef).map(mediaIdFromRef);
    const external = !this.multiple && value && !isMediaRef(value) ? value : "";
    this._url = external;
    this._tab = external ? (external.startsWith("media-source://") ? "source" : "url") : "library";
    this._error = "";
    this.hidden = false;
    this.requestUpdate();
  }

  close() {
    this.hidden = true;
  }

  get _items() {
    return Object.values(this.media || {})
      .filter((item) => !this.kind || item.kind === this.kind)
      .sort((a, b) => b.created_at - a.created_at);
  }

  _toggle(id) {
    if (this.multiple) {
      this._selected = this._selected.includes(id)
        ? this._selected.filter((x) => x !== id)
        : [...this._selected, id];
    } else {
      this._selected = [id];
    }
  }

  async _upload(files) {
    this._error = "";
    for (const file of files) {
      const entry = { name: file.name, progress: 0 };
      this._uploads = [...this._uploads, entry];
      try {
        const record = await uploadFile(this.hass, file, (value) => {
          entry.progress = value;
          this._uploads = [...this._uploads];
        });
        if (this.multiple) this._selected = [...this._selected, record.id];
        else this._selected = [record.id];
      } catch (err) {
        this._error = `${file.name}: ${err.message}`;
      }
      this._uploads = this._uploads.filter((x) => x !== entry);
    }
  }

  _confirm() {
    let value;
    if (this._tab === "library") {
      value = this.multiple ? this._selected.map(mediaRef) : this._selected[0] ? mediaRef(this._selected[0]) : "";
    } else {
      value = this._url.trim();
    }
    this.dispatchEvent(new CustomEvent("picked", { detail: { value } }));
    this.close();
  }

  _libraryTab() {
    return html`${this._error ? html`<div class="error">${this._error}</div>` : nothing}
      ${this._uploads.map(
        (u) => html`<div class="progress">${t("Enviando")} ${u.name}… ${Math.round(u.progress * 100)}%</div>`,
      )}
      <div class="grid">
        <label
          class="upload"
          @dragover=${(e) => {
            e.preventDefault();
            e.currentTarget.classList.add("drag");
          }}
          @dragleave=${(e) => e.currentTarget.classList.remove("drag")}
          @drop=${(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove("drag");
            this._upload([...e.dataTransfer.files]);
          }}
        >
          ${icon("upload", 28)}
          <span>${t("Enviar arquivos")}<br />${t("ou arraste para cá")}</span>
          <input
            type="file"
            accept=${ACCEPT}
            multiple
            hidden
            @change=${(e) => {
              this._upload([...e.target.files]);
              e.target.value = "";
            }}
          />
        </label>
        ${this._items.map(
          (item) => html`<div
            class="item ${this._selected.includes(item.id) ? "on" : ""}"
            @click=${() => this._toggle(item.id)}
            @dblclick=${() => {
              if (!this.multiple) {
                this._selected = [item.id];
                this._confirm();
              }
            }}
          >
            <ssv-thumb .hass=${this.hass} src=${mediaRef(item.id)} kind=${item.kind}></ssv-thumb>
            ${item.kind === "video" ? html`<span class="tag">${t("Vídeo")}</span>` : nothing}
            ${this._selected.includes(item.id) ? html`<span class="check">${icon("check", 16)}</span>` : nothing}
            <div class="name">${item.name}</div>
          </div>`,
        )}
      </div>`;
  }

  render() {
    if (this.hidden) return nothing;
    const single = !this.multiple;
    return html`<div class="backdrop" @click=${(e) => e.target === e.currentTarget && this.close()}>
      <div class="dialog" role="dialog" aria-modal="true">
        <header>
          <h3>${this.multiple ? t("Escolher fotos") : t("Escolher mídia")}</h3>
          <button class="btn icon-only" @click=${this.close} title=${t("Fechar")}>${icon("close", 20)}</button>
        </header>
        <div class="body">
          ${single
            ? html`<div class="tabs">
                ${[
                  ["library", t("Biblioteca")],
                  ["url", t("Endereço (URL)")],
                  ["source", t("Media Source do HA")],
                ].map(
                  ([key, label]) =>
                    html`<button class="btn small ${this._tab === key ? "active" : ""}" @click=${() => (this._tab = key)}>
                      ${label}
                    </button>`,
                )}
              </div>`
            : nothing}
          ${this._tab === "library"
            ? this._libraryTab()
            : html`<label class="field">
                <span class="label"
                  >${this._tab === "url" ? t("Endereço da imagem ou vídeo") : t("Identificador do Media Source")}</span
                >
                <input
                  .value=${this._url}
                  placeholder=${this._tab === "url"
                    ? "https://… ou /local/imagem.jpg"
                    : "media-source://media_source/local/foto.jpg"}
                  @input=${(e) => (this._url = e.target.value)}
                />
              </label>
              ${this._url
                ? html`<ssv-thumb style="max-width:360px;aspect-ratio:16/9" .hass=${this.hass} src=${this._url}></ssv-thumb>`
                : nothing}`}
        </div>
        <footer>
          ${this.multiple ? html`<span class="muted grow">${t("{n} selecionadas", { n: this._selected.length })}</span>` : nothing}
          <button class="btn" @click=${this.close}>${t("Cancelar")}</button>
          <button class="btn primary" @click=${this._confirm}>${t("Usar")}</button>
        </footer>
      </div>
    </div>`;
  }
}
define("ssv-media-dialog", SsvMediaDialog);

/** Campo de formulário que abre o seletor. */
class SsvMediaField extends LitElement {
  static properties = {
    hass: { attribute: false },
    media: { attribute: false },
    value: { attribute: false },
    multiple: { type: Boolean },
    kind: { type: String },
  };

  static styles = [
    editorStyles,
    css`
      .preview {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
        gap: 6px;
        margin-bottom: 8px;
      }
      ssv-thumb {
        aspect-ratio: 1;
      }
      .single {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .single ssv-thumb {
        width: 64px;
        height: 48px;
        flex: none;
      }
      .value {
        font-size: 12px;
        color: var(--ssv-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ];

  _open() {
    const dialog = this.renderRoot.querySelector("ssv-media-dialog");
    dialog.open(this.value);
  }

  _emit(value) {
    this.dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
  }

  _label(ref) {
    if (isMediaRef(ref)) return this.media?.[mediaIdFromRef(ref)]?.name || t("Arquivo removido");
    return ref;
  }

  render() {
    const value = this.value;
    return html`${this.multiple
        ? html`${(value || []).length
              ? html`<div class="preview">
                  ${value.slice(0, 18).map((ref) => html`<ssv-thumb .hass=${this.hass} src=${ref}></ssv-thumb>`)}
                </div>`
              : nothing}
            <div class="row">
              <button class="btn small" @click=${this._open}>${icon("photos", 16)} ${t("Escolher fotos")}</button>
              <span class="muted">${t("{n} fotos", { n: (value || []).length })}</span>
            </div>`
        : html`<div class="single">
            ${value ? html`<ssv-thumb .hass=${this.hass} src=${value} kind=${this.kind || "image"}></ssv-thumb>` : nothing}
            <div class="grow">
              <div class="value">${value ? this._label(value) : t("Nenhuma")}</div>
              <div class="row" style="margin-top:4px">
                <button class="btn small" @click=${this._open}>${t("Escolher")}</button>
                ${value ? html`<button class="btn small" @click=${() => this._emit("")}>${t("Remover")}</button>` : nothing}
              </div>
            </div>
          </div>`}
      <ssv-media-dialog
        hidden
        .hass=${this.hass}
        .media=${this.media}
        ?multiple=${this.multiple}
        kind=${this.kind || ""}
        @picked=${(e) => this._emit(e.detail.value)}
      ></ssv-media-dialog>`;
  }
}
define("ssv-media-field", SsvMediaField);
