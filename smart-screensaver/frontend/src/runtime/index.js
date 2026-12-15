// Runtime do Smart Screensaver.
//
// Carregado pelo Home Assistant em todas as páginas do frontend
// (frontend.add_extra_js_url). Em navegadores não registrados como tablet ele
// só se apresenta ao servidor e fica quieto; nos registrados, controla o
// descanso de tela. Erros aqui nunca devem atrapalhar o painel.
import { languageFromHass, setLanguage } from "../shared/i18n.js";
import { uid, waitFor } from "../shared/util.js";
import { REASONS, ScreensaverController } from "./controller.js";
import "./overlay.js";

const VERSION = "1.0.3";
const ID_KEY = "smart_screensaver_device_id";
const RESUME_KEY = "smart_screensaver_resume";
const DISABLE_KEY = "smart_screensaver_disabled";
const ID_RE = /^[A-Za-z0-9_-]{3,64}$/;
const LOG = "[Smart Screensaver]";

/** Identificador estável do navegador (adota o do Browser Mod, se existir). */
export function resolveDeviceId(storage = localStorage, search = location.search) {
  const params = new URLSearchParams(search);
  const forced = params.get("ssv_device");
  if (forced && ID_RE.test(forced)) {
    storage.setItem(ID_KEY, forced);
    return forced;
  }
  let id = storage.getItem(ID_KEY);
  if (id && ID_RE.test(id)) return id;
  const browserMod = storage.getItem("browser_mod-browser-id");
  if (browserMod) {
    const clean = browserMod.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 64);
    if (clean.length >= 3) id = clean;
  }
  if (!id) id = uid("ssv_");
  storage.setItem(ID_KEY, id);
  return id;
}

function browserModId() {
  try {
    return window.browser_mod?.browserID || localStorage.getItem("browser_mod-browser-id") || "";
  } catch (_err) {
    return "";
  }
}

function deviceInfo() {
  return {
    user_agent: navigator.userAgent.slice(0, 500),
    screen_width: Math.round(window.screen?.width || window.innerWidth),
    screen_height: Math.round(window.screen?.height || window.innerHeight),
    pixel_ratio: window.devicePixelRatio || 1,
    browser_mod_id: browserModId().slice(0, 128),
    language: navigator.language || "",
    version: VERSION,
  };
}

function isDisabledHere() {
  const params = new URLSearchParams(location.search);
  if (params.get("ssv") === "off") sessionStorage.setItem(DISABLE_KEY, "1");
  if (params.get("ssv") === "on") sessionStorage.removeItem(DISABLE_KEY);
  return sessionStorage.getItem(DISABLE_KEY) === "1";
}

class Runtime {
  constructor(root, deviceId) {
    this.root = root;
    this.deviceId = deviceId;
    this.loadedAt = Date.now();
    this.config = null;
    this.overlay = document.createElement("ssv-overlay");
    this._mount();
    this.overlay.addEventListener("ssv-dismiss", (event) => {
      this.controller.deactivate(REASONS.TOUCH);
      event.detail?.then?.();
    });

    this.controller = new ScreensaverController({
      show: (layout, options) => this._show(layout, options),
      hide: () => this.overlay.hide(),
      report: (active, reason) => this._report(active, reason),
      isExcluded: () => this._isExcluded(),
    });
  }

  get hass() {
    return this.overlay.hass;
  }

  // A camada fica dentro da árvore do <home-assistant>: componentes do próprio
  // HA (câmera ao vivo, ícones) pedem a conexão e a formatação a esse elemento
  // por "contexto"; fora dele, a câmera ao vivo fica preta. Se o HA redesenhar
  // a própria raiz e tirar a camada de lá, ela é recolocada.
  _mount() {
    const parent = this.root.shadowRoot || document.body;
    if (this.overlay.parentNode !== parent) parent.appendChild(this.overlay);
  }

  start() {
    this._watchHass();
    this._listen();
    this._connect();
    setInterval(() => this._maintenance(), 60000);
  }

  // ------------------------------------------------------------- hass

  _watchHass() {
    this.overlay.hass = this.root.hass;
    setLanguage(languageFromHass(this.root.hass));
    try {
      // Mesmo mecanismo usado por painéis personalizados: recebe cada novo `hass`.
      this.root.provideHass(this.overlay);
    } catch (_err) {
      /* versões sem provideHass: o intervalo abaixo cobre */
    }
    setInterval(() => {
      this._mount();
      if (this.root.hass && this.root.hass !== this.overlay.hass) this.overlay.hass = this.root.hass;
    }, 2000);
  }

  // ------------------------------------------------------- servidor

  async _connect() {
    clearTimeout(this._retry);
    const connection = this.root.hass?.connection;
    if (!connection) {
      this._retry = setTimeout(() => this._connect(), 5000);
      return;
    }
    try {
      this._unsub = await connection.subscribeMessage((msg) => this._onMessage(msg), {
        type: "smart_screensaver/runtime/connect",
        device_id: this.deviceId,
        info: deviceInfo(),
      });
      this._failures = 0;
    } catch (err) {
      this._failures = (this._failures || 0) + 1;
      const wait = Math.min(300000, 5000 * 2 ** Math.min(this._failures, 6));
      if (err?.code !== "unknown_command") console.warn(LOG, "falha ao conectar", err);
      this._retry = setTimeout(() => this._connect(), wait);
    }
  }

  async _reconnect(delay = 4000) {
    const unsub = this._unsub;
    this._unsub = undefined;
    try {
      await unsub?.();
    } catch (_err) {
      /* conexão já encerrada */
    }
    clearTimeout(this._retry);
    this._retry = setTimeout(() => this._connect(), delay);
  }

