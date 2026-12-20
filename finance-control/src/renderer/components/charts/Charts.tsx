/**
 * Gráficos (Recharts). Regras: marcas finas (colunas ≤ 14 px, linhas de 2 px), grade discreta,
 * legenda para 2+ séries, tooltip com valores em destaque, e sempre uma tabela alternativa.
 * Cores das séries vêm de variáveis CSS validadas para daltonismo (claro e escuro).
 */
import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { Area, Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartColumn, Table2 } from 'lucide-react';
import { formatMonthShort } from '@shared/dates';
import type { BalancePoint, CategoryTotal, MonthPlan, ReportMonthRow } from '@shared/types';
import { axisBRL, brl, monthTitle } from '@/lib/format';
import { CategoryIcon } from '@/lib/icons';

const AXIS_TICK = { fill: 'var(--chart-ink)', fontSize: 11.5 };

// --- Tooltip e legenda --------------------------------------------------------------------
interface TooltipRow {
  label: string;
  value: number | null | undefined;
  color: string;
  dashed?: boolean;
}

function TooltipBox({ title, rows, footer }: { title: string; rows: TooltipRow[]; footer?: ReactNode }) {
  return (
    <div className="bg-surface border-line shadow-pop min-w-[200px] rounded-xl border px-3.5 py-2.5 text-[12.5px]">
      <div className="text-ink-3 mb-1.5 font-semibold">{title}</div>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2.5 py-0.5">
          <svg width="14" height="4" className="shrink-0" aria-hidden>
            <line x1="0" y1="2" x2="14" y2="2" stroke={r.color} strokeWidth="3" strokeLinecap="round" strokeDasharray={r.dashed ? '3 3' : undefined} />
          </svg>
          <span className="num text-ink font-semibold">{r.value == null ? '—' : brl(r.value)}</span>
          <span className="text-ink-3 ml-auto pl-3">{r.label}</span>
        </div>
      ))}
      {footer && <div className="border-line text-ink-2 mt-1.5 border-t pt-1.5">{footer}</div>}
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string; kind?: 'bar' | 'line' | 'dashed' }[] }) {
  return (
    <div className="text-ink-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          {i.kind === 'line' || i.kind === 'dashed' ? (
            <svg width="16" height="4" aria-hidden>
              <line x1="1" y1="2" x2="15" y2="2" stroke={i.color} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={i.kind === 'dashed' ? '3 3' : undefined} />
            </svg>
          ) : (
            <span className="size-2.5 rounded-[3px]" style={{ background: i.color }} />
          )}
          {i.label}
        </span>
      ))}
    </div>
  );
}

/** Moldura com alternância Gráfico/Tabela (a tabela é a alternativa acessível). */
export function ChartFrame({
  title,
  subtitle,
  legend,
  chart,
  table,
  actions,
  className,
}: {
  title: string;
  subtitle?: ReactNode;
  legend?: ReactNode;
  chart: ReactNode;
  table: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  return (
    <section className={clsx('card flex min-w-0 flex-col', className)}>
      <div className="flex items-start gap-3 px-5 pt-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-[14.5px] font-semibold">{title}</h3>
          {subtitle && <p className="text-ink-3 mt-0.5 text-[12.5px]">{subtitle}</p>}
        </div>
        {actions}
        <div className="bg-hover flex rounded-lg p-0.5" role="tablist" aria-label="Forma de exibição">
          {(['chart', 'table'] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              title={v === 'chart' ? 'Ver gráfico' : 'Ver tabela'}
              className={clsx('flex size-7 items-center justify-center rounded-md', view === v ? 'bg-surface text-ink shadow-card' : 'text-ink-3 hover:text-ink')}
            >
              {v === 'chart' ? <ChartColumn className="size-3.5" /> : <Table2 className="size-3.5" />}
            </button>
          ))}
        </div>
      </div>
      {legend && view === 'chart' && <div className="px-5 pt-3">{legend}</div>}
      <div className="min-h-0 flex-1 px-3 pt-2 pb-3">{view === 'chart' ? chart : <div className="max-h-[300px] overflow-y-auto px-2">{table}</div>}</div>
    </section>
  );
}

function SimpleTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="table-base text-[12.5px]">
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={h} className={i > 0 ? 'text-right' : ''}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j} className={clsx('py-2!', j > 0 && 'num text-right')}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// --- Receitas × despesas por mês ---------------------------------------------------------------
interface InOutRow {
  month: string;
  income: number;
  expense: number;
  future: boolean;
}

function InOutBars({ data, height }: { data: InOutRow[]; height: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 4 }} barGap={2} barCategoryGap="28%">
        <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
        <XAxis dataKey="month" tickFormatter={(m: string) => formatMonthShort(m)} tick={AXIS_TICK} axisLine={{ stroke: 'var(--chart-axis)' }} tickLine={false} interval="preserveStartEnd" />
        <YAxis tickFormatter={axisBRL} tick={AXIS_TICK} axisLine={false} tickLine={false} width={70} />
        <Tooltip
          cursor={{ fill: 'var(--hover)', opacity: 0.7 }}
          content={({ active, payload }) => {
            const row = payload?.[0]?.payload as InOutRow | undefined;
            if (!active || !row) return null;
            return (
              <TooltipBox
                title={`${monthTitle(row.month)}${row.future ? ' (previsto)' : ''}`}
                rows={[
                  { label: 'Receitas', value: row.income, color: 'var(--series-1)' },
                  { label: 'Despesas', value: row.expense, color: 'var(--series-2)' },
                ]}
                footer={
                  <span className="flex justify-between gap-3">
                    <span>Resultado</span>
                    <span className={clsx('num font-semibold', row.income - row.expense < 0 ? 'text-neg' : 'text-pos')}>{brl(row.income - row.expense)}</span>
                  </span>
                }
              />
            );
          }}
        />
        <Bar dataKey="income" name="Receitas" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={14} isAnimationActive={false}>
          {data.map((d) => (
            <Cell key={d.month} fillOpacity={d.future ? 0.45 : 1} />
          ))}
        </Bar>
        <Bar dataKey="expense" name="Despesas" fill="var(--series-2)" radius={[4, 4, 0, 0]} maxBarSize={14} isAnimationActive={false}>
          {data.map((d) => (
            <Cell key={d.month} fillOpacity={d.future ? 0.45 : 1} />
          ))}
        </Bar>
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function CashflowChart({ months, currentMonth, height = 250 }: { months: MonthPlan[]; currentMonth: string; height?: number }) {
  const data: InOutRow[] = months.map((m) => ({ month: m.month, income: m.income, expense: m.committed, future: m.month > currentMonth }));
  return (
    <ChartFrame
      title="Receitas × despesas"
      subtitle="Meses futuros (mais claros) são o previsto com base em parcelas, faturas e contas fixas."
      legend={
        <Legend
          items={[
            { label: 'Receitas', color: 'var(--series-1)' },
            { label: 'Despesas', color: 'var(--series-2)' },
          ]}
        />
      }
      chart={<InOutBars data={data} height={height} />}
      table={<SimpleTable head={['Mês', 'Receitas', 'Despesas', 'Resultado']} rows={data.map((d) => [monthTitle(d.month), brl(d.income), brl(d.expense), brl(d.income - d.expense)])} />}
    />
  );
}

export function ReportMonthlyChart({ rows, height = 260 }: { rows: ReportMonthRow[]; height?: number }) {
  const data: InOutRow[] = rows.map((r) => ({ month: r.month, income: r.incomeCents, expense: r.expenseCents, future: false }));
  return (
    <ChartFrame
      title="Receitas e despesas por mês"
      legend={
        <Legend
          items={[
            { label: 'Receitas', color: 'var(--series-1)' },
            { label: 'Despesas', color: 'var(--series-2)' },
          ]}
        />
      }
      chart={<InOutBars data={data} height={height} />}
      table={<SimpleTable head={['Mês', 'Receitas', 'Despesas', 'Resultado']} rows={rows.map((r) => [monthTitle(r.month), brl(r.incomeCents), brl(r.expenseCents), brl(r.netCents)])} />}
    />
  );
}

