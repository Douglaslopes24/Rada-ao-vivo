// Máquina de estados do descanso de tela no tablet.
//
// Independente do DOM para poder ser testada: o relógio, os temporizadores e
// a interface entram por injeção. Decide QUANDO ativar/desativar; a
// sobreposição (overlay.js) decide COMO mostrar.

export const REASONS = {
  IDLE: "idle",
  TOUCH: "touch",
  SCHEDULE: "schedule",
  ENTITY: "entity",
  COMMAND: "command",
  PREVIEW: "preview",
};

export class ScreensaverController {
  constructor({
    now = () => Date.now(),
    setTimeout: setTimer = (fn, ms) => setTimeout(fn, ms),
    clearTimeout: clearTimer = (id) => clearTimeout(id),
    show = () => {},
    hide = () => {},
    report = () => {},
    isExcluded = () => false,
  } = {}) {
    this._now = now;
    this._setTimer = setTimer;
    this._clearTimer = clearTimer;
    this._show = show;
    this._hide = hide;
    this._report = report;
    this._isExcluded = isExcluded;

    this.config = null;
    this.active = false;
    this.reason = null;
    this.override = null; // tela temporária (comando ou prévia)
    this.lastInteraction = now();
    this._idleTimer = null;
    this._durationTimer = null;
  }

  get context() {
    return this.config?.context || {};
  }

  get layout() {
    return this.override?.layout || this.config?.layout || null;
  }

  /** Nova configuração vinda do Home Assistant. */
  setConfig(config) {
    const previous = this.context;
    this.config = config;
    const ctx = this.context;

    if (this.active) {
      const temporary = this.reason === REASONS.COMMAND || this.reason === REASONS.PREVIEW;
      if (ctx.blocked_by_schedule && !previous.blocked_by_schedule && !temporary) {
        this.deactivate(REASONS.SCHEDULE);
        return;
      }
      if (!ctx.enabled && !temporary) {
        this.deactivate(REASONS.COMMAND);
        return;
      }
      // Tela mudou (ex.: janela noturna): redesenha sem sair do descanso.
      this._show(this.layout, { reason: this.reason, refresh: true });
    } else if (ctx.forced && !previous.forced && !this._isExcluded()) {
      this.activate(REASONS.SCHEDULE);
      return;
    }
    this._scheduleIdle();
  }

  /** Toque, tecla ou movimento do mouse enquanto o painel está visível. */
  interaction() {
    if (this.active) return;
    this.lastInteraction = this._now();
    this._scheduleIdle();
  }

  canIdle() {
    const ctx = this.context;
    return Boolean(
      this.config &&
        !this.active &&
        ctx.enabled &&
        ctx.allowed &&
        ctx.idle_enabled &&
        Number(ctx.idle_timeout) > 0,
    );
  }

  _scheduleIdle() {
    if (this._idleTimer !== null) this._clearTimer(this._idleTimer);
    this._idleTimer = null;
    if (!this.canIdle()) return;
    const due = this.lastInteraction + Number(this.context.idle_timeout) * 1000;
    const wait = Math.max(0, due - this._now());
    this._idleTimer = this._setTimer(() => this._idleElapsed(), wait);
  }

  _idleElapsed() {
    this._idleTimer = null;
    if (!this.canIdle()) return;
    if (this._isExcluded()) {
      // Página excluída (ex.: configurações): tenta de novo depois.
      this.lastInteraction = this._now();
      this._scheduleIdle();
      return;
    }
    this.activate(REASONS.IDLE);
  }

  /**
   * Ativa o descanso.
   * options.force   – ignora regras de horário/bloqueio (comandos explícitos)
   * options.layout  – tela temporária
   * options.duration – segundos até sair sozinho
   */
  activate(reason, options = {}) {
    const ctx = this.context;
    if (!this.config) return false;
    if (!options.force) {
      if (!ctx.enabled || ctx.blocked) return false;
    }
    if (options.layout) {
      this.override = { layout: options.layout };
    } else if (!this.active) {
      this.override = null;
    }
    if (this._durationTimer !== null) this._clearTimer(this._durationTimer);
    this._durationTimer = null;
    if (options.duration) {
      this._durationTimer = this._setTimer(() => {
        this._durationTimer = null;
        this.deactivate(reason);
      }, Number(options.duration) * 1000);
    }
    if (this._idleTimer !== null) this._clearTimer(this._idleTimer);
    this._idleTimer = null;

    const wasActive = this.active;
    this.active = true;
    this.reason = reason;
    this._show(this.layout, { reason, refresh: wasActive });
    if (!wasActive) this._report(true, reason);
    return true;
  }

  deactivate(reason) {
    if (this._durationTimer !== null) this._clearTimer(this._durationTimer);
    this._durationTimer = null;
    this.lastInteraction = this._now();
    if (!this.active) {
      this._scheduleIdle();
      return false;
    }
    this.active = false;
    this.reason = null;
    this.override = null;
    this._hide({ reason });
    this._report(false, reason);
    this._scheduleIdle();
    return true;
  }

  toggle(reason, options) {
    return this.active ? this.deactivate(reason) : this.activate(reason, options);
  }

  /** Comandos recebidos do Home Assistant. */
  command(message) {
    const reason = message.reason || REASONS.COMMAND;
    const options = {
      force: Boolean(message.force),
      layout: message.layout,
      duration: message.duration,
    };
    switch (message.command) {
      case "activate":
        return this.activate(reason, options);
      case "deactivate":
        return this.deactivate(reason);
      case "toggle":
        return this.toggle(reason, options);
      case "preview":
        return this.activate(REASONS.PREVIEW, {
          force: true,
          layout: message.layout,
          duration: message.duration || 30,
        });
      default:
        return false;
    }
  }

  destroy() {
    if (this._idleTimer !== null) this._clearTimer(this._idleTimer);
    if (this._durationTimer !== null) this._clearTimer(this._durationTimer);
    this._idleTimer = null;
    this._durationTimer = null;
  }
}
