// Gera os dois arquivos que a integração serve ao navegador:
//   smart-screensaver.js        – runtime carregado em todas as páginas do HA
//   smart-screensaver-panel.js  – editor visual (painel lateral)
// Uso: node build.mjs [--watch | --check]
import * as esbuild from "esbuild";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const outdir = path.resolve(root, "../custom_components/smart_screensaver/frontend");
const banner = "/* Smart Screensaver – https://github.com/douglaslopes24/smart-screensaver (MIT) */";

const entries = {
  "smart-screensaver": "src/runtime/index.js",
  "smart-screensaver-panel": "src/editor/panel.js",
};

const options = {
  entryPoints: Object.fromEntries(
    Object.entries(entries).map(([name, file]) => [name, path.join(root, file)]),
  ),
  outdir,
  bundle: true,
  format: "esm",
  target: ["es2021", "chrome92", "safari15"],
  minify: true,
  legalComments: "none",
  banner: { js: banner },
  logLevel: "info",
};

const mode = process.argv[2];

if (mode === "--watch") {
  const ctx = await esbuild.context({ ...options, minify: false });
  await ctx.watch();
} else if (mode === "--check") {
  // Confere se os arquivos publicados correspondem ao código-fonte.
  const result = await esbuild.build({ ...options, write: false, logLevel: "silent" });
  let stale = false;
  for (const file of result.outputFiles) {
    const current = await readFile(file.path, "utf8").catch(() => "");
    if (current !== file.text) {
      console.error(`Desatualizado: ${path.relative(root, file.path)} (rode npm run build)`);
      stale = true;
    }
  }
  if (stale) process.exit(1);
  console.log("Arquivos de frontend em dia.");
} else {
  await esbuild.build(options);
}
