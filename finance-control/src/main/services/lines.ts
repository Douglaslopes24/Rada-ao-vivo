/**
 * "Linhas de consumo": cada gasto com sua categoria, no mês de vencimento.
 * Usadas por orçamentos, gráfico de despesas por categoria e relatórios.
 *
 * Aqui as faturas de cartão são ABERTAS em suas parcelas (cada uma com sua categoria),
 * mais os ajustes da fatura (encargos/estornos). O pagamento da fatura NÃO entra —
 * caso contrário, a mesma compra seria contada duas vezes.
 * Soma das linhas de um período = total comprometido do planejamento no mesmo período.
 */
import { formatMonthShort } from '../../shared/dates';
import { FLOW_GROUP_LABEL, type FlowGroup } from '../../core/planning';
import { PAYMENT_METHOD_LABEL, type PaymentMethod } from '../../shared/constants';
import type { CategoryTotal, ReportEntry } from '../../shared/types';
import type { ServiceContext } from './context';

export interface Line extends ReportEntry {
  categoryId: number | null;
  categoryIcon: string;
}

const UNCATEGORIZED = { name: 'Sem categoria', color: '#94a3b8', icon: 'tag' };

export function expenseLines(ctx: ServiceContext, from: string, to: string): Line[] {
  const lines: Line[] = [];
  const p = { from, to };
  const push = (l: Omit<Line, 'type' | 'groupLabel'> & { group: FlowGroup }) =>
    lines.push({ ...l, type: 'expense', groupLabel: l.group === 'invoice' ? 'Cartão de crédito' : FLOW_GROUP_LABEL[l.group] });

  for (const r of ctx.db.all<{
    date: string;
    description: string;
    amount: number;
    status: string;
    type: 'fixed' | 'variable';
    method: PaymentMethod;
    categoryId: number | null;
    name: string | null;
    color: string | null;
    icon: string | null;
  }>(
    `SELECT e.due_date AS date, e.description, CASE WHEN e.status = 'paid' THEN e.paid_cents ELSE e.amount_cents END AS amount,
       e.status, e.expense_type AS type, e.payment_method AS method, e.category_id AS categoryId, c.name, c.color, c.icon
     FROM expenses e LEFT JOIN categories c ON c.id = e.category_id
     WHERE e.status <> 'cancelled' AND e.due_date BETWEEN $from AND $to`,
    p,
  )) {
    push({
      date: r.date,
      description: r.description,
      group: r.type,
      categoryId: r.categoryId,
      categoryName: r.name ?? UNCATEGORIZED.name,
      categoryColor: r.color ?? UNCATEGORIZED.color,
      categoryIcon: r.icon ?? UNCATEGORIZED.icon,
      amountCents: r.amount,
      status: r.status === 'paid' ? 'settled' : 'pending',
      detail: PAYMENT_METHOD_LABEL[r.method] ?? '',
    });
  }

  for (const r of ctx.db.all<{
    date: string;
    description: string;
    amount: number;
    status: string;
    number: number;
    count: number;
    cardName: string | null;
    debtId: number | null;
    method: PaymentMethod;
    invoiceMonth: string | null;
    categoryId: number | null;
    name: string | null;
    color: string | null;
    icon: string | null;
  }>(
    `SELECT i.due_date AS date, p.description,
       CASE WHEN i.status = 'paid' THEN COALESCE(i.paid_cents, i.amount_cents - i.discount_cents) ELSE i.amount_cents - i.discount_cents END AS amount,
       i.status, i.number, p.installments_count AS count, cd.name AS cardName, p.debt_id AS debtId, p.payment_method AS method,
       inv.reference_month AS invoiceMonth, p.category_id AS categoryId, c.name, c.color, c.icon
     FROM installments i JOIN installment_plans p ON p.id = i.plan_id
     LEFT JOIN categories c ON c.id = p.category_id LEFT JOIN cards cd ON cd.id = p.card_id
     LEFT JOIN invoices inv ON inv.id = i.invoice_id
     WHERE i.status <> 'cancelled' AND i.due_date BETWEEN $from AND $to`,
    p,
  )) {
    const parcel = r.count > 1 ? `Parcela ${r.number}/${r.count}` : 'À vista';
    push({
      date: r.date,
      description: r.description,
      group: r.cardName ? 'invoice' : r.debtId ? 'debt' : 'installment',
      categoryId: r.categoryId,
      categoryName: r.name ?? UNCATEGORIZED.name,
      categoryColor: r.color ?? UNCATEGORIZED.color,
      categoryIcon: r.icon ?? UNCATEGORIZED.icon,
      amountCents: r.amount,
      status: r.status === 'paid' ? 'settled' : 'pending',
      detail: r.cardName ? `${parcel} · ${r.cardName} (fatura ${formatMonthShort(r.invoiceMonth!)})` : `${parcel} · ${PAYMENT_METHOD_LABEL[r.method] ?? ''}`,
    });
  }

  for (const r of ctx.db.all<{ date: string; cardName: string; month: string; amount: number; notes: string | null }>(
    `SELECT inv.due_date AS date, c.name AS cardName, inv.reference_month AS month, inv.adjustment_cents AS amount, inv.notes
     FROM invoices inv JOIN cards c ON c.id = inv.card_id
     WHERE inv.adjustment_cents <> 0 AND inv.due_date BETWEEN $from AND $to`,
    p,
  )) {
    push({
      date: r.date,
      description: `Ajuste da fatura ${r.cardName} · ${formatMonthShort(r.month)}`,
      group: 'invoice',
      categoryId: null,
      categoryName: 'Encargos e ajustes de cartão',
      categoryColor: '#a855f7',
      categoryIcon: 'credit-card',
      amountCents: r.amount,
      status: 'pending',
      detail: r.notes ?? (r.amount > 0 ? 'Juros, tarifas ou encargos' : 'Estorno ou crédito'),
    });
  }

  for (const r of ctx.db.all<{ date: string; creditor: string; description: string; amount: number }>(
    `SELECT pay.date, d.creditor, d.description, pay.amount_cents AS amount FROM payments pay JOIN debts d ON d.id = pay.debt_id
     WHERE pay.kind = 'debt' AND pay.date BETWEEN $from AND $to`,
    p,
  )) {
    push({
      date: r.date,
      description: `${r.creditor} · ${r.description}`,
      group: 'debt',
      categoryId: null,
      categoryName: 'Dívidas (pagamentos avulsos)',
      categoryColor: '#be123c',
      categoryIcon: 'hand-coins',
      amountCents: r.amount,
      status: 'settled',
      detail: 'Pagamento avulso',
    });
  }

  return lines.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.description.localeCompare(b.description)));
}

