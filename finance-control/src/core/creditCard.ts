/**
 * Regras de cartão de crédito (núcleo puro).
 *
 * Fatura de referência AAAA-MM = fatura que VENCE nesse mês.
 *  - Vencimento: dia `dueDay` do mês de referência (limitado ao último dia do mês).
 *  - Fechamento: dia `closingDay`. Se closingDay < dueDay, fecha no mesmo mês do
 *    vencimento; caso contrário, fecha no mês anterior.
 *  - Uma compra entra na primeira fatura cujo fechamento é POSTERIOR à data da compra.
 *    Compras feitas no próprio dia do fechamento entram na fatura seguinte
 *    (o "melhor dia de compra").
 *  - Compras parceladas: a parcela k vai para a (k−1)-ésima fatura após a primeira.
 *
 * Regra contra dupla contagem (aplicada nos serviços e relatórios):
 *  - Compras no cartão NUNCA reduzem o saldo diretamente; o que sai da conta é o
 *    PAGAMENTO DA FATURA.
 *  - Relatórios por categoria contam as parcelas das compras (com sua categoria) e
 *    ignoram o pagamento da fatura. O fluxo de caixa conta o pagamento da fatura e
 *    ignora as compras. Assim um mesmo gasto nunca aparece duas vezes.
 */
import { splitEvenly, type Cents, type RoundingStrategy } from '../shared/money';
import { addMonthsToKey, clampDay, monthKey, parseMonthKey, type ISODate, type MonthKey } from '../shared/dates';
import { validateInstallmentCount } from './installments';

export interface CardCycle {
  closingDay: number;
  dueDay: number;
}

export interface InvoiceDates {
  referenceMonth: MonthKey;
  closingDate: ISODate;
  dueDate: ISODate;
}

export function validateCycle(cycle: CardCycle): void {
  for (const [label, v] of [
    ['fechamento', cycle.closingDay],
    ['vencimento', cycle.dueDay],
  ] as const) {
    if (!Number.isInteger(v) || v < 1 || v > 31) throw new RangeError(`O dia de ${label} deve estar entre 1 e 31.`);
  }
}

export function invoiceDates(referenceMonth: MonthKey, cycle: CardCycle): InvoiceDates {
  const ref = parseMonthKey(referenceMonth);
  const dueDate = clampDay(ref.y, ref.m, cycle.dueDay);
  const closingMonth = cycle.closingDay < cycle.dueDay ? referenceMonth : addMonthsToKey(referenceMonth, -1);
  const c = parseMonthKey(closingMonth);
  const closingDate = clampDay(c.y, c.m, cycle.closingDay);
  return { referenceMonth, closingDate, dueDate };
}

/** Mês de referência da fatura que recebe uma compra feita em `purchaseDate`. */
export function invoiceMonthForPurchase(purchaseDate: ISODate, cycle: CardCycle): MonthKey {
  const base = monthKey(purchaseDate);
  for (let offset = -1; offset <= 3; offset++) {
    const ref = addMonthsToKey(base, offset);
    if (invoiceDates(ref, cycle).closingDate > purchaseDate) return ref;
  }
  // Inalcançável com dias válidos (1..31), mas mantém a função total.
  return addMonthsToKey(base, 2);
}

/** Fatura "aberta" (que está recebendo compras) na data informada. */
export function openInvoiceMonth(today: ISODate, cycle: CardCycle): MonthKey {
  return invoiceMonthForPurchase(today, cycle);
}

export interface CardInstallmentPlan {
  number: number;
  amountCents: Cents;
  invoice: InvoiceDates;
}

export function buildCardSchedule(
  totalCents: Cents,
  count: number,
  purchaseDate: ISODate,
  cycle: CardCycle,
  rounding: RoundingStrategy = 'first',
): CardInstallmentPlan[] {
  validateInstallmentCount(count);
  validateCycle(cycle);
  if (totalCents <= 0) throw new RangeError('O valor total deve ser maior que zero.');
  const first = invoiceMonthForPurchase(purchaseDate, cycle);
  return splitEvenly(totalCents, count, rounding).map((amountCents, i) => ({
    number: i + 1,
    amountCents,
    invoice: invoiceDates(addMonthsToKey(first, i), cycle),
  }));
}

export type InvoiceStatus = 'future' | 'open' | 'closed' | 'partial' | 'paid' | 'overdue' | 'empty';

export interface InvoiceStatusInput {
  totalCents: Cents;
  paidCents: Cents;
  closingDate: ISODate;
  dueDate: ISODate;
  referenceMonth: MonthKey;
}

/**
 * Situação da fatura em `today`:
 *  - paid: pagamentos ≥ total (e total > 0)
 *  - overdue: venceu e ainda há saldo
 *  - partial: fechada, com pagamento parcial, ainda no prazo
 *  - closed: fechada, aguardando pagamento
 *  - open: é a fatura que está recebendo compras agora
 *  - future: faturas seguintes (parcelas futuras)
 */
export function invoiceStatus(inv: InvoiceStatusInput, today: ISODate, openMonth: MonthKey): InvoiceStatus {
  const remaining = inv.totalCents - inv.paidCents;
  if (inv.totalCents <= 0 && inv.paidCents <= 0) return 'empty';
  if (remaining <= 0) return 'paid';
  if (today > inv.dueDate) return 'overdue';
  if (today >= inv.closingDate) return inv.paidCents > 0 ? 'partial' : 'closed';
  return inv.referenceMonth <= openMonth ? 'open' : 'future';
}

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  future: 'Futura',
  open: 'Aberta',
  closed: 'Fechada',
  partial: 'Paga parcialmente',
  paid: 'Paga',
  overdue: 'Vencida',
  empty: 'Sem lançamentos',
};

/** Melhor dia de compra: o dia do fechamento (compras a partir dele vão para a fatura seguinte). */
export function bestPurchaseDay(cycle: CardCycle): number {
  return cycle.closingDay;
}

export function describeCycle(cycle: CardCycle): string {
  const sameMonth = cycle.closingDay < cycle.dueDay;
  return `Fecha dia ${cycle.closingDay}${sameMonth ? '' : ' (mês anterior)'} · vence dia ${cycle.dueDay}`;
}

