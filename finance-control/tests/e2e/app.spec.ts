/**
 * Fluxo completo de um usuário novo: boas-vindas → despesa → pagamento → compra parcelada →
 * fechar o programa (backup automático) → reabrir e conferir que tudo foi salvo.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { _electron as electron, expect, test, type ElectronApplication, type Page } from '@playwright/test';

const ROOT = path.resolve(__dirname, '../..');
const PACKAGED = process.env.FC_EXECUTABLE;
const ELECTRON = createRequire(path.join(ROOT, 'package.json'))('electron') as unknown as string;

async function launch(dataDir: string): Promise<{ app: ElectronApplication; page: Page; errors: string[] }> {
  const app = await electron.launch({
    executablePath: PACKAGED ?? ELECTRON,
    args: PACKAGED ? ['--no-sandbox'] : [ROOT, '--no-sandbox'],
    env: { ...process.env, FINANCE_CONTROL_DATA_DIR: dataDir, FINANCE_CONTROL_TODAY: '2026-12-20' },
  });
  const page = await app.firstWindow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.waitForLoadState('domcontentloaded');
  return { app, page, errors };
}

const nav = (page: Page, name: string) => page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name, exact: true }).click();
const dialog = (page: Page) => page.locator('dialog[open]').last();

test('primeiro uso, lançamentos e persistência dos dados', async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-e2e-'));
  let { app, page, errors } = await launch(dataDir);

  // 1) Boas-vindas
  await expect(page.getByText('Bem-vindo ao Finance Control')).toBeVisible();
  await page.getByLabel('Como podemos te chamar?').fill('Maria');
  await page.getByLabel('Quanto você tem hoje?').click();
  await page.keyboard.type('150000');
  await expect(page.getByLabel('Quanto você tem hoje?')).toHaveValue('1.500,00');
  await page.getByRole('button', { name: 'Começar a usar' }).click();
  await expect(page.getByRole('heading', { name: /Maria/ })).toBeVisible();
  await expect(page.getByText('R$ 1.500,00').first()).toBeVisible();

  // 2) Nova despesa pelo atalho Ctrl+D
  await page.keyboard.press('Control+d');
  const exp = dialog(page);
  await expect(exp.getByText('Nova despesa')).toBeVisible();
  await exp.getByLabel('Descrição').fill('Conta de água');
  await exp.getByLabel('Valor', { exact: true }).click();
  await page.keyboard.type('8990');
  await exp.getByLabel('Vencimento').fill('2026-12-22');
  await exp.getByRole('button', { name: 'Cadastrar despesa' }).click();
  await expect(exp).toBeHidden();

  await nav(page, 'Despesas');
  const row = page.getByRole('row').filter({ hasText: 'Conta de água' });
  await expect(row).toContainText('R$ 89,90');
  await expect(row).toContainText('A pagar');

  // 3) Pagar a conta → saldo diminui
  await row.getByRole('button', { name: 'Pagar' }).click();
  await dialog(page).getByRole('button', { name: 'Confirmar pagamento' }).click();
  await expect(row).toContainText('Pago');
  await nav(page, 'Painel');
  await expect(page.getByText('R$ 1.410,10').first()).toBeVisible();

  // 4) Compra parcelada: R$ 3.600,00 em 10x → 10 parcelas de R$ 360,00
  await nav(page, 'Parcelamentos');
  await page.getByRole('button', { name: 'Nova compra parcelada' }).first().click();
  const plan = dialog(page);
  await plan.getByLabel('Descrição').fill('Geladeira');
  await plan.getByLabel('Valor total').click();
  await page.keyboard.type('360000');
  await plan.getByLabel('Primeiro vencimento').fill('2027-01-10');
  await expect(plan.getByText('10/10', { exact: true })).toBeVisible();
  await expect(plan.getByText('10/10/2027')).toBeVisible();
  await expect(plan.getByText('R$ 360,00').first()).toBeVisible();
  await plan.getByRole('button', { name: 'Criar parcelamento' }).click();
  await expect(plan).toBeHidden();
  await expect(page.getByText('em 10× de R$ 360,00')).toBeVisible();

  // 5) Planejamento dos próximos 12 meses contém as parcelas
  await nav(page, 'Planejamento');
  await page.getByRole('tab', { name: 'Próximos meses' }).click();
  await expect(page.getByText('Comprometimento mês a mês')).toBeVisible();

  expect(errors).toEqual([]);

  // 6) Fechar: backup automático de saída
  await app.close();
  const backups = fs.readdirSync(path.join(dataDir, 'backups'));
  expect(backups.length).toBeGreaterThan(0);

  // 7) Reabrir: dados preservados, sem tela de boas-vindas
  ({ app, page, errors } = await launch(dataDir));
  await expect(page.getByRole('heading', { name: /Maria/ })).toBeVisible();
  await expect(page.getByText('Bem-vindo ao Finance Control')).toHaveCount(0);
  await nav(page, 'Despesas');
  await expect(page.getByRole('row').filter({ hasText: 'Conta de água' })).toContainText('Pago');
  await nav(page, 'Parcelamentos');
  await expect(page.getByText('Geladeira')).toBeVisible();
  expect(errors).toEqual([]);
  await app.close();
});

test('janela segura: sem Node no renderizador e API restrita', async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-e2e-'));
  const { app, page } = await launch(dataDir);
  const probe = await page.evaluate(async () => {
    const w = window as unknown as Record<string, unknown> & { financeControl: { call: (m: string, i?: unknown) => Promise<unknown> } };
    let blocked = false;
    try {
      await w.financeControl.call('fs.readFile', { path: '/etc/passwd' });
    } catch {
      blocked = true;
    }
    return { require: typeof w.require, process: typeof w.process, apiKeys: Object.keys(w.financeControl).sort(), blocked };
  });
  expect(probe.require).toBe('undefined');
  expect(probe.process).toBe('undefined');
  expect(probe.apiKeys).toEqual(['call', 'on', 'platform']);
  expect(probe.blocked).toBe(true);
  await app.close();
});

test('relatório exportado em PDF e Excel (diálogo de salvar simulado)', async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-e2e-'));
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-export-'));
  const { app, page, errors } = await launch(dataDir);
  await page.evaluate(() =>
    (window as unknown as { financeControl: { call: (m: string, i?: unknown) => Promise<unknown> } }).financeControl.call('settings.update', {
      onboardingDone: true,
      userName: 'Teste',
    }),
  );
  // Simula o diálogo "Salvar como" do Windows e o "mostrar na pasta".
  await app.evaluate(({ dialog, shell }, dir) => {
    let n = 0;
    dialog.showSaveDialog = (async (...args: unknown[]) => {
      const opts = args[args.length - 1] as { filters?: { extensions: string[] }[] };
      const ext = opts.filters?.[0]?.extensions[0] ?? 'bin';
      return { canceled: false, filePath: `${dir}/relatorio-${++n}.${ext}` };
    }) as typeof dialog.showSaveDialog;
    shell.showItemInFolder = () => undefined;
  }, outDir);

  await page.keyboard.press('Control+r');
  const inc = dialog(page);
  await inc.getByLabel('Descrição').fill('Salário');
  await inc.getByLabel('Valor', { exact: true }).click();
  await page.keyboard.type('500000');
  await inc.getByRole('button', { name: 'Cadastrar receita' }).click();
  await expect(inc).toBeHidden();

  await nav(page, 'Relatórios');
  await page.getByRole('button', { name: 'Exportar PDF' }).click();
  await expect(page.getByText('Relatório salvo em PDF.')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Exportar Excel' }).click();
  await expect(page.getByText('Planilha do Excel salva.')).toBeVisible();

  const files = fs.readdirSync(outDir).sort();
  expect(files).toEqual(['relatorio-1.pdf', 'relatorio-2.xlsx']);
  expect(fs.readFileSync(path.join(outDir, files[0]!)).subarray(0, 5).toString()).toBe('%PDF-');
  expect(fs.readFileSync(path.join(outDir, files[1]!)).subarray(0, 2).toString()).toBe('PK');
  expect(fs.statSync(path.join(outDir, files[0]!)).size).toBeGreaterThan(10_000);
  expect(errors).toEqual([]);
  await app.close();
});
