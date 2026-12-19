import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AppDatabase, DatabaseCorruptError } from '../../src/main/db/database';
import { LATEST_SCHEMA_VERSION, runMigrations, SchemaTooNewError } from '../../src/main/db/migrations';
import { tempDir, WASM } from './helpers';

describe('banco de dados', () => {
  it('cria o esquema e é idempotente nas migrations', async () => {
    const db = await AppDatabase.open({ filePath: null, wasmBinary: WASM });
    expect(runMigrations(db)).toEqual([1]);
    expect(runMigrations(db)).toEqual([]);
    expect(db.userVersion).toBe(LATEST_SCHEMA_VERSION);
    expect(db.tableExists('installments')).toBe(true);
    db.close();
  });

  it('transação desfaz tudo em caso de erro (inclusive aninhada)', async () => {
    const db = await AppDatabase.open({ filePath: null, wasmBinary: WASM });
    runMigrations(db);
    expect(() =>
      db.transaction(() => {
        db.run("INSERT INTO settings (key, value) VALUES ('a', '1')");
        db.transaction(() => db.run("INSERT INTO settings (key, value) VALUES ('b', '2')"));
        throw new Error('falha');
      }),
    ).toThrow('falha');
    expect(db.scalar('SELECT COUNT(*) FROM settings')).toBe(0);

    // Falha apenas na transação interna: a externa continua válida.
    db.transaction(() => {
      db.run("INSERT INTO settings (key, value) VALUES ('x', '1')");
      try {
        db.transaction(() => {
          db.run("INSERT INTO settings (key, value) VALUES ('y', '2')");
          throw new Error('interna');
        });
      } catch {
        /* ignorado */
      }
    });
    expect(db.all('SELECT key FROM settings ORDER BY key')).toEqual([{ key: 'x' }]);
    db.close();
  });

  it('respeita chaves estrangeiras e restrições CHECK', async () => {
    const db = await AppDatabase.open({ filePath: null, wasmBinary: WASM });
    runMigrations(db);
    expect(() => db.run('INSERT INTO installments (plan_id, number, amount_cents, due_date) VALUES (999, 1, 100, ?)', ['2027-01-01'])).toThrow(
      /FOREIGN KEY/i,
    );
    expect(() => db.run("INSERT INTO expenses (description, amount_cents, due_date) VALUES ('x', -5, '2027-01-01')")).toThrow(/CHECK/i);
    expect(() => db.run("INSERT INTO expenses (description, amount_cents, due_date) VALUES ('x', 5, '2027-13-45x')")).toThrow(/CHECK/i);
    db.close();
  });

  it('grava no disco de forma atômica e reabre com os dados', async () => {
    const dir = tempDir();
    const file = path.join(dir, 'data', 'fc.db');
    const db = await AppDatabase.open({ filePath: file, wasmBinary: WASM });
    runMigrations(db);
    db.transaction(() => db.run("INSERT INTO settings (key, value) VALUES ('k', '\"v\"')"));
    expect(fs.existsSync(file)).toBe(true);
    expect(fs.existsSync(`${file}.tmp`)).toBe(false);
    // Chaves estrangeiras continuam ativas após a exportação.
    expect(db.scalar('PRAGMA foreign_keys')).toBe(1);
    db.close();

    const again = await AppDatabase.open({ filePath: file, wasmBinary: WASM });
    expect(again.scalar("SELECT value FROM settings WHERE key = 'k'")).toBe('"v"');
    again.close();
  });

  it('descarta gravação interrompida e mantém a versão anterior íntegra', async () => {
    const dir = tempDir();
    const file = path.join(dir, 'fc.db');
    const db = await AppDatabase.open({ filePath: file, wasmBinary: WASM });
    runMigrations(db);
    db.close();
    fs.writeFileSync(`${file}.tmp`, 'lixo de uma gravação interrompida');
    const again = await AppDatabase.open({ filePath: file, wasmBinary: WASM });
    expect(again.userVersion).toBe(LATEST_SCHEMA_VERSION);
    expect(fs.existsSync(`${file}.tmp`)).toBe(false);
    again.close();
  });

  it('detecta arquivo danificado', async () => {
    const dir = tempDir();
    const file = path.join(dir, 'fc.db');
    fs.writeFileSync(file, Buffer.alloc(4096, 7));
    await expect(AppDatabase.open({ filePath: file, wasmBinary: WASM })).rejects.toBeInstanceOf(DatabaseCorruptError);
  });

  it('recusa banco de uma versão mais nova do programa', async () => {
    const db = await AppDatabase.open({ filePath: null, wasmBinary: WASM });
    runMigrations(db);
    db.exec(`PRAGMA user_version = ${LATEST_SCHEMA_VERSION + 5}`);
    expect(() => runMigrations(db)).toThrow(SchemaTooNewError);
    db.close();
  });
});
