/**
 * Planejamento financeiro (núcleo puro).
 *
 * Recebe "itens de fluxo" já consolidados pelos serviços (receitas, despesas fixas e
 * variáveis, parcelas fora do cartão, faturas de cartão e dívidas) e calcula, mês a mês:
 * totais por grupo, total comprometido, resultado do mês e saldo previsto acumulado.
 *
 * Regras:
 *  - Os itens são alocados no mês do VENCIMENTO (data prevista).
 *  - Compras no cartão entram apenas como FATURA (grupo 'invoice'); as parcelas do cartão
 *    nunca aparecem também como 'installment' — sem dupla contagem.
 *  - O saldo previsto do mês corrente = saldo atual + valores pendentes a receber
 *    − valores pendentes a pagar com vencimento até o fim do mês (inclui atrasados).
 *  - Meses futuros acumulam: saldo previsto anterior + pendências do próprio mês.
 */
import { addMonthsToKey, monthEnd, monthKey, monthsRange, type ISODate, type MonthKey } from '../shared/dates';
import type { Cents } from '../shared/money';

export type FlowGroup = 'income' | 'fixed' | 'variable' | 'installment' | 'invoice' | 'debt';
export type FlowSource = 'income' | 'expense' | 'installment' | 'invoice' | 'debt_payment';
export type FlowStatus = 'pending' | 'partial' | 'settled';

export const OUTFLOW_GROUPS: readonly FlowGroup[] = ['fixed', 'variable', 'installment', 'invoice', 'debt'];

export const FLOW_GROUP_LABEL: Record<FlowGroup, string> = {
  income: 'Receitas',
  fixed: 'Despesas fixas',
  variable: 'Despesas variáveis',
  installment: 'Parcelamentos',
  invoice: 'Faturas de cartão',
  debt: 'Dívidas',
};

export interface FlowItem {
  key: string;
  source: FlowSource;
  sourceId: number;
  group: FlowGroup;
  description: string;
  dueDate: ISODate;
  /** Valor previsto (efetivo, já com descontos; se pago, o valor efetivamente pago). */
  amountCents: Cents;
  /** Quanto já foi pago/recebido. */
  settledCents: Cents;
  status: FlowStatus;
  settledDate?: ISODate | null;
  categoryId?: number | null;
  categoryName?: string | null;
  categoryColor?: string | null;
  cardId?: number | null;
  cardName?: string | null;
  planId?: number | null;
  installmentNumber?: number | null;
  installmentsCount?: number | null;
  invoiceId?: number | null;
  debtId?: number | null;
  paymentMethod?: string | null;
}

export function isOutflow(item: Pick<FlowItem, 'group'>): boolean {
  return item.group !== 'income';
}

export function pendingAmount(item: Pick<FlowItem, 'amountCents' | 'settledCents'>): Cents {
  return Math.max(0, item.amountCents - item.settledCents);
}

export function flowStatus(amountCents: Cents, settledCents: Cents): FlowStatus {
  if (settledCents <= 0) return 'pending';
  if (settledCents >= amountCents) return 'settled';
  return 'partial';
}

export interface MonthPlan {
  month: MonthKey;
  income: Cents;
  fixed: Cents;
  variable: Cents;
  installment: Cents;
  invoice: Cents;
  debt: Cents;
  committed: Cents;
  net: Cents;
  incomeSettled: Cents;
  outflowSettled: Cents;
  pendingIncome: Cents;
  pendingOutflow: Cents;
  /** Saldo previsto ao final do mês (null para meses passados sem dado realizado). */
  projectedBalance: Cents | null;
  /** Saldo realizado ao final do mês (apenas meses encerrados). */
  realizedBalance: Cents | null;
  kind: 'past' | 'current' | 'future';
}

export interface PlanOptions {
  today: ISODate;
  currentBalance: Cents;
  /** Itens pendentes com vencimento ANTES do primeiro mês exibido (atrasados). */
  pendingBefore?: readonly FlowItem[];
  /** Saldos realizados por mês encerrado (para meses passados). */
  realizedBalances?: ReadonlyMap<MonthKey, Cents>;
}

function emptyMonth(month: MonthKey, kind: MonthPlan['kind']): MonthPlan {
  return {
    month,
    income: 0,
    fixed: 0,
    variable: 0,
    installment: 0,
    invoice: 0,
    debt: 0,
    committed: 0,
    net: 0,
    incomeSettled: 0,
    outflowSettled: 0,
    pendingIncome: 0,
    pendingOutflow: 0,
    projectedBalance: null,
    realizedBalance: null,
    kind,
  };
}

