/**
 * Núcleo do aplicativo, independente do Electron (testável em Node):
 * abre o banco, aplica migrations (com backup prévio), semeia dados iniciais,
 * gera recorrências, faz backups automáticos e restaurações.
 */
import fs from 'node:fs';
import path from 'node:path';
import { AppDatabase, DatabaseCorruptError, writeFileAtomic } from './db/database';
import { pendingMigrations, runMigrations } from './db/migrations';
import { seedDatabase } from './db/seed';
import { todayISO, type ISODate } from '../shared/dates';
import { AppError } from '../shared/errors';
import type { BackupInfo } from '../shared/types';
import {
  createBackup,
  listBackups,
  readBackupFile,
  rotateBackups,
  shouldRunAutoBackup,
  validateBackupBytes,
} from './services/backup';
import type { ServiceContext } from './services/context';
import { ensureRecurrencesGenerated } from './services/recurrences';
import { getSettings, setSettings } from './services/settings';

export interface AppPaths {
  dataDir: string;
  dbPath: string;
  defaultBackupDir: string;
}

export function resolvePaths(dataDir: string): AppPaths {
  return {
    dataDir,
    dbPath: path.join(dataDir, 'data', 'finance-control.db'),
    defaultBackupDir: path.join(dataDir, 'backups'),
  };
}

export class AppCore {
  private database: AppDatabase | null = null;
  private context: ServiceContext | null = null;
  private writesAtLastBackup = 0;

  constructor(
    readonly paths: AppPaths,
    private readonly wasmBinary: Uint8Array,
    private readonly clock: () => ISODate = () => todayISO(),
  ) {}

  get db(): AppDatabase {
    if (!this.database) throw new Error('Banco de dados não inicializado.');
    return this.database;
  }

  get ctx(): ServiceContext {
    if (!this.context) throw new Error('Banco de dados não inicializado.');
    return this.context;
  }

  /** Abre (ou cria) o banco. Lança DatabaseCorruptError se o arquivo estiver danificado. */
  async init(): Promise<{ migrated: number[] }> {
    fs.mkdirSync(path.dirname(this.paths.dbPath), { recursive: true });
    const db = await AppDatabase.open({ filePath: this.paths.dbPath, wasmBinary: this.wasmBinary });
    try {
      const pending = pendingMigrations(db);
      if (pending.length > 0 && db.userVersion > 0) {
        // Banco existente será migrado: guarda uma cópia antes.
        createBackup(db, this.paths.defaultBackupDir, 'pre-migration');
      }
      const migrated = runMigrations(db);
      this.database = db;
      this.context = { db, today: this.clock };
      seedDatabase(this.context);
      ensureRecurrencesGenerated(this.context);
      this.writesAtLastBackup = db.writeCount;
      return { migrated };
    } catch (err) {
      db.close();
      this.database = null;
      this.context = null;
      throw err;
    }
  }

  /** Pasta de backups: a escolhida pelo usuário, se acessível; senão, a padrão. */
  backupDir(): string {
    const custom = this.context ? getSettings(this.ctx).backupDir : '';
    if (custom) {
      try {
        fs.mkdirSync(custom, { recursive: true });
        fs.accessSync(custom, fs.constants.W_OK);
        return custom;
      } catch {
        // pasta indisponível (pendrive removido, rede…): usa a padrão
      }
    }
    return this.paths.defaultBackupDir;
  }

  listBackups(): BackupInfo[] {
    const dirs = [...new Set([this.backupDir(), this.paths.defaultBackupDir])];
    return dirs.flatMap((d) => listBackups(d)).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  createBackup(kind: 'manual' | 'auto' = 'manual'): BackupInfo {
    const info = createBackup(this.db, this.backupDir(), kind);
    if (kind === 'auto') {
      setSettings(this.ctx, { lastAutoBackupAt: new Date().toISOString() });
      rotateBackups(this.backupDir(), getSettings(this.ctx).backupRetention);
    }
    this.writesAtLastBackup = this.db.writeCount;
    return info;
  }

  /** Backup automático diário (na abertura). */
  runScheduledBackup(now = new Date()): BackupInfo | null {
    const s = getSettings(this.ctx);
    if (!s.autoBackup || !shouldRunAutoBackup(s.lastAutoBackupAt, now)) return null;
    return this.createBackup('auto');
  }

  /** Backup ao fechar, se houve alterações desde o último backup. */
  backupOnExit(): BackupInfo | null {
    if (!this.database || !this.context) return null;
    const s = getSettings(this.ctx);
    if (!s.autoBackup || this.db.writeCount === this.writesAtLastBackup) return null;
    return this.createBackup('auto');
  }

  /** Restaura a partir de bytes de um backup. Cria um backup de segurança antes. */
  async restoreFromBytes(bytes: Uint8Array): Promise<void> {
    const validation = await validateBackupBytes(bytes, this.wasmBinary);
    if (!validation.ok) throw new AppError('VALIDATION', validation.message);
    if (this.database) {
      createBackup(this.db, this.paths.defaultBackupDir, 'pre-restore');
      this.database.close();
      this.database = null;
      this.context = null;
    }
    writeFileAtomic(this.paths.dbPath, bytes);
    await this.init();
  }

  async restoreFromFile(filePath: string): Promise<void> {
    await this.restoreFromBytes(readBackupFile(filePath));
  }

  /**
   * Recuperação quando o banco principal está danificado: preserva o arquivo danificado
   * (renomeado) e restaura o backup válido mais recente. Retorna o backup usado.
   */
  async recoverFromLatestBackup(): Promise<BackupInfo | null> {
    const candidates = [...listBackups(this.paths.defaultBackupDir)];
    for (const b of candidates) {
      const bytes = readBackupFile(b.path);
      const v = await validateBackupBytes(bytes, this.wasmBinary);
      if (!v.ok) continue;
      if (fs.existsSync(this.paths.dbPath)) {
        fs.renameSync(this.paths.dbPath, `${this.paths.dbPath}.danificado-${Date.now()}`);
      }
      writeFileAtomic(this.paths.dbPath, bytes);
      await this.init();
      return b;
    }
    return null;
  }

  /** Começa do zero preservando o arquivo danificado (último recurso). */
  async startFresh(): Promise<void> {
    if (fs.existsSync(this.paths.dbPath)) fs.renameSync(this.paths.dbPath, `${this.paths.dbPath}.danificado-${Date.now()}`);
    await this.init();
  }

  close(): void {
    this.database?.close();
    this.database = null;
    this.context = null;
  }
}

export { DatabaseCorruptError };
