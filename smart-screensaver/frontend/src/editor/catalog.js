// Catálogo dos elementos: valores iniciais e campos do inspetor.
import { weatherDetails, weatherIconStyle } from "../renderer/elements/weather.js";
import { entitiesByDomain } from "../shared/hass.js";
import { uid } from "../shared/util.js";

const p = (key) => `props.${key}`;

// Tipos de relógio que mostram dígitos (formato 12/24 h).
const DIGITS = ["digital", "flip", "led", "ring"];

const TIMEZONES = [
  ["", "Do tablet"],
  ["server", "Do Home Assistant"],
  ["America/Sao_Paulo", "São Paulo"],
  ["America/Manaus", "Manaus"],
  ["America/Noronha", "Fernando de Noronha"],
  ["Europe/Lisbon", "Lisboa"],
  ["America/New_York", "Nova York"],
  ["Europe/London", "Londres"],
  ["Europe/Paris", "Paris"],
  ["Asia/Tokyo", "Tóquio"],
  ["UTC", "UTC"],
];

export const SOURCE_FIELDS = (prefix) => [
  {
    key: `${prefix}source`,
    label: "Origem das fotos",
    type: "select",
    options: [
      ["media", "Biblioteca do Smart Screensaver"],
      ["folder", "Pasta do Media Source (Mídia do HA)"],
      ["urls", "Lista de endereços (URLs)"],
    ],
  },
  {
    key: `${prefix}media_ids`,
    label: "Fotos da biblioteca",
    type: "media-list",
    when: (get) => (get(`${prefix}source`) || "media") === "media",
  },
  {
    key: `${prefix}folder`,
    label: "Pasta",
    type: "text",
    placeholder: "media-source://media_source/local/fotos",
    help: "Coloque as fotos em /media/fotos e use media-source://media_source/local/fotos",
    when: (get) => get(`${prefix}source`) === "folder",
  },
  {
    key: `${prefix}urls`,
    label: "Endereços (um por linha)",
    type: "lines",
    when: (get) => get(`${prefix}source`) === "urls",
  },
  { key: `${prefix}interval`, label: "Trocar a cada (s)", type: "number", min: 3, max: 3600 },
  {
    key: `${prefix}transition`,
    label: "Transição",
    type: "select",
    options: [
      ["fade", "Esmaecer"],
      ["slide", "Deslizar"],
      ["kenburns", "Ken Burns (zoom lento)"],
      ["none", "Nenhuma"],
    ],
  },
  { key: `${prefix}shuffle`, label: "Ordem aleatória", type: "boolean" },
];

