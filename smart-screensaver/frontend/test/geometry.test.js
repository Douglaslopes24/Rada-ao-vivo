import { describe, expect, it } from "vitest";
import { alignBox, resizeBox, rescaleElements, snapMove, snapResize } from "../src/editor/geometry.js";
import { History } from "../src/editor/history.js";
import { computeFit } from "../src/renderer/stage.js";

const canvas = { width: 1280, height: 800 };

describe("geometria do editor", () => {
  it("redimensiona por todas as alças", () => {
    const start = { x: 100, y: 100, w: 200, h: 100 };
    expect(resizeBox(start, "se", 50, 20)).toEqual({ x: 100, y: 100, w: 250, h: 120 });
    expect(resizeBox(start, "nw", 50, 20)).toEqual({ x: 150, y: 120, w: 150, h: 80 });
    expect(resizeBox(start, "e", -500, 0).w).toBe(8);
  });

  it("mantém a proporção com Shift", () => {
    const box = resizeBox({ x: 0, y: 0, w: 200, h: 100 }, "se", 200, 0, { keepRatio: true });
    expect(box.w / box.h).toBeCloseTo(2);
    expect(box.w).toBe(400);
  });

  it("encaixa nas bordas e no centro da tela", () => {
    const moved = snapMove({ x: 3, y: 397 - 50, w: 100, h: 100 }, [], canvas);
    expect(moved.x).toBe(0);
    expect(moved.y).toBe(350); // centro vertical: 400 - 50
    expect(moved.guides.length).toBeGreaterThan(0);
  });

  it("encaixa em outros elementos", () => {
    const other = { x: 500, y: 200, w: 100, h: 100 };
    const moved = snapMove({ x: 603, y: 0, w: 50, h: 50 }, [other], canvas);
    expect(moved.x).toBe(600);
  });

  it("usa a grade quando não há guia por perto", () => {
    const moved = snapMove({ x: 233, y: 117, w: 50, h: 50 }, [], canvas, { grid: 10, snap: false });
    expect(moved.x).toBe(230);
    expect(moved.y).toBe(120);
    const resized = snapResize({ x: 0, y: 0, w: 233, h: 117 }, "se", [], canvas, { grid: 10, snap: false });
    expect(resized.w).toBe(230);
    expect(resized.h).toBe(120);
  });

  it("alinha ao palco", () => {
    const box = { x: 10, y: 10, w: 200, h: 100 };
    expect(alignBox(box, canvas, "center").x).toBe(540);
    expect(alignBox(box, canvas, "bottom").y).toBe(700);
    expect(alignBox(box, canvas, "right").x).toBe(1080);
  });

  it("reescala elementos ao trocar a resolução", () => {
    const [el] = rescaleElements([{ x: 640, y: 400, w: 200, h: 100, style: { font_size: 40 } }], canvas, { width: 1920, height: 1200 });
    expect(el).toMatchObject({ x: 960, y: 600, w: 300, h: 150 });
    expect(el.style.font_size).toBe(60);
  });
});

describe("encaixe da tela no tablet", () => {
  const layout = { width: 1280, height: 800 };
  it("contain mostra tudo centralizado", () => {
    const fit = computeFit(layout, 1280, 1000, "contain");
    expect(fit.sx).toBe(1);
    expect(fit.oy).toBe(100);
  });
  it("cover preenche cortando", () => {
    const fit = computeFit(layout, 1280, 1000, "cover");
    expect(fit.sx).toBeCloseTo(1.25);
    expect(fit.ox).toBeLessThan(0);
  });
  it("stretch estica", () => {
    const fit = computeFit(layout, 640, 800, "stretch");
    expect(fit).toMatchObject({ sx: 0.5, sy: 1, ox: 0, oy: 0 });
  });
});

describe("desfazer/refazer", () => {
  it("empilha, desfaz e refaz", () => {
    const history = new History(3);
    history.reset({ v: 0 });
    expect(history.push({ v: 0 })).toBe(false);
    history.push({ v: 1 });
    history.push({ v: 2 });
    expect(history.undo()).toEqual({ v: 1 });
    expect(history.undo()).toEqual({ v: 0 });
    expect(history.canUndo).toBe(false);
    expect(history.redo()).toEqual({ v: 1 });
    history.push({ v: 5 });
    expect(history.canRedo).toBe(false);
  });

  it("respeita o limite", () => {
    const history = new History(2);
    history.reset({ v: 0 });
    for (let v = 1; v <= 5; v++) history.push({ v });
    history.undo();
    history.undo();
    expect(history.canUndo).toBe(false);
    expect(history.present).toEqual({ v: 3 });
  });
});
