/**
 * Exibição de dados: valores em R$, indicadores, medidores, cabeçalhos de página, mês.
 */
import type { ReactNode } from 'react';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, CircleAlert, CircleCheck, Clock, CircleDashed } from 'lucide-react';
import { addMonthsToKey } from '@shared/dates';
import { brl, monthTitle } from '@/lib/format';
import { Badge, type Tone } from './core';

/** Valor em R$. `tone="auto"`: verde se positivo, vermelho se negativo. */
export function Amount({
  cents,
  tone = 'default',
  signed,
  className,
}: {
  cents: number | null | undefined;
  tone?: 'default' | 'auto' | 'in' | 'out' | 'muted';
  signed?: boolean;
  className?: string;
}) {
  const v = cents ?? 0;
  const color =
    tone === 'auto'
      ? v < 0
        ? 'text-neg'
        : v > 0
          ? 'text-pos'
          : 'text-ink'
      : tone === 'in'
        ? 'text-pos'
        : tone === 'out'
          ? 'text-ink'
          : tone === 'muted'
            ? 'text-ink-3'
            : '';
  const text = cents == null ? '—' : signed && v > 0 ? `+${brl(v)}` : brl(v);
  return <span className={clsx('num whitespace-nowrap', color, className)}>{text}</span>;
}

export function PageHeader({ title, subtitle, actions, children }: { title: string; subtitle?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-4">
      <div className="min-w-0 flex-1">
        <h1 className="text-ink text-[26px] leading-tight font-bold tracking-[-0.02em]">{title}</h1>
        {subtitle && <p className="text-ink-3 mt-1 text-[13.5px]">{subtitle}</p>}
      </div>
      {children}
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Indicador (stat tile): rótulo, valor e detalhe. */
export function StatTile({
  label,
  value,
  detail,
  icon,
  accent,
  onClick,
  status,
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  icon?: ReactNode;
  accent?: string;
  onClick?: () => void;
  status?: 'danger' | 'warn' | 'ok';
}) {
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      onClick={onClick}
      className={clsx(
        'card group relative flex min-w-0 flex-col gap-3 overflow-hidden p-4 text-left',
        onClick && 'hover:border-line-strong transition-[transform,border] hover:-translate-y-px',
      )}
    >
      <div className="flex items-center gap-2.5">
        {icon && (
          <span
            className="flex size-8 items-center justify-center rounded-lg [&_svg]:size-4"
            style={{ background: `color-mix(in srgb, ${accent ?? 'var(--brand)'} 14%, transparent)`, color: accent ?? 'var(--brand)' }}
          >
            {icon}
          </span>
        )}
        <span className="text-ink-2 flex-1 truncate text-[12.5px] font-semibold">{label}</span>
        {status === 'danger' && <CircleAlert className="text-danger size-4" aria-label="Atenção" />}
        {status === 'warn' && <Clock className="text-warn size-4" aria-label="Atenção" />}
        {status === 'ok' && <CircleCheck className="text-pos size-4" aria-label="Em dia" />}
      </div>
      <div className="text-ink text-[22px] leading-none font-bold tracking-[-0.02em] whitespace-nowrap">{value}</div>
      {detail && <div className="text-ink-3 -mt-1 text-[12px] leading-snug">{detail}</div>}
    </Comp>
  );
}

/** Medidor (uso de limite, progresso de meta, orçamento). Trilho na mesma família de cor. */
export function Meter({
  value,
  tone = 'brand',
  height = 8,
  className,
  label,
}: {
  value: number;
  tone?: 'brand' | 'series' | 'warn' | 'danger' | 'custom';
  height?: number;
  className?: string;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(1, value));
  const fill =
    tone === 'danger' ? 'var(--danger)' : tone === 'warn' ? 'var(--warn)' : tone === 'series' ? 'var(--series-1)' : 'var(--brand)';
  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct * 100)}
      aria-label={label}
      className={clsx('w-full overflow-hidden rounded-full', className)}
      style={{ height, background: `color-mix(in srgb, ${fill} 11%, var(--meter-track))` }}
    >
      <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${pct * 100}%`, background: fill }} />
    </div>
  );
}

/** Navegação de mês: ‹ Dezembro de 2026 › */
export function MonthSwitcher({ month, onChange, currentMonth }: { month: string; onChange: (m: string) => void; currentMonth?: string }) {
  return (
    <div className="bg-surface border-line shadow-card inline-flex h-10 items-center rounded-xl border">
      <button onClick={() => onChange(addMonthsToKey(month, -1))} className="text-ink-3 hover:text-ink hover:bg-hover h-full rounded-l-xl px-2.5" aria-label="Mês anterior">
        <ChevronLeft className="size-4" />
      </button>
      <span className="text-ink min-w-[150px] px-2 text-center text-[13.5px] font-semibold">{monthTitle(month)}</span>
      <button onClick={() => onChange(addMonthsToKey(month, 1))} className="text-ink-3 hover:text-ink hover:bg-hover h-full px-2.5" aria-label="Próximo mês">
        <ChevronRight className="size-4" />
      </button>
      {currentMonth && month !== currentMonth && (
        <button onClick={() => onChange(currentMonth)} className="border-line text-brand hover:bg-hover h-full rounded-r-xl border-l px-3 text-[12.5px] font-semibold">
          Hoje
        </button>
      )}
    </div>
  );
}

export type SettleState = 'paid' | 'pending' | 'overdue' | 'partial' | 'cancelled' | 'received' | 'today';

export function SettleBadge({ state, income }: { state: SettleState; income?: boolean }) {
  const map: Record<SettleState, { tone: Tone; label: string; icon: ReactNode }> = {
    paid: { tone: 'ok', label: income ? 'Recebido' : 'Pago', icon: <CircleCheck /> },
    received: { tone: 'ok', label: 'Recebido', icon: <CircleCheck /> },
    pending: { tone: 'neutral', label: income ? 'A receber' : 'A pagar', icon: <CircleDashed /> },
    today: { tone: 'warn', label: 'Vence hoje', icon: <Clock /> },
    overdue: { tone: 'danger', label: 'Atrasado', icon: <CircleAlert /> },
    partial: { tone: 'info', label: 'Parcial', icon: <CircleDashed /> },
    cancelled: { tone: 'muted', label: 'Cancelado', icon: null },
  };
  const m = map[state];
  return (
    <Badge tone={m.tone} icon={m.icon}>
      {m.label}
    </Badge>
  );
}

export function settleState(status: string, dueDate: string, today: string): SettleState {
  if (status === 'paid' || status === 'settled') return 'paid';
  if (status === 'received') return 'received';
  if (status === 'cancelled') return 'cancelled';
  if (status === 'partial') return 'partial';
  if (dueDate < today) return 'overdue';
  if (dueDate === today) return 'today';
  return 'pending';
}

/** Linha de resumo "rótulo ......... valor". */
export function SummaryRow({ label, value, strong, muted, swatch }: { label: ReactNode; value: ReactNode; strong?: boolean; muted?: boolean; swatch?: string }) {
  return (
    <div className={clsx('flex items-center gap-3 py-1.5', strong && 'border-line mt-1 border-t pt-2.5')}>
      {swatch && <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: swatch }} />}
      <span className={clsx('flex-1 text-[13px]', strong ? 'text-ink font-semibold' : muted ? 'text-ink-3' : 'text-ink-2')}>{label}</span>
      <span className={clsx('num text-[13.5px]', strong ? 'text-ink font-bold' : 'text-ink font-medium')}>{value}</span>
    </div>
  );
}
