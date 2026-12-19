/**
 * Monta os documentos de exportação de relatórios: planilha Excel (várias abas) e
 * HTML imprimível (convertido em PDF pelo Chromium do Electron).
 */
import { formatDateBR, formatMonthShort } from '../../shared/dates';
import { formatBRL } from '../../shared/money';
import type { ReportData } from '../../shared/types';
import { buildXlsx, type Cell, type Sheet } from './xlsx';

const money = (cents: number): Cell => ({ value: cents / 100, style: 'money' });
const STATUS_LABEL = { settled: 'Pago/Recebido', pending: 'Pendente', partial: 'Parcial' } as const;

export function reportToXlsx(report: ReportData): Uint8Array {
  const h = (v: string): Cell => ({ value: v, style: 'header' });
  const summary: Sheet = {
    name: 'Resumo',
    columns: [38, 20],
    rows: [
      [{ value: 'Finance Control — Relatório financeiro', style: 'title' }],
      [`Período: ${report.periodLabel}`],
      [`Gerado em: ${new Date(report.generatedAt).toLocaleString('pt-BR')}`],
      [],
      [h('Visão por vencimento (competência)'), h('Valor')],
      ['Receitas', money(report.totals.incomeCents)],
      ['Despesas', money(report.totals.expenseCents)],
      [{ value: 'Resultado', style: 'bold' }, { value: report.totals.netCents / 100, style: 'boldMoney' }],
      [],
      [h('Despesas por grupo'), h('Valor')],
      ...report.byGroup.map((g) => [g.label, money(g.totalCents)]),
      [],
      [h('Fluxo de caixa (por data de pagamento)'), h('Valor')],
      ['Recebido', money(report.cashflow.receivedCents)],
      ['Pago diretamente', money(report.cashflow.paidDirectCents)],
      ['Pagamentos de faturas de cartão', money(report.cashflow.invoicePaymentsCents)],
      [{ value: 'Saldo do caixa no período', style: 'bold' }, { value: report.cashflow.netCents / 100, style: 'boldMoney' }],
      [],
      ['Compras no cartão são contadas pelas parcelas (com categoria) na visão por vencimento;'],
      ['no fluxo de caixa, conta-se o pagamento da fatura. Assim nenhum gasto é contado duas vezes.'],
    ],
  };
  const monthly: Sheet = {
    name: 'Mensal',
    columns: [14, 18, 18, 18],
    freezeHeaderRow: 1,
    rows: [
      [h('Mês'), h('Receitas'), h('Despesas'), h('Resultado')],
      ...report.monthly.map((m) => [formatMonthShort(m.month), money(m.incomeCents), money(m.expenseCents), money(m.netCents)]),
    ],
  };
  const byCategory: Sheet = {
    name: 'Por categoria',
    columns: [32, 12, 18, 12],
    freezeHeaderRow: 1,
    rows: [
      [h('Despesas por categoria'), h('Lançamentos'), h('Total'), h('%')],
      ...report.expensesByCategory.map((c) => [c.name, { value: c.count, style: 'integer' as const }, money(c.totalCents), { value: c.percent / 100, style: 'percent' as const }]),
      [],
      [h('Receitas por categoria'), h('Lançamentos'), h('Total'), h('%')],
      ...report.incomesByCategory.map((c) => [c.name, { value: c.count, style: 'integer' as const }, money(c.totalCents), { value: c.percent / 100, style: 'percent' as const }]),
    ],
  };
  const entries: Sheet = {
    name: 'Lançamentos',
    columns: [12, 40, 12, 22, 26, 16, 16, 44],
    freezeHeaderRow: 1,
    rows: [
      [h('Data'), h('Descrição'), h('Tipo'), h('Grupo'), h('Categoria'), h('Valor'), h('Situação'), h('Detalhe')],
      ...report.entries.map((e) => [
        { value: e.date, style: 'date' as const },
        e.description,
        e.type === 'income' ? 'Receita' : 'Despesa',
        e.groupLabel,
        e.categoryName,
        money(e.type === 'income' ? e.amountCents : -e.amountCents),
        STATUS_LABEL[e.status],
        e.detail,
      ]),
    ],
  };
  return buildXlsx([summary, monthly, byCategory, entries]);
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function reportToHtml(report: ReportData): string {
  const t = report.totals;
  const maxMonth = Math.max(1, ...report.monthly.map((m) => Math.max(m.incomeCents, m.expenseCents)));
  const bars = report.monthly
    .map(
      (m) => `<div class="bar-row"><span class="bar-label">${formatMonthShort(m.month)}</span>
      <div class="bars"><i class="inc" style="width:${((m.incomeCents / maxMonth) * 100).toFixed(1)}%"></i>
      <i class="exp" style="width:${((m.expenseCents / maxMonth) * 100).toFixed(1)}%"></i></div>
      <span class="num">${formatBRL(m.netCents)}</span></div>`,
    )
    .join('');
  const catRows = report.expensesByCategory
    .map(
      (c) => `<tr><td><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</td><td class="num">${c.count}</td>
      <td class="num">${formatBRL(c.totalCents)}</td><td class="num">${c.percent.toLocaleString('pt-BR')}%</td></tr>`,
    )
    .join('');
  const entryRows = report.entries
    .map(
      (e) => `<tr><td>${formatDateBR(e.date)}</td><td>${esc(e.description)}<div class="muted">${esc(e.detail)}</div></td>
      <td>${esc(e.categoryName)}</td><td>${esc(e.groupLabel)}</td>
      <td class="num ${e.type === 'income' ? 'pos' : 'neg'}">${e.type === 'income' ? '' : '−'}${formatBRL(e.amountCents)}</td>
      <td>${STATUS_LABEL[e.status]}</td></tr>`,
    )
    .join('');
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>Relatório — ${esc(report.periodLabel)}</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", system-ui, sans-serif; color: #0f172a; font-size: 11px; margin: 0; }
  header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 16px; }
  h1 { font-size: 20px; margin: 0; letter-spacing: -0.02em; }
  h2 { font-size: 13px; margin: 22px 0 8px; text-transform: uppercase; letter-spacing: 0.06em; color: #334155; }
  .brand { font-weight: 700; color: #0ea371; font-size: 12px; }
  .muted { color: #64748b; font-size: 10px; }
  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; }
  .card b { display: block; font-size: 16px; margin-top: 4px; font-variant-numeric: tabular-nums; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; border-bottom: 1px solid #cbd5e1; padding: 6px 4px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 5px 4px; vertical-align: top; }
  tr { page-break-inside: avoid; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .pos { color: #047857; } .neg { color: #be123c; }
  .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
  .bar-row { display: grid; grid-template-columns: 50px 1fr 110px; gap: 8px; align-items: center; margin: 3px 0; }
  .bars i { display: block; height: 6px; border-radius: 3px; margin: 1px 0; }
  .bars .inc { background: #0ea371; } .bars .exp { background: #f43f5e; }
  .note { margin-top: 18px; padding: 8px 10px; background: #f8fafc; border-radius: 6px; color: #475569; font-size: 10px; }
</style></head><body>
<header><div><div class="brand">Finance Control</div><h1>Relatório financeiro</h1><div class="muted">${esc(report.periodLabel)}</div></div>
<div class="muted">Gerado em ${esc(new Date(report.generatedAt).toLocaleString('pt-BR'))}</div></header>
<div class="cards">
  <div class="card">Receitas<b class="pos">${formatBRL(t.incomeCents)}</b><span class="muted">Recebido: ${formatBRL(t.settledIncomeCents)}</span></div>
  <div class="card">Despesas<b class="neg">${formatBRL(t.expenseCents)}</b><span class="muted">Pago: ${formatBRL(t.settledExpenseCents)}</span></div>
  <div class="card">Resultado<b class="${t.netCents >= 0 ? 'pos' : 'neg'}">${formatBRL(t.netCents)}</b><span class="muted">Receitas − despesas</span></div>
</div>
<h2>Evolução mensal</h2>${bars || '<p class="muted">Sem lançamentos no período.</p>'}
<h2>Despesas por categoria</h2>
<table><thead><tr><th>Categoria</th><th class="num">Lançamentos</th><th class="num">Total</th><th class="num">%</th></tr></thead><tbody>${catRows || '<tr><td colspan="4" class="muted">Sem despesas.</td></tr>'}</tbody></table>
<h2>Fluxo de caixa</h2>
<table><tbody>
<tr><td>Recebido no período</td><td class="num pos">${formatBRL(report.cashflow.receivedCents)}</td></tr>
<tr><td>Pago diretamente (Pix, boleto, débito…)</td><td class="num neg">${formatBRL(report.cashflow.paidDirectCents)}</td></tr>
<tr><td>Pagamentos de faturas de cartão</td><td class="num neg">${formatBRL(report.cashflow.invoicePaymentsCents)}</td></tr>
<tr><td><b>Saldo do caixa</b></td><td class="num"><b>${formatBRL(report.cashflow.netCents)}</b></td></tr>
</tbody></table>
<h2>Lançamentos</h2>
<table><thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Grupo</th><th class="num">Valor</th><th>Situação</th></tr></thead><tbody>${entryRows || '<tr><td colspan="6" class="muted">Nenhum lançamento.</td></tr>'}</tbody></table>
<div class="note">Compras no cartão de crédito aparecem pelas suas parcelas (com a categoria de cada compra) no mês de vencimento da fatura. No fluxo de caixa, conta-se o pagamento da fatura. Assim, nenhum gasto é contado duas vezes.</div>
</body></html>`;
}
