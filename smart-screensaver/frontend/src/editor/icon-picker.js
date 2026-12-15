// Seletor de ícones: sugestões para sensores (desenhadas pelo <ha-icon> do
// Home Assistant) com busca em português e inglês, ou qualquer "mdi:nome".
import { LitElement, css, html, nothing } from "lit";
import { t } from "../shared/i18n.js";
import { icon } from "../shared/icons.js";
import { define } from "../shared/util.js";
import { editorStyles } from "./styles.js";

export const ICON_GROUPS = [
  [
    "Clima e ambiente",
    "thermometer thermometer-high thermometer-low sun-thermometer home-thermometer water-thermometer water-percent water weather-sunny weather-night weather-partly-cloudy weather-cloudy weather-rainy weather-pouring weather-snowy weather-windy weather-lightning weather-sunset umbrella snowflake gauge air-filter air-purifier air-humidifier molecule-co2 smoke-detector fire leaf sprout flower flower-tulip tree",
  ],
  [
    "Energia",
    "flash lightning-bolt power power-plug power-socket-eu solar-power solar-panel battery battery-charging battery-50 battery-10 home-battery transmission-tower meter-electric current-ac gas-cylinder fuel ev-station car-electric",
  ],
  [
    "Portas, janelas e segurança",
    "door door-open door-closed door-closed-lock window-closed window-open window-shutter window-shutter-open blinds garage garage-open gate gate-open lock lock-open-variant key shield-home shield-check alarm-light bell doorbell cctv motion-sensor run walk account account-group home-account fingerprint",
  ],
  [
    "Luzes e aparelhos",
    "lightbulb lightbulb-outline lightbulb-group ceiling-light floor-lamp lamp led-strip-variant fan air-conditioner radiator heat-wave television speaker music cast washing-machine tumble-dryer dishwasher fridge stove microwave coffee-maker robot-vacuum kettle water-boiler water-pump pool shower toilet sprinkler-variant printer-3d",
  ],
  ["Rede e sistema", "wifi router-wireless access-point ethernet server desktop-tower laptop cellphone tablet cpu-64-bit harddisk memory chip cloud web"],
  [
    "Casa e outros",
    "home home-outline sofa bed silverware-fork-knife car bike bus train airplane trash-can recycle package-variant mailbox calendar clock-outline timer-outline alarm heart star check-circle alert alert-circle information cat dog baby-face-outline teddy-bear glass-cocktail phone email map-marker gamepad-variant",
  ],
].map(([title, names]) => [title, names.split(" ")]);

