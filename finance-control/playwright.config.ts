/**
 * Testes ponta a ponta: abrem o aplicativo Electron de verdade e usam a interface como o usuário.
 * Rodar com `npm run test:e2e` (Linux sem monitor: `xvfb-run -a npm run test:e2e`).
 * Para testar o app já empacotado: FC_EXECUTABLE=caminho/do/executável npx playwright test
 */
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  workers: 1,
  fullyParallel: false,
  reporter: [['list']],
  use: { trace: 'off' },
});
