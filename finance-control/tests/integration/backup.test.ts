import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { AppCore, DatabaseCorruptError, resolvePaths } from '../../src/main/appCore';
import { listBackups, resolveBackupFile, rotateBackups, shouldRunAutoBackup, validateBackupBytes } from '../../src/main/services/backup';
import { createIncome, listIncomes } from '../../src/main/services/incomes';
import { getSettings, setSettings } from '../../src/main/services/settings';
import { tempDir, WASM } from './helpers';

const cores: AppCore[] = [];
afterEach(() => {
  while (cores.length) cores.pop()!.close();
});

async function openCore(dir = tempDir()): Promise<AppCore> {
  const core = new AppCore(resolvePaths(dir), WASM, () => '2026-12-15');
  cores.push(core);
  await core.init();
  return core;
}

function addIncome(core: AppCore, description: string) {
  createIncome(core.ctx, { description, amountCents: 12345, date: '2026-12-15', categoryId: null, received: false, receivedDate: null, notes: null, force: true });
}

const incomeNames = (core: AppCore) => listIncomes(core.ctx, { from: '2000-01-01', to: '2100-01-01', status: 'all', categoryId: null }).map((i) => i.description);

describe('backup e restauração', () => {
  it('cria o banco na pasta de dados e preserva os dados entre aberturas', async () => {
    const dir = tempDir();
    const core = await openCore(dir);
    addIncome(core, 'Freela');
    core.close();
    cores.pop();
    expect(fs.existsSync(path.join(dir, 'data', 'finance-control.db'))).toBe(true);
    const again = await openCore(dir);
    expect(incomeNames(again)).toEqual(['Freela']);
  });

  it('backup manual, validação e restauração com cópia de segurança prévia', async () => {
    const core = await openCore();
    addIncome(core, 'Antes do backup');
    const backup = core.createBackup('manual');
    expect(backup.kind).toBe('manual');
    expect(backup.fileName).toMatch(/^finance-control_manual_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}\.sqlite$/);

    const validation = await validateBackupBytes(fs.readFileSync(backup.path), WASM);
    expect(validation).toMatchObject({ ok: true, schemaVersion: 1 });
    expect(validation.counts.incomes).toBe(1);

    addIncome(core, 'Depois do backup');
    expect(incomeNames(core)).toHaveLength(2);

    await core.restoreFromFile(backup.path);
    expect(incomeNames(core)).toEqual(['Antes do backup']);
    const kinds = core.listBackups().map((b) => b.kind);
    expect(kinds).toContain('pre-restore');

    // O backup de segurança contém o estado anterior à restauração.
    const pre = core.listBackups().find((b) => b.kind === 'pre-restore')!;
    expect((await validateBackupBytes(fs.readFileSync(pre.path), WASM)).counts.incomes).toBe(2);
  });

  it('recusa arquivos que não são backups válidos sem alterar os dados', async () => {
    const core = await openCore();
    addIncome(core, 'Intacto');
    const bogus = path.join(tempDir(), 'finance-control_manual_2026-12-15_10-00-00.sqlite');
    fs.writeFileSync(bogus, 'isto não é um banco');
    await expect(core.restoreFromFile(bogus)).rejects.toThrow(/não é um backup/);

    // SQLite válido, mas de outro programa
    const { AppDatabase } = await import('../../src/main/db/database');
    const other = await AppDatabase.open({ filePath: null, wasmBinary: WASM });
    other.exec('CREATE TABLE x (a)');
    const otherBytes = other.exportBytes();
    other.close();
    await expect(core.restoreFromBytes(otherBytes)).rejects.toThrow(/não contém os dados/);
    expect(incomeNames(core)).toEqual(['Intacto']);
  });

  it('impede acesso a arquivos fora da pasta de backups', async () => {
    const core = await openCore();
    const dir = core.backupDir();
    for (const name of ['../data/finance-control.db', '..\\x.sqlite', '/etc/passwd', 'finance-control_manual_2026-12-15_10-00-00.sqlite.exe']) {
      expect(() => resolveBackupFile(dir, name)).toThrow(/inválido/);
    }
    expect(() => resolveBackupFile(dir, 'finance-control_manual_2026-12-15_10-00-00.sqlite')).toThrow(/não encontrado/);
  });

  it('backup automático diário, ao sair (se houve alterações) e rotação dos antigos', async () => {
    const core = await openCore();
    expect(shouldRunAutoBackup('')).toBe(true);
    expect(shouldRunAutoBackup(new Date().toISOString())).toBe(false);
    expect(shouldRunAutoBackup(new Date(Date.now() - 21 * 3600_000).toISOString())).toBe(true);

    expect(core.runScheduledBackup()).not.toBeNull();
    expect(core.runScheduledBackup()).toBeNull(); // já fez hoje
    expect(core.backupOnExit()).toBeNull(); // nada mudou desde o backup
    addIncome(core, 'Mudança');
    expect(core.backupOnExit()?.kind).toBe('auto');

    const dir = core.backupDir();
    for (let i = 0; i < 5; i++) core.createBackup('auto');
    core.createBackup('manual');
    const autosBefore = listBackups(dir).filter((b) => b.kind === 'auto');
    expect(autosBefore.length).toBeGreaterThanOrEqual(5);
    expect(rotateBackups(dir, 3)).toBe(autosBefore.length - 3);
    const after = listBackups(dir);
    expect(after.filter((b) => b.kind === 'auto')).toHaveLength(3);
    expect(after.filter((b) => b.kind === 'manual')).toHaveLength(1); // manuais nunca são apagados
    // Os mantidos são os mais recentes.
    expect(after.filter((b) => b.kind === 'auto').map((b) => b.fileName)).toEqual(autosBefore.slice(0, 3).map((b) => b.fileName));
  });

  it('desativar backup automático', async () => {
    const core = await openCore();
    setSettings(core.ctx, { autoBackup: false });
    expect(core.runScheduledBackup()).toBeNull();
    addIncome(core, 'x');
    expect(core.backupOnExit()).toBeNull();
  });

  it('pasta de backup personalizada; volta para a padrão se ficar indisponível', async () => {
    const core = await openCore();
    const custom = path.join(tempDir(), 'meus-backups');
    setSettings(core.ctx, { backupDir: custom });
    expect(core.backupDir()).toBe(custom);
    core.createBackup('manual');
    expect(listBackups(custom)).toHaveLength(1);
    const blocked = path.join(tempDir(), 'arquivo');
    fs.writeFileSync(blocked, '');
    setSettings(core.ctx, { backupDir: path.join(blocked, 'sub') });
    expect(core.backupDir()).toBe(core.paths.defaultBackupDir);
    expect(getSettings(core.ctx).backupDir).toContain('sub');
  });

  it('banco danificado: detecta, preserva o arquivo e recupera do backup mais recente', async () => {
    const dir = tempDir();
    const core = await openCore(dir);
    addIncome(core, 'Salvo no backup');
    core.createBackup('auto');
    core.close();
    cores.pop();

    const dbPath = path.join(dir, 'data', 'finance-control.db');
    const bytes = fs.readFileSync(dbPath);
    bytes.fill(0x41, 100, 4096); // corrompe o arquivo
    fs.writeFileSync(dbPath, bytes);

    const broken = new AppCore(resolvePaths(dir), WASM, () => '2026-12-15');
    cores.push(broken);
    await expect(broken.init()).rejects.toBeInstanceOf(DatabaseCorruptError);
    const used = await broken.recoverFromLatestBackup();
    expect(used?.kind).toBe('auto');
    expect(incomeNames(broken)).toEqual(['Salvo no backup']);
    expect(fs.readdirSync(path.join(dir, 'data')).some((f) => f.includes('.danificado-'))).toBe(true);
  });
});
