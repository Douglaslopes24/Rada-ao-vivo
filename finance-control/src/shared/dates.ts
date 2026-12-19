/**
 * Utilitários de datas do calendário (sem fuso horário).
 *
 * Datas são strings ISO "AAAA-MM-DD" e meses são "AAAA-MM". Toda a aritmética é feita
 * com inteiros (ano, mês, dia) para evitar os erros clássicos de fuso/horário de verão
 * que ocorrem ao usar `new Date("2026-01-31")` (interpretado em UTC).
 */

export type ISODate = string;
export type MonthKey = string;

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_RE = /^(\d{4})-(\d{2})$/;

export interface YMD {
  y: number;
  m: number; // 1..12
  d: number; // 1..31
}

export function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function daysInMonth(y: number, m: number): number {
  return [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]!;
}

export function isValidISODate(s: unknown): s is ISODate {
  if (typeof s !== 'string') return false;
  const match = ISO_RE.exec(s);
  if (!match) return false;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  return y >= 1900 && y <= 2200 && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

export function isValidMonthKey(s: unknown): s is MonthKey {
  if (typeof s !== 'string') return false;
  const match = MONTH_RE.exec(s);
  if (!match) return false;
  const m = Number(match[2]);
  return m >= 1 && m <= 12;
}

export function parseISO(date: ISODate): YMD {
  const match = ISO_RE.exec(date);
  if (!match) throw new RangeError(`Data inválida: ${date}`);
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
}

export function toISO(y: number, m: number, d: number): ISODate {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Retorna a data no dia `day` do mês, limitando ao último dia (ex.: dia 31 em fevereiro → 28/29). */
export function clampDay(y: number, m: number, day: number): ISODate {
  return toISO(y, m, Math.min(Math.max(1, day), daysInMonth(y, m)));
}

/** Número de dias desde 1970-01-01 (dia civil, sem fuso). */
export function toEpochDay(date: ISODate): number {
  const { y, m, d } = parseISO(date);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function fromEpochDay(day: number): ISODate {
  const dt = new Date(day * 86_400_000);
  return toISO(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function addDays(date: ISODate, days: number): ISODate {
  return fromEpochDay(toEpochDay(date) + days);
}

/** Diferença em dias: b − a. */
export function diffDays(a: ISODate, b: ISODate): number {
  return toEpochDay(b) - toEpochDay(a);
}

/** 0 = domingo … 6 = sábado. */
export function weekday(date: ISODate): number {
  return (((toEpochDay(date) + 4) % 7) + 7) % 7; // 1970-01-01 foi quinta-feira
}

export function monthKey(date: ISODate): MonthKey {
  return date.slice(0, 7);
}

export function parseMonthKey(mk: MonthKey): { y: number; m: number } {
  const match = MONTH_RE.exec(mk);
  if (!match) throw new RangeError(`Mês inválido: ${mk}`);
  return { y: Number(match[1]), m: Number(match[2]) };
}

export function toMonthKey(y: number, m: number): MonthKey {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}`;
}

export function addMonthsToKey(mk: MonthKey, n: number): MonthKey {
  const { y, m } = parseMonthKey(mk);
  const index = y * 12 + (m - 1) + n;
  return toMonthKey(Math.floor(index / 12), (index % 12) + 1);
}

/** Diferença em meses: b − a. */
export function monthDiff(a: MonthKey, b: MonthKey): number {
  const pa = parseMonthKey(a);
  const pb = parseMonthKey(b);
  return pb.y * 12 + pb.m - (pa.y * 12 + pa.m);
}

/**
 * Soma meses preservando o "dia âncora". Ex.: 31/01 + 1 mês = 28/02 (ou 29/02),
 * e 31/01 + 2 meses = 31/03 (não 28/03), pois a âncora original é mantida.
 */
export function addMonths(date: ISODate, n: number, anchorDay?: number): ISODate {
  const { d } = parseISO(date);
  const target = parseMonthKey(addMonthsToKey(monthKey(date), n));
  return clampDay(target.y, target.m, anchorDay ?? d);
}

export function monthStart(mk: MonthKey): ISODate {
  return `${mk}-01`;
}

export function monthEnd(mk: MonthKey): ISODate {
  const { y, m } = parseMonthKey(mk);
  return toISO(y, m, daysInMonth(y, m));
}

export function monthsRange(start: MonthKey, count: number): MonthKey[] {
  return Array.from({ length: count }, (_, i) => addMonthsToKey(start, i));
}

export function compareISO(a: ISODate, b: ISODate): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function maxISO(a: ISODate, b: ISODate): ISODate {
  return a > b ? a : b;
}

export function minISO(a: ISODate, b: ISODate): ISODate {
  return a < b ? a : b;
}

/** Data local de hoje (componentes locais, não UTC). */
export function todayISO(now: Date = new Date()): ISODate {
  return toISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function isBetween(date: ISODate, from: ISODate, to: ISODate): boolean {
  return date >= from && date <= to;
}

// ---------------------------------------------------------------------------
// Formatação em português brasileiro
// ---------------------------------------------------------------------------

export const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

export const MONTH_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export const WEEKDAY_NAMES = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const WEEKDAY_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/** "2026-12-19" → "19/12/2026" */
export function formatDateBR(date: ISODate | null | undefined): string {
  if (!date) return '—';
  const { y, m, d } = parseISO(date);
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

/** "2026-12-19" → "19 dez" */
export function formatDayMonth(date: ISODate): string {
  const { m, d } = parseISO(date);
  return `${d} ${MONTH_SHORT[m - 1]}`;
}

/** "2026-12" → "dezembro de 2026" */
export function formatMonthLong(mk: MonthKey): string {
  const { y, m } = parseMonthKey(mk);
  return `${MONTH_NAMES[m - 1]} de ${y}`;
}

/** "2026-12" → "dez/26" */
export function formatMonthShort(mk: MonthKey): string {
  const { y, m } = parseMonthKey(mk);
  return `${MONTH_SHORT[m - 1]}/${String(y).slice(2)}`;
}

/** Converte "dd/mm/aaaa" em ISO, retornando null se inválida. */
export function parseDateBR(input: string): ISODate | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(input.trim());
  if (!match) return null;
  const iso = toISO(Number(match[3]), Number(match[2]), Number(match[1]));
  return isValidISODate(iso) ? iso : null;
}

/** Texto relativo amigável: "hoje", "amanhã", "em 5 dias", "há 3 dias". */
export function relativeDays(date: ISODate, today: ISODate): string {
  const diff = diffDays(today, date);
  if (diff === 0) return 'hoje';
  if (diff === 1) return 'amanhã';
  if (diff === -1) return 'ontem';
  if (diff > 1) return `em ${diff} dias`;
  return `há ${-diff} dias`;
}