  _onMessage(msg) {
    try {
      if (msg.type === "config") this._applyConfig(msg);
      else if (msg.type === "command") this._onCommand(msg);
      else if (msg.type === "reload") this._reconnect();
    } catch (err) {
      console.error(LOG, err);
    }
  }

  _applyConfig(config) {
    const first = !this.config;
    this.config = config;
    const behavior = config.device?.behavior || {};
    this.overlay.behavior = behavior;
    this.overlay.dim = config.context?.dim || 0;
    this.controller.setConfig(config);
    if (first && sessionStorage.getItem(RESUME_KEY)) {
      sessionStorage.removeItem(RESUME_KEY);
      this.controller.activate(REASONS.IDLE);
    }
  }

  _onCommand(msg) {
    switch (msg.command) {
      case "message":
        this.overlay.toast(msg.title || "", msg.message || "", msg.duration || 10);
        break;
      case "identify":
        this.overlay.identify(this.config?.device?.name || this.deviceId, this.deviceId);
        break;
      case "reload":
        location.reload();
        break;
      default:
        this.controller.command(msg);
    }
  }

  _report(active, reason) {
    const connection = this.hass?.connection;
    if (!connection || !this.config) return;
    connection
      .sendMessagePromise({
        type: "smart_screensaver/runtime/report",
        device_id: this.deviceId,
        active,
        reason: reason || undefined,
      })
      .catch(() => {});
  }

  _show(layout, options) {
    this.overlay.dim = this.config?.context?.dim || 0;
    this.overlay.show(layout, options);
  }

  _isExcluded() {
    const path = location.pathname;
    return (this.config?.excluded_paths || []).some(
      (prefix) => prefix && (path === prefix || path.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`)),
    );
  }

  // ------------------------------------------------------- interação

  _listen() {
    const options = { capture: true, passive: true };
    const touch = () => this.controller.interaction();
    for (const type of ["pointerdown", "keydown", "wheel", "touchstart"]) {
      window.addEventListener(type, touch, options);
    }
    let last = { x: 0, y: 0, t: 0 };
    window.addEventListener(
      "pointermove",
      (event) => {
        const now = Date.now();
        if (now - last.t < 1000) return;
        if (Math.hypot(event.clientX - last.x, event.clientY - last.y) < 8) return;
        last = { x: event.clientX, y: event.clientY, t: now };
        touch();
      },
      options,
    );
    window.addEventListener("pointerdown", (event) => this._cornerGesture(event), options);
    for (const type of ["pointerup", "pointercancel"]) {
      window.addEventListener(type, () => clearTimeout(this._cornerTimer), options);
    }
    window.addEventListener(
      "pointermove",
      (event) => {
        if (this._cornerStart && Math.hypot(event.clientX - this._cornerStart.x, event.clientY - this._cornerStart.y) > 20) {
          clearTimeout(this._cornerTimer);
        }
      },
      options,
    );
  }

  /** Gesto opcional para ativar o descanso tocando num canto da tela. */
  _cornerGesture(event) {
    const activation = this.config?.device?.activation || {};
    const gesture = activation.touch_gesture || "none";
    if (gesture === "none" || this.controller.active || !this.config?.context?.enabled) return;
    const zone = Math.max(60, Math.min(110, window.innerWidth * 0.1));
    const corner = activation.touch_corner || "top_right";
    const left = event.clientX <= zone;
    const right = event.clientX >= window.innerWidth - zone;
    const top = event.clientY <= zone;
    const bottom = event.clientY >= window.innerHeight - zone;
    const inside =
      (corner === "top_left" && top && left) ||
      (corner === "top_right" && top && right) ||
      (corner === "bottom_left" && bottom && left) ||
      (corner === "bottom_right" && bottom && right);
    if (!inside) return;
    const activate = () => this.controller.activate(REASONS.TOUCH, { force: true });
    if (gesture === "corner_hold") {
      clearTimeout(this._cornerTimer);
      this._cornerStart = { x: event.clientX, y: event.clientY };
      this._cornerTimer = setTimeout(activate, 1500);
    } else if (gesture === "corner_double_tap") {
      const now = Date.now();
      if (this._cornerTap && now - this._cornerTap < 500) {
        this._cornerTap = 0;
        activate();
      } else {
        this._cornerTap = now;
      }
    }
  }

  // ------------------------------------------------------- manutenção

  _maintenance() {
    const hours = Number(this.config?.device?.behavior?.reload_hours) || 0;
    if (hours > 0 && this.controller.active && Date.now() - this.loadedAt > hours * 3600000) {
      // Recarrega para liberar memória e volta direto ao descanso.
      sessionStorage.setItem(RESUME_KEY, "1");
      location.reload();
    }
  }
}

async function boot() {
  if (window.__smartScreensaver) return;
  window.__smartScreensaver = { version: VERSION };
  if (isDisabledHere()) {
    console.info(LOG, "desativado nesta aba (?ssv=on para reativar)");
    return;
  }
  const root = await waitFor(() => document.querySelector("home-assistant"), 300);
  await waitFor(() => root.hass?.connection && root.hass?.states && root.hass?.user, 500);
  const runtime = new Runtime(root, resolveDeviceId());
  window.__smartScreensaver.runtime = runtime;
  window.__smartScreensaver.deviceId = runtime.deviceId;
  runtime.start();
}

if (typeof window !== "undefined" && typeof document !== "undefined" && !globalThis.__SSV_TEST__) {
  boot().catch((err) => console.error(LOG, err));
}
