/**
 * Recorrências (contas fixas, assinaturas, salário…), núcleo puro.
 *
 * Uma regra é: data inicial + unidade (dia/semana/mês/ano) + intervalo (a cada N).
 * A k-ésima ocorrência é calculada SEMPRE a partir da data inicial (e não da ocorrência
 * anterior), o que preserva o dia âncora: uma conta do dia 31 vence 28/02 e volta a
 * vencer 31/03.
 */
import {
  addDays,
  addMonths,
  diffDays,
  formatDateBR,
  monthDiff,
  monthKey,
  parseISO,
  WEEKDAY_NAMES,
  weekday,
  type ISODate,
} from '../shared/dates';
import type { Cents } from '../shared/money';

export type IntervalUnit = 'day' | 'week' | 'month' | 'year';
export type Frequency = 'weekly' | 'monthly' | 'yearly' | 'custom';

export interface RecurrenceRule {
  startDate: ISODate;
  unit: IntervalUnit;
  interval: number;
  endDate?: ISODate | null;
  maxOccurrences?: number | null;
}

export const MAX_OCCURRENCES_SCAN = 20_000;

export function frequencyToRule(frequency: Frequency, custom?: { unit: IntervalUnit; interval: number }): { unit: IntervalUnit; interval: number } {
  switch (frequency) {
    case 'weekly':
      return { unit: 'week', interval: 1 };
    case 'monthly':
      return { unit: 'month', interval: 1 };
    case 'yearly':
      return { unit: 'year', interval: 1 };
    case 'custom':
      if (!custom) throw new RangeError('Informe a unidade e o intervalo da recorrência personalizada.');
      return custom;
  }
}

export function validateRule(rule: RecurrenceRule): void {
  if (!Number.isInteger(rule.interval) || rule.interval < 1 || rule.interval > 366) {
    throw new RangeError('O intervalo da recorrência deve estar entre 1 e 366.');
  }
  if (rule.endDate && rule.endDate < rule.startDate) {
    throw new RangeError('A data final da recorrência não pode ser anterior à data inicial.');
  }
  if (rule.maxOccurrences != null && (!Number.isInteger(rule.maxOccurrences) || rule.maxOccurrences < 1)) {
    throw new RangeError('A quantidade de ocorrências deve ser maior que zero.');
  }
}

/** Data da ocorrência de índice k (0 = data inicial). */
export function occurrenceAt(rule: RecurrenceRule, k: number): ISODate {
  const start = rule.startDate;
  switch (rule.unit) {
    case 'day':
      return addDays(start, k * rule.interval);
    case 'week':
      return addDays(start, 7 * k * rule.interval);
    case 'month':
      return addMonths(start, k * rule.interval);
    case 'year':
      return addMonths(start, 12 * k * rule.interval);
  }
}

/** Primeiro índice k cuja data pode ser ≥ `from` (estimativa conservadora, nunca passa do ponto). */
function firstIndexFrom(rule: RecurrenceRule, from: ISODate): number {
  if (from <= rule.startDate) return 0;
  switch (rule.unit) {
    case 'day':
      return Math.max(0, Math.floor(diffDays(rule.startDate, from) / rule.interval));
    case 'week':
      return Math.max(0, Math.floor(diffDays(rule.startDate, from) / (7 * rule.interval)));
    case 'month':
      return Math.max(0, Math.floor(monthDiff(monthKey(rule.startDate), monthKey(from)) / rule.interval) - 1);
    case 'year':
      return Math.max(0, Math.floor(monthDiff(monthKey(rule.startDate), monthKey(from)) / (12 * rule.interval)) - 1);
  }
}

export interface Occurrence {
  index: number;
  date: ISODate;
}

/** Ocorrências com data entre `from` e `to` (inclusive), respeitando fim e limite de ocorrências. */
export function occurrencesBetween(rule: RecurrenceRule, from: ISODate, to: ISODate): Occurrence[] {
  validateRule(rule);
  const result: Occurrence[] = [];
  if (to < from) return result;
  let k = firstIndexFrom(rule, from);
  for (let guard = 0; guard < MAX_OCCURRENCES_SCAN; guard++, k++) {
    if (rule.maxOccurrences != null && k >= rule.maxOccurrences) break;
    const date = occurrenceAt(rule, k);
    if (date > to) break;
    if (rule.endDate && date > rule.endDate) break;
    if (date >= from) result.push({ index: k, date });
  }
  return result;
}

export function nextOccurrence(rule: RecurrenceRule, onOrAfter: ISODate): ISODate | null {
  const horizon = addDays(onOrAfter, 366 * 5 * Math.max(1, rule.interval));
  return occurrencesBetween(rule, onOrAfter, horizon)[0]?.date ?? null;
}

/**
 * Chave do "período" de uma data para a unidade da regra (usada para não gerar duas
 * ocorrências no mesmo período quando a regra é alterada no meio do mês, por exemplo).
 */
export function periodKey(date: ISODate, unit: IntervalUnit): string {
  switch (unit) {
    case 'day':
      return date;
    case 'week':
      return addDays(date, -weekday(date)); // domingo da semana
    case 'month':
      return monthKey(date);
    case 'year':
      return date.slice(0, 4);
  }
}

/** Custo mensal equivalente (para somar despesas fixas de frequências diferentes). */
export function monthlyEquivalent(amountCents: Cents, unit: IntervalUnit, interval: number): Cents {
  switch (unit) {
    case 'day':
      return Math.round((amountCents * 365) / 12 / interval);
    case 'week':
      return Math.round((amountCents * 52) / 12 / interval);
    case 'month':
      return Math.round(amountCents / interval);
    case 'year':
      return Math.round(amountCents / 12 / interval);
  }
}

const UNIT_LABEL: Record<IntervalUnit, [string, string]> = {
  day: ['dia', 'dias'],
  week: ['semana', 'semanas'],
  month: ['mês', 'meses'],
  year: ['ano', 'anos'],
};

/** Descrição em português: "Todo mês, no dia 10", "Toda semana, às sextas-feiras"… */
export function describeRule(rule: RecurrenceRule): string {
  const { d, m } = parseISO(rule.startDate);
  let text: string;
  if (rule.interval === 1) {
    switch (rule.unit) {
      case 'day':
        text = 'Todo dia';
        break;
      case 'week':
        text = `Toda semana (${WEEKDAY_NAMES[weekday(rule.startDate)]})`;
        break;
      case 'month':
        text = `Todo mês, no dia ${d}`;
        break;
      case 'year':
        text = `Todo ano, em ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
        break;
    }
  } else {
    text = `A cada ${rule.interval} ${UNIT_LABEL[rule.unit][1]}`;
    if (rule.unit === 'month') text += `, no dia ${d}`;
    if (rule.unit === 'week') text += ` (${WEEKDAY_NAMES[weekday(rule.startDate)]})`;
  }
  if (rule.maxOccurrences) text += ` · ${rule.maxOccurrences} vez${rule.maxOccurrences > 1 ? 'es' : ''}`;
  if (rule.endDate) text += ` · até ${formatDateBR(rule.endDate)}`;
  return text;
}

export function unitLabel(unit: IntervalUnit, plural = false): string {
  return UNIT_LABEL[unit][plural ? 1 : 0];
}