// --- Evolução do saldo -----------------------------------------------------------------------
export function BalanceChart({ series, height = 250 }: { series: BalancePoint[]; height?: number }) {
  const values = series.flatMap((s) => [s.realizedCents, s.projectedCents]).filter((v): v is number => v != null);
  const hasNegative = values.some((v) => v < 0);
  return (
    <ChartFrame
      title="Evolução do saldo"
      subtitle="Saldo no fim de cada mês: realizado até hoje e previsto daqui em diante."
      legend={
        <Legend
          items={[
            { label: 'Realizado', color: 'var(--series-1)', kind: 'line' },
            { label: 'Previsto', color: 'var(--series-1)', kind: 'dashed' },
          ]}
        />
      }
      chart={
        <ResponsiveContainer width="100%" height={height}>
          <ComposedChart data={series} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
            <defs>
              <linearGradient id="fc-balance-wash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.16} />
                <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="month" tickFormatter={(m: string) => formatMonthShort(m)} tick={AXIS_TICK} axisLine={{ stroke: 'var(--chart-axis)' }} tickLine={false} interval="preserveStartEnd" />
            <YAxis tickFormatter={axisBRL} tick={AXIS_TICK} axisLine={false} tickLine={false} width={70} domain={['auto', 'auto']} />
            {hasNegative && <ReferenceLine y={0} stroke="var(--chart-ink)" strokeDasharray="6 4" strokeWidth={1.5} />}
            <Tooltip
              cursor={{ stroke: 'var(--chart-axis)', strokeWidth: 1 }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as BalancePoint | undefined;
                if (!active || !row) return null;
                const rows: TooltipRow[] = [];
                if (row.realizedCents != null) rows.push({ label: 'Realizado', value: row.realizedCents, color: 'var(--series-1)' });
                if (row.projectedCents != null) rows.push({ label: 'Previsto', value: row.projectedCents, color: 'var(--series-1)', dashed: true });
                return <TooltipBox title={monthTitle(row.month)} rows={rows} />;
              }}
            />
            <Area type="monotone" dataKey="realizedCents" stroke="var(--series-1)" strokeWidth={2} fill="url(#fc-balance-wash)" connectNulls={false} dot={false} activeDot={{ r: 4, stroke: 'var(--chart-surface)', strokeWidth: 2 }} isAnimationActive={false} />
            <Line type="monotone" dataKey="projectedCents" stroke="var(--series-1)" strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 4, stroke: 'var(--chart-surface)', strokeWidth: 2 }} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      }
      table={
        <SimpleTable
          head={['Mês', 'Realizado', 'Previsto']}
          rows={series.map((s) => [monthTitle(s.month), s.realizedCents == null ? '—' : brl(s.realizedCents), s.projectedCents == null ? '—' : brl(s.projectedCents)])}
        />
      }
    />
  );
}

// --- Planejamento: composição das despesas por mês ---------------------------------------------
export const GROUP_SERIES = [
  { key: 'fixed', label: 'Despesas fixas', color: 'var(--series-1)' },
  { key: 'installment', label: 'Parcelamentos', color: 'var(--series-2)' },
  { key: 'invoice', label: 'Faturas de cartão', color: 'var(--series-3)' },
  { key: 'variable', label: 'Despesas variáveis', color: 'var(--series-4)' },
  { key: 'debt', label: 'Dívidas', color: 'var(--series-5)' },
] as const;