export function buildMonthlyPlan(items: readonly FlowItem[], months: readonly MonthKey[], opts: PlanOptions): MonthPlan[] {
  const currentMonth = monthKey(opts.today);
  const byMonth = new Map<MonthKey, MonthPlan>();
  for (const m of months) {
    byMonth.set(m, emptyMonth(m, m < currentMonth ? 'past' : m === currentMonth ? 'current' : 'future'));
  }

  for (const item of items) {
    const plan = byMonth.get(monthKey(item.dueDate));
    if (!plan) continue;
    const pending = pendingAmount(item);
    if (item.group === 'income') {
      plan.income += item.amountCents;
      plan.incomeSettled += item.settledCents;
      plan.pendingIncome += pending;
    } else {
      plan[item.group] += item.amountCents;
      plan.outflowSettled += item.settledCents;
      plan.pendingOutflow += pending;
    }
  }

  // Pendências acumuladas até o fim do mês corrente (inclui atrasados de meses anteriores).
  const currentEnd = monthEnd(currentMonth);
  let carryIn = 0;
  let carryOut = 0;
  const consider = (item: FlowItem) => {
    if (item.dueDate > currentEnd) return;
    const p = pendingAmount(item);
    if (item.group === 'income') carryIn += p;
    else carryOut += p;
  };
  for (const item of opts.pendingBefore ?? []) consider(item);
  for (const item of items) consider(item);

  let running: Cents | null = null;
  for (const m of months) {
    const plan = byMonth.get(m)!;
    plan.committed = plan.fixed + plan.variable + plan.installment + plan.invoice + plan.debt;
    plan.net = plan.income - plan.committed;
    if (plan.kind === 'past') {
      plan.realizedBalance = opts.realizedBalances?.get(m) ?? null;
      continue;
    }
    if (plan.kind === 'current') {
      running = opts.currentBalance + carryIn - carryOut;
    } else {
      if (running === null) {
        // Primeiro mês exibido já é futuro: parte do fim do mês corrente.
        running = opts.currentBalance + carryIn - carryOut;
        for (const item of items) {
          const mk = monthKey(item.dueDate);
          if (mk > currentMonth && mk < m) running += item.group === 'income' ? pendingAmount(item) : -pendingAmount(item);
        }
      }
      running += plan.pendingIncome - plan.pendingOutflow;
    }
    plan.projectedBalance = running;
  }
  return months.map((m) => byMonth.get(m)!);
}

export interface PlanTotals {
  income: Cents;
  committed: Cents;
  net: Cents;
  fixed: Cents;
  variable: Cents;
  installment: Cents;
  invoice: Cents;
  debt: Cents;
}

export function totalsOf(plans: readonly MonthPlan[]): PlanTotals {
  const t: PlanTotals = { income: 0, committed: 0, net: 0, fixed: 0, variable: 0, installment: 0, invoice: 0, debt: 0 };
  for (const p of plans) {
    t.income += p.income;
    t.committed += p.committed;
    t.net += p.net;
    t.fixed += p.fixed;
    t.variable += p.variable;
    t.installment += p.installment;
    t.invoice += p.invoice;
    t.debt += p.debt;
  }
  return t;
}

// ---------------------------------------------------------------------------
// Saldo (regime de caixa)
// ---------------------------------------------------------------------------

/**
 * Movimento de caixa realizado. Positivo = entrada, negativo = saída.
 * Fontes: receitas recebidas, despesas pagas, parcelas pagas FORA do cartão,
 * pagamentos de fatura e pagamentos avulsos de dívidas.
 * Parcelas de cartão NÃO são movimentos de caixa (o pagamento da fatura é).
 */
export interface CashMovement {
  date: ISODate;
  amountCents: Cents;
}

export function balanceAt(initialBalance: Cents, since: ISODate, movements: readonly CashMovement[], at: ISODate): Cents {
  let balance = initialBalance;
  for (const mv of movements) {
    if (mv.date >= since && mv.date <= at) balance += mv.amountCents;
  }
  return balance;
}

/** Saldo realizado no fim de cada mês informado (apenas para meses encerrados ou corrente). */
export function realizedBalancesByMonth(
  initialBalance: Cents,
  since: ISODate,
  movements: readonly CashMovement[],
  months: readonly MonthKey[],
): Map<MonthKey, Cents> {
  const sorted = [...movements].filter((m) => m.date >= since).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const result = new Map<MonthKey, Cents>();
  const ordered = [...months].sort();
  let idx = 0;
  let balance = initialBalance;
  for (const m of ordered) {
    const end = monthEnd(m);
    while (idx < sorted.length && sorted[idx]!.date <= end) {
      balance += sorted[idx]!.amountCents;
      idx++;
    }
    result.set(m, balance);
  }
  return result;
}

export function horizonMonths(today: ISODate, count: number): MonthKey[] {
  return monthsRange(monthKey(today), count);
}

export function previousMonths(today: ISODate, count: number): MonthKey[] {
  return monthsRange(addMonthsToKey(monthKey(today), -count), count);
}
