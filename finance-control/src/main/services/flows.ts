/**
 * Consolidação de fluxos financeiros — a ÚNICA fonte usada por planejamento, dashboard,
 * calendário, contas a pagar, alertas, orçamentos e relatórios.
 *
 * REGRA CONTRA DUPLA CONTAGEM (cartão de crédito):
 *  - Itens de fluxo (competência/vencimento): compras no cartão entram somente como
 *    FATURA (grupo 'invoice'); as parcelas do cartão nunca são listadas separadamente.
 *  - Movimentos de caixa (saldo): conta-se o PAGAMENTO DA FATURA; as compras no cartão
 *    não alteram o saldo.
 *  - Relatórios por categoria abrem a fatura em suas parcelas (com categoria) e ignoram
 *    o pagamento da fatura (ver reports.ts).
 */
import { addDays, formatMonthShort } from '../../shared/dates';
import { flowStatus, realizedBalancesByMonth, type CashMovement, type FlowItem } from '../../core/planning';
import type { MonthKey } from '../../shared/dates';
import { queryInvoices } from './cards';
import type { ServiceContext } from './context';
import { getSettings } from './settings';

interface GatherOptions {
  pendingOnly?: boolean;
}

export function gatherFlows(ctx: ServiceContext, from: string, to: string, opts: GatherOptions = {}): FlowItem[] {
  const items: FlowItem[] = [];
  const p = { from, to };

  for (const r of ctx.db.all<{
    id: number;
    description: string;
    amountCents: number;
    date: string;
    status: string;
    receivedDate: string | null;
    categoryId: number | null;
    categoryName: string | null;
    categoryColor: string | null;
  }>(
    `SELECT i.id, i.description, i.amount_cents AS amountCents, i.date, i.status, i.received_date AS receivedDate,
       i.category_id AS categoryId, c.name AS categoryName, c.color AS categoryColor
     FROM incomes i LEFT JOIN categories c ON c.id = i.category_id
     WHERE i.date BETWEEN $from AND $to AND ${opts.pendingOnly ? "i.status = 'pending'" : "i.status <> 'cancelled'"}`,
    p,
  )) {
    const settled = r.status === 'received' ? r.amountCents : 0;
    items.push({
      key: `income:${r.id}`,
      source: 'income',
      sourceId: r.id,
      group: 'income',
      description: r.description,
      dueDate: r.date,
      amountCents: r.amountCents,
      settledCents: settled,
      status: flowStatus(r.amountCents, settled),
      settledDate: r.receivedDate,
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      categoryColor: r.categoryColor,
    });
  }

  for (const r of ctx.db.all<{
    id: number;
    description: string;
    amountCents: number;
    dueDate: string;
    status: string;
    paidDate: string | null;
    paidCents: number | null;
    expenseType: 'fixed' | 'variable';
    paymentMethod: string;
    categoryId: number | null;
    categoryName: string | null;
    categoryColor: string | null;
  }>(
    `SELECT e.id, e.description, e.amount_cents AS amountCents, e.due_date AS dueDate, e.status, e.paid_date AS paidDate,
       e.paid_cents AS paidCents, e.expense_type AS expenseType, e.payment_method AS paymentMethod,
       e.category_id AS categoryId, c.name AS categoryName, c.color AS categoryColor
     FROM expenses e LEFT JOIN categories c ON c.id = e.category_id
     WHERE e.due_date BETWEEN $from AND $to AND ${opts.pendingOnly ? "e.status = 'pending'" : "e.status <> 'cancelled'"}`,
    p,
  )) {
    const paid = r.status === 'paid';
    const amount = paid ? (r.paidCents ?? r.amountCents) : r.amountCents;
    items.push({
      key: `expense:${r.id}`,
      source: 'expense',
      sourceId: r.id,
      group: r.expenseType,
      description: r.description,
      dueDate: r.dueDate,
      amountCents: amount,
      settledCents: paid ? amount : 0,
      status: paid ? 'settled' : 'pending',
      settledDate: r.paidDate,
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      categoryColor: r.categoryColor,
      paymentMethod: r.paymentMethod,
    });
  }

  // Parcelas FORA do cartão (as do cartão entram pela fatura).
  for (const r of ctx.db.all<{
    id: number;
    planId: number;
    number: number;
    count: number;
    description: string;
    amountCents: number;
    discountCents: number;
    dueDate: string;
    status: string;
    paidDate: string | null;
    paidCents: number | null;
    debtId: number | null;
    paymentMethod: string;
    categoryId: number | null;
    categoryName: string | null;
    categoryColor: string | null;
  }>(
    `SELECT i.id, i.plan_id AS planId, i.number, p.installments_count AS count, p.description, i.amount_cents AS amountCents,
       i.discount_cents AS discountCents, i.due_date AS dueDate, i.status, i.paid_date AS paidDate, i.paid_cents AS paidCents,
       p.debt_id AS debtId, p.payment_method AS paymentMethod, p.category_id AS categoryId, c.name AS categoryName, c.color AS categoryColor
     FROM installments i JOIN installment_plans p ON p.id = i.plan_id LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.card_id IS NULL AND i.due_date BETWEEN $from AND $to
       AND ${opts.pendingOnly ? "i.status = 'pending'" : "i.status <> 'cancelled'"}`,
    p,
  )) {
    const paid = r.status === 'paid';
    const amount = paid ? (r.paidCents ?? r.amountCents - r.discountCents) : r.amountCents - r.discountCents;
    items.push({
      key: `installment:${r.id}`,
      source: 'installment',
      sourceId: r.id,
      group: r.debtId ? 'debt' : 'installment',
      description: `${r.description} (${r.number}/${r.count})`,
      dueDate: r.dueDate,
      amountCents: amount,
      settledCents: paid ? amount : 0,
      status: paid ? 'settled' : 'pending',
      settledDate: r.paidDate,
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      categoryColor: r.categoryColor,
      planId: r.planId,
      installmentNumber: r.number,
      installmentsCount: r.count,
      debtId: r.debtId,
      paymentMethod: r.paymentMethod,
    });
  }

  for (const inv of queryInvoices(ctx, 'inv.due_date BETWEEN ? AND ?', [from, to])) {
    if (opts.pendingOnly && inv.remainingCents <= 0) continue;
    if (inv.totalCents <= 0 && inv.paidCents <= 0) continue;
    const settled = Math.min(inv.paidCents, inv.totalCents);
    items.push({
      key: `invoice:${inv.id}`,
      source: 'invoice',
      sourceId: inv.id,
      group: 'invoice',
      description: `Fatura ${inv.cardName} · ${formatMonthShort(inv.referenceMonth)}`,
      dueDate: inv.dueDate,
      amountCents: inv.totalCents,
      settledCents: settled,
      status: flowStatus(inv.totalCents, settled),
      cardId: inv.cardId,
      cardName: inv.cardName,
      categoryColor: inv.cardColor,
      invoiceId: inv.id,
      paymentMethod: 'credit_card',
    });
  }

  if (!opts.pendingOnly) {
    // Pagamentos avulsos de dívidas (modo "free").
    for (const r of ctx.db.all<{ id: number; debtId: number; amountCents: number; date: string; creditor: string; description: string }>(
      `SELECT pay.id, pay.debt_id AS debtId, pay.amount_cents AS amountCents, pay.date, d.creditor, d.description
       FROM payments pay JOIN debts d ON d.id = pay.debt_id WHERE pay.kind = 'debt' AND pay.date BETWEEN $from AND $to`,
      p,
    )) {
      items.push({
        key: `debt_payment:${r.id}`,
        source: 'debt_payment',
        sourceId: r.id,
        group: 'debt',
        description: `Pagamento · ${r.creditor} (${r.description})`,
        dueDate: r.date,
        amountCents: r.amountCents,
        settledCents: r.amountCents,
        status: 'settled',
        settledDate: r.date,
        debtId: r.debtId,
      });
    }
  }

  return items.sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : a.key.localeCompare(b.key)));
}

