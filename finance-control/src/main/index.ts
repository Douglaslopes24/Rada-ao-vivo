/**
 * Processo principal do Electron.
 *
 * Segurança: a interface roda isolada (contextIsolation, sandbox, sem Node), servida pelo
 * protocolo interno `app://finance-control` com CSP restritiva. Toda operação passa pelo
 * preload → IPC único → roteador com allowlist e validação. Navegação, novas janelas e
 * permissões do navegador são bloqueadas.
 */
import fs from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow, dialog, ipcMain, Menu, nativeTheme, powerMonitor, protocol, session, type WebContents } from 'electron';
import { AppCore, DatabaseCorruptError, resolvePaths } from './appCore';
import { SchemaTooNewError } from './db/migrations';
import { createHandlers } from './ipc/handlers';
import { createRouter, isMutation } from './ipc/router';
import { createLogger } from './logger';
import { checkNotifications } from './notifications';
import { createPlatformBridge } from './platform';
import { ensureRecurrencesGenerated } from './services/recurrences';
import { getSettings } from './services/settings';
import { API_METHODS, IPC_CHANNEL, IPC_EVENT_PREFIX, type ApiEvent, type ApiMethod } from '../shared/api-methods';
import { todayISO } from '../shared/dates';
import type { Settings } from '../shared/types';

const APP_ID = 'br.com.financecontrol.app';
const SCHEME = 'app';
const HOST = 'finance-control';
const APP_ORIGIN = `${SCHEME}://${HOST}`;
const DEV_URL = !app.isPackaged ? process.env.VITE_DEV_SERVER_URL : undefined;
const RENDERER_DIR = path.join(__dirname, '..', 'renderer');
const START_MINIMIZED = process.argv.includes('--minimized');

/** Cores da barra de título (devem combinar com o fundo da barra superior da interface). */
const CHROME = {
  light: { color: '#f4f6fa', symbolColor: '#334155' },
  dark: { color: '#0b1120', symbolColor: '#cbd5e1' },
} as const;

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
};

// --- Pastas de dados ---------------------------------------------------------------
// Padrão: %APPDATA%\Finance Control (preservada em atualizações e na desinstalação).
const dataOverride = process.env.FINANCE_CONTROL_DATA_DIR;
if (dataOverride) app.setPath('userData', path.resolve(dataOverride));
const DATA_DIR = app.getPath('userData');
app.setPath('sessionData', path.join(DATA_DIR, 'navegador'));
const logger = createLogger(path.join(DATA_DIR, 'logs'));

// Data simulada apenas para testes automatizados (ignorada no app instalado).
const fakeToday = !app.isPackaged ? process.env.FINANCE_CONTROL_TODAY : undefined;
const clock = () => fakeToday ?? todayISO();

process.on('uncaughtException', (err) => logger.error('Exceção não tratada', err));
process.on('unhandledRejection', (err) => logger.error('Promessa rejeitada', err));

protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, codeCache: true } },
]);

if (process.platform === 'win32') app.setAppUserModelId(APP_ID);
// Interface sempre em português do Brasil (datas dd/mm/aaaa nos campos nativos, R$).
app.commandLine.appendSwitch('lang', 'pt-BR');

let mainWindow: BrowserWindow | null = null;
let core: AppCore | null = null;
let quitting = false;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });
  app.whenReady().then(start).catch((err) => {
    logger.error('Falha ao iniciar', err);
    dialog.showErrorBox('Finance Control', `Não foi possível iniciar o programa.\n\n${(err as Error).message}`);
    app.exit(1);
  });
}

