// Modo desenvolvimento: Vite (interface com recarga) + Electron.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);
const server = await createServer({ configFile: 'vite.config.mts' });
await server.listen();
const url = server.resolvedUrls?.local?.[0] ?? 'http://localhost:5183/';

await new Promise((resolve, reject) => {
  const p = spawn(process.execPath, ['scripts/build-electron.mjs', '--dev'], { stdio: 'inherit' });
  p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('Falha ao compilar o processo principal'))));
});

const electron = require('electron');
const child = spawn(electron, ['.'], { stdio: 'inherit', env: { ...process.env, VITE_DEV_SERVER_URL: url } });
child.on('exit', async () => {
  await server.close();
  process.exit(0);
});
