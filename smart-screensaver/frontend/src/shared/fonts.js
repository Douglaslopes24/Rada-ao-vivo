// Fontes disponíveis. As do Google só carregam se o tablet tiver internet;
// sem internet o navegador usa a fonte de reserva.
export const FONTS = [
  { value: "system-ui", label: "Sistema" },
  { value: "Roboto", label: "Roboto" },
  { value: "Inter", label: "Inter", google: "100..900" },
  { value: "Montserrat", label: "Montserrat", google: "100..900" },
  { value: "Poppins", label: "Poppins", google: "100;200;300;400;500;600;700;800;900" },
  { value: "Lato", label: "Lato", google: "100;300;400;700;900" },
  { value: "Oswald", label: "Oswald", google: "200..700" },
  { value: "Bebas Neue", label: "Bebas Neue", google: true },
  { value: "Playfair Display", label: "Playfair Display", google: "400..900" },
  { value: "Merriweather", label: "Merriweather", google: "300;400;700;900" },
  { value: "Orbitron", label: "Orbitron", google: "400..900" },
  { value: "Space Grotesk", label: "Space Grotesk", google: "300..700" },
  { value: "JetBrains Mono", label: "JetBrains Mono", google: "100..800" },
  { value: "Georgia", label: "Georgia" },
  { value: "Courier New", label: "Courier New" },
];

const loaded = new Set();

export function fontStack(family) {
  if (!family || family === "system-ui") {
    return "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  }
  const serif = ["Playfair Display", "Merriweather", "Georgia"].includes(family);
  const mono = ["JetBrains Mono", "Courier New"].includes(family);
  const fallback = mono ? "monospace" : serif ? "serif" : "sans-serif";
  return `'${family}', ${fallback}`;
}

export function ensureFont(family) {
  const font = FONTS.find((f) => f.value === family);
  if (!font?.google || loaded.has(family)) return;
  loaded.add(family);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  const weights = typeof font.google === "string" ? `:wght@${font.google}` : "";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}${weights}&display=swap`;
  document.head.appendChild(link);
}