export const CATALOG = {
  clock: {
    label: "Relógio",
    icon: "clock",
    text: true,
    size: [560, 190],
    style: { font_size: 140, font_weight: 300, shadow: true, auto_fit: true },
    props: {
      style: "digital",
      format: "24h",
      show_seconds: false,
      show_date: false,
      date_format: "weekday_long",
      timezone: "",
    },
    fields: [
      {
        key: p("style"),
        label: "Tipo",
        type: "select",
        options: [
          ["digital", "Digital"],
          ["flip", "Flip (cartões)"],
          ["led", "LED (7 segmentos)"],
          ["words", "Por extenso"],
          ["analog", "Analógico"],
          ["ring", "Anéis"],
          ["date", "Somente data"],
        ],
      },
      {
        key: p("face"),
        label: "Mostrador",
        type: "select",
        options: [
          ["classic", "Clássico (marcas)"],
          ["minimal", "Minimalista"],
          ["numbers", "Números"],
          ["roman", "Algarismos romanos"],
          ["dots", "Pontos"],
        ],
        when: (get) => get(p("style")) === "analog",
      },
      {
        key: p("format"),
        label: "Formato",
        type: "select",
        options: [
          ["24h", "24 horas"],
          ["12h", "12 horas (AM/PM)"],
          ["12h_plain", "12 horas (sem AM/PM)"],
        ],
        when: (get) => DIGITS.includes(get(p("style")) || "digital"),
      },
      {
        key: p("leading_zero"),
        label: "Zero à esquerda (08:05)",
        type: "boolean",
        default: true,
        when: (get) => DIGITS.includes(get(p("style")) || "digital") && (get(p("format")) || "24h") === "24h",
      },
      {
        key: p("blink"),
        label: "Dois-pontos piscando",
        type: "boolean",
        when: (get) => ["digital", "flip", "led"].includes(get(p("style")) || "digital"),
      },
      {
        key: p("show_seconds"),
        label: "Mostrar segundos",
        type: "boolean",
        when: (get) => !["date", "words"].includes(get(p("style"))),
      },
      {
        key: p("show_date"),
        label: "Mostrar a data",
        type: "boolean",
        when: (get) => ["digital", "flip", "led", "words", "ring"].includes(get(p("style")) || "digital"),
      },
      {
        key: p("date_position"),
        label: "Posição da data",
        type: "segmented",
        options: [
          ["below", "Abaixo"],
          ["above", "Acima"],
        ],
        when: (get) => ["digital", "flip", "led"].includes(get(p("style")) || "digital") && get(p("show_date")),
      },
      {
        key: p("date_format"),
        label: "Formato da data",
        type: "select",
        options: [
          ["weekday_long", "Segunda-feira, 14 de dezembro"],
          ["full", "Segunda-feira, 14 de dezembro de 2026"],
          ["weekday_short", "Seg., 14 de dez."],
          ["weekday_numeric", "Seg., 14/12"],
          ["long", "14 de dezembro de 2026"],
          ["day_month_long", "14 de dezembro"],
          ["day_month", "14 de dez."],
          ["month_year", "Dezembro de 2026"],
          ["short", "14/12/2026"],
          ["iso", "2026-12-14"],
          ["weekday", "Segunda-feira"],
        ],
        when: (get) => get(p("style")) === "date" || get(p("show_date")),
      },
      { key: p("timezone"), label: "Fuso horário", type: "select", options: TIMEZONES },
      { key: p("card_color"), label: "Cor dos cartões", type: "color", when: (get) => get(p("style")) === "flip" },
      { key: p("glow"), label: "Brilho (efeito neon)", type: "boolean", default: true, when: (get) => get(p("style")) === "led" },
      { key: p("face_color"), label: "Cor do mostrador", type: "color", when: (get) => get(p("style")) === "analog" },
      { key: p("ring_hours"), label: "Cor do anel das horas", type: "color", when: (get) => get(p("style")) === "ring" },
      { key: p("ring_minutes"), label: "Cor do anel dos minutos", type: "color", when: (get) => get(p("style")) === "ring" },
      {
        key: p("accent"),
        label: "Cor dos segundos",
        type: "color",
        when: (get) => ["analog", "ring"].includes(get(p("style"))),
      },
      {
        key: p("show_numbers"),
        label: "Números (12, 3, 6, 9)",
        type: "boolean",
        when: (get) => get(p("style")) === "analog" && (get(p("face")) || "classic") === "classic",
      },
      {
        key: p("minute_ticks"),
        label: "Marcas de minuto",
        type: "boolean",
        when: (get) => get(p("style")) === "analog" && (get(p("face")) || "classic") === "classic",
      },
    ],
  },
  text: {
    label: "Texto",
    icon: "text",
    text: true,
    size: [600, 120],
    style: { font_size: 48, font_weight: 400, shadow: true },
    props: { text: "Bem-vindo!" },
    fields: [
      {
        key: p("text"),
        label: "Texto",
        type: "textarea",
        help: "Aceita templates do Home Assistant, ex.: {{ states('sensor.temperatura') }} °C",
      },
      { key: p("scroll"), label: "Rolar como letreiro", type: "boolean" },
      { key: p("scroll_seconds"), label: "Duração de uma volta (s)", type: "number", min: 4, max: 600, when: (get) => get(p("scroll")) },
    ],
  },
  weather: {
    label: "Clima",
    icon: "partlycloudy",
    text: true,
    size: [420, 240],
    style: { font_size: 72, font_weight: 300, shadow: true, auto_fit: true },
    props: {
      entity: (hass) => entitiesByDomain(hass, ["weather"])[0] || "",
      icon_style: "animated",
      layout: "row",
      show_icon: true,
      show_condition: true,
      show_range: false,
      details: [],
      show_forecast: true,
      forecast_type: "daily",
      days: 4,
    },
    fields: [
      { key: p("entity"), label: "Entidade de clima", type: "entity", domains: ["weather"] },
      {
        key: p("icon_style"),
        label: "Estilo dos ícones",
        type: "select",
        options: [
          ["animated", "Ilustrados e animados"],
          ["illustrated", "Ilustrados (parados)"],
          ["colored", "Linhas coloridas"],
          ["mono", "Linhas na cor do texto"],
        ],
        get: (get) => weatherIconStyle(get("props")),
      },
      {
        key: p("layout"),
        label: "Disposição",
        type: "segmented",
        options: [
          ["row", "Ícone ao lado"],
          ["column", "Ícone em cima"],
        ],
      },
      { key: p("show_icon"), label: "Ícone", type: "boolean", default: true },
      { key: p("show_condition"), label: "Condição (ensolarado, chuva...)", type: "boolean", default: true },
      { key: p("show_range"), label: "Máxima e mínima de hoje", type: "boolean" },
      {
        key: p("details"),
        label: "Detalhes",
        type: "chips",
        options: [
          ["feels_like", "Sensação térmica"],
          ["humidity", "Umidade"],
          ["wind", "Vento"],
          ["precipitation", "Chance de chuva"],
          ["pressure", "Pressão"],
          ["uv", "Índice UV"],
          ["visibility", "Visibilidade"],
        ],
        get: (get) => weatherDetails(get("props")),
      },
      { key: p("show_forecast"), label: "Previsão", type: "boolean" },
      {
        key: p("forecast_type"),
        label: "Tipo de previsão",
        type: "select",
        options: [
          ["daily", "Diária"],
          ["hourly", "Por hora"],
          ["twice_daily", "Dia e noite"],
        ],
        when: (get) => get(p("show_forecast")),
      },
      { key: p("days"), label: "Itens da previsão", type: "number", min: 1, max: 10, when: (get) => get(p("show_forecast")) },
      { key: p("forecast_precip"), label: "Chance de chuva na previsão", type: "boolean", when: (get) => get(p("show_forecast")) },
    ],
  },
  camera: {
    label: "Câmera",
    icon: "camera",
    size: [480, 270],
    style: { radius: 16, font_size: 32 },
    props: {
      entity: (hass) => entitiesByDomain(hass, ["camera"])[0] || "",
      mode: "snapshot",
      refresh: 5,
      fit: "cover",
      show_name: true,
    },
    fields: [
      { key: p("entity"), label: "Câmera", type: "entity", domains: ["camera"] },
      {
        key: p("mode"),
        label: "Exibição",
        type: "select",
        options: [
          ["snapshot", "Imagem atualizada (leve)"],
          ["mjpeg", "Vídeo MJPEG"],
          ["live", "Ao vivo (HLS/WebRTC, se disponível)"],
        ],
      },
      { key: p("refresh"), label: "Atualizar a cada (s)", type: "number", min: 1, max: 600, when: (get) => (get(p("mode")) || "snapshot") === "snapshot" },
      { key: p("fit"), label: "Enquadramento", type: "select", options: [["cover", "Preencher"], ["contain", "Mostrar inteira"]] },
      { key: p("show_name"), label: "Mostrar nome", type: "boolean" },
      { key: p("name"), label: "Nome personalizado", type: "text", when: (get) => get(p("show_name")) },
    ],
  },
  photos: {
    label: "Fotos",
    icon: "photos",
    size: [520, 380],
    style: { radius: 18, box_shadow: true },
    props: { source: "media", media_ids: [], interval: 15, transition: "fade", shuffle: true, fit: "cover" },
    fields: [
      ...SOURCE_FIELDS("props."),
      { key: p("fit"), label: "Enquadramento", type: "select", options: [["cover", "Preencher"], ["contain", "Mostrar inteira"]] },
    ],
  },
  image: {
    label: "Imagem",
    icon: "image",
    size: [320, 320],
    style: { radius: 0 },
    props: { src: "", fit: "contain" },
    fields: [
      { key: p("src"), label: "Imagem", type: "media" },
      { key: p("fit"), label: "Enquadramento", type: "select", options: [["contain", "Mostrar inteira"], ["cover", "Preencher"]] },
    ],
  },
  entity: {
    label: "Sensor / entidade",
    icon: "sensor",
    text: true,
    size: [380, 110],
    style: { font_size: 48, font_weight: 400, shadow: true, auto_fit: true },
    props: {
      entity: (hass) => entitiesByDomain(hass, ["sensor"]).find((id) => hass.states[id]?.attributes?.device_class === "temperature") || "",
      layout: "row",
      show_icon: true,
      show_name: true,
      show_state: true,
    },
    fields: [
      { key: p("entity"), label: "Entidade", type: "entity" },
      {
        key: p("layout"),
        label: "Disposição",
        type: "select",
        options: [
          ["row", "Em linha (ícone, nome e valor)"],
          ["column", "Em coluna (ícone em cima)"],
          ["icon", "Só o ícone"],
          ["gauge", "Medidor"],
          ["bar", "Barra"],
        ],
      },
      { key: p("icon"), label: "Ícone", type: "icon", help: "Vazio = ícone do Home Assistant, que muda com o estado (porta aberta/fechada...)" },
      { key: p("name"), label: "Nome personalizado", type: "text" },
      { key: p("show_icon"), label: "Mostrar ícone", type: "boolean", default: true, when: (get) => get(p("layout")) !== "icon" },
      { key: p("show_name"), label: "Mostrar nome", type: "boolean", default: (get) => get(p("layout")) !== "icon" },
      { key: p("show_state"), label: "Mostrar valor", type: "boolean", default: (get) => get(p("layout")) !== "icon", when: (get) => !["gauge", "bar"].includes(get(p("layout"))) },
      { key: p("min"), label: "Mínimo", type: "number", placeholder: "0", when: (get) => ["gauge", "bar"].includes(get(p("layout"))) },
      { key: p("max"), label: "Máximo", type: "number", placeholder: "100", when: (get) => ["gauge", "bar"].includes(get(p("layout"))) },
      { key: p("attribute"), label: "Mostrar atributo (opcional)", type: "text", placeholder: "temperature" },
      { key: p("suffix"), label: "Sufixo do atributo", type: "text", when: (get) => get(p("attribute")) },
      { key: p("decimals"), label: "Casas decimais", type: "number", min: 0, max: 6 },
      { key: p("unit"), label: "Unidade (substitui a do sensor)", type: "text", placeholder: "°C" },
    ],
    extra: [
      {
        title: "Cores",
        fields: [
          { key: p("icon_color"), label: "Cor do ícone", type: "color" },
          { key: p("active_color"), label: "Cor quando ligado / aberto / em casa", type: "color" },
          { key: p("high_above"), label: "Valor acima de", type: "number", step: "any" },
          { key: p("high_color"), label: "Cor acima do limite", type: "color", when: (get) => get(p("high_above")) !== undefined },
          { key: p("low_below"), label: "Valor abaixo de", type: "number", step: "any" },
          { key: p("low_color"), label: "Cor abaixo do limite", type: "color", when: (get) => get(p("low_below")) !== undefined },
          { key: p("bar_color"), label: "Cor do medidor/barra", type: "color", when: (get) => ["gauge", "bar"].includes(get(p("layout"))) },
          { key: p("color_value"), label: "Pintar o valor com a mesma cor", type: "boolean" },
        ],
      },
    ],
  },
  media: {
    label: "Tocando agora",
    icon: "music",
    text: true,
    size: [560, 120],
    style: { font_size: 32, font_weight: 500, shadow: true },
    props: {
      entity: (hass) => entitiesByDomain(hass, ["media_player"])[0] || "",
      show_artwork: true,
      hide_when_idle: true,
      show_source: false,
    },
    fields: [
      { key: p("entity"), label: "Reprodutor", type: "entity", domains: ["media_player"] },
      { key: p("show_artwork"), label: "Capa", type: "boolean" },
      { key: p("show_source"), label: "Nome do reprodutor", type: "boolean" },
      { key: p("hide_when_idle"), label: "Esconder quando nada estiver tocando", type: "boolean" },
    ],
  },
  calendar: {
    label: "Agenda",
    icon: "calendar",
    text: true,
    size: [520, 260],
    style: { font_size: 28, shadow: true },
    props: {
      entities: (hass) => entitiesByDomain(hass, ["calendar"]).slice(0, 1),
      days: 3,
      max_events: 5,
      title: "Próximos eventos",
    },
    fields: [
      { key: p("entities"), label: "Calendários", type: "entities", domains: ["calendar"] },
      { key: p("title"), label: "Título", type: "text" },
      { key: p("days"), label: "Dias à frente", type: "number", min: 1, max: 31 },
      { key: p("max_events"), label: "Máximo de eventos", type: "number", min: 1, max: 20 },
    ],
  },
  shape: {
    label: "Forma",
    icon: "shape",
    size: [400, 240],
    style: { radius: 24, backdrop_blur: 12 },
    props: { kind: "rect", fill: "#00000055" },
    fields: [
      { key: p("kind"), label: "Forma", type: "select", options: [["rect", "Retângulo"], ["circle", "Círculo"]] },
      { key: p("fill"), label: "Cor", type: "color" },
      { key: p("gradient_to"), label: "Gradiente até (opcional)", type: "color" },
      { key: p("gradient_angle"), label: "Ângulo do gradiente", type: "number", min: 0, max: 360, when: (get) => get(p("gradient_to")) },
    ],
  },
  iframe: {
    label: "Página web",
    icon: "web",
    size: [560, 360],
    style: { radius: 12 },
    props: { url: "", refresh_minutes: 0, interactive: false },
    fields: [
      { key: p("url"), label: "Endereço", type: "text", placeholder: "https://..." },
      { key: p("refresh_minutes"), label: "Recarregar a cada (min, 0 = nunca)", type: "number", min: 0, max: 1440 },
      { key: p("interactive"), label: "Permitir toque dentro da página", type: "boolean" },
    ],
  },
};