// Palavras em português para a busca (por pedaço do nome em inglês).
const PT = {
  thermometer: "temperatura termometro",
  water: "agua",
  percent: "umidade",
  weather: "clima tempo",
  sunny: "sol dia",
  night: "noite lua",
  cloudy: "nuvem nublado",
  rainy: "chuva",
  pouring: "chuva forte",
  snowy: "neve",
  windy: "vento",
  lightning: "raio trovao tempestade",
  sunset: "por do sol",
  umbrella: "guarda-chuva chuva",
  snowflake: "neve frio",
  sun: "sol",
  gauge: "medidor pressao",
  air: "ar",
  filter: "filtro",
  purifier: "purificador",
  humidifier: "umidificador",
  co2: "gas carbonico",
  smoke: "fumaca",
  fire: "fogo incendio",
  leaf: "folha planta",
  sprout: "planta broto horta",
  flower: "flor jardim",
  tulip: "flor",
  tree: "arvore jardim",
  flash: "energia",
  bolt: "energia raio",
  power: "energia liga desliga",
  plug: "tomada plugue",
  socket: "tomada",
  solar: "solar",
  panel: "painel placa",
  battery: "bateria",
  charging: "carregando",
  tower: "torre rede eletrica",
  meter: "medidor relogio de luz",
  electric: "eletrico",
  current: "corrente",
  gas: "gas",
  cylinder: "botijao",
  fuel: "combustivel",
  station: "carregador",
  car: "carro",
  door: "porta",
  open: "aberta aberto",
  closed: "fechada fechado",
  window: "janela",
  shutter: "persiana",
  blinds: "persiana cortina",
  garage: "garagem",
  gate: "portao",
  lock: "fechadura trava",
  key: "chave",
  shield: "seguranca alarme protecao",
  alarm: "alarme despertador",
  light: "luz",
  bell: "campainha sino",
  doorbell: "campainha",
  cctv: "camera seguranca",
  motion: "movimento presenca",
  run: "movimento presenca",
  walk: "andar presenca",
  account: "pessoa usuario",
  group: "grupo familia",
  home: "casa",
  fingerprint: "digital biometria",
  lightbulb: "lampada luz",
  ceiling: "teto",
  floor: "chao",
  lamp: "abajur luminaria",
  strip: "fita led",
  fan: "ventilador",
  conditioner: "ar-condicionado",
  radiator: "aquecedor",
  heat: "calor",
  television: "tv televisao",
  speaker: "caixa de som alto-falante",
  music: "musica",
  cast: "transmitir chromecast",
  washing: "lavar lavadora",
  machine: "maquina",
  tumble: "secadora",
  dryer: "secadora",
  dishwasher: "lava-loucas",
  fridge: "geladeira",
  stove: "fogao",
  microwave: "micro-ondas",
  coffee: "cafe cafeteira",
  robot: "robo",
  vacuum: "aspirador",
  kettle: "chaleira",
  boiler: "aquecedor boiler",
  pump: "bomba",
  pool: "piscina",
  shower: "chuveiro banho",
  toilet: "banheiro",
  sprinkler: "irrigacao",
  printer: "impressora",
  wifi: "wi-fi rede internet",
  router: "roteador",
  access: "ponto de acesso",
  ethernet: "rede cabo",
  server: "servidor",
  desktop: "computador",
  laptop: "notebook",
  cellphone: "celular telefone",
  cpu: "processador",
  harddisk: "disco hd",
  memory: "memoria",
  cloud: "nuvem",
  web: "internet site",
  sofa: "sofa sala",
  bed: "cama quarto",
  silverware: "cozinha talher comida",
  bike: "bicicleta",
  bus: "onibus",
  train: "trem",
  airplane: "aviao viagem",
  trash: "lixo",
  can: "lixeira",
  recycle: "reciclagem",
  package: "pacote encomenda",
  mailbox: "correio caixa de correio",
  calendar: "calendario agenda",
  clock: "relogio hora",
  timer: "temporizador",
  heart: "coracao",
  star: "estrela favorito",
  check: "ok certo",
  alert: "alerta aviso",
  information: "informacao",
  cat: "gato",
  dog: "cachorro",
  baby: "bebe",
  teddy: "brinquedo",
  bear: "urso",
  glass: "copo",
  cocktail: "bebida",
  phone: "telefone",
  email: "e-mail",
  map: "mapa",
  marker: "local endereco",
  gamepad: "videogame jogo",
};

const normalize = (text) =>
  String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Nomes que combinam com a busca (vazio = todos), sem o prefixo "mdi:". */
export function searchIcons(query) {
  const words = normalize(query).replace(/^mdi:/, "").split(/\s+/).filter(Boolean);
  const all = ICON_GROUPS.flatMap(([, names]) => names);
  if (!words.length) return all;
  return all.filter((name) => {
    const haystack = `${name} ${name
      .split("-")
      .map((part) => PT[part] || "")
      .join(" ")}`;
    return words.every((word) => haystack.includes(word));
  });
}

/** Nome digitado sem prefixo ganha "mdi:" ("door" → "mdi:door"). */
export function normalizeIconName(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  return text.includes(":") ? text : `mdi:${text}`;
}

class SsvIconField extends LitElement {
  static properties = {
    value: { type: String },
    _open: { state: true },
    _query: { state: true },
  };

