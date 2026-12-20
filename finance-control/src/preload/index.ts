/**
 * Preload: a ÚNICA ponte entre a interface (sem acesso ao Node) e o processo principal.
 * Expõe só duas funções: `call` (métodos da allowlist) e `on` (eventos conhecidos).
 */
import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import { API_EVENTS, API_METHODS, IPC_CHANNEL, IPC_EVENT_PREFIX } from '../shared/api-methods';

const methods = new Set<string>(API_METHODS);
const events = new Set<string>(API_EVENTS);

const api = {
  call(method: string, payload?: unknown): Promise<unknown> {
    if (!methods.has(method)) return Promise.reject(new Error('Operação desconhecida.'));
    return ipcRenderer.invoke(IPC_CHANNEL, method, payload);
  },
  on(event: string, listener: (payload: unknown) => void): () => void {
    if (!events.has(event)) throw new Error('Evento desconhecido.');
    const channel = IPC_EVENT_PREFIX + event;
    const wrapped = (_e: IpcRendererEvent, payload: unknown) => listener(payload);
    ipcRenderer.on(channel, wrapped);
    return () => {
      ipcRenderer.removeListener(channel, wrapped);
    };
  },
  platform: process.platform,
};

contextBridge.exposeInMainWorld('financeControl', Object.freeze(api));
