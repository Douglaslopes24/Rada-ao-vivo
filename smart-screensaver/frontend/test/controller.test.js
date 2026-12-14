import { beforeEach, describe, expect, it } from "vitest";
import { REASONS, ScreensaverController } from "../src/runtime/controller.js";

/** Relógio e temporizadores falsos, controlados pelo teste. */
function fakeTime() {
  let now = 0;
  let next = 1;
  const timers = new Map();
  return {
    now: () => now,
    setTimeout: (fn, ms) => {
      const id = next++;
      timers.set(id, { fn, at: now + ms });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    advance(ms) {
      const target = now + ms;
      for (;;) {
        const due = [...timers.entries()].filter(([, t]) => t.at <= target).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        timers.delete(due[0]);
        now = due[1].at;
        due[1].fn();
      }
      now = target;
    },
    get pending() {
      return timers.size;
    },
  };
}

const config = (context = {}) => ({
  layout: { id: "main", elements: [] },
  context: { enabled: true, allowed: true, idle_enabled: true, idle_timeout: 60, ...context },
});

describe("ScreensaverController", () => {
  let time;
  let events;
  let excluded;
  let ctrl;

  beforeEach(() => {
    time = fakeTime();
    events = [];
    excluded = false;
    ctrl = new ScreensaverController({
      now: time.now,
      setTimeout: time.setTimeout,
      clearTimeout: time.clearTimeout,
      show: (layout, opts) => events.push(["show", layout?.id, opts.reason]),
      hide: (opts) => events.push(["hide", opts.reason]),
      report: (active, reason) => events.push(["report", active, reason]),
      isExcluded: () => excluded,
    });
  });

  it("ativa após o tempo de inatividade", () => {
    ctrl.setConfig(config());
    time.advance(59_000);
    expect(ctrl.active).toBe(false);
    time.advance(1_000);
    expect(ctrl.active).toBe(true);
    expect(ctrl.reason).toBe(REASONS.IDLE);
    expect(events).toContainEqual(["report", true, "idle"]);
  });

  it("toque reinicia a contagem", () => {
    ctrl.setConfig(config());
    time.advance(50_000);
    ctrl.interaction();
    time.advance(50_000);
    expect(ctrl.active).toBe(false);
    time.advance(10_000);
    expect(ctrl.active).toBe(true);
  });

  it("não ativa fora do horário permitido nem quando desativado", () => {
    ctrl.setConfig(config({ allowed: false }));
    time.advance(600_000);
    expect(ctrl.active).toBe(false);
    ctrl.setConfig(config({ enabled: false }));
    time.advance(600_000);
    expect(ctrl.active).toBe(false);
    expect(time.pending).toBe(0);
  });

  it("adia em páginas excluídas", () => {
    ctrl.setConfig(config());
    excluded = true;
    time.advance(60_000);
    expect(ctrl.active).toBe(false);
    excluded = false;
    time.advance(60_000);
    expect(ctrl.active).toBe(true);
  });

  it("sair do descanso recomeça a contagem", () => {
    ctrl.setConfig(config());
    time.advance(60_000);
    ctrl.deactivate(REASONS.TOUCH);
    expect(ctrl.active).toBe(false);
    expect(events.at(-2)).toEqual(["hide", "touch"]);
    time.advance(59_000);
    expect(ctrl.active).toBe(false);
    time.advance(1_000);
    expect(ctrl.active).toBe(true);
  });

  it("janela forçada ativa na hora e janela de bloqueio encerra", () => {
    ctrl.setConfig(config());
    ctrl.setConfig(config({ forced: true }));
    expect(ctrl.active).toBe(true);
    expect(ctrl.reason).toBe(REASONS.SCHEDULE);
    ctrl.setConfig(config({ blocked: true, blocked_by_schedule: true, allowed: false }));
    expect(ctrl.active).toBe(false);
  });

  it("bloqueio impede comandos normais, mas não comandos forçados", () => {
    ctrl.setConfig(config({ blocked: true, allowed: false }));
    expect(ctrl.command({ command: "activate" })).toBe(false);
    expect(ctrl.command({ command: "activate", force: true })).toBe(true);
    expect(ctrl.active).toBe(true);
  });

  it("comando com duração sai sozinho", () => {
    ctrl.setConfig(config());
    ctrl.command({ command: "activate", duration: 10 });
    expect(ctrl.active).toBe(true);
    time.advance(10_000);
    expect(ctrl.active).toBe(false);
  });

  it("prévia usa a tela temporária e não sobrevive à saída", () => {
    ctrl.setConfig(config());
    ctrl.command({ command: "preview", layout: { id: "draft", elements: [] }, duration: 5 });
    expect(ctrl.layout.id).toBe("draft");
    expect(events).toContainEqual(["show", "draft", "preview"]);
    time.advance(5_000);
    expect(ctrl.active).toBe(false);
    expect(ctrl.layout.id).toBe("main");
  });

  it("toggle alterna", () => {
    ctrl.setConfig(config());
    ctrl.command({ command: "toggle" });
    expect(ctrl.active).toBe(true);
    ctrl.command({ command: "toggle" });
    expect(ctrl.active).toBe(false);
  });

  it("desligar o tablet encerra o descanso automático", () => {
    ctrl.setConfig(config());
    time.advance(60_000);
    ctrl.setConfig(config({ enabled: false }));
    expect(ctrl.active).toBe(false);
  });

  it("nova configuração com o descanso ativo redesenha sem sair", () => {
    ctrl.setConfig(config());
    time.advance(60_000);
    const shows = events.filter((e) => e[0] === "show").length;
    ctrl.setConfig({ ...config(), layout: { id: "night", elements: [] } });
    expect(ctrl.active).toBe(true);
    expect(events.filter((e) => e[0] === "show").length).toBe(shows + 1);
    expect(events.at(-1)).toEqual(["show", "night", "idle"]);
  });
});
