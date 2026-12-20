/**
 * Log simples em arquivo (pasta de dados/logs). Rotaciona ao passar de 1 MB.
 * Nunca registra valores financeiros nem conteúdo dos lançamentos: só erros técnicos.
 */
import fs from 'node:fs';
import path from 'node:path';

const MAX_BYTES = 1024 * 1024;

export interface Logger {
  info(message: string): void;
  error(message: string, err?: unknown): void;
  readonly file: string;
}

export function createLogger(dir: string): Logger {
  const file = path.join(dir, 'finance-control.log');
  try {
    fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(file) && fs.statSync(file).size > MAX_BYTES) {
      fs.renameSync(file, path.join(dir, 'finance-control.old.log'));
    }
  } catch {
    // log é opcional
  }
  const write = (level: string, message: string) => {
    const line = `${new Date().toISOString()} [${level}] ${message}\n`;
    try {
      fs.appendFileSync(file, line, 'utf8');
    } catch {
      // ignora falhas de log
    }
    if (process.env.NODE_ENV !== 'production') process.stderr.write(line);
  };
  return {
    file,
    info: (m) => write('INFO', m),
    error: (m, err) => {
      const detail = err instanceof Error ? `${err.message}\n${err.stack ?? ''}` : err !== undefined ? String(err) : '';
      write('ERROR', detail ? `${m}: ${detail}` : m);
    },
  };
}