export const TEXT_FIELDS = [
  { key: "style.font_family", label: "Fonte", type: "font" },
  { key: "style.font_size", label: "Tamanho", type: "number", min: 6, max: 2000 },
  {
    key: "style.font_weight",
    label: "Peso",
    type: "select",
    options: [
      [100, "Fino (100)"],
      [200, "Extraleve (200)"],
      [300, "Leve (300)"],
      [400, "Normal (400)"],
      [500, "Médio (500)"],
      [600, "Seminegrito (600)"],
      [700, "Negrito (700)"],
      [900, "Black (900)"],
    ],
  },
  { key: "style.color", label: "Cor", type: "color" },
  {
    key: "style.text_align",
    label: "Alinhamento",
    type: "segmented",
    options: [
      ["left", "Esquerda"],
      ["center", "Centro"],
      ["right", "Direita"],
    ],
  },
  {
    key: "style.v_align",
    label: "Vertical",
    type: "segmented",
    options: [
      ["top", "Topo"],
      ["center", "Meio"],
      ["bottom", "Base"],
    ],
  },
  { key: "style.shadow", label: "Sombra no texto", type: "boolean" },
  { key: "style.uppercase", label: "Maiúsculas", type: "boolean" },
  { key: "style.italic", label: "Itálico", type: "boolean" },
  { key: "style.letter_spacing", label: "Espaçamento entre letras (px)", type: "number", min: -20, max: 100, step: 0.5 },
  { key: "style.line_height", label: "Altura da linha", type: "number", min: 0.6, max: 3, step: 0.05 },
];

