// Ícones de clima ilustrados (SVG próprio), com animação opcional.
import { css, html, svg } from "lit";

const SUN = "#ffc93c";
const RAY = "#ffb300";
const MOON = "#f6e7a8";
const CLOUD = "#f3f6fa";
const CLOUD_BACK = "#c5d0dc";
const CLOUD_DARK = "#8a96a6";
const RAIN = "#4fa3f7";
const SNOW = "#e3f2fd";
const BOLT = "#ffd43b";

// Nuvem de 34×23 (x 4–38, y 1–24), posicionada pelo centro.
function cloud(cx, cy, scale, fill, cls = "drift") {
  return svg`<g class=${cls}><g transform="translate(${cx - 21 * scale} ${cy - 12.5 * scale}) scale(${scale})" fill=${fill}>
    <circle cx="12" cy="16" r="8"></circle>
    <circle cx="21" cy="11" r="10"></circle>
    <circle cx="30" cy="16" r="8"></circle>
    <rect x="12" y="14" width="18" height="10"></rect>
  </g></g>`;
}

function sun(cx, cy, r) {
  const rays = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x1 = cx + Math.cos(a) * (r + 3.5);
    const y1 = cy + Math.sin(a) * (r + 3.5);
    const x2 = cx + Math.cos(a) * (r + 8);
    const y2 = cy + Math.sin(a) * (r + 8);
    rays.push(svg`<line x1=${x1} y1=${y1} x2=${x2} y2=${y2}></line>`);
  }
  return svg`<g class="spin" style="transform-origin:${cx}px ${cy}px" stroke=${RAY} stroke-width="2.6" stroke-linecap="round">${rays}</g>
    <circle cx=${cx} cy=${cy} r=${r} fill=${SUN}></circle>`;
}

// Lua crescente (círculo de raio 16 em 30,32 menos um de raio 13 em 38,26).
function moon(cx = 32, cy = 32, scale = 1) {
  return svg`<g class="rock" style="transform-origin:${cx}px ${cy}px">
    <path transform="translate(${cx - 32 * scale} ${cy - 32 * scale}) scale(${scale})" fill=${MOON}
      d="M29.69 16.01A16 16 0 1 0 45.27 36.77 13 13 0 0 1 29.69 16.01Z"></path>
  </g>`;
}

// Estrela de quatro pontas.
function star(x, y, size, delay) {
  const k = size * 0.28;
  const d = `M${x} ${y - size}L${x + k} ${y - k}L${x + size} ${y}L${x + k} ${y + k}L${x} ${y + size}L${x - k} ${y + k}L${x - size} ${y}L${x - k} ${y - k}Z`;
  return svg`<path class="twinkle" style="transform-origin:${x}px ${y}px;animation-delay:${delay}s" fill="#fff8d6" d=${d}></path>`;
}

const drops = (xs, top = 42, delay = 0.35) =>
  xs.map(
    (x, i) => svg`<line class="drop" style="animation-delay:${i * delay}s" x1=${x} y1=${top} x2=${x - 2} y2=${top + 7}
      stroke=${RAIN} stroke-width="2.6" stroke-linecap="round"></line>`,
  );

const flakes = (xs, top = 44) =>
  xs.map(
    (x, i) => svg`<g class="flake" style="animation-delay:${i * 0.8}s;transform-origin:${x}px ${top}px">
      <circle cx=${x} cy=${top} r="3" fill=${SNOW}></circle>
    </g>`,
  );

const hail = (xs, top = 44) =>
  xs.map(
    (x, i) => svg`<circle class="hail" style="animation-delay:${i * 0.3}s" cx=${x} cy=${top} r="2.4"
      fill="#ffffff" stroke="#9cc9f5" stroke-width="1"></circle>`,
  );

const bolt = (x = 31, y = 32) =>
  svg`<path class="bolt" fill=${BOLT} stroke="#f2b705" stroke-width="0.8" stroke-linejoin="round"
    d="M${x + 5} ${y}L${x - 5} ${y + 15}H${x + 1}L${x - 3} ${y + 28}L${x + 11} ${y + 10}H${x + 4}L${x + 9} ${y}Z"></path>`;

const fog = () =>
  [44, 50, 56].map(
    (y, i) => svg`<line class="fogline" style="animation-delay:${i * 0.7}s" x1=${12 + (i % 2) * 6} y1=${y} x2=${50 - (i % 2) * 4} y2=${y}
      stroke="#d5dde6" stroke-width="3" stroke-linecap="round"></line>`,
  );

const wind = (y0 = 22, count = 3) =>
  [
    `M8 ${y0}H38a6 6 0 1 0-6-6`,
    `M8 ${y0 + 10}H48a6 6 0 1 1-6 6`,
    `M14 ${y0 + 20}H34a5 5 0 1 1-5 5`,
  ]
    .slice(0, count)
    .map(
      (d, i) => svg`<path class="gust" style="animation-delay:${i * 0.6}s" d=${d} fill="none"
        stroke="#d6e8f3" stroke-width="3.4" stroke-linecap="round"></path>`,
    );

