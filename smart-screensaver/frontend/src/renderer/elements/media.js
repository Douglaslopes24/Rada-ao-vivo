// "Tocando agora" de um media_player.
import { css, html } from "lit";
import { entityName } from "../../shared/hass.js";
import { t } from "../../shared/i18n.js";
import { icon } from "../../shared/icons.js";
import { define } from "../../shared/util.js";
import { SsvElement } from "../element-base.js";

class SsvMedia extends SsvElement {
  static styles = [
    SsvElement.baseStyles,
    css`
      :host {
        display: flex;
        align-items: center;
        gap: 0.6em;
        overflow: hidden;
      }
      .art {
        height: 100%;
        aspect-ratio: 1;
        border-radius: 0.3em;
        object-fit: cover;
        flex: none;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
        background: rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .text {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.15em;
      }
      .title,
      .artist {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .artist {
        font-size: 0.7em;
        opacity: 0.8;
      }
      .source {
        font-size: 0.5em;
        opacity: 0.6;
      }
    `,
  ];

  watchedEntities() {
    return this.props.entity ? [this.props.entity] : [];
  }

  render() {
    const p = this.props;
    const stateObj = this.hass?.states?.[p.entity];
    if (!stateObj) {
      return html`<div class="empty">${p.entity ? t("Entidade não encontrada") : t("Escolha um reprodutor de mídia")}</div>`;
    }
    const playing = ["playing", "paused", "buffering"].includes(stateObj.state);
    if (!playing && p.hide_when_idle !== false) {
      return this.editor ? html`<div class="empty">${t("Nada tocando agora")}</div>` : html``;
    }
    const a = stateObj.attributes;
    const art = a.entity_picture;
    return html`${p.show_artwork !== false
        ? art
          ? html`<img class="art" src=${art} alt="" />`
          : html`<div class="art">${icon("music", "50%")}</div>`
        : ""}
      <div class="text">
        <div class="title">${a.media_title || (playing ? "" : t("Parado"))}</div>
        ${a.media_artist || a.media_album_name
          ? html`<div class="artist">${a.media_artist || a.media_album_name}</div>`
          : ""}
        ${p.show_source ? html`<div class="source">${entityName(this.hass, stateObj)}</div>` : ""}
      </div>`;
  }
}

define("ssv-el-media", SsvMedia);
