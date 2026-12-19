import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'],
    environment: 'node',
    // Fixa o fuso para garantir que nenhum cálculo dependa do horário da máquina.
    env: { TZ: 'America/Sao_Paulo' },
    testTimeout: 20000,
  },
});
