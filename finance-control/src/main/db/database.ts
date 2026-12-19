/**
 * Acesso ao SQLite (sql.js — SQLite oficial compilado para WebAssembly).
 *
 * Por que sql.js: não exige compilação nativa (o instalador Windows é gerado de forma
 * confiável em qualquer sistema) e roda o MESMO motor nos testes e no aplicativo.
 *
 * Proteção contra perda de dados:
 *  - Toda escrita acontece dentro de uma transação (BEGIN/COMMIT, com SAVEPOINT para
 *    transações aninhadas). Em caso de erro, ROLLBACK completo.
 *  - Após cada transação confirmada, o banco é gravado no disco de forma ATÔMICA:
 *    escreve-se um arquivo temporário, força-se a gravação física (fsync) e só então
 *    ele substitui o arquivo principal (rename). Uma queda de energia no meio da
 *    gravação nunca deixa o banco pela metade.
 */
import fs from 'node:fs';
import path from 'node:path';
import initSqlJs, { type BindParams, type Database as SqlJsDatabase, type SqlJsStatic, type SqlValue, type Statement } from 'sql.js';

export type ParamValue = SqlValue | boolean | undefined;
export type Params = Record<string, ParamValue> | ParamValue[];

export interface RunResult {
  changes: number;
  lastId: number;
}

export class DatabaseCorruptError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseCorruptError';
  }
}

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

export function loadSqlJs(wasmBinary: Uint8Array): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    // Copia para um ArrayBuffer dedicado (exigido pelo instanciador WebAssembly).
    const binary = new Uint8Array(wasmBinary).buffer;
    sqlJsPromise = initSqlJs({ wasmBinary: binary });
  }
  return sqlJsPromise;
}

const SQLITE_HEADER = 'SQLite format 3\u0000';

export function looksLikeSqlite(bytes: Uint8Array): boolean {
  if (bytes.length < 100) return false;
  for (let i = 0; i < SQLITE_HEADER.length; i++) {
    if (bytes[i] !== SQLITE_HEADER.charCodeAt(i)) return false;
  }
  return true;
}

