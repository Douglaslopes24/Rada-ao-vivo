/**
 * Relatórios mensais/anuais com filtros por período, tipo e categoria.
 *
 * Duas visões, sem dupla contagem:
 *  - Competência (por vencimento): receitas e despesas por categoria; compras no cartão
 *    aparecem pelas suas parcelas (com categoria), o pagamento da fatura é ignorado.
 *  - Fluxo de caixa (por data de pagamento): entradas, saídas diretas e pagamentos de
 *    fatura; as compras no cartão não aparecem (o pagamento da fatura as representa).
 */
import { formatDateBR, formatMonthLong, monthKey, monthsRange, monthDiff } from '../../shared/dates';
import { FLOW_GROUP_LABEL, OUTFLOW_GROUPS } from '../../core/planning';
import type { ReportData, ReportFilters, ReportMonthRow } from '../../shared/types';
import type { ServiceContext } from './context';
import { expenseLines, incomeLines, totalsByCategory, type Line } from './lines';

export function periodLabel(from: string, to: string): string {
  const mf = monthKey(from);
  const mt = monthKey(to);
  if (from.endsWith('-01') && mf === mt && to === lastDay(mt)) return capitalize(formatMonthLong(mf));
  if (from === `${from.slice(0, 4)}-01-01` && to === `${from.slice(0, 4)}-12-31`) return `Ano de ${from.slice(0, 4)}`;
  return `${formatDateBR(from)} a ${formatDateBR(to)}`;
}

function lastDay(mk: string): string {
  const [y, m] = mk.split('-').map(Number) as [number, number];
  return `${mk}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function getReport(ctx: ServiceContext, filters: ReportFilters): ReportData {
  const { from, to } = filters;
  const cats = filters.categoryIds?.length ? new Set(filters.categoryIds) : null;
  const keep = (l: Line) => !cats || (l.categoryId != null && cats.has(l.categoryId));
  const incomes = filters.type === 'expense' ? [] : incomeLines(ctx, from, to).filter(keep);
  const expenses = filters.type === 'income' ? [] : expenseLines(ctx, from, to).filter(keep);

  const months = monthsRange(monthKey(from), monthDiff(monthKey(from), monthKey(to)) + 1);
  const monthly: ReportMonthRow[] = months.map((m) => {
    const inc = incomes.filter((l) => monthKey(l.date) === m).reduce((s, l) => s + l.amountCents, 0);
    const exp = expenses.filter((l) => monthKey(l.date) === m).reduce((s, l) => s + l.amountCents, 0);
    return { month: m, incomeCents: inc, expenseCents: exp, netCents: inc - exp };
  });

  const sum = (list: Line[], settledOnly = false) => list.filter((l) => !settledOnly || l.status === 'settled').reduce((s, l) => s + l.amountCents, 0);
  const incomeCents = sum(incomes);
  const expenseCents = sum(expenses);

  // Fluxo de caixa no período (por data efetiva de pagamento/recebimento).
  const cash = ctx.db.get<{ received: number; direct: number; invoices: number }>(
    `SELECT
       (SELECT COALESCE(SUM(amount_cents), 0) FROM incomes WHERE status = 'received' AND received_date BETWEEN $from AND $to) AS received,
       (SELECT COALESCE(SUM(paid_cents), 0) FROM expenses WHERE status = 'paid' AND paid_date BETWEEN $from AND $to)
       + (SELECT COALESCE(SUM(i.paid_cents), 0) FROM installments i JOIN installment_plans p ON p.id = i.plan_id
            WHERE p.card_id IS NULL AND i.status = 'paid' AND i.paid_date BETWEEN $from AND $to)
       + (SELECT COALESCE(SUM(amount_cents), 0) FROM payments WHERE kind = 'debt' AND date BETWEEN $from AND $to) AS direct,
       (SELECT COALESCE(SUM(amount_cents), 0) FROM payments WHERE kind = 'invoice' AND date BETWEEN $from AND $to) AS invoices`,
    { from, to },
  ) ?? { received: 0, direct: 0, invoices: 0 };

  return {
    filters,
    generatedAt: new Date().toISOString(),
    periodLabel: periodLabel(from, to),
    totals: {
      incomeCents,
      expenseCents,
      netCents: incomeCents - expenseCents,
      settledIncomeCents: sum(incomes, true),
      settledExpenseCents: sum(expenses, true),
    },
    monthly,
    expensesByCategory: totalsByCategory(expenses),
    incomesByCategory: totalsByCategory(incomes),
    byGroup: OUTFLOW_GROUPS.map((g) => ({
      group: g,
      label: g === 'invoice' ? 'Cartão de crédito' : FLOW_GROUP_LABEL[g],
      totalCents: expenses.filter((l) => l.group === g).reduce((s, l) => s + l.amountCents, 0),
    })),
    entries: [...incomes, ...expenses]
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
      .map(({ categoryId: _c, categoryIcon: _i, ...entry }) => entry),
    cashflow: {
      receivedCents: cash.received,
      paidDirectCents: cash.direct,
      invoicePaymentsCents: cash.invoices,
      netCents: cash.received - cash.direct - cash.invoices,
    },
  };
}
