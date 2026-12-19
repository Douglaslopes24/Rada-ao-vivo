/**
 * Backup e restauração.
 *
 *  - Um backup é uma cópia consistente do banco SQLite (arquivo .sqlite), gravada de
 *    forma atômica. Pode ser aberto por qualquer ferramenta SQLite.
 *  - Automáticos: na abertura (se o último tiver mais de 20 h), ao fechar o programa
 *    (se houve alterações) e antes de migrações. Os automáticos são rotacionados
 *    (mantém os N mais recentes); os manuais nunca são apagados automaticamente.
 *  - Restaurar: o arquivo é validado (cabeçalho SQLite, integridade, tabelas e versão
 *    do esquema) e um backup de segurança do estado atual é criado ANTES da troca.
 */
import fs from 'node:fs';
import path from 'node:path';
import { AppDatabase, looksLikeSqlite, writeFileAtomic } from '../db/database';
import { LATEST_SCHEMA_VERSION, REQUIRED_TABLES } from '../db/migrations';
import { AppError } from '../../shared/errors';
import type { BackupInfo, BackupKind, BackupValidation } from '../../shared/types';

const PREFIX = 'finance-control';
const NAME_RE = /^finance-control_(auto|manual|pre-restore|pre-migration)_(\d{4}-\d{2}-\d{2})_(\d{2})-(\d{2})-(\d{2})(?:-(\d+))?\.sqlite$/;

/** Número de sequência de backups criados no mesmo segundo (`...-1.sqlite`, `...-2.sqlite`). */
const seqOf = (fileName: string) => Number(NAME_RE.exec(fileName)?.[6] ?? 0);

function stamp(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
}

export function backupFileName(kind: BackupKind, date = new Date()): string {
  return `${PREFIX}_${kind}_${stamp(date)}.sqlite`;
}

function uniquePath(dir: string, fileName: string): string {
  let candidate = path.join(dir, fileName);
  let n = 1;
  while (fs.existsSync(candidate)) candidate = path.join(dir, fileName.replace(/\.sqlite$/, `-${n++}.sqlite`));
  return candidate;
}

export function createBackup(db: AppDatabase, dir: string, kind: BackupKind): BackupInfo {
  fs.mkdirSync(dir, { recursive: true });
  const target = uniquePath(dir, backupFileName(kind));
  const bytes = db.exportBytes();
  writeFileAtomic(target, bytes);
  return describe(target)!;
}

/** Copia os bytes atuais do banco para um caminho escolhido pelo usuário. */
export function exportBackupTo(db: AppDatabase, target: string): void {
  writeFileAtomic(target, db.exportBytes());
}

function describe(filePath: string): BackupInfo | null {
  const name = path.basename(filePath);
  const m = NAME_RE.exec(name);
  if (!m) return null;
  const st = fs.statSync(filePath);
  return {
    fileName: name,
    path: filePath,
    kind: m[1] as BackupKind,
    createdAt: `${m[2]}T${m[3]}:${m[4]}:${m[5]}`,
    sizeBytes: st.size,
  };
}

export function listBackups(dir: string): BackupInfo[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .map((f) => {
      try {
        return describe(path.join(dir, f));
      } catch {
        return null;
      }
    })
    .filter((b): b is BackupInfo => b !== null)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : seqOf(b.fileName) - seqOf(a.fileName)));
}

/** Mantém apenas os `keep` backups automáticos mais recentes. Retorna quantos removeu. */
export function rotateBackups(dir: string, keep: number): number {
  const autos = listBackups(dir).filter((b) => b.kind === 'auto' || b.kind === 'pre-migration');
  let removed = 0;
  for (const b of autos.slice(Math.max(1, keep))) {
    fs.rmSync(b.path, { force: true });
    removed++;
  }
  return removed;
}

/** Resolve um nome de arquivo de backup dentro da pasta, recusando caminhos (path traversal). */
export function resolveBackupFile(dir: string, fileName: string): string {
  if (fileName !== path.basename(fileName) || !NAME_RE.test(fileName)) {
    throw new AppError('VALIDATION', 'Nome de arquivo de backup inválido.');
  }
  const full = path.join(dir, fileName);
  if (!fs.existsSync(full)) throw new AppError('NOT_FOUND', 'Arquivo de backup não encontrado.');
  return full;
}

/** Valida um arquivo de backup sem alterar nada. */
export async function validateBackupBytes(bytes: Uint8Array, wasmBinary: Uint8Array): Promise<BackupValidation> {
  if (!looksLikeSqlite(bytes)) {
    return { ok: false, schemaVersion: 0, counts: {}, message: 'O arquivo não é um backup do Finance Control (não é um banco SQLite).' };
  }
  let db: AppDatabase | null = null;
  try {
    db = await AppDatabase.open({ filePath: null, wasmBinary, initialBytes: bytes });
    const version = db.userVersion;
    if (version > LATEST_SCHEMA_VERSION) {
      return {
        ok: false,
        schemaVersion: version,
        counts: {},
        message: 'Este backup foi criado por uma versão mais nova do Finance Control. Atualize o programa antes de restaurá-lo.',
      };
    }
    const missing = REQUIRED_TABLES.filter((t) => !db!.tableExists(t));
    if (version < 1 || missing.length > 0) {
      return { ok: false, schemaVersion: version, counts: {}, message: 'O arquivo não contém os dados do Finance Control.' };
    }
    const counts: Record<string, number> = {};
    for (const t of ['incomes', 'expenses', 'installment_plans', 'cards', 'recurrences', 'debts', 'goals']) {
      counts[t] = db.scalar<number>(`SELECT COUNT(*) FROM ${t}`) ?? 0;
    }
    return { ok: true, schemaVersion: version, counts, message: 'Backup válido.' };
  } catch (err) {
    return { ok: false, schemaVersion: 0, counts: {}, message: `O arquivo está danificado: ${(err as Error).message}` };
  } finally {
    db?.close();
  }
}

export function readBackupFile(filePath: string): Uint8Array {
  const st = fs.statSync(filePath);
  if (st.size > 512 * 1024 * 1024) throw new AppError('VALIDATION', 'Arquivo grande demais para ser um backup do Finance Control.');
  return fs.readFileSync(filePath);
}

export function shouldRunAutoBackup(lastAutoBackupAt: string, now = new Date()): boolean {
  if (!lastAutoBackupAt) return true;
  const last = Date.parse(lastAutoBackupAt);
  return Number.isNaN(last) || now.getTime() - last > 20 * 60 * 60 * 1000;
}
