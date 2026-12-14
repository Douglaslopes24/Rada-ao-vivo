// Base dos elementos desenhados no palco.
import { LitElement, css } from "lit";

export class SsvElement extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    editor: { type: Boolean },
  };

  static baseStyles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }
    .empty {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      font: 500 16px system-ui, sans-serif;
      color: rgba(255, 255, 255, 0.75);
      background: repeating-linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.06) 0 10px,
        rgba(255, 255, 255, 0.12) 10px 20px
      );
      border: 1px dashed rgba(255, 255, 255, 0.4);
      border-radius: 8px;
      text-align: center;
      padding: 8px;
      box-sizing: border-box;
      text-shadow: none;
    }
  `;

  get props() {
    return this.config?.props || {};
  }

  get styleConfig() {
    return this.config?.style || {};
  }

  /** Entidades que, ao mudar, exigem redesenho. */
  watchedEntities() {
    return [];
  }

  /** Evita redesenhar a cada mudança de estado irrelevante do Home Assistant. */
  shouldUpdate(changed) {
    if (changed.size === 1 && changed.has("hass")) {
      const old = changed.get("hass");
      if (!old || !this.hass) return true;
      return this.watchedEntities().some((id) => old.states?.[id] !== this.hass.states?.[id]);
    }
    return true;
  }
}