// --- Inicialização ---------------------------------------------------------------------
async function start(): Promise<void> {
  logger.info(`Iniciando Finance Control ${app.getVersion()} (Electron ${process.versions.electron})`);
  Menu.setApplicationMenu(null);
  hardenSession();
  registerProtocol();

  const wasm = new Uint8Array(fs.readFileSync(path.join(__dirname, 'sql-wasm.wasm')));
  core = new AppCore(resolvePaths(DATA_DIR), wasm, clock);
  if (!(await openDatabase(core))) {
    app.exit(0);
    return;
  }

  const settings = getSettings(core.ctx);
  nativeTheme.themeSource = settings.theme;

  try {
    core.runScheduledBackup();
  } catch (err) {
    logger.error('Falha no backup automático', err);
  }

  registerIpc(core);
  createWindow();
  startBackgroundTasks(core);
}

/** Abre o banco; trata arquivo danificado e versão incompatível com diálogos claros. */
async function openDatabase(c: AppCore): Promise<boolean> {
  try {
    await c.init();
    return true;
  } catch (err) {
    if (err instanceof SchemaTooNewError) {
      dialog.showErrorBox(
        'Finance Control',
        'Seus dados foram gravados por uma versão mais nova do Finance Control.\n\nInstale a versão mais recente do programa para continuar. Nenhum dado foi alterado.',
      );
      return false;
    }
    if (!(err instanceof DatabaseCorruptError)) throw err;
    logger.error('Banco de dados danificado', err);
    return recoverDatabase(c);
  }
}

async function recoverDatabase(c: AppCore): Promise<boolean> {
  const choice = dialog.showMessageBoxSync({
    type: 'error',
    title: 'Finance Control',
    message: 'O arquivo de dados do Finance Control está danificado.',
    detail:
      'Isso pode acontecer após uma queda de energia ou falha no disco.\n\n' +
      'Recomendado: restaurar o backup automático mais recente. O arquivo danificado será guardado na pasta de dados, nada é apagado.',
    buttons: ['Restaurar o backup mais recente', 'Começar com dados vazios', 'Sair'],
    defaultId: 0,
    cancelId: 2,
    noLink: true,
  });
  if (choice === 0) {
    const used = await c.recoverFromLatestBackup();
    if (used) {
      dialog.showMessageBoxSync({
        type: 'info',
        title: 'Finance Control',
        message: 'Dados restaurados com sucesso.',
        detail: `Foi usado o backup de ${used.createdAt.replace('T', ' às ')}. Lançamentos feitos depois dele precisarão ser refeitos.`,
      });
      return true;
    }
    dialog.showMessageBoxSync({ type: 'warning', title: 'Finance Control', message: 'Nenhum backup válido foi encontrado.' });
    return recoverDatabase(c);
  }
  if (choice === 1) {
    const sure = dialog.showMessageBoxSync({
      type: 'warning',
      title: 'Finance Control',
      message: 'Começar com dados vazios?',
      detail: 'O arquivo danificado será guardado (renomeado) na pasta de dados. Você poderá restaurar um backup depois, em Backup e restauração.',
      buttons: ['Começar com dados vazios', 'Voltar'],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    });
    if (sure !== 0) return recoverDatabase(c);
    await c.startFresh();
    return true;
  }
  return false;
}

// --- Segurança -------------------------------------------------------------------------
function hardenSession(): void {
  const ses = session.defaultSession;
  // 100% offline: sem corretor ortográfico (evita o download de dicionários da internet).
  try {
    ses.setSpellCheckerEnabled(false);
    ses.setSpellCheckerLanguages([]);
  } catch {
    /* indisponível nesta plataforma */
  }
  ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
  ses.setPermissionCheckHandler(() => false);
  // Nenhum acesso à rede: o aplicativo funciona 100% offline.
  ses.webRequest.onBeforeRequest((details, callback) => {
    const url = details.url;
    const allowed =
      url.startsWith(`${APP_ORIGIN}/`) ||
      url.startsWith('data:') ||
      url.startsWith('devtools:') ||
      url.startsWith('file:') ||
      (DEV_URL !== undefined && (url.startsWith(DEV_URL) || url.startsWith(DEV_URL.replace(/^http/, 'ws'))));
    callback({ cancel: !allowed });
  });
}

