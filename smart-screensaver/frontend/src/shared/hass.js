// Ajudantes para conversar com o Home Assistant pelo objeto `hass` do frontend.
import { t } from "./i18n.js";

export function stateDisplay(hass, stateObj) {
  if (!stateObj) return "—";
  try {
    if (hass?.formatEntityState) return hass.formatEntityState(stateObj);
  } catch (_err) {
    /* versões antigas */
  }
  const unit = stateObj.attributes?.unit_of_measurement;
  return unit ? `${stateObj.state} ${unit}` : stateObj.state;
}

export function entityName(hass, stateObj, fallback = "") {
  if (!stateObj) return fallback;
  return stateObj.attributes?.friendly_name || stateObj.entity_id || fallback;
}

export function callService(hass, domain, service, data = {}, target) {
  if (!hass) return Promise.reject(new Error("hass indisponível"));
  return hass.callService(domain, service, data, target);
}

export function entitiesByDomain(hass, domains) {
  if (!hass?.states) return [];
  const list = Object.keys(hass.states).filter(
    (id) => !domains || domains.length === 0 || domains.includes(id.split(".")[0]),
  );
  return list.sort();
}

export function locale(hass) {
  return hass?.locale?.language || hass?.language || navigator.language || "pt-BR";
}

/** Fuso horário: "" = do navegador, "server" = do Home Assistant, ou IANA. */
export function resolveTimeZone(hass, value) {
  if (!value) return undefined;
  if (value === "server") return hass?.config?.time_zone || undefined;
  return value;
}

export const CONDITION_LABELS = {
  "clear-night": "Céu limpo",
  cloudy: "Nublado",
  exceptional: "Excepcional",
  fog: "Neblina",
  hail: "Granizo",
  lightning: "Raios",
  "lightning-rainy": "Tempestade",
  partlycloudy: "Parcialmente nublado",
  pouring: "Chuva forte",
  rainy: "Chuva",
  snowy: "Neve",
  "snowy-rainy": "Neve e chuva",
  sunny: "Ensolarado",
  windy: "Ventania",
  "windy-variant": "Vento e nuvens",
};

export const conditionLabel = (condition) => t(CONDITION_LABELS[condition] || condition || "—");

/** Mensagem legível para erros do WebSocket. */
export function errorMessage(err) {
  if (!err) return t("Erro desconhecido");
  if (typeof err === "string") return err;
  return err.message || err.error?.message || err.code || t("Erro desconhecido");
}
