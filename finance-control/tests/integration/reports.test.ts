import { describe, expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { getReport, periodLabel } from '../../src/main/services/reports';
import { reportToHtml, reportToXlsx } from '../../src/main/export/reportDocuments';
import { buildXlsx, excelDateSerial } from '../../src/main/export/xlsx';
import { createExpense } from '../../src/main/services/expenses';
import { createIncome } from '../../src/main/services/incomes';
import type { ServiceContext } from '../../src/main/services/context';
import { makeEnv } from './helpers';

function seed(ctx: ServiceContext, cat: (n: string) => number) {
  const exp = (description: string, amountCents: number, dueDate: string, category: string, paid = false) =>
    createExpense(ctx, {
      description,
      amountCents,
      dueDate,
      categoryId: cat(category),
      paymentMethod: 'pix',
      cardId: null,
      installments: 1,
      paid,
      paidDate: paid ? dueDate : null,
      notes: null,
      force: true,
    });
  createIncome(ctx, { description: 'Salário', amountCents: 500000, date: '2026-11-05', categoryId: cat('Salário'), received: true, receivedDate: '2026-11-05', notes: null, force: true });
  createIncome(ctx, { description: 'Salário', amountCents: 500000, date: '2026-12-05', categoryId: cat('Salário'), received: true, receivedDate: '2026-12-05', notes: null, force: true });
  exp('Mercado', 40000, '2026-11-10', 'Mercado', true);
  exp('Mercado', 35000, '2026-12-10', 'Mercado', true);
  exp('Cinema', 8000, '2026-12-12', 'Lazer');
  exp('=HYPERLINK("http://x")', 100, '2026-12-13', 'Lazer');
}

describe('relatórios', () => {
  it('rótulos de período', () => {
    expect(periodLabel('2026-12-01', '2026-12-31')).toBe('Dezembro de 2026');
    expect(periodLabel('2026-01-01', '2026-12-31')).toBe('Ano de 2026');
    expect(periodLabel('2026-12-05', '2026-12-20')).toBe('05/12/2026 a 20/12/2026');
  });

  it('relatório mensal e anual com totais por categoria', async () => {
    const env = await makeEnv('2026-12-15');
    seed(env.ctx, env.category);
    const dec = getReport(env.ctx, { from: '2026-12-01', to: '2026-12-31', type: 'all' });
    expect(dec.totals).toMatchObject({ incomeCents: 500000, expenseCents: 43100, netCents: 456900, settledIncomeCents: 500000, settledExpenseCents: 35000 });
    expect(dec.expensesByCategory.map((c) => [c.name, c.totalCents])).toEqual([
      ['Mercado', 35000],
      ['Lazer', 8100],
    ]);
    expect(dec.monthly).toHaveLength(1);

    const year = getReport(env.ctx, { from: '2026-01-01', to: '2026-12-31', type: 'all' });
    expect(year.monthly).toHaveLength(12);
    expect(year.monthly.find((m) => m.month === '2026-11')).toEqual({ month: '2026-11', incomeCents: 500000, expenseCents: 40000, netCents: 460000 });
    expect(year.totals.expenseCents).toBe(83100);
    expect(year.cashflow).toEqual({ receivedCents: 1000000, paidDirectCents: 75000, invoicePaymentsCents: 0, netCents: 925000 });
  });

  it('filtros por tipo e categoria', async () => {
    const env = await makeEnv('2026-12-15');
    seed(env.ctx, env.category);
    const onlyLazer = getReport(env.ctx, { from: '2026-01-01', to: '2026-12-31', type: 'all', categoryIds: [env.category('Lazer')] });
    expect(onlyLazer.totals.expenseCents).toBe(8100);
    expect(onlyLazer.totals.incomeCents).toBe(0);
    const onlyIncome = getReport(env.ctx, { from: '2026-01-01', to: '2026-12-31', type: 'income' });
    expect(onlyIncome.totals.expenseCents).toBe(0);
    expect(onlyIncome.entries.every((e) => e.type === 'income')).toBe(true);
  });

  it('exporta Excel (.xlsx) válido, com valores numéricos e proteção contra fórmulas', async () => {
    const env = await makeEnv('2026-12-15');
    seed(env.ctx, env.category);
    const report = getReport(env.ctx, { from: '2026-12-01', to: '2026-12-31', type: 'all' });
    const files = unzipSync(reportToXlsx(report));
    expect(Object.keys(files)).toEqual(
      expect.arrayContaining(['[Content_Types].xml', 'xl/workbook.xml', 'xl/styles.xml', 'xl/sharedStrings.xml', 'xl/worksheets/sheet1.xml']),
    );
    const workbook = strFromU8(files['xl/workbook.xml']!);
    for (const name of ['Resumo', 'Mensal', 'Por categoria', 'Lançamentos']) expect(workbook).toContain(`name="${name}"`);
    const strings = strFromU8(files['xl/sharedStrings.xml']!);
    // Texto do usuário vira string literal, nunca fórmula.
    expect(strings).toContain('>=HYPERLINK(&quot;http://x&quot;)</t>');
    for (const [name, bytes] of Object.entries(files)) {
      if (name.startsWith('xl/worksheets/')) expect(strFromU8(bytes)).not.toContain('<f>');
    }
    const summary = strFromU8(files['xl/worksheets/sheet1.xml']!);
    expect(summary).toContain('<v>5000</v>'); // R$ 5.000,00 como número
  });

  it('xlsx: datas como número de série e nomes de planilha seguros', () => {
    expect(excelDateSerial('1900-03-01')).toBe(61);
    expect(excelDateSerial('2026-12-15')).toBe(46371);
    const files = unzipSync(buildXlsx([{ name: 'A/B', rows: [['x']] }, { name: 'A B', rows: [] }]));
    const wb = strFromU8(files['xl/workbook.xml']!);
    expect(wb).toContain('name="A B"');
    expect(wb).toContain('name="A B (2)"');
  });

  it('HTML do PDF escapa conteúdo e bloqueia recursos externos', async () => {
    const env = await makeEnv('2026-12-15');
    createExpense(env.ctx, {
      description: '<img src=x onerror=alert(1)>',
      amountCents: 1000,
      dueDate: '2026-12-15',
      categoryId: null,
      paymentMethod: 'pix',
      cardId: null,
      installments: 1,
      paid: false,
      paidDate: null,
      notes: null,
      force: false,
    });
    const html = reportToHtml(getReport(env.ctx, { from: '2026-12-01', to: '2026-12-31', type: 'all' }));
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;img src=x');
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain('R$');
  });
});
