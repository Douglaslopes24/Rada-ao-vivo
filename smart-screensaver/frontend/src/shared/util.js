// Utilitários sem dependências, usados pelo editor e pelo runtime.

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const round = (value, step = 1) => Math.round(value / step) * step;

/** Identificador compatível com o backend: ^[A-Za-z0-9_-]{3,64}$ */
export function uid(prefix = "") {
  const bytes = new Uint8Array(6);
  (globalThis.crypto || window.crypto).getRandomValues(bytes);
  return prefix + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const clone = (value) =>
  value === undefined ? undefined : JSON.parse(JSON.stringify(value));

export const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function debounce(fn, wait) {
  let timer;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  wrapped.cancel = () => clearTimeout(timer);
  wrapped.flush = (...args) => {
    clearTimeout(timer);
    fn(...args);
  };
  return wrapped;
}

/** Registra um custom element sem quebrar se outro bundle já o registrou. */
export function define(name, cls) {
  if (!customElements.get(name)) customElements.define(name, cls);
}

/** Navegação interna do Home Assistant (mesmo mecanismo do frontend oficial). */
export function navigate(path, replace = false) {
  if (!path) return;
  if (replace) history.replaceState(history.state, "", path);
  else history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace } }));
}

export const isTemplate = (text) => typeof text === "string" && /\{\{|\{%/.test(text);

export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Espera uma condição ficar verdadeira (verificando periodicamente). */
export function waitFor(check, interval = 250, timeout = 0) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      let value;
      try {
        value = check();
      } catch (_err) {
        value = undefined;
      }
      if (value) return resolve(value);
      if (timeout && Date.now() - started > timeout) return reject(new Error("timeout"));
      setTimeout(tick, interval);
    };
    tick();
  });
}

export const formatBytes = (bytes) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
};

/** Lê "a.b.c" de um objeto. */
export function getPath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

/** Copia o objeto trocando o valor em "a.b.c" (sem alterar o original). */
export function setPath(obj, path, value) {
  const keys = path.split(".");
  const out = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  let cursor = out;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    const next = cursor[key];
    cursor[key] = Array.isArray(next) ? [...next] : { ...(next || {}) };
    cursor = cursor[key];
  }
  const last = keys[keys.length - 1];
  if (value === undefined) delete cursor[last];
  else cursor[last] = value;
  return out;
}
