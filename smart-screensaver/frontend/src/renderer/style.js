// Conversão do estilo salvo no layout em CSS.
import { ensureFont, fontStack } from "../shared/fonts.js";

const SHADOW = "0 2px 4px rgba(0,0,0,.35), 0 4px 18px rgba(0,0,0,.35)";

export function textStyle(style = {}) {
  if (style.font_family) ensureFont(style.font_family);
  return {
    color: style.color || "#ffffff",
    "font-family": fontStack(style.font_family),
    "font-size": `${Number(style.font_size) || 32}px`,
    "font-weight": String(style.font_weight || 400),
    "font-style": style.italic ? "italic" : "normal",
    "text-align": style.text_align || "left",
    "letter-spacing": style.letter_spacing ? `${style.letter_spacing}px` : "normal",
    "line-height": style.line_height ? String(style.line_height) : "1.15",
    "text-transform": style.uppercase ? "uppercase" : "none",
    "text-shadow": style.shadow ? SHADOW : "none",
  };
}

const JUSTIFY = { left: "flex-start", center: "center", right: "flex-end" };
const ALIGN = { top: "flex-start", center: "center", bottom: "flex-end" };

export function boxStyle(style = {}) {
  const out = {
    "justify-content": JUSTIFY[style.text_align || "left"],
    "align-items": ALIGN[style.v_align || "center"],
  };
  if (style.background) out.background = style.background;
  if (style.radius) out["border-radius"] = `${style.radius}px`;
  if (style.padding) out.padding = `${style.padding}px`;
  if (style.border_width) {
    out.border = `${style.border_width}px solid ${style.border_color || "#ffffff55"}`;
  }
  if (style.backdrop_blur) {
    const blur = `blur(${style.backdrop_blur}px)`;
    out["backdrop-filter"] = blur;
    out["-webkit-backdrop-filter"] = blur;
  }
  if (style.box_shadow) out["box-shadow"] = "0 10px 40px rgba(0,0,0,.35)";
  return out;
}