function isTrustedUrl(url: string): boolean {
  return url.startsWith(`${APP_ORIGIN}/`) || (DEV_URL !== undefined && url.startsWith(DEV_URL));
}

app.on('web-contents-created', (_e, contents: WebContents) => {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  contents.on('will-navigate', (event, url) => {
    if (!isTrustedUrl(url)) event.preventDefault();
  });
  contents.on('will-attach-webview', (event) => event.preventDefault());
});

function registerProtocol(): void {
  protocol.handle(SCHEME, async (request) => {
    const url = new URL(request.url);
    if (url.host !== HOST) return new Response('Não encontrado', { status: 404 });
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/' || rel === '') rel = '/index.html';
    const full = path.normalize(path.join(RENDERER_DIR, rel));
    if (!full.startsWith(RENDERER_DIR + path.sep)) return new Response('Proibido', { status: 403 });
    try {
      const body = await fs.promises.readFile(full);
      return new Response(new Uint8Array(body), {
        status: 200,
        headers: {
          'Content-Type': MIME[path.extname(full).toLowerCase()] ?? 'application/octet-stream',
          'Content-Security-Policy': CSP,
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-cache',
        },
      });
    } catch {
      return new Response('Não encontrado', { status: 404 });
    }
  });
}

// --- IPC -------------------------------------------------------------------------------
function send(event: ApiEvent, payload?: unknown): void {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(IPC_EVENT_PREFIX + event, payload);
}

function applyTheme(theme: Settings['theme']): void {
  nativeTheme.themeSource = theme;
  updateTitleBar();
  send('theme-changed', theme);
}

function updateTitleBar(): void {
  if (!mainWindow || mainWindow.isDestroyed() || process.platform === 'darwin') return;
  try {
    mainWindow.setTitleBarOverlay(nativeTheme.shouldUseDarkColors ? CHROME.dark : CHROME.light);
  } catch {
    // sem overlay nesta plataforma
  }
}

function registerIpc(c: AppCore): void {
  const platform = createPlatformBridge({
    getWindow: () => mainWindow,
    onRestored: () => {
      applyTheme(getSettings(c.ctx).theme);
    },
    onSettingsChanged: (s) => applyTheme(s.theme),
  });
  const dispatch = createRouter(createHandlers(c, platform), (method, err) => logger.error(`Erro em ${method}`, err));
  const known = new Set<string>(API_METHODS);

  ipcMain.handle(IPC_CHANNEL, async (event, method: unknown, payload: unknown) => {
    // Só a janela principal, carregada do protocolo interno, pode chamar a API.
    const frameUrl = event.senderFrame?.url ?? '';
    if (!mainWindow || event.sender !== mainWindow.webContents || !isTrustedUrl(frameUrl)) {
      logger.error(`Chamada IPC recusada de ${frameUrl || 'origem desconhecida'}`);
      return { ok: false, error: { code: 'VALIDATION', message: 'Origem não autorizada.' } };
    }
    const result = await dispatch(method, payload);
    if (result.ok && typeof method === 'string' && known.has(method) && isMutation(method as ApiMethod)) {
      send('data-changed', { method });
    }
    return result;
  });
}

// --- Janela ----------------------------------------------------------------------------
interface WindowState {
  width: number;
  height: number;
  x?: number;
  y?: number;
  maximized: boolean;
}

const STATE_FILE = path.join(DATA_DIR, 'janela.json');

function loadWindowState(): WindowState {
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) as WindowState;
    if (s.width >= 800 && s.height >= 560) return s;
  } catch {
    // primeira execução
  }
  return { width: 1360, height: 860, maximized: false };
}

function saveWindowState(win: BrowserWindow): void {
  try {
    const b = win.getNormalBounds();
    const state: WindowState = { width: b.width, height: b.height, x: b.x, y: b.y, maximized: win.isMaximized() };
    fs.writeFileSync(STATE_FILE, JSON.stringify(state));
  } catch {
    // não é crítico
  }
}