export const BOX_FIELDS = [
  { key: "style.background", label: "Fundo do elemento", type: "color" },
  { key: "style.radius", label: "Cantos arredondados", type: "number", min: 0, max: 1000 },
  { key: "style.padding", label: "Margem interna", type: "number", min: 0, max: 400 },
  { key: "style.border_width", label: "Borda (px)", type: "number", min: 0, max: 40 },
  { key: "style.border_color", label: "Cor da borda", type: "color", when: (get) => get("style.border_width") },
  { key: "style.backdrop_blur", label: "Desfoque do que está atrás (vidro)", type: "number", min: 0, max: 60 },
  { key: "style.box_shadow", label: "Sombra da caixa", type: "boolean" },
];

export const ANIMATION_FIELDS = [
  {
    key: "animation.type",
    label: "Animação de entrada",
    type: "select",
    options: [
      ["none", "Nenhuma"],
      ["fade", "Esmaecer"],
      ["slide_up", "Subir"],
      ["slide_left", "Entrar pela direita"],
      ["zoom", "Zoom"],
      ["float", "Flutuar (contínuo)"],
    ],
  },
  { key: "animation.delay", label: "Atraso (ms)", type: "number", min: 0, max: 10000, step: 50, when: (get) => !["none", "float", undefined, ""].includes(get("animation.type")) },
  { key: "animation.duration", label: "Duração (ms)", type: "number", min: 100, max: 10000, step: 50, when: (get) => !["none", "float", undefined, ""].includes(get("animation.type")) },
];

