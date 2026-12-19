/**
 * Cálculo de parcelamentos (núcleo puro, sem banco de dados).
 *
 * Regras:
 *  - O valor de cada parcela é calculado em centavos; a soma das parcelas é SEMPRE
 *    igual ao valor total (a diferença de centavos vai para a 1ª parcela por padrão).
 *  - A 1ª parcela vence no "primeiro vencimento" informado. As seguintes vencem no
 *    "dia de vencimento" dos meses subsequentes (limitado ao último dia do mês).
 */
import { allocateProportionally, assertCents, splitEvenly, sumCents, type Cents, type RoundingStrategy } from '../shared/money';
import { addMonthsToKey, clampDay, monthKey, parseMonthKey, type ISODate } from '../shared/dates';

export const MAX_INSTALLMENTS = 480;

export interface ScheduleInput {
  totalCents: Cents;
  count: number;
  firstDueDate: ISODate;
  dueDay: number;
  rounding?: RoundingStrategy;
}

export interface ScheduledInstallment {
  number: number;
  amountCents: Cents;
  dueDate: ISODate;
}

export function validateInstallmentCount(count: number): void {
  if (!Number.isInteger(count) || count < 1 || count > MAX_INSTALLMENTS) {
    throw new RangeError(`A quantidade de parcelas deve estar entre 1 e ${MAX_INSTALLMENTS}.`);
  }
}

/** Data de vencimento da parcela `number` (1-based). */
export function installmentDueDate(firstDueDate: ISODate, dueDay: number, number: number): ISODate {
  if (number === 1) return firstDueDate;
  const target = parseMonthKey(addMonthsToKey(monthKey(firstDueDate), number - 1));
  return clampDay(target.y, target.m, dueDay);
}

export function buildInstallmentSchedule(input: ScheduleInput): ScheduledInstallment[] {
  assertCents(input.totalCents, 'valor total');
  if (input.totalCents <= 0) throw new RangeError('O valor total deve ser maior que zero.');
  validateInstallmentCount(input.count);
  if (!Number.isInteger(input.dueDay) || input.dueDay < 1 || input.dueDay > 31) {
    throw new RangeError('O dia de vencimento deve estar entre 1 e 31.');
  }
  const amounts = splitEvenly(input.totalCents, input.count, input.rounding ?? 'first');
  return amounts.map((amountCents, i) => ({
    number: i + 1,
    amountCents,
    dueDate: installmentDueDate(input.firstDueDate, input.dueDay, i + 1),
  }));
}

/** Quando o usuário informa o valor da parcela em vez do total. */
export function totalFromInstallmentValue(installmentCents: Cents, count: number): Cents {
  assertCents(installmentCents, 'valor da parcela');
  validateInstallmentCount(count);
  const total = installmentCents * count;
  assertCents(total, 'valor total');
  return total;
}

/**
 * Rateia um desconto (antecipação/quitação) entre parcelas proporcionalmente ao valor
 * de cada uma. A soma dos descontos é exatamente `discountCents` e nenhum desconto
 * excede o valor da própria parcela.
 */
export function distributeDiscount(amounts: readonly Cents[], discountCents: Cents): Cents[] {
  assertCents(discountCents, 'desconto');
  const total = sumCents(amounts);
  if (discountCents < 0) throw new RangeError('O desconto não pode ser negativo.');
  if (discountCents > total) throw new RangeError('O desconto não pode ser maior que o valor das parcelas.');
  return allocateProportionally(discountCents, amounts);
}

export type InstallmentStatus = 'pending' | 'paid' | 'cancelled';

export interface InstallmentLike {
  number: number;
  amountCents: Cents;
  discountCents: Cents;
  dueDate: ISODate;
  status: InstallmentStatus;
  paidCents?: Cents | null;
}

export interface InstallmentSummary {
  totalCount: number;
  paidCount: number;
  pendingCount: number;
  cancelledCount: number;
  overdueCount: number;
  paidCents: Cents;
  pendingCents: Cents;
  cancelledCents: Cents;
  discountCents: Cents;
  nextDue: { number: number; dueDate: ISODate; amountCents: Cents } | null;
  progress: number; // 0..1 (parcelas pagas / parcelas não canceladas)
}

export function effectiveAmount(i: Pick<InstallmentLike, 'amountCents' | 'discountCents'>): Cents {
  return i.amountCents - i.discountCents;
}

export function summarizeInstallments(list: readonly InstallmentLike[], today: ISODate): InstallmentSummary {
  const sorted = [...list].sort((a, b) => a.number - b.number);
  let paidCount = 0;
  let pendingCount = 0;
  let cancelledCount = 0;
  let overdueCount = 0;
  let paidCents = 0;
  let pendingCents = 0;
  let cancelledCents = 0;
  let discountCents = 0;
  let nextDue: InstallmentSummary['nextDue'] = null;
  for (const i of sorted) {
    if (i.status === 'paid') {
      paidCount++;
      paidCents += i.paidCents ?? effectiveAmount(i);
      discountCents += i.discountCents;
    } else if (i.status === 'cancelled') {
      cancelledCount++;
      cancelledCents += i.amountCents;
    } else {
      pendingCount++;
      pendingCents += effectiveAmount(i);
      discountCents += i.discountCents;
      if (i.dueDate < today) overdueCount++;
      if (!nextDue || i.dueDate < nextDue.dueDate) {
        nextDue = { number: i.number, dueDate: i.dueDate, amountCents: effectiveAmount(i) };
      }
    }
  }
  const active = paidCount + pendingCount;
  return {
    totalCount: sorted.length,
    paidCount,
    pendingCount,
    cancelledCount,
    overdueCount,
    paidCents,
    pendingCents,
    cancelledCents,
    discountCents,
    nextDue,
    progress: active === 0 ? 1 : paidCount / active,
  };
}
