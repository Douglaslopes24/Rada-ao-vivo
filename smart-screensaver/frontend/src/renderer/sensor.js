// Ajudantes do elemento Sensor/Entidade: valor, cor por estado e ícone.
import { html } from "lit";
import { icon } from "../shared/icons.js";

const INACTIVE = new Set(["off", "closed", "locked", "not_home", "idle", "standby", "disarmed", "unavailable", "unknown", "none", ""]);

/** Estado "ligado/aberto/presente" (para a cor de ativo). */
export function isActive(stateObj) {
  if (!stateObj) return false;
  const state = String(stateObj.state);
  const domain = stateObj.entity_id?.split(".")[0];
  if (["unavailable", "unknown"].includes(state)) return false;
  if (domain === "climate" || domain === "water_heater") return state !== "off";
  if (domain === "media_player") return ["playing", "on", "buffering"].includes(state);
  if (domain === "lock") return state !== "locked";
  if (domain === "person" || domain === "device_tracker") return state === "home";
  if (domain === "alarm_control_panel") return state !== "disarmed";
  if (domain === "sensor" || domain === "number" || domain === "input_number") return false;
  return !INACTIVE.has(state);
}

/** Valor bruto escolhido: atributo ou estado. */
export function rawValue(stateObj, attribute) {
  if (!stateObj) return undefined;
  return attribute ? stateObj.attributes?.[attribute] : stateObj.state;
}

export function numericValue(stateObj, attribute) {
  const raw = rawValue(stateObj, attribute);
  if (raw === undefined || raw === null || raw === "" || typeof raw === "boolean") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

const set = (value) => value !== undefined && value !== null && value !== "";

/** Cor do ícone: faixas numéricas, depois estado ativo, depois a cor fixa. */
export function sensorColor(props, stateObj) {
  const n = numericValue(stateObj, props.attribute);
  if (n !== undefined) {
    if (set(props.high_above) && n > Number(props.high_above)) return props.high_color || "#ff5252";
    if (set(props.low_below) && n < Number(props.low_below)) return props.low_color || "#42a5f5";
  }
  if (props.active_color && isActive(stateObj)) return props.active_color;
  return props.icon_color || undefined;
}

/** Fração 0–1 entre o mínimo e o máximo (medidor e barra). */
export function fraction(value, min = 0, max = 100) {
  const lo = Number(min);
  const hi = Number(max);
  if (value === undefined || !Number.isFinite(lo) || !Number.isFinite(hi) || hi === lo) return 0;
  return Math.max(0, Math.min(1, (value - lo) / (hi - lo)));
}

/** Número formatado com casas decimais fixas (ou as do HA, se houver). */
export function formatNumber(value, lang, decimals) {
  const digits = set(decimals) ? Math.max(0, Math.min(6, Number(decimals))) : undefined;
  return new Intl.NumberFormat(lang, {
    minimumFractionDigits: digits ?? 0,
    maximumFractionDigits: digits ?? (Math.abs(value) >= 100 ? 0 : 1),
  }).format(value);
}

// Reserva quando os componentes de ícone do HA não estão disponíveis.
const FALLBACK = {
  temperature: "thermometer",
  humidity: "humidity",
  pressure: "pressure",
  precipitation: "precipitation",
};

/** Ícone da entidade: escolhido (mdi:...), o do HA para o estado, ou reserva. */
export function entityIcon(hass, stateObj, name, color) {
  const style = color ? `--ssv-icon-color:${color}` : "";
  if (name && customElements.get("ha-icon")) {
    return html`<ha-icon class="ent-icon" style=${style} .icon=${name}></ha-icon>`;
  }
  if (stateObj && customElements.get("ha-state-icon")) {
    return html`<ha-state-icon class="ent-icon" style=${style} .hass=${hass} .stateObj=${stateObj} .icon=${name || undefined}></ha-state-icon>`;
  }
  const fallback = FALLBACK[stateObj?.attributes?.device_class] || "entity";
  return icon(fallback, "1em", color || "currentColor");
}
