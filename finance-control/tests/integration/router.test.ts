import { afterEach, describe, expect, it } from 'vitest';
import { unzipSync } from 'fflate';
import { AppCore, resolvePaths } from '../../src/main/appCore';
import { createHandlers, type PlatformBridge } from '../../src/main/ipc/handlers';
import { createRouter, isMutation } from '../../src/main/ipc/router';
import { API_METHODS } from '../../src/shared/api-methods';
import { API_SCHEMAS } from '../../src/shared/api';
import { tempDir, WASM } from './helpers';

const cores: AppCore[] = [];
afterEach(() => {
  while (cores.length) cores.pop()!.close();
});

async function setup(overrides: Partial<PlatformBridge> = {}) {
  const core = new AppCore(resolvePaths(tempDir()), WASM, () => '2026-12-15');
  cores.push(core);
  await core.init();
  const written = new Map<string, Uint8Array>();
  const platform: PlatformBridge = {
    appVersion: '1.0.0',
    electronVersion: 'test',
    platform: 'win32',
    saveDialog: async (o) => `/virtual/${o.defaultPath}`,
    openDialog: async () => null,
    chooseFolder: async () => null,
    confirm: async () => true,
    openPath: async () => {},
    printToPdf: async (html) => new TextEncoder().encode(`%PDF-1.4 ${html.length}`),
    writeFile: async (t, d) => {
      written.set(t, d);
    },
    setOpenAtLogin: () => {},
    onRestored: () => {},
    onSettingsChanged: () => {},
    ...overrides,
  };
  const errors: unknown[] = [];
  const call = createRouter(createHandlers(core, platform), (_m, e) => errors.push(e));
  return { core, call, written, errors };
}

describe('API (IPC) do processo principal', () => {
  it('todo método tem validação e handler', async () => {
    const { core } = await setup();
    const handlers = createHandlers(core, {} as PlatformBridge);
    for (const m of API_METHODS) {
      expect(API_SCHEMAS[m], m).toBeDefined();
      expect(typeof handlers[m], m).toBe('function');
    }
    expect(isMutation('expenses.create')).toBe(true);
    expect(isMutation('dashboard.get')).toBe(false);
  });

  it('recusa métodos desconhecidos', async () => {
    const { call } = await setup();
    expect(await call('fs.readFile', {})).toEqual({ ok: false, error: { code: 'VALIDATION', message: 'Operação desconhecida.' } });
    expect(await call(42, {})).toMatchObject({ ok: false });
    expect(await call('__proto__', {})).toMatchObject({ ok: false });
  });

  it('valida a entrada e responde em português', async () => {
    const { call } = await setup();
    const r = await call('incomes.create', { description: '', amountCents: 100, date: '2026-12-15' });
    expect(r).toMatchObject({ ok: false, error: { code: 'VALIDATION' } });
    if (!r.ok) expect(r.error.message).toMatch(/^Descrição: /);

    const bad = await call('expenses.create', { description: 'X', amountCents: 1.5, dueDate: '2026-02-30', paymentMethod: 'pix' });
    expect(bad.ok).toBe(false);
    const card = await call('expenses.create', { description: 'X', amountCents: 100, dueDate: '2026-12-15', paymentMethod: 'credit_card' });
    if (!card.ok) expect(card.error.message).toBe('Cartão: Escolha o cartão de crédito.');
  });

  it('regras de negócio viram mensagens claras e nada é gravado', async () => {
    const { call, core } = await setup();
    const r = await call('plans.payInstallment', { installmentId: 999, date: '2026-12-15' });
    expect(r).toMatchObject({ ok: false, error: { code: 'NOT_FOUND' } });
    expect(core.db.scalar('SELECT COUNT(*) FROM installments')).toBe(0);
  });

  it('fluxo completo: lançar, consultar dashboard e ajustar saldo', async () => {
    const { call } = await setup();
    const inc = await call('incomes.create', { description: 'Salário', amountCents: 500000, date: '2026-12-15', received: true, receivedDate: '2026-12-15' });
    // Recebimentos anteriores à data do saldo inicial já estão incluídos nele (não contam de novo).
    await call('incomes.create', { description: 'Antigo', amountCents: 999, date: '2026-12-05', received: true, receivedDate: '2026-12-05', force: true });
    expect(inc.ok).toBe(true);
    let dash = await call('dashboard.get', undefined);
    expect(dash.ok && (dash.data as { balanceCents: number }).balanceCents).toBe(500000);
    const adj = await call('settings.adjustBalance', { targetCents: 123456 });
    expect(adj.ok).toBe(true);
    dash = await call('dashboard.get', undefined);
    expect(dash.ok && (dash.data as { balanceCents: number }).balanceCents).toBe(123456);
  });

  it('exporta relatório em Excel e PDF pelos diálogos do sistema', async () => {
    const { call, written } = await setup();
    await call('incomes.create', { description: 'Salário', amountCents: 500000, date: '2026-12-05' });
    const xlsx = await call('reports.exportExcel', { from: '2026-12-01', to: '2026-12-31' });
    expect(xlsx).toEqual({ ok: true, data: { path: '/virtual/Relatório Finance Control - Dezembro de 2026.xlsx' } });
    const bytes = written.get('/virtual/Relatório Finance Control - Dezembro de 2026.xlsx')!;
    expect(Object.keys(unzipSync(bytes))).toContain('xl/workbook.xml');
    const pdf = await call('reports.exportPdf', { from: '2026-12-01', to: '2026-12-31' });
    expect(pdf.ok).toBe(true);
  });

  it('exportação cancelada pelo usuário não é erro', async () => {
    const { call } = await setup({ saveDialog: async () => null });
    expect(await call('reports.exportExcel', { from: '2026-12-01', to: '2026-12-31' })).toEqual({ ok: true, data: null });
  });

  it('restaurar backup: exige confirmação e recusa caminhos', async () => {
    const { call } = await setup({ confirm: async () => false });
    const created = await call('backup.create', undefined);
    expect(created.ok).toBe(true);
    const fileName = (created as { data: { fileName: string } }).data.fileName;
    expect(await call('backup.restore', { fileName })).toMatchObject({ ok: false, error: { code: 'CANCELLED' } });
    expect(await call('backup.restore', { fileName: '../data/finance-control.db' })).toMatchObject({ ok: false, error: { code: 'VALIDATION' } });
  });

  it('erros inesperados são registrados e não vazam detalhes internos', async () => {
    const { core, errors } = await setup();
    const call = createRouter(
      { ...createHandlers(core, {} as PlatformBridge), 'categories.list': () => { throw new Error('segredo interno'); } },
      (_m, e) => errors.push(e),
    );
    const r = await call('categories.list', undefined);
    expect(r).toMatchObject({ ok: false, error: { code: 'INTERNAL' } });
    if (!r.ok) expect(r.error.message).not.toContain('segredo');
    expect(errors).toHaveLength(1);
  });
});
