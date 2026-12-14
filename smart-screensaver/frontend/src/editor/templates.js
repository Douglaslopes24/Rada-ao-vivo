// Modelos prontos para começar uma tela nova.
import { entitiesByDomain } from "../shared/hass.js";
import { uid } from "../shared/util.js";
import { createElement } from "./catalog.js";

const base = (name) => ({
  id: uid("lay_"),
  name,
  width: 1280,
  height: 800,
  fit: "contain",
  background: { type: "color", color: "#000000" },
  elements: [],
});

function place(el, geometry, extra = {}) {
  return {
    ...el,
    ...geometry,
    style: { ...el.style, ...(extra.style || {}) },
    props: { ...el.props, ...(extra.props || {}) },
    animation: { ...el.animation, ...(extra.animation || {}) },
    name: extra.name || el.name,
  };
}

export const TEMPLATES = [
  {
    id: "blank",
    label: "Em branco",
    description: "Fundo preto, sem elementos",
    build: (hass, name) => base(name),
  },
  {
    id: "clock_weather",
    label: "Relógio e clima",
    description: "Hora grande, data e previsão sobre um gradiente",
    build: (hass, name) => {
      const layout = base(name);
      layout.background = {
        type: "gradient",
        color: "#0b1020",
        gradient: { from: "#0f2027", via: "#203a43", to: "#2c5364", angle: 135 },
      };
      const clock = place(createElement("clock", hass, null, layout), { x: 80, y: 430, w: 680, h: 220 }, {
        name: "Hora",
        style: { font_size: 170, font_weight: 200 },
        props: { show_date: false },
      });
      const date = place(createElement("clock", hass, null, layout), { x: 88, y: 650, w: 720, h: 70 }, {
        name: "Data",
        style: { font_size: 36, font_weight: 400, color: "#ffffffcc" },
        props: { style: "date", date_format: "weekday_long" },
        animation: { delay: 250 },
      });
      const elements = [clock, date];
      if (entitiesByDomain(hass, ["weather"]).length) {
        elements.push(
          place(createElement("weather", hass, null, layout), { x: 820, y: 470, w: 380, h: 250 }, {
            style: { text_align: "right", font_size: 72 },
            animation: { delay: 500 },
          }),
        );
      }
      layout.elements = elements;
      return layout;
    },
  },
  {
    id: "photo_frame",
    label: "Porta-retratos",
    description: "Fotos em tela cheia com relógio discreto",
    build: (hass, name) => {
      const layout = base(name);
      layout.fit = "cover";
      layout.background = {
        type: "slideshow",
        color: "#000000",
        slideshow: { source: "media", media_ids: [], interval: 20, transition: "kenburns", shuffle: true },
        dim: 0.15,
      };
      const panel = place(createElement("shape", hass, null, layout), { x: 40, y: 640, w: 420, h: 120 }, {
        name: "Painel de vidro",
        props: { fill: "#00000066" },
        style: { radius: 22, backdrop_blur: 14 },
      });
      const clock = place(createElement("clock", hass, null, layout), { x: 64, y: 650, w: 380, h: 100 }, {
        style: { font_size: 76, font_weight: 300 },
        props: { show_date: true, date_format: "day_month" },
      });
      layout.elements = [panel, clock];
      return layout;
    },
  },
  {
    id: "camera_wall",
    label: "Câmeras",
    description: "Até quatro câmeras com a hora no topo",
    build: (hass, name) => {
      const layout = base(name);
      layout.background = { type: "color", color: "#05070a" };
      const cameras = entitiesByDomain(hass, ["camera"]).slice(0, 4);
      const list = cameras.length ? cameras : [""];
      const cols = list.length > 1 ? 2 : 1;
      const rows = Math.ceil(list.length / cols);
      const top = 110;
      const gap = 16;
      const w = (1280 - 48 - gap * (cols - 1)) / cols;
      const h = (800 - top - 24 - gap * (rows - 1)) / rows;
      const elements = list.map((entity, i) =>
        place(
          createElement("camera", hass, null, layout),
          {
            x: Math.round(24 + (i % cols) * (w + gap)),
            y: Math.round(top + Math.floor(i / cols) * (h + gap)),
            w: Math.round(w),
            h: Math.round(h),
          },
          { props: { entity, mode: "snapshot", refresh: 5 }, animation: { delay: i * 120 } },
        ),
      );
      elements.unshift(
        place(createElement("clock", hass, null, layout), { x: 24, y: 16, w: 600, h: 80 }, {
          style: { font_size: 64, font_weight: 300 },
          props: { show_date: false },
        }),
      );
      layout.elements = elements;
      return layout;
    },
  },
  {
    id: "night",
    label: "Noturno",
    description: "Relógio analógico suave, ideal para a madrugada",
    build: (hass, name) => {
      const layout = base(name);
      layout.background = { type: "color", color: "#000000" };
      const clock = place(createElement("clock", hass, null, layout), { x: 465, y: 225, w: 350, h: 350 }, {
        style: { color: "#8a6d4a", shadow: false },
        props: { style: "analog", show_seconds: false, show_numbers: false, accent: "#8a6d4a" },
        animation: { type: "float" },
      });
      layout.elements = [clock];
      return layout;
    },
  },
];
