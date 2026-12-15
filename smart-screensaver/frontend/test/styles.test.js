// Relógio, ajuste à caixa, clima e sensores.
import { describe, expect, it } from "vitest";
import { createElement } from "../src/editor/catalog.js";
import { normalizeIconName, searchIcons } from "../src/editor/icon-picker.js";
import { timeInWords } from "../src/renderer/clock-words.js";
import { SEGMENTS, clockDigits, formatDate } from "../src/renderer/elements/clock.js";
import { weatherDetails, weatherIconStyle } from "../src/renderer/elements/weather.js";
import { formatNumber, fraction, isActive, sensorColor } from "../src/renderer/sensor.js";
import { artName } from "../src/renderer/weather-art.js";
import { autoFit, fitSupported, nextFitSize } from "../src/shared/fit.js";

const state = (entity_id, value, attributes = {}) => ({ entity_id, state: value, attributes });

describe("hora por extenso", () => {
  it("português", () => {
    expect(timeInWords(15, 15, "pt-BR")).toBe("Três e quinze");
    expect(timeInWords(14, 30, "pt")).toBe("Duas e meia");
    expect(timeInWords(13, 0, "pt")).toBe("Uma hora");
    expect(timeInWords(15, 0, "pt")).toBe("Três horas");
    expect(timeInWords(12, 0, "pt")).toBe("Meio-dia");
    expect(timeInWords(0, 10, "pt")).toBe("Meia-noite e dez");
    expect(timeInWords(15, 40, "pt")).toBe("Vinte para as quatro");
    expect(timeInWords(0, 50, "pt")).toBe("Dez para a uma");
    expect(timeInWords(11, 55, "pt")).toBe("Cinco para o meio-dia");
    expect(timeInWords(23, 45, "pt")).toBe("Quinze para a meia-noite");
    expect(timeInWords(14, 47, "pt")).toBe("Duas e quarenta e sete");
  });

  it("inglês", () => {
    expect(timeInWords(15, 15, "en")).toBe("Quarter past three");
    expect(timeInWords(15, 30, "en")).toBe("Half past three");
    expect(timeInWords(15, 45, "en")).toBe("Quarter to four");
    expect(timeInWords(15, 0, "en")).toBe("Three o'clock");
    expect(timeInWords(0, 0, "en")).toBe("Midnight");
    expect(timeInWords(11, 35, "en")).toBe("Twenty-five to noon");
    expect(timeInWords(9, 7, "en")).toBe("Seven past nine");
  });
});

describe("relógio digital", () => {
  const date = new Date("2026-12-14T08:05:09Z");
  it("formatos 24/12 horas", () => {
    expect(clockDigits(date, { timeZone: "UTC" })).toEqual({ hh: "08", mm: "05", ss: "09", ampm: "" });
    expect(clockDigits(date, { timeZone: "UTC", leadingZero: false }).hh).toBe("8");
    expect(clockDigits(new Date("2026-12-14T20:05:00Z"), { timeZone: "UTC", format: "12h" })).toMatchObject({ hh: "8", ampm: "PM" });
    expect(clockDigits(new Date("2026-12-14T00:30:00Z"), { timeZone: "UTC", format: "12h_plain" })).toMatchObject({ hh: "12", ampm: "" });
  });

  it("novos formatos de data", () => {
    expect(formatDate(date, { lang: "pt-BR", preset: "iso", timeZone: "UTC" })).toBe("2026-12-14");
    expect(formatDate(date, { lang: "pt-BR", preset: "month_year", timeZone: "UTC" })).toMatch(/^Dezembro de 2026$/);
    expect(formatDate(date, { lang: "pt-BR", preset: "day_month_long", timeZone: "UTC" })).toBe("14 de dezembro");
  });

  it("LED acende os segmentos certos", () => {
    expect(SEGMENTS[8]).toBe("abcdefg");
    expect(SEGMENTS[1]).toBe("bc");
    expect(Object.keys(SEGMENTS)).toHaveLength(10);
  });
});

describe("ajuste à caixa", () => {
  it("liga só quando pedido, nos tipos que aceitam", () => {
    // Elementos antigos (sem a opção) mantêm o visual.
    expect(autoFit({ type: "clock", props: { style: "digital" } })).toBe(false);
    expect(autoFit({ type: "clock", props: { style: "flip" }, style: { auto_fit: true } })).toBe(true);
    expect(autoFit({ type: "clock", props: { style: "flip" }, style: { auto_fit: false } })).toBe(false);
    expect(fitSupported({ type: "clock", props: { style: "analog" } })).toBe(false);
    expect(autoFit({ type: "clock", props: { style: "ring" }, style: { auto_fit: true } })).toBe(false);
    expect(autoFit({ type: "weather", props: {}, style: { auto_fit: true } })).toBe(true);
    expect(autoFit({ type: "entity", props: { layout: "gauge" }, style: { auto_fit: true } })).toBe(true);
    expect(autoFit({ type: "text", props: {}, style: { auto_fit: true } })).toBe(true);
    expect(fitSupported({ type: "text", props: { scroll: true } })).toBe(false);
    expect(autoFit({ type: "camera", props: {}, style: { auto_fit: true } })).toBe(false);
  });

  it("elementos novos de relógio, clima e sensor já nascem ajustados", () => {
    const layout = { width: 1280, height: 800 };
    for (const type of ["clock", "weather", "entity"]) expect(autoFit(createElement(type, undefined, null, layout))).toBe(true);
    expect(autoFit(createElement("text", undefined, null, layout))).toBe(false);
  });

  it("calcula a próxima fonte", () => {
    // Conteúdo de 200×50 com fonte 40 numa caixa de 400×200: limitado pela largura.
    expect(nextFitSize(40, 200, 50, 400, 200)).toBe(80);
    // Limitado pela altura.
    expect(nextFitSize(40, 100, 50, 400, 100)).toBe(80);
    // Já cabe: nada a fazer.
    expect(nextFitSize(80, 400, 100, 400, 200)).toBeUndefined();
    // Só a altura conta (barra).
    expect(nextFitSize(20, null, 40, 300, 70)).toBe(35);
    // Limites.
    expect(nextFitSize(10, 1000, 1000, 10, 10)).toBe(4);
    expect(nextFitSize(40, 0, 50, 400, 200)).toBeUndefined();
  });
});

