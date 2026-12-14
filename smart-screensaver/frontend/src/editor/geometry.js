// Matemática de arrastar, redimensionar e alinhar (funções puras e testáveis).

export const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
export const MIN_SIZE = 8;

const roundTo = (value, step) => (step > 1 ? Math.round(value / step) * step : Math.round(value));

/** Linhas de referência: bordas e centro do palco e de cada outro elemento. */
export function snapTargets(others, canvas) {
  const x = [0, canvas.width / 2, canvas.width];
  const y = [0, canvas.height / 2, canvas.height];
  for (const el of others) {
    if (el.hidden) continue;
    x.push(el.x, el.x + el.w / 2, el.x + el.w);
    y.push(el.y, el.y + el.h / 2, el.y + el.h);
  }
  return { x, y };
}

/** Melhor ajuste de um conjunto de linhas candidatas contra as referências. */
function bestSnap(candidates, targets, threshold) {
  let best = null;
  for (const candidate of candidates) {
    for (const target of targets) {
      const diff = target - candidate.value;
      if (Math.abs(diff) <= threshold && (!best || Math.abs(diff) < Math.abs(best.diff))) {
        best = { diff, target, edge: candidate.edge };
      }
    }
  }
  return best;
}

/**
 * Move uma caixa aplicando guias inteligentes e grade.
 * Retorna { x, y, guides: [{ axis: "x"|"y", pos }] }.
 */
export function snapMove(box, others, canvas, { threshold = 6, grid = 0, snap = true } = {}) {
  let { x, y } = box;
  const guides = [];
  if (snap) {
    const targets = snapTargets(others, canvas);
    const sx = bestSnap(
      [
        { value: x, edge: "start" },
        { value: x + box.w / 2, edge: "center" },
        { value: x + box.w, edge: "end" },
      ],
      targets.x,
      threshold,
    );
    const sy = bestSnap(
      [
        { value: y, edge: "start" },
        { value: y + box.h / 2, edge: "center" },
        { value: y + box.h, edge: "end" },
      ],
      targets.y,
      threshold,
    );
    if (sx) {
      x += sx.diff;
      guides.push({ axis: "x", pos: sx.target });
    } else if (grid) {
      x = roundTo(x, grid);
    }
    if (sy) {
      y += sy.diff;
      guides.push({ axis: "y", pos: sy.target });
    } else if (grid) {
      y = roundTo(y, grid);
    }
  } else if (grid) {
    x = roundTo(x, grid);
    y = roundTo(y, grid);
  }
  return { x: Math.round(x), y: Math.round(y), guides };
}

/**
 * Redimensiona a partir de uma alça. `start` é a caixa no início do gesto,
 * dx/dy o deslocamento do ponteiro em coordenadas do layout.
 */
export function resizeBox(start, handle, dx, dy, { keepRatio = false, min = MIN_SIZE } = {}) {
  let { x, y, w, h } = start;
  const ratio = start.w / start.h || 1;
  if (handle.includes("e")) w = start.w + dx;
  if (handle.includes("s")) h = start.h + dy;
  if (handle.includes("w")) {
    w = start.w - dx;
    x = start.x + dx;
  }
  if (handle.includes("n")) {
    h = start.h - dy;
    y = start.y + dy;
  }
  if (keepRatio) {
    const horizontal = handle === "e" || handle === "w";
    const vertical = handle === "n" || handle === "s";
    if (horizontal) h = w / ratio;
    else if (vertical) w = h * ratio;
    else if (Math.abs(w / start.w) > Math.abs(h / start.h)) h = w / ratio;
    else w = h * ratio;
    if (handle.includes("w")) x = start.x + start.w - w;
    if (handle.includes("n")) y = start.y + start.h - h;
    if (horizontal) y = start.y + (start.h - h) / 2;
    if (vertical) x = start.x + (start.w - w) / 2;
  }
  if (w < min) {
    if (handle.includes("w")) x -= min - w;
    w = min;
  }
  if (h < min) {
    if (handle.includes("n")) y -= min - h;
    h = min;
  }
  return { x, y, w, h };
}

/** Ajusta as bordas que estão sendo arrastadas às guias/grade. */
export function snapResize(box, handle, others, canvas, { threshold = 6, grid = 0, snap = true } = {}) {
  let { x, y, w, h } = box;
  const guides = [];
  const targets = snap ? snapTargets(others, canvas) : { x: [], y: [] };
  const fix = (value, axisTargets, axis) => {
    if (snap) {
      const best = bestSnap([{ value, edge: "edge" }], axisTargets, threshold);
      if (best) {
        guides.push({ axis, pos: best.target });
        return best.target;
      }
    }
    return grid ? roundTo(value, grid) : value;
  };
  if (handle.includes("e")) w = fix(x + w, targets.x, "x") - x;
  if (handle.includes("w")) {
    const left = fix(x, targets.x, "x");
    w += x - left;
    x = left;
  }
  if (handle.includes("s")) h = fix(y + h, targets.y, "y") - y;
  if (handle.includes("n")) {
    const top = fix(y, targets.y, "y");
    h += y - top;
    y = top;
  }
  return {
    x: Math.round(x),
    y: Math.round(y),
    w: Math.max(MIN_SIZE, Math.round(w)),
    h: Math.max(MIN_SIZE, Math.round(h)),
    guides,
  };
}

/** Alinha a caixa ao palco. */
export function alignBox(box, canvas, where) {
  const out = { ...box };
  if (where === "left") out.x = 0;
  if (where === "center") out.x = Math.round((canvas.width - box.w) / 2);
  if (where === "right") out.x = canvas.width - box.w;
  if (where === "top") out.y = 0;
  if (where === "middle") out.y = Math.round((canvas.height - box.h) / 2);
  if (where === "bottom") out.y = canvas.height - box.h;
  return out;
}

/** Reescala todos os elementos quando a resolução do layout muda. */
export function rescaleElements(elements, from, to) {
  const sx = to.width / from.width;
  const sy = to.height / from.height;
  const s = Math.min(sx, sy);
  return elements.map((el) => ({
    ...el,
    x: Math.round(el.x * sx),
    y: Math.round(el.y * sy),
    w: Math.max(MIN_SIZE, Math.round(el.w * s)),
    h: Math.max(MIN_SIZE, Math.round(el.h * s)),
    style: el.style?.font_size
      ? { ...el.style, font_size: Math.max(6, Math.round(el.style.font_size * s)) }
      : el.style,
  }));
}