export const TAP_FIELDS = [
  {
    key: "tap_action.action",
    label: "Ao tocar neste elemento",
    type: "select",
    options: [
      ["default", "Padrão (sair do descanso)"],
      ["none", "Nada (não sai do descanso)"],
      ["dismiss", "Sair do descanso com um toque"],
      ["navigate", "Sair e abrir uma página"],
      ["toggle", "Alternar uma entidade"],
      ["call_service", "Chamar um serviço"],
    ],
  },
  { key: "tap_action.navigation_path", label: "Página", type: "path", when: (get) => get("tap_action.action") === "navigate" },
  { key: "tap_action.entity_id", label: "Entidade", type: "entity", when: (get) => get("tap_action.action") === "toggle" },
  { key: "tap_action.service", label: "Serviço (domínio.serviço)", type: "text", placeholder: "light.turn_on", when: (get) => get("tap_action.action") === "call_service" },
  { key: "tap_action.data", label: "Dados (JSON)", type: "json", when: (get) => get("tap_action.action") === "call_service" },
];

/** Cria um elemento novo do tipo pedido, centralizado em (cx, cy). */
export function createElement(type, hass, center, layout) {
  const def = CATALOG[type];
  const [w, h] = def.size;
  const props = {};
  for (const [key, value] of Object.entries(def.props)) {
    props[key] = typeof value === "function" ? value(hass) : structuredClone(value);
  }
  const cx = center?.x ?? layout.width / 2;
  const cy = center?.y ?? layout.height / 2;
  return {
    id: uid("el_"),
    type,
    name: "",
    x: Math.round(Math.max(0, Math.min(layout.width - w, cx - w / 2))),
    y: Math.round(Math.max(0, Math.min(layout.height - h, cy - h / 2))),
    w,
    h,
    rotation: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    style: { color: "#ffffff", font_family: "system-ui", text_align: "left", ...structuredClone(def.style) },
    props,
    animation: { type: "fade", delay: 0, duration: 900 },
    tap_action: { action: "default" },
  };
}

export const RESOLUTIONS = [
  [1280, 800, "Tablet 10\" paisagem (1280×800)"],
  [800, 1280, "Tablet 10\" retrato (800×1280)"],
  [1920, 1200, "Tablet Full HD+ (1920×1200)"],
  [1920, 1080, "Full HD 16:9 (1920×1080)"],
  [1024, 768, "iPad clássico 4:3 (1024×768)"],
  [1180, 820, "iPad Air (1180×820)"],
  [1024, 600, "Tablet 7\" (1024×600)"],
  [2560, 1600, "Tablet 2K (2560×1600)"],
];