describe("clima", () => {
  it("mantém o visual de layouts antigos", () => {
    expect(weatherIconStyle({})).toBe("colored");
    expect(weatherIconStyle({ colored_icons: false })).toBe("mono");
    expect(weatherIconStyle({ icon_style: "animated", colored_icons: false })).toBe("animated");
    expect(weatherDetails({ show_details: true })).toEqual(["humidity", "wind"]);
    expect(weatherDetails({})).toEqual([]);
    expect(weatherDetails({ details: ["uv"], show_details: true })).toEqual(["uv"]);
  });

  it("ilustração de noite e reserva", () => {
    expect(artName("sunny", true)).toBe("clear-night");
    expect(artName("partlycloudy", true)).toBe("partlycloudy-night");
    expect(artName("rainy", true)).toBe("rainy");
    expect(artName("desconhecida", false)).toBe("cloudy");
  });
});

describe("sensores", () => {
  it("estado ativo por domínio", () => {
    expect(isActive(state("binary_sensor.porta", "on"))).toBe(true);
    expect(isActive(state("binary_sensor.porta", "off"))).toBe(false);
    expect(isActive(state("lock.frente", "unlocked"))).toBe(true);
    expect(isActive(state("lock.frente", "locked"))).toBe(false);
    expect(isActive(state("person.ana", "home"))).toBe(true);
    expect(isActive(state("person.ana", "not_home"))).toBe(false);
    expect(isActive(state("cover.garagem", "open"))).toBe(true);
    expect(isActive(state("sensor.temp", "24"))).toBe(false);
    expect(isActive(state("light.sala", "unavailable"))).toBe(false);
  });

  it("cor por faixa de valor e por estado", () => {
    const temp = state("sensor.temp", "31");
    expect(sensorColor({ high_above: 30, high_color: "#f00", icon_color: "#fff" }, temp)).toBe("#f00");
    expect(sensorColor({ high_above: 32, icon_color: "#fff" }, temp)).toBe("#fff");
    expect(sensorColor({ low_below: 40 }, temp)).toBe("#42a5f5");
    expect(sensorColor({ high_above: "" }, temp)).toBeUndefined();
    expect(sensorColor({ active_color: "#ffb74d" }, state("binary_sensor.porta", "on"))).toBe("#ffb74d");
    expect(sensorColor({ active_color: "#ffb74d", icon_color: "#ccc" }, state("binary_sensor.porta", "off"))).toBe("#ccc");
    // Atributo em vez do estado.
    expect(sensorColor({ attribute: "t", high_above: 20, high_color: "#f00" }, state("climate.sala", "heat", { t: 25 }))).toBe("#f00");
  });

  it("medidor e números", () => {
    expect(fraction(50, 0, 100)).toBe(0.5);
    expect(fraction(150, 0, 100)).toBe(1);
    expect(fraction(-5, 0, 100)).toBe(0);
    expect(fraction(undefined, 0, 100)).toBe(0);
    expect(fraction(1500, 0, 3000)).toBe(0.5);
    expect(formatNumber(24.56, "pt-BR")).toBe("24,6");
    expect(formatNumber(1350, "pt-BR")).toBe("1.350");
    expect(formatNumber(24.5, "pt-BR", 2)).toBe("24,50");
  });
});

describe("seletor de ícones", () => {
  it("busca em português e em inglês", () => {
    expect(searchIcons("porta")).toEqual(expect.arrayContaining(["door", "door-open", "gate"]));
    expect(searchIcons("temperatura")).toContain("thermometer");
    expect(searchIcons("washing")).toContain("washing-machine");
    expect(searchIcons("lavar")).toContain("washing-machine");
    expect(searchIcons("").length).toBeGreaterThan(150);
    expect(searchIcons("xyzzy")).toEqual([]);
  });

  it("completa o prefixo mdi:", () => {
    expect(normalizeIconName("door")).toBe("mdi:door");
    expect(normalizeIconName("mdi:door")).toBe("mdi:door");
    expect(normalizeIconName("  ")).toBe("");
  });
});
