// Matemática de arrastar, redimensionar e alinhar (funções puras e testáveis).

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
 * dx/dy o deslocamento do ponteiro em coordenadas do layout. A borda ou o
 * canto oposto à alça fica parado.
 */
export function resizeBox(start, handle, dx, dy, { keepRatio = false, min = MIN_SIZE } = {}) {
  let w = start.w;
  let h = start.h;
  if (handle.includes("e")) w = start.w + dx;
  if (handle.includes("w")) w = start.w - dx;
  if (handle.includes("s")) h = start.h + dy;
  if (handle.includes("n")) h = start.h - dy;
  const horizontal = handle === "e" || handle === "w";
  const vertical = handle === "n" || handle === "s";
  if (keepRatio) {
    const sw = start.w || 1;
    const sh = start.h || 1;
    let factor;
    if (horizontal) factor = w / sw;
    else if (vertical) factor = h / sh;
    else factor = Math.max(w / sw, h / sh);
    // O tamanho mínimo limita o fator, para a proporção não se perder.
    factor = Math.max(factor, min / sw, min / sh);
    w = sw * factor;
    h = sh * factor;
  } else {
    w = Math.max(min, w);
    h = Math.max(min, h);
  }
  let x = start.x;
  let y = start.y;
  if (handle.includes("w")) x = start.x + start.w - w;
  if (handle.includes("n")) y = start.y + start.h - h;
  if (keepRatio && horizontal) y = start.y + (start.h - h) / 2;
  if (keepRatio && vertical) x = start.x + (start.w - w) / 2;
  return { x, y, w, h };
}

/**
 * Como resizeBox, para um elemento girado: o deslocamento do ponteiro é
 * levado para o sistema do elemento e o canto oposto continua parado na tela.
 */
export function resizeRotated(start, rotation, handle, dx, dy, options) {
  if (!rotation) return resizeBox(start, handle, dx, dy, options);
  const rad = (rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const local = resizeBox(start, handle, dx * cos + dy * sin, -dx * sin + dy * cos, options);
  const shiftX = local.x + local.w / 2 - (start.x + start.w / 2);
  const shiftY = local.y + local.h / 2 - (start.y + start.h / 2);
  const cx = start.x + start.w / 2 + shiftX * cos - shiftY * sin;
  const cy = start.y + start.h / 2 + shiftX * sin + shiftY * cos;
  return { x: cx - local.w / 2, y: cy - local.h / 2, w: local.w, h: local.h };
}

/** O ponto (em coordenadas do layout) está dentro do elemento, considerando a rotação? */
export function containsPoint(el, point) {
  let { x, y } = point;
  if (el.rotation) {
    const rad = (-el.rotation * Math.PI) / 180;
    const cx = el.x + el.w / 2;
    const cy = el.y + el.h / 2;
    const dx = x - cx;
    const dy = y - cy;
    x = cx + dx * Math.cos(rad) - dy * Math.sin(rad);
    y = cy + dx * Math.sin(rad) + dy * Math.cos(rad);
  }
  return x >= el.x && x <= el.x + el.w && y >= el.y && y <= el.y + el.h;
}

// Mesmo limite do campo "Tamanho" do inspetor.
export const MAX_FONT_SIZE = 2000;

// Tamanho de fonte usado pelo renderizador quando o estilo não define um.
const DEFAULT_FONT_SIZE = { weather: 64 };

/**
 * Estilo de um elemento de texto escalado junto com a caixa (alças de canto):
 * fonte, espaçamentos, bordas e cantos acompanham o fator.
 */
export function scaleTextStyle(type, style = {}, factor) {
  const out = { ...style };
  const base = Number(style.font_size) || DEFAULT_FONT_SIZE[type] || 32;
  out.font_size = Math.min(MAX_FONT_SIZE, Math.max(6, Math.round(base * factor)));
  for (const key of ["padding", "radius", "border_width"]) {
    const value = Number(style[key]);
    if (value) out[key] = Math.max(key === "border_width" ? 1 : 0, Math.round(value * factor));
  }
  const spacing = Number(style.letter_spacing);
  if (spacing) out.letter_spacing = Math.round(spacing * factor * 10) / 10;
  return out;
}

/** Ajusta as bordas que estão sendo arrastadas às guias/grade. */
export function snapResize(box, handle, others, canvas, { threshold = 6, grid = 0, snap = true } = {}) {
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
  let left = box.x;
  let top = box.y;
  let right = box.x + box.w;
  let bottom = box.y + box.h;
  if (handle.includes("e")) right = fix(right, targets.x, "x");
  if (handle.includes("w")) left = fix(left, targets.x, "x");
  if (handle.includes("s")) bottom = fix(bottom, targets.y, "y");
  if (handle.includes("n")) top = fix(top, targets.y, "y");
  left = Math.round(left);
  top = Math.round(top);
  right = Math.round(right);
  bottom = Math.round(bottom);
  // Abaixo do mínimo, quem cede é a borda arrastada; a oposta fica parada.
  if (right - left < MIN_SIZE) {
    if (handle.includes("w")) left = right - MIN_SIZE;
    else right = left + MIN_SIZE;
  }
  if (bottom - top < MIN_SIZE) {
    if (handle.includes("n")) top = bottom - MIN_SIZE;
    else bottom = top + MIN_SIZE;
  }
  return { x: left, y: top, w: right - left, h: bottom - top, guides };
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
