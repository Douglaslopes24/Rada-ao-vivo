// "Ajustar à caixa": o conteúdo do elemento cresce e diminui junto com a caixa,
// seja qual for a alça arrastada. Compartilhado entre o palco e o editor.
//
// Liga com style.auto_fit = true. Elementos novos de relógio, clima e sensor já
// nascem com a opção ligada; os que existiam antes dela mantêm o visual (a
// fonte manda) até a opção ser ligada no editor.

// Tipos que aceitam o ajuste.
export const FIT_TYPES = new Set(["clock", "weather", "entity", "text"]);

// Variações que já se desenham ocupando a caixa inteira (SVG).
const SELF_SIZED = {
  clock: (props) => ["analog", "ring"].includes(props?.style),
  text: (props) => Boolean(props?.scroll),
};

/** O tipo aceita o ajuste (independente de estar ligado). */
export function fitSupported(el) {
  if (!el || !FIT_TYPES.has(el.type)) return false;
  return !SELF_SIZED[el.type]?.(el.props);
}

/** O ajuste está ligado para este elemento. */
export function autoFit(el) {
  return fitSupported(el) && el.style?.auto_fit === true;
}

export const MIN_FIT_FONT = 4;
export const MAX_FIT_FONT = 2000;

/**
 * Próximo tamanho de fonte para que um conteúdo de (w × h), medido com a fonte
 * `current`, caiba em (W × H). Com w = null só a altura conta (largura fluida).
 * Devolve undefined quando já está bom.
 */
export function nextFitSize(current, w, h, W, H) {
  if (!current || !h || !W || !H || w === 0 || w === undefined) return undefined;
  const k = w === null ? H / h : Math.min(W / w, H / h);
  const next = Math.max(MIN_FIT_FONT, Math.min(MAX_FIT_FONT, current * k));
  return Math.abs(next - current) < 0.25 ? undefined : next;
}
