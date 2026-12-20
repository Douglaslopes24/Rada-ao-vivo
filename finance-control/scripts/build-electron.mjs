// Empacota o processo principal e o preload com esbuild (um arquivo cada, sem node_modules).
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const dev = process.argv.includes('--dev');

await build({
  entryPoints: { 'main/index': 'src/main/index.ts', 'preload/index': 'src/preload/index.ts' },
  outdir: 'dist',
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node22',
  external: ['electron'],
  sourcemap: dev ? 'inline' : false,
  minify: !dev,
  keepNames: true,
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': JSON.stringify(dev ? 'development' : 'production') },
  logLevel: 'info',
});

fs.copyFileSync(path.resolve('node_modules/sql.js/dist/sql-wasm.wasm'), path.resolve('dist/main/sql-wasm.wasm'));
console.log('sql-wasm.wasm copiado para dist/main');
