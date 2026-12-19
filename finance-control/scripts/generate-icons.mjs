/**
 * Gera os ícones do aplicativo a partir de um SVG:
 *   build/icon.png  (512x512, usado pelo Electron/janela)
 *   build/icon.ico  (16..256, usado pelo .exe, atalhos e instalador)
 *   src/renderer/public/logo.svg (logotipo exibido na interface)
 *
 * O SVG é rasterizado no Chromium (Playwright). Os tamanhos pequenos do .ico são
 * gravados como bitmap 32 bits (DIB) para máxima compatibilidade com o NSIS;
 * o tamanho 256 é gravado como PNG, como recomenda o Windows.
 *
 * Uso: npm run icons
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#16233f"/>
      <stop offset="1" stop-color="#0a1120"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#0ea371"/>
      <stop offset="1" stop-color="#5eead4"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fde68a"/>
      <stop offset="1" stop-color="#f59e0b"/>
    </linearGradient>
  </defs>
  <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#bg)"/>
  <rect x="16.5" y="16.5" width="479" height="479" rx="111.5" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="3"/>
  <rect x="112" y="276" width="72" height="124" rx="22" fill="url(#bar)" opacity="0.72"/>
  <rect x="220" y="208" width="72" height="192" rx="22" fill="url(#bar)" opacity="0.86"/>
  <rect x="328" y="140" width="72" height="260" rx="22" fill="url(#bar)"/>
  <circle cx="148" cy="190" r="34" fill="url(#gold)"/>
</svg>`;

const ICO_SIZES = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256];

/** Monta um BMP 32 bits (DIB, de baixo para cima) com máscara AND para o .ico. */
function rgbaToDib(rgba, size) {
  const header = Buffer.alloc(40);
  header.writeUInt32LE(40, 0); // biSize
  header.writeInt32LE(size, 4); // biWidth
  header.writeInt32LE(size * 2, 8); // biHeight (XOR + AND)
  header.writeUInt16LE(1, 12); // biPlanes
  header.writeUInt16LE(32, 14); // biBitCount
  header.writeUInt32LE(0, 16); // BI_RGB
  const xor = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    const srcRow = size - 1 - y;
    for (let x = 0; x < size; x++) {
      const s = (srcRow * size + x) * 4;
      const d = (y * size + x) * 4;
      xor[d] = rgba[s + 2]; // B
      xor[d + 1] = rgba[s + 1]; // G
      xor[d + 2] = rgba[s]; // R
      xor[d + 3] = rgba[s + 3]; // A
    }
  }
  const maskRowBytes = Math.ceil(size / 32) * 4;
  const and = Buffer.alloc(maskRowBytes * size); // tudo 0: a transparência vem do canal alfa
  return Buffer.concat([header, xor, and]);
}

function buildIco(images) {
  const dir = Buffer.alloc(6 + images.length * 16);
  dir.writeUInt16LE(0, 0);
  dir.writeUInt16LE(1, 2);
  dir.writeUInt16LE(images.length, 4);
  let offset = dir.length;
  images.forEach((img, i) => {
    const e = 6 + i * 16;
    dir.writeUInt8(img.size >= 256 ? 0 : img.size, e);
    dir.writeUInt8(img.size >= 256 ? 0 : img.size, e + 1);
    dir.writeUInt8(0, e + 2);
    dir.writeUInt8(0, e + 3);
    dir.writeUInt16LE(1, e + 4);
    dir.writeUInt16LE(32, e + 6);
    dir.writeUInt32LE(img.data.length, e + 8);
    dir.writeUInt32LE(offset, e + 12);
    offset += img.data.length;
  });
  return Buffer.concat([dir, ...images.map((i) => i.data)]);
}

async function main() {
  // Usa o Chromium do sistema quando houver (ex.: CI); senão, o do Playwright.
  const systemChromium = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(
    existsSync(systemChromium) ? { executablePath: systemChromium } : {},
  );
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  const render = (size, asPng) =>
    page.evaluate(
      async ({ svg, size, asPng }) => {
        const img = new Image();
        img.src = 'data:image/svg+xml;base64,' + btoa(svg);
        await img.decode();
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, size, size);
        if (asPng) return c.toDataURL('image/png').split(',')[1];
        return Array.from(ctx.getImageData(0, 0, size, size).data);
      },
      { svg: LOGO_SVG, size, asPng },
    );

  const images = [];
  for (const size of ICO_SIZES) {
    if (size >= 256) {
      images.push({ size, data: Buffer.from(await render(size, true), 'base64') });
    } else {
      images.push({ size, data: rgbaToDib(Uint8Array.from(await render(size, false)), size) });
    }
  }
  mkdirSync(resolve(root, 'build'), { recursive: true });
  writeFileSync(resolve(root, 'build/icon.ico'), buildIco(images));
  writeFileSync(resolve(root, 'build/icon.png'), Buffer.from(await render(512, true), 'base64'));
  mkdirSync(resolve(root, 'src/renderer/public'), { recursive: true });
  writeFileSync(resolve(root, 'src/renderer/public/logo.svg'), LOGO_SVG);
  writeFileSync(resolve(root, 'src/renderer/public/icon-256.png'), Buffer.from(await render(256, true), 'base64'));
  await browser.close();
  console.log('Ícones gerados em build/ e src/renderer/public/.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