function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Grava bytes de forma atômica: temporário + fsync + rename (com novas tentativas no Windows). */
export function writeFileAtomic(filePath: string, data: Uint8Array): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp`;
  const fd = fs.openSync(tmp, 'w');
  try {
    let offset = 0;
    while (offset < data.length) offset += fs.writeSync(fd, data, offset, data.length - offset);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  // Antivírus/indexadores do Windows podem segurar o arquivo por instantes (EPERM/EBUSY).
  let lastError: unknown;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      fs.renameSync(tmp, filePath);
      return;
    } catch (err) {
      lastError = err;
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== 'EPERM' && code !== 'EBUSY' && code !== 'EACCES') break;
      sleepSync(50 * (attempt + 1));
    }
  }
  throw lastError;
}

/**
 * Se o programa foi interrompido entre a gravação do temporário e o rename, o arquivo
 * principal ainda é a versão anterior íntegra. O temporário é descartado, exceto se o
 * principal não existir (aí o temporário válido é promovido).
 */
function recoverInterruptedWrite(filePath: string): void {
  const tmp = `${filePath}.tmp`;
  if (!fs.existsSync(tmp)) return;
  if (!fs.existsSync(filePath)) {
    const bytes = fs.readFileSync(tmp);
    if (looksLikeSqlite(bytes)) {
      fs.renameSync(tmp, filePath);
      return;
    }
  }
  fs.rmSync(tmp, { force: true });
}

export interface OpenOptions {
  /** Caminho do arquivo .db; null = banco somente em memória (testes). */
  filePath: string | null;
  wasmBinary: Uint8Array;
  /** Conteúdo inicial (ex.: validação de backup). Ignora filePath na leitura. */
  initialBytes?: Uint8Array;
}

export class AppDatabase {
  private readonly cache = new Map<string, Statement>();
  private depth = 0;
  private savepointSeq = 0;
  private dirty = false;
  private closed = false;
  /** Incrementado a cada gravação no disco (usado pelo backup automático). */
  writeCount = 0;
  /** Chamado após cada gravação bem-sucedida. */
  onPersist: (() => void) | null = null;

  private constructor(
    private db: SqlJsDatabase,
    readonly filePath: string | null,
  ) {}

  static async open(opts: OpenOptions): Promise<AppDatabase> {
    const SQL = await loadSqlJs(opts.wasmBinary);
    let data: Uint8Array | undefined = opts.initialBytes;
    if (!data && opts.filePath) {
      recoverInterruptedWrite(opts.filePath);
      if (fs.existsSync(opts.filePath)) {
        const bytes = fs.readFileSync(opts.filePath);
        if (bytes.length > 0) {
          if (!looksLikeSqlite(bytes)) throw new DatabaseCorruptError('O arquivo de dados não é um banco SQLite válido.');
          data = bytes;
        }
      }
    }
    let raw: SqlJsDatabase;
    try {
      raw = new SQL.Database(data);
    } catch (err) {
      throw new DatabaseCorruptError(`Não foi possível abrir o banco de dados: ${(err as Error).message}`);
    }
    const db = new AppDatabase(raw, opts.filePath);
    try {
      if (data) {
        // integrity_check pode retornar o problema OU lançar ("database disk image is malformed").
        const check = db.integrityCheck();
        if (check !== 'ok') throw new DatabaseCorruptError(`O banco de dados está danificado (${check}).`);
        db.raw.exec('SELECT COUNT(*) FROM sqlite_master;');
      }
      db.raw.exec('PRAGMA foreign_keys = ON;');
    } catch (err) {
      db.close();
      if (err instanceof DatabaseCorruptError) throw err;
      throw new DatabaseCorruptError(`O banco de dados está danificado: ${(err as Error).message}`);
    }
    return db;
  }

  /** Acesso ao objeto sql.js (uso restrito a migrations e testes). */
  get raw(): SqlJsDatabase {
    if (this.closed) throw new Error('Banco de dados fechado.');
    return this.db;
  }

  get inTransaction(): boolean {
    return this.depth > 0;
  }

  integrityCheck(): string {
    const rows = this.raw.exec('PRAGMA integrity_check;');
    const values = rows[0]?.values.map((v) => String(v[0])) ?? ['sem resposta'];
    return values.length === 1 && values[0] === 'ok' ? 'ok' : values.slice(0, 3).join('; ');
  }

  private prepare(sql: string): Statement {
    let stmt = this.cache.get(sql);
    if (!stmt) {
      stmt = this.raw.prepare(sql);
      if (this.cache.size > 300) {
        const [firstKey, firstStmt] = this.cache.entries().next().value as [string, Statement];
        firstStmt.free();
        this.cache.delete(firstKey);
      }
      this.cache.set(sql, stmt);
    }
    return stmt;
  }

  private static bind(params?: Params): BindParams | undefined {
    if (params === undefined) return undefined;
    const convert = (v: ParamValue): SqlValue => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v);
    if (Array.isArray(params)) return params.map(convert);
    const out: Record<string, SqlValue> = {};
    for (const [k, v] of Object.entries(params)) out[`$${k}`] = convert(v);
    return out;
  }

  all<T = Record<string, unknown>>(sql: string, params?: Params): T[] {
    const stmt = this.prepare(sql);
    try {
      const bound = AppDatabase.bind(params);
      if (bound) stmt.bind(bound);
      const rows: T[] = [];
      while (stmt.step()) rows.push(stmt.getAsObject() as T);
      return rows;
    } finally {
      stmt.reset();
    }
  }

  get<T = Record<string, unknown>>(sql: string, params?: Params): T | undefined {
    const stmt = this.prepare(sql);
    try {
      const bound = AppDatabase.bind(params);
      if (bound) stmt.bind(bound);
      return stmt.step() ? (stmt.getAsObject() as T) : undefined;
    } finally {
      stmt.reset();
    }
  }

  /** Valor da primeira coluna da primeira linha. */
  scalar<T = number>(sql: string, params?: Params): T | undefined {
    const stmt = this.prepare(sql);
    try {
      const bound = AppDatabase.bind(params);
      if (bound) stmt.bind(bound);
      return stmt.step() ? (stmt.get()[0] as T) : undefined;
    } finally {
      stmt.reset();
    }
  }

  run(sql: string, params?: Params): RunResult {
    const stmt = this.prepare(sql);
    try {
      const bound = AppDatabase.bind(params);
      if (bound) stmt.bind(bound);
      stmt.step();
    } finally {
      stmt.reset();
    }
    const changes = this.raw.getRowsModified();
    const lastId = Number(this.raw.exec('SELECT last_insert_rowid()')[0]?.values[0]?.[0] ?? 0);
    if (changes > 0) this.dirty = true;
    if (this.depth === 0) this.flush();
    return { changes, lastId };
  }

  /** Executa um script SQL (DDL de migrations). */
  exec(sql: string): void {
    this.raw.exec(sql);
    this.dirty = true;
    if (this.depth === 0) this.flush();
  }

  /**
   * Executa `fn` atomicamente. Transações aninhadas usam SAVEPOINT.
   * Qualquer exceção desfaz TODAS as alterações feitas dentro de `fn`.
   */
  transaction<T>(fn: () => T): T {
    const outer = this.depth === 0;
    const savepoint = outer ? null : `sp_${++this.savepointSeq}`;
    this.raw.exec(outer ? 'BEGIN IMMEDIATE;' : `SAVEPOINT ${savepoint};`);
    this.depth++;
    let result: T;
    try {
      result = fn();
      if (result instanceof Promise) throw new Error('Transações devem ser síncronas.');
    } catch (err) {
      this.depth--;
      if (outer) {
        this.raw.exec('ROLLBACK;');
        this.dirty = false;
      } else {
        this.raw.exec(`ROLLBACK TO ${savepoint}; RELEASE ${savepoint};`);
      }
      throw err;
    }
    this.depth--;
    this.raw.exec(outer ? 'COMMIT;' : `RELEASE ${savepoint};`);
    if (outer) this.flush();
    return result;
  }

  /** Grava no disco se houver alterações pendentes. */
  flush(): void {
    if (!this.dirty || this.depth > 0) return;
    this.dirty = false;
    if (!this.filePath) return;
    writeFileAtomic(this.filePath, this.raw.export());
    this.writeCount++;
    this.onPersist?.();
  }

  /** Cópia binária consistente do banco (para backup). */
  exportBytes(): Uint8Array {
    if (this.depth > 0) throw new Error('Não é possível exportar durante uma transação.');
    return this.raw.export();
  }

  get userVersion(): number {
    return Number(this.raw.exec('PRAGMA user_version;')[0]?.values[0]?.[0] ?? 0);
  }

  tableExists(name: string): boolean {
    return this.scalar<number>("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = ?", [name]) === 1;
  }

  close(): void {
    if (this.closed) return;
    try {
      this.flush();
    } finally {
      for (const stmt of this.cache.values()) stmt.free();
      this.cache.clear();
      this.db.close();
      this.closed = true;
    }
  }
}