  static styles = [
    editorStyles,
    css`
      :host {
        display: block;
      }
      .row {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .preview {
        width: 34px;
        height: 34px;
        flex: none;
        display: grid;
        place-items: center;
        border: 1px solid var(--ssv-border);
        border-radius: 8px;
        --mdc-icon-size: 22px;
      }
      input.grow {
        flex: 1;
        min-width: 0;
      }
      .panel {
        margin-top: 6px;
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        padding: 8px;
        background: var(--ssv-card);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
        gap: 4px;
        max-height: 260px;
        overflow: auto;
        margin-top: 6px;
      }
      .group {
        grid-column: 1 / -1;
        font-size: 11px;
        color: var(--ssv-muted);
        margin: 6px 0 0;
      }
      .grid button {
        height: 36px;
        border: 1px solid transparent;
        border-radius: 8px;
        background: transparent;
        cursor: pointer;
        display: grid;
        place-items: center;
        --mdc-icon-size: 22px;
      }
      .grid button:hover,
      .grid button.on {
        border-color: var(--ssv-accent);
        background: color-mix(in srgb, var(--ssv-accent) 15%, transparent);
      }
      .none {
        grid-column: 1 / -1;
        color: var(--ssv-muted);
        font-size: 12px;
        padding: 6px 2px;
      }
    `,
  ];

  _set(value) {
    this.value = value;
    this.dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
  }

  _icon(name) {
    if (customElements.get("ha-icon")) return html`<ha-icon .icon=${name}></ha-icon>`;
    return html`<span style="font-size:9px">${name.replace("mdi:", "")}</span>`;
  }

  _grid() {
    const query = this._query || "";
    const found = new Set(searchIcons(query));
    const groups = ICON_GROUPS.map(([title, names]) => [title, names.filter((name) => found.has(name))]).filter(
      ([, names]) => names.length,
    );
    const typed = normalize(query).replace(/^mdi:/, "").trim();
    // Qualquer ícone do Material Design Icons pode ser usado pelo nome.
    // (só quando a lista não tem nada parecido, para não sugerir nomes inexistentes).
    const custom = typed && /^[a-z0-9-]+$/.test(typed) && !groups.length ? `mdi:${typed}` : "";
    return html`<div class="grid">
      ${custom
        ? html`<div class="group">${t("Pelo nome")}</div>
            <button title=${custom} @click=${() => this._choose(custom)}>${this._icon(custom)}</button>`
        : nothing}
      ${groups.map(
        ([title, names]) => html`<div class="group">${t(title)}</div>
          ${names.map(
            (name) => html`<button
              class=${this.value === `mdi:${name}` ? "on" : ""}
              title=${name}
              @click=${() => this._choose(`mdi:${name}`)}
            >
              ${this._icon(`mdi:${name}`)}
            </button>`,
          )}`,
      )}
      ${!groups.length && !custom ? html`<div class="none">${t("Nenhum ícone encontrado")}</div>` : nothing}
    </div>`;
  }

  _choose(name) {
    this._set(name);
    this._open = false;
  }

  render() {
    return html`<div class="row">
        <span class="preview">${this.value ? this._icon(this.value) : icon("sensor", 20)}</span>
        <input
          class="grow"
          .value=${this.value || ""}
          placeholder=${t("automático")}
          @change=${(e) => this._set(normalizeIconName(e.target.value))}
        />
        <button class="btn small" @click=${() => (this._open = !this._open)}>${t("Escolher")}</button>
        ${this.value
          ? html`<button class="btn small icon-only" title=${t("Limpar")} @click=${() => this._set("")}>×</button>`
          : nothing}
      </div>
      ${this._open
        ? html`<div class="panel">
            <input
              style="width:100%"
              placeholder=${t("Buscar (ex.: porta, temperatura, door)")}
              .value=${this._query || ""}
              @input=${(e) => (this._query = e.target.value)}
            />
            ${this._grid()}
          </div>`
        : nothing}`;
  }
}

define("ssv-icon-field", SsvIconField);
