import { describe, expect, it } from "vitest";
import { resolveDeviceId } from "../src/runtime/index.js";
import { formatDate, formatTime, timeParts } from "../src/renderer/elements/clock.js";
import { setLanguage, t } from "../src/shared/i18n.js";
import { EN } from "../src/shared/i18n-en.js";

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => (data[k] = String(v)),
    removeItem: (k) => delete data[k],
    data,
  };
}

describe("identificação do navegador", () => {
  it("gera e guarda um id estável", () => {
    const storage = memoryStorage();
    const id = resolveDeviceId(storage, "");
    expect(id).toMatch(/^ssv_[a-f0-9]+$/);
    expect(resolveDeviceId(storage, "")).toBe(id);
  });

  it("aceita ?ssv_device= e ignora valores inválidos", () => {
    const storage = memoryStorage();
    expect(resolveDeviceId(storage, "?ssv_device=cozinha")).toBe("cozinha");
    expect(resolveDeviceId(storage, "")).toBe("cozinha");
    expect(resolveDeviceId(storage, "?ssv_device=../x")).toBe("cozinha");
  });

  it("adota o id do Browser Mod, se existir", () => {
    const storage = memoryStorage({ "browser_mod-browser-id": "abc.123 sala" });
    expect(resolveDeviceId(storage, "")).toBe("abc_123_sala");
  });
});

describe("relógio", () => {
  const date = new Date(Date.UTC(2026, 11, 14, 13, 5, 9));
  it("respeita o fuso horário", () => {
    expect(timeParts(date, "America/Sao_Paulo")).toEqual({ h: 10, m: 5, s: 9 });
    expect(formatTime(date, { lang: "pt-BR", hour12: false, seconds: false, timeZone: "UTC" })).toBe("13:05");
  });
  it("formata a data com inicial maiúscula", () => {
    expect(formatDate(date, { lang: "pt-BR", preset: "weekday_long", timeZone: "UTC" })).toMatch(/^Segunda-feira, 14 de dezembro/);
  });
});

describe("traduções", () => {
  it("português é o idioma de origem e o inglês é traduzido", () => {
    setLanguage("pt-BR");
    expect(t("Salvar")).toBe("Salvar");
    setLanguage("en");
    expect(t("Salvar")).toBe("Save");
    expect(t("{n} fotos", { n: 3 })).toBe("3 photos");
    expect(t("texto sem tradução")).toBe("texto sem tradução");
    setLanguage("pt");
  });

  it("marcadores {x} são preservados nas traduções", () => {
    for (const [pt, en] of Object.entries(EN)) {
      const marks = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
      expect(marks(en), pt).toBe(marks(pt));
    }
  });
});
