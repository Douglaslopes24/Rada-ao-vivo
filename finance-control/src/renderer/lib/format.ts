import { formatBRL } from '@shared/money';
import { formatDateBR, formatMonthLong, MONTH_NAMES, parseISO, relativeDays, WEEKDAY_NAMES } from '@shared/dates';

export { formatBRL, formatDateBR, formatMonthLong, relativeDays };

export const brl = (cents: number | null | undefined) => (cents == null ? '—' : formatBRL(cents));
export const brlCompact = (cents: number) => formatBRL(cents, { compact: true });

/** "R$ 5 mil" para eixos de gráficos. */
export function axisBRL(cents: number): string {
  const v = cents / 100;
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  if (abs >= 1_000) return `R$ ${(v / 1_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`;
  return `R$ ${v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
}

export const capitalize = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** "sábado, 19 de dezembro de 2026" */
export function longDate(iso: string): string {
  const { y, m, d } = parseISO(iso);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${WEEKDAY_NAMES[wd]}, ${d} de ${MONTH_NAMES[m - 1]!.toLowerCase()} de ${y}`;
}

export const monthTitle = (mk: string) => capitalize(formatMonthLong(mk));

export function plural(n: number, one: string, many: string): string {
  return `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Boa noite';
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}