export function PlanningChart({ months, currentMonth, height = 300 }: { months: MonthPlan[]; currentMonth: string; height?: number }) {
  return (
    <ChartFrame
      title="Comprometimento mês a mês"
      subtitle="Despesas previstas por tipo, comparadas às receitas."
      legend={<Legend items={[...GROUP_SERIES.map((g) => ({ label: g.label, color: g.color })), { label: 'Receitas', color: 'var(--series-neutral)', kind: 'line' as const }]} />}
      chart={
        <ResponsiveContainer width="100%" height={height}>
          <ComposedChart data={months} margin={{ top: 8, right: 8, bottom: 0, left: 4 }} barCategoryGap="30%">
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="month" tickFormatter={(m: string) => formatMonthShort(m)} tick={AXIS_TICK} axisLine={{ stroke: 'var(--chart-axis)' }} tickLine={false} interval="preserveStartEnd" minTickGap={8} />
            <YAxis tickFormatter={axisBRL} tick={AXIS_TICK} axisLine={false} tickLine={false} width={70} />
            <Tooltip
              cursor={{ fill: 'var(--hover)', opacity: 0.7 }}
              content={({ active, payload }) => {
                const m = payload?.[0]?.payload as MonthPlan | undefined;
                if (!active || !m) return null;
                return (
                  <TooltipBox
                    title={`${monthTitle(m.month)}${m.month > currentMonth ? ' (previsto)' : ''}`}
                    rows={[
                      { label: 'Receitas', value: m.income, color: 'var(--series-neutral)' },
                      ...GROUP_SERIES.map((g) => ({ label: g.label, value: m[g.key], color: g.color })),
                    ]}
                    footer={
                      <span className="flex justify-between gap-3">
                        <span>Total comprometido</span>
                        <span className="num font-semibold">{brl(m.committed)}</span>
                      </span>
                    }
                  />
                );
              }}
            />
            {GROUP_SERIES.map((g, i) => (
              <Bar
                key={g.key}
                dataKey={g.key}
                stackId="out"
                fill={g.color}
                stroke="var(--chart-surface)"
                strokeWidth={1}
                maxBarSize={22}
                radius={i === GROUP_SERIES.length - 1 ? [4, 4, 0, 0] : 0}
                isAnimationActive={false}
              />
            ))}
            <Line type="monotone" dataKey="income" stroke="var(--series-neutral)" strokeWidth={2} dot={{ r: 3, strokeWidth: 2, stroke: 'var(--chart-surface)', fill: 'var(--series-neutral)' }} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      }
      table={
        <SimpleTable
          head={['Mês', 'Receitas', ...GROUP_SERIES.map((g) => g.label), 'Total']}
          rows={months.map((m) => [monthTitle(m.month), brl(m.income), ...GROUP_SERIES.map((g) => brl(m[g.key])), brl(m.committed)])}
        />
      }
    />
  );
}

// --- Categorias: barras horizontais ordenadas (uma cor) -----------------------------------------
export function CategoryBars({ items, max = 7, empty }: { items: CategoryTotal[]; max?: number; empty?: ReactNode }) {
  if (items.length === 0) return <>{empty}</>;
  const sorted = [...items].sort((a, b) => b.totalCents - a.totalCents);
  const top = sorted.slice(0, max);
  const rest = sorted.slice(max);
  if (rest.length) {
    const total = rest.reduce((s, c) => s + c.totalCents, 0);
    top.push({ categoryId: -1, name: `Outras (${rest.length})`, color: '#94a3b8', icon: 'circle-ellipsis', totalCents: total, count: rest.reduce((s, c) => s + c.count, 0), percent: rest.reduce((s, c) => s + c.percent, 0) });
  }
  const biggest = top[0]?.totalCents || 1;
  return (
    <ul className="flex flex-col gap-3">
      {top.map((c) => (
        <li key={`${c.categoryId}-${c.name}`} className="grid grid-cols-[minmax(0,180px)_1fr_auto] items-center gap-3" title={`${c.name}: ${brl(c.totalCents)} (${c.count} lançamento(s))`}>
          <span className="flex min-w-0 items-center gap-2 text-[13px]">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md" style={{ background: `color-mix(in srgb, ${c.color} 16%, transparent)`, color: c.color }}>
              <CategoryIcon name={c.icon} className="size-3.5" />
            </span>
            <span className="text-ink-2 truncate">{c.name}</span>
          </span>
          <span className="h-2 overflow-hidden rounded-full" style={{ background: 'var(--meter-track)' }}>
            <span className="block h-full rounded-full" style={{ width: `${Math.max(2, (c.totalCents / biggest) * 100)}%`, background: 'var(--series-1)' }} />
          </span>
          <span className="num text-right text-[12.5px]">
            <span className="text-ink font-semibold">{brl(c.totalCents)}</span>
            <span className="text-ink-3 ml-2 inline-block w-11">{c.percent.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
