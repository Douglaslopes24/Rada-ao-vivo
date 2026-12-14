// Textos da interface. O português é o idioma de origem: t("Salvar") devolve
// "Salvar" em pt e "Save" em inglês (ou o próprio texto, se faltar tradução).
import { EN } from "./i18n-en.js";

// Estado compartilhado entre o runtime e o editor: os dois pacotes definem os
// mesmos elementos (o primeiro a carregar vence), então o idioma precisa ser um só.
const state = (globalThis.__smartScreensaverI18n ||= { lang: "pt" });

export function setLanguage(language) {
  const lang = String(language || "").toLowerCase();
  state.lang = lang.startsWith("pt") || !lang ? "pt" : "en";
}

export const language = () => state.lang;

/** Traduz e substitui {marcadores}. */
export function t(text, params) {
  let out = state.lang === "pt" ? text : (EN[text] ?? text);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      out = out.replaceAll(`{${key}}`, String(value));
    }
  }
  return out;
}

export function languageFromHass(hass) {
  return hass?.locale?.language || hass?.language || navigator.language || "pt-BR";
}
