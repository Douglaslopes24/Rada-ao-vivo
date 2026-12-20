import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Interface (processo de renderização). Servida pelo protocolo interno app://finance-control.
export default defineConfig({
  root: path.resolve('src/renderer'),
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve('src/renderer'),
      '@shared': path.resolve('src/shared'),
      '@core': path.resolve('src/core'),
    },
  },
  build: {
    outDir: path.resolve('dist/renderer'),
    emptyOutDir: true,
    target: 'chrome130',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
    reportCompressedSize: false,
  },
  server: { port: 5183, strictPort: true },
});