export function incomeLines(ctx: ServiceContext, from: string, to: string): Line[] {
  return ctx.db
    .all<{
      date: string;
      description: string;
      amount: number;
      status: string;
      categoryId: number | null;
      name: string | null;
      color: string | null;
      icon: string | null;
      recurrent: number;
    }>(
      `SELECT i.date, i.description, i.amount_cents AS amount, i.status, i.category_id AS categoryId, c.name, c.color, c.icon,
         (i.recurrence_id IS NOT NULL) AS recurrent
       FROM incomes i LEFT JOIN categories c ON c.id = i.category_id
       WHERE i.status <> 'cancelled' AND i.date BETWEEN $from AND $to ORDER BY i.date`,
      { from, to },
    )
    .map((r) => ({
      date: r.date,
      description: r.description,
      type: 'income' as const,
      group: 'income' as const,
      groupLabel: 'Receitas',
      categoryId: r.categoryId,
      categoryName: r.name ?? UNCATEGORIZED.name,
      categoryColor: r.color ?? UNCATEGORIZED.color,
      categoryIcon: r.icon ?? UNCATEGORIZED.icon,
      amountCents: r.amount,
      status: r.status === 'received' ? ('settled' as const) : ('pending' as const),
      detail: r.recurrent ? 'Recorrente' : 'Avulsa',
    }));
}

export function totalsByCategory(lines: readonly Line[]): CategoryTotal[] {
  const map = new Map<string, CategoryTotal>();
  let grand = 0;
  for (const l of lines) {
    const key = l.categoryId != null ? `id:${l.categoryId}` : `name:${l.categoryName}`;
    const cur = map.get(key) ?? { categoryId: l.categoryId, name: l.categoryName, color: l.categoryColor, icon: l.categoryIcon, totalCents: 0, count: 0, percent: 0 };
    cur.totalCents += l.amountCents;
    cur.count += 1;
    grand += l.amountCents;
    map.set(key, cur);
  }
  return [...map.values()]
    .map((c) => ({ ...c, percent: grand > 0 ? Math.round((c.totalCents / grand) * 1000) / 10 : 0 }))
    .sort((a, b) => b.totalCents - a.totalCents);
}