const ART = {
  sunny: () => sun(32, 32, 12),
  "clear-night": () => svg`${moon()}${star(51, 15, 5, 0)}${star(12, 48, 3.5, 1.1)}${star(54, 44, 3, 0.5)}`,
  partlycloudy: () => svg`${sun(24, 24, 9)}${cloud(36, 40, 1.05, CLOUD)}`,
  "partlycloudy-night": () => svg`${moon(26, 26, 0.7)}${star(51, 13, 4, 0.4)}${cloud(36, 40, 1.05, CLOUD)}`,
  cloudy: () => svg`${cloud(40, 25, 0.9, CLOUD_BACK, "drift slow")}${cloud(28, 37, 1.2, CLOUD)}`,
  fog: () => svg`${cloud(32, 24, 1.1, CLOUD_BACK)}${fog()}`,
  rainy: () => svg`${drops([22, 32, 42])}${cloud(32, 26, 1.2, CLOUD)}`,
  pouring: () => svg`${drops([18, 26, 34, 42, 50], 42, 0.2)}${cloud(32, 26, 1.25, CLOUD_DARK)}`,
  lightning: () => svg`${cloud(32, 24, 1.2, CLOUD_DARK)}${bolt()}`,
  "lightning-rainy": () => svg`${drops([20, 44])}${cloud(32, 24, 1.2, CLOUD_DARK)}${bolt()}`,
  snowy: () => svg`${flakes([22, 32, 42])}${cloud(32, 26, 1.2, CLOUD)}`,
  "snowy-rainy": () => svg`${drops([22, 42])}${flakes([32])}${cloud(32, 26, 1.2, CLOUD)}`,
  hail: () => svg`${hail([22, 32, 42])}${cloud(32, 26, 1.2, CLOUD_BACK)}`,
  windy: () => wind(),
  "windy-variant": () => svg`${cloud(30, 22, 1, CLOUD)}${wind(38, 2)}`,
  exceptional: () =>
    svg`<path d="M32 8L58 54H6Z" fill="#ff8a65" stroke="#ff7043" stroke-width="3" stroke-linejoin="round"></path>
      <rect x="29.5" y="24" width="5" height="16" rx="2.5" fill="#fff"></rect><circle cx="32" cy="46" r="3" fill="#fff"></circle>`,
};

/** Nome da ilustração para a condição do Home Assistant (dia/noite). */
export function artName(condition, night) {
  if (night && condition === "sunny") return "clear-night";
  if (night && condition === "partlycloudy") return "partlycloudy-night";
  return ART[condition] ? condition : "cloudy";
}

export function weatherArt(condition, night, size, animated = true) {
  const draw = ART[artName(condition, night)];
  return html`<svg class="wa ${animated ? "" : "still"}" viewBox="0 0 64 64" width=${size} height=${size} aria-hidden="true">
    ${draw()}
  </svg>`;
}

export const weatherArtStyles = css`
  svg.wa {
    flex: none;
    overflow: visible;
    filter: drop-shadow(0 0.03em 0.06em rgba(0, 0, 0, 0.25));
  }
  .wa .spin {
    animation: wa-spin 24s linear infinite;
  }
  .wa .drift {
    animation: wa-drift 7s ease-in-out infinite alternate;
  }
  .wa .drift.slow {
    animation-duration: 11s;
    animation-direction: alternate-reverse;
  }
  .wa .rock {
    animation: wa-rock 8s ease-in-out infinite alternate;
  }
  .wa .twinkle {
    animation: wa-twinkle 2.6s ease-in-out infinite;
  }
  .wa .drop {
    animation: wa-drop 1.1s linear infinite;
  }
  .wa .flake {
    animation: wa-flake 3.2s linear infinite;
  }
  .wa .hail {
    animation: wa-hail 0.9s ease-in infinite;
  }
  .wa .bolt {
    animation: wa-flash 2.8s ease-in-out infinite;
  }
  .wa .fogline {
    animation: wa-fog 5s ease-in-out infinite alternate;
  }
  .wa .gust {
    animation: wa-gust 3s ease-in-out infinite alternate;
  }
  .wa.still *,
  .wa.still {
    animation: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .wa * {
      animation: none !important;
    }
  }
  @keyframes wa-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes wa-drift {
    from {
      transform: translateX(-1.5px);
    }
    to {
      transform: translateX(1.5px);
    }
  }
  @keyframes wa-rock {
    from {
      transform: rotate(-6deg);
    }
    to {
      transform: rotate(6deg);
    }
  }
  @keyframes wa-twinkle {
    50% {
      transform: scale(0.4);
      opacity: 0.4;
    }
  }
  @keyframes wa-drop {
    from {
      transform: translate(0, -4px);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    to {
      transform: translate(-3px, 12px);
      opacity: 0;
    }
  }
  @keyframes wa-flake {
    from {
      transform: translate(0, -4px) rotate(0);
      opacity: 0;
    }
    25% {
      opacity: 1;
    }
    to {
      transform: translate(2px, 14px) rotate(180deg);
      opacity: 0;
    }
  }
  @keyframes wa-hail {
    from {
      transform: translateY(-4px);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    to {
      transform: translateY(12px);
      opacity: 0;
    }
  }
  @keyframes wa-flash {
    0%,
    40%,
    100% {
      opacity: 1;
    }
    45%,
    55% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }
  @keyframes wa-fog {
    from {
      transform: translateX(-3px);
    }
    to {
      transform: translateX(3px);
    }
  }
  @keyframes wa-gust {
    from {
      transform: translateX(-2.5px);
      opacity: 0.7;
    }
    to {
      transform: translateX(2.5px);
      opacity: 1;
    }
  }
`;