/** Itens pendentes com vencimento anterior a `before` (atrasados). */
export function pendingBefore(ctx: ServiceContext, before: string): FlowItem[] {
  return gatherFlows(ctx, '1900-01-01', addDays(before, -1), { pendingOnly: true });
}

// ---------------------------------------------------------------------------
// Caixa (saldo)
// ---------------------------------------------------------------------------

const CASH_SQL = `
  SELECT received_date AS date, amount_cents AS amount FROM incomes WHERE status = 'received'
  UNION ALL SELECT paid_date, -paid_cents FROM expenses WHERE status = 'paid'
  UNION ALL SELECT i.paid_date, -i.paid_cents FROM installments i JOIN installment_plans p ON p.id = i.plan_id
    WHERE p.card_id IS NULL AND i.status = 'paid'
  UNION ALL SELECT date, -amount_cents FROM payments`;

export function cashMovements(ctx: ServiceContext): CashMovement[] {
  return ctx.db.all<{ date: string; amount: number }>(`SELECT date, amount FROM (${CASH_SQL}) WHERE date IS NOT NULL`).map((r) => ({
    date: r.date,
    amountCents: r.amount,
  }));
}

/** Saldo atual = saldo inicial + movimentos de caixa desde a data do saldo inicial até hoje. */
export function currentBalance(ctx: ServiceContext): number {
  const s = getSettings(ctx);
  const sum =
    ctx.db.scalar<number>(`SELECT COALESCE(SUM(amount), 0) FROM (${CASH_SQL}) WHERE date >= $since AND date <= $today`, {
      since: s.initialBalanceDate,
      today: ctx.today(),
    }) ?? 0;
  return s.initialBalanceCents + sum;
}

export function realizedBalances(ctx: ServiceContext, months: MonthKey[]): Map<MonthKey, number> {
  const s = getSettings(ctx);
  return realizedBalancesByMonth(s.initialBalanceCents, s.initialBalanceDate, cashMovements(ctx), months);
}