function createWindow(): void {
  const state = loadWindowState();
  const dark = nativeTheme.shouldUseDarkColors;
  const win = new BrowserWindow({
    width: state.width,
    height: state.height,
    x: state.x,
    y: state.y,
    minWidth: 1024,
    minHeight: 640,
    show: false,
    title: 'Finance Control',
    backgroundColor: dark ? CHROME.dark.color : CHROME.light.color,
    icon: path.join(RENDERER_DIR, 'icon-256.png'),
    titleBarStyle: 'hidden',
    titleBarOverlay: { ...(dark ? CHROME.dark : CHROME.light), height: 48 },
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
      spellcheck: false,
      devTools: !app.isPackaged,
    },
  });
  mainWindow = win;
  if (state.maximized) win.maximize();

  win.once('ready-to-show', () => {
    if (START_MINIMIZED) win.minimize();
    else win.show();
  });
  win.on('close', () => saveWindowState(win));
  win.on('closed', () => {
    mainWindow = null;
  });

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const mod = input.control || input.meta;
    const wc = win.webContents;
    if (mod && (input.key === '=' || input.key === '+')) {
      wc.setZoomLevel(Math.min(wc.getZoomLevel() + 0.5, 3));
      event.preventDefault();
    } else if (mod && input.key === '-') {
      wc.setZoomLevel(Math.max(wc.getZoomLevel() - 0.5, -2));
      event.preventDefault();
    } else if (mod && input.key === '0') {
      wc.setZoomLevel(0);
      event.preventDefault();
    } else if (!app.isPackaged && mod && input.shift && input.key.toLowerCase() === 'i') {
      wc.toggleDevTools();
    } else if (input.key === 'F5') {
      event.preventDefault();
      wc.reload();
    }
  });

  win.webContents.on('render-process-gone', (_e, details) => {
    logger.error(`Interface encerrada inesperadamente: ${details.reason}`);
    if (details.reason !== 'clean-exit' && !quitting) win.webContents.reload();
  });

  nativeTheme.on('updated', updateTitleBar);

  if (DEV_URL) void win.loadURL(DEV_URL);
  else void win.loadURL(`${APP_ORIGIN}/index.html`);
}

// --- Tarefas em segundo plano ------------------------------------------------------------
function startBackgroundTasks(c: AppCore): void {
  let lastDay = clock();
  const notify = () =>
    checkNotifications({
      core: c,
      logger,
      iconPath: path.join(RENDERER_DIR, 'icon-256.png'),
      onClick: (link) => {
        if (!mainWindow) return;
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
        send('navigate', link);
      },
    });

  const tick = () => {
    try {
      const today = clock();
      if (today !== lastDay) {
        // Virou o dia: gera recorrências futuras, faz o backup diário e atualiza a tela.
        lastDay = today;
        ensureRecurrencesGenerated(c.ctx);
        c.runScheduledBackup();
        send('data-changed', { reason: 'new-day' });
      }
      notify();
    } catch (err) {
      logger.error('Falha na rotina periódica', err);
    }
  };

  setTimeout(tick, 6_000);
  setInterval(tick, 15 * 60_000);
  powerMonitor.on('resume', () => setTimeout(tick, 3_000));
  powerMonitor.on('unlock-screen', () => setTimeout(tick, 3_000));
}

// --- Encerramento ------------------------------------------------------------------------
app.on('window-all-closed', () => app.quit());

app.on('before-quit', () => {
  quitting = true;
});

app.on('will-quit', () => {
  if (!core) return;
  try {
    core.backupOnExit();
  } catch (err) {
    logger.error('Falha no backup ao sair', err);
  }
  try {
    core.close();
  } catch (err) {
    logger.error('Falha ao fechar o banco', err);
  }
  core = null;
});
