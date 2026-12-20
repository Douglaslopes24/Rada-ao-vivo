/**
 * Implementação Electron de `PlatformBridge` (diálogos, PDF, arquivos, inicialização).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { app, BrowserWindow, dialog, shell } from 'electron';
import type { PlatformBridge } from './ipc/handlers';
import type { Settings } from '../shared/types';

export interface PlatformHooks {
  getWindow(): BrowserWindow | null;
  onRestored(): void;
  onSettingsChanged(settings: Settings): void;
}

export function createPlatformBridge(hooks: PlatformHooks): PlatformBridge {
  const parent = () => {
    const w = hooks.getWindow();
    return w && !w.isDestroyed() ? w : undefined;
  };

  return {
    appVersion: app.getVersion(),
    electronVersion: process.versions.electron ?? '',
    platform: process.platform,

    async saveDialog({ title, defaultPath, filters }) {
      const opts = { title, defaultPath: path.join(app.getPath('documents'), defaultPath), filters };
      const w = parent();
      const r = w ? await dialog.showSaveDialog(w, opts) : await dialog.showSaveDialog(opts);
      return r.canceled || !r.filePath ? null : r.filePath;
    },

    async openDialog({ title, filters }) {
      const opts = { title, filters, properties: ['openFile' as const] };
      const w = parent();
      const r = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
      return r.canceled ? null : (r.filePaths[0] ?? null);
    },

    async chooseFolder(title) {
      const opts = { title, properties: ['openDirectory' as const, 'createDirectory' as const] };
      const w = parent();
      const r = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
      return r.canceled ? null : (r.filePaths[0] ?? null);
    },

    async confirm({ title, message, detail, confirmLabel }) {
      const opts = {
        type: 'question' as const,
        title,
        message,
        detail,
        buttons: [confirmLabel, 'Cancelar'],
        defaultId: 1,
        cancelId: 1,
        noLink: true,
      };
      const w = parent();
      const r = w ? await dialog.showMessageBox(w, opts) : await dialog.showMessageBox(opts);
      return r.response === 0;
    },

    async openPath(target) {
      fs.mkdirSync(target, { recursive: true });
      const err = await shell.openPath(target);
      if (err) throw new Error(err);
    },

    async printToPdf(html) {
      // Janela oculta, sem preload, sem JavaScript: apenas renderiza o HTML do relatório.
      const tmp = path.join(os.tmpdir(), `finance-control-relatorio-${process.pid}-${Date.now()}.html`);
      fs.writeFileSync(tmp, html, 'utf8');
      const win = new BrowserWindow({
        show: false,
        webPreferences: { javascript: false, sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false },
      });
      try {
        await win.loadFile(tmp);
        const pdf = await win.webContents.printToPDF({
          pageSize: 'A4',
          printBackground: true,
          margins: { top: 0.4, bottom: 0.5, left: 0.4, right: 0.4 },
          displayHeaderFooter: true,
          headerTemplate: '<span></span>',
          footerTemplate:
            '<div style="width:100%;font-size:8px;color:#64748b;text-align:center;font-family:Segoe UI,Arial">Finance Control · página <span class="pageNumber"></span> de <span class="totalPages"></span></div>',
        });
        return new Uint8Array(pdf);
      } finally {
        win.destroy();
        fs.rmSync(tmp, { force: true });
      }
    },

    async writeFile(target, data) {
      await fs.promises.writeFile(target, data);
      shell.showItemInFolder(target);
    },

    setOpenAtLogin(open) {
      if (process.platform !== 'win32' && process.platform !== 'darwin') return;
      app.setLoginItemSettings({ openAtLogin: open, args: ['--minimized'] });
    },

    onRestored: () => hooks.onRestored(),
    onSettingsChanged: (s) => hooks.onSettingsChanged(s),
  };
}
