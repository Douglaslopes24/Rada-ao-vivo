/**
 * Relatórios mensais e anuais, com filtros por período, tipo e categoria; exportação PDF e Excel.
 */
import { useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { ChevronDown, FileSpreadsheet, FileText, Filter, ArrowDownLeft, ArrowUpRight, Scale } from 'lucide-react';
import { addMonthsToKey, monthEnd, monthKey, monthStart } from '@shared/dates';
import type { ReportData } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, plural } from '@/lib/format';
import { Badge, Button, Card, CardHeader, ErrorBox, Loading, Note } from '@/components/ui/core';
import { Amount, PageHeader, StatTile, SummaryRow } from '@/components/ui/data';
import { Checkbox, DateInput, Field, Segmented, Select } from '@/components/ui/form';
import { Popover } from '@/components/ui/overlay';
import { CategoryBars, ReportMonthlyChart } from '@/components/charts/Charts';
import { GROUP_SERIES } from '@/components/charts/Charts';

type Preset = 'month' | 'lastMonth' | 'year' | 'lastYear' | 'last12' | 'custom';

function presetRange(p: Preset, today: string): { from: string; to: string } {
  const m = monthKey(today);
  const y = Number(today.slice(0, 4));
  switch (p) {
    case 'month':
      return { from: monthStart(m), to: monthEnd(m) };
    case 'lastMonth': {
      const lm = addMonthsToKey(m, -1);
      return { from: monthStart(lm), to: monthEnd(lm) };
    }
    case 'year':
      return { from: `${y}-01-01`, to: `${y}-12-31` };
    case 'lastYear':
      return { from: `${y - 1}-01-01`, to: `${y - 1}-12-31` };
    case 'last12':
      return { from: monthStart(addMonthsToKey(m, -11)), to: monthEnd(m) };
    default:
      return { from: monthStart(m), to: monthEnd(m) };
  }
}

const STATUS_LABEL = { pending: 'Pendente', settled: 'Liquidado', partial: 'Parcial' } as const;

export default function Reports() {
  const { today } = useApp();
  const [preset, setPreset] = useState<Preset>('month');
  const [custom, setCustom] = useState(() => presetRange('month', today));
  const [type, setType] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryIds, setCategoryIds] = useState<number[]>([]);
  const range = preset === 'custom' ? custom : presetRange(preset, today);
  const filters = { ...range, type, categoryIds: categoryIds.length ? categoryIds : undefined };
  const valid = range.from <= range.to;
  const { data, error, refetch, isPlaceholderData } = useApi('reports.get', filters, { enabled: valid });

  const exportPdf = useAction('reports.exportPdf', { success: (r) => (r ? 'Relatório salvo em PDF.' : null) });
  const exportExcel = useAction('reports.exportExcel', { success: (r) => (r ? 'Planilha do Excel salva.' : null) });

  return (
    <div>
      <PageHeader
        title="Relatórios"
        subtitle={data ? data.periodLabel : 'Receitas, despesas e categorias no período escolhido.'}
        actions={
          <>
            <Button variant="secondary" icon={<FileSpreadsheet />} loading={exportExcel.isPending} disabled={!data} onClick={() => exportExcel.mutate(filters)}>
              Exportar Excel
            </Button>
            <Button icon={<FileText />} loading={exportPdf.isPending} disabled={!data} onClick={() => exportPdf.mutate(filters)}>
              Exportar PDF
            </Button>
          </>
        }
      />

      <Card className="mb-5 flex flex-wrap items-end gap-3 px-5 py-4">
        <Field label="Período" className="w-[190px]">
          <Select value={preset} onChange={(e) => setPreset(e.target.value as Preset)}>
            <option value="month">Este mês</option>
            <option value="lastMonth">Mês passado</option>
            <option value="year">Este ano</option>
            <option value="lastYear">Ano passado</option>
            <option value="last12">Últimos 12 meses</option>
            <option value="custom">Escolher datas…</option>
          </Select>
        </Field>
        {preset === 'custom' && (
          <>
            <Field label="De" className="w-[170px]">
              <DateInput value={custom.from} onChange={(v) => setCustom((c) => ({ ...c, from: v }))} />
            </Field>
            <Field label="Até" className="w-[170px]" error={valid ? undefined : 'Data final antes da inicial'}>
              <DateInput value={custom.to} onChange={(v) => setCustom((c) => ({ ...c, to: v }))} invalid={!valid} />
            </Field>
          </>
        )}
        <Field label="Tipo">
          <Segmented
            value={type}
            onChange={setType}
            options={[
              { value: 'all', label: 'Tudo' },
              { value: 'income', label: 'Receitas' },
              { value: 'expense', label: 'Despesas' },
            ]}
          />
        </Field>
        <Field label="Categorias">
          <CategoryPicker value={categoryIds} onChange={setCategoryIds} type={type} />
        </Field>
      </Card>

      {!valid ? null : error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : (
        <ReportBody data={data} dim={isPlaceholderData} />
      )}
    </div>
  );
}

function CategoryPicker({ value, onChange, type }: { value: number[]; onChange: (v: number[]) => void; type: 'all' | 'income' | 'expense' }) {
  const { data = [] } = useApi('categories.list');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const cats = data.filter((c) => type === 'all' || c.kind === type);
  const label = value.length === 0 ? 'Todas' : value.length === 1 ? (data.find((c) => c.id === value[0])?.name ?? '1 categoria') : `${value.length} categorias`;
  const toggle = (id: number) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  return (
    <>
      <button
        ref={ref}
        onClick={() => setOpen(true)}
        className="bg-surface border-line-strong hover:bg-hover flex h-10 w-[220px] items-center gap-2 rounded-xl border px-3 text-left text-[13.5px]"
      >
        <Filter className="text-ink-3 size-4" />
        <span className="flex-1 truncate">{label}</span>
        <ChevronDown className="text-ink-3 size-4" />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchor={ref.current} width={300}>
        <div className="border-line flex items-center border-b px-4 py-2.5">
          <span className="flex-1 text-[13px] font-semibold">Filtrar categorias</span>
          {value.length > 0 && (
            <button className="text-brand text-[12.5px] font-semibold" onClick={() => onChange([])}>
              Limpar
            </button>
          )}
        </div>
        <div className="max-h-[340px] overflow-y-auto px-2 py-2">
          {(['expense', 'income'] as const)
            .filter((k) => type === 'all' || type === k)
            .map((k) => (
              <div key={k} className="mb-1">
                <div className="text-ink-3 px-2 py-1 text-[11px] font-semibold tracking-wide uppercase">{k === 'expense' ? 'Despesas' : 'Receitas'}</div>
                {cats
                  .filter((c) => c.kind === k)
                  .map((c) => (
                    <div key={c.id} className="hover:bg-hover rounded-lg px-2 py-1.5">
                      <Checkbox checked={value.includes(c.id)} onChange={() => toggle(c.id)} label={c.name} />
                    </div>
                  ))}
              </div>
            ))}
        </div>
      </Popover>
    </>
  );
}

function ReportBody({ data, dim }: { data: ReportData; dim: boolean }) {
  const [limit, setLimit] = useState(100);
  const t = data.totals;
  const showIncome = data.filters.type !== 'expense';
  const showExpense = data.filters.type !== 'income';
  const groups = useMemo(() => data.byGroup.filter((g) => g.totalCents > 0), [data]);
  const groupColor = (g: string) => (g === 'income' ? 'var(--series-neutral)' : (GROUP_SERIES.find((s) => s.key === g)?.color ?? 'var(--ink-3)'));

  return (
    <div className={clsx('flex flex-col gap-4 transition-opacity', dim && 'opacity-70')}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile label="Receitas" icon={<ArrowDownLeft />} accent="var(--series-1)" value={brl(t.incomeCents)} detail={`${brl(t.settledIncomeCents)} recebido`} />
        <StatTile label="Despesas" icon={<ArrowUpRight />} accent="var(--series-2)" value={brl(t.expenseCents)} detail={`${brl(t.settledExpenseCents)} pago`} />
        <StatTile
          label="Resultado"
          icon={<Scale />}
          value={<span className={t.netCents < 0 ? 'text-neg' : 'text-pos'}>{brl(t.netCents)}</span>}
          detail={t.incomeCents ? `${Math.round((t.netCents / t.incomeCents) * 100)}% das receitas` : undefined}
        />
      </div>

      {data.monthly.length > 1 && <ReportMonthlyChart rows={data.monthly} />}

      <div className="grid grid-cols-12 gap-4">
        {showExpense && (
          <Card className={clsx('col-span-12', showIncome ? 'xl:col-span-6' : '')}>
            <CardHeader title="Despesas por categoria" subtitle="Compras no cartão contadas pelas parcelas de cada fatura" />
            <div className="px-5 pb-5">
              <CategoryBars items={data.expensesByCategory} max={10} empty={<p className="text-ink-3 py-6 text-[13px]">Sem despesas no período.</p>} />
            </div>
          </Card>
        )}
        {showIncome && (
          <Card className={clsx('col-span-12', showExpense ? 'xl:col-span-6' : '')}>
            <CardHeader title="Receitas por categoria" />
            <div className="px-5 pb-5">
              <CategoryBars items={data.incomesByCategory} max={10} empty={<p className="text-ink-3 py-6 text-[13px]">Sem receitas no período.</p>} />
            </div>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 px-5 py-4 lg:col-span-6">
          <h3 className="mb-2 text-[14.5px] font-semibold">Por tipo de lançamento</h3>
          {groups.map((g) => (
            <SummaryRow key={g.group} label={g.label} value={brl(g.totalCents)} swatch={groupColor(g.group)} />
          ))}
          {groups.length === 0 && <p className="text-ink-3 text-[13px]">Sem lançamentos.</p>}
        </Card>
        <Card className="col-span-12 px-5 py-4 lg:col-span-6">
          <h3 className="mb-2 text-[14.5px] font-semibold">Movimento de caixa (realizado)</h3>
          <SummaryRow label="Recebido" value={brl(data.cashflow.receivedCents)} />
          <SummaryRow label="Pago diretamente (Pix, boleto, débito…)" value={brl(data.cashflow.paidDirectCents)} />
          <SummaryRow label="Pagamentos de faturas de cartão" value={brl(data.cashflow.invoicePaymentsCents)} />
          <SummaryRow label="Saldo do período" value={brl(data.cashflow.netCents)} strong />
          <p className="text-ink-3 mt-2 text-[12px]">Por categoria, contam as compras; no caixa, conta o pagamento da fatura. Nada é somado duas vezes.</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader title="Lançamentos" subtitle={plural(data.entries.length, 'lançamento no período', 'lançamentos no período')} />
        {data.entries.length === 0 ? (
          <div className="px-5 pb-5">
            <Note>Nenhum lançamento com esses filtros.</Note>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base text-[13px]">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Descrição</th>
                  <th>Tipo</th>
                  <th>Categoria</th>
                  <th className="text-right">Valor</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.entries.slice(0, limit).map((e, i) => (
                  <tr key={i}>
                    <td className="num text-ink-2">{formatDateBR(e.date)}</td>
                    <td>
                      <div className="font-medium">{e.description}</div>
                      {e.detail && <div className="text-ink-3 text-[11.5px]">{e.detail}</div>}
                    </td>
                    <td className="text-ink-2">{e.groupLabel}</td>
                    <td>
                      <span className="text-ink-2 inline-flex items-center gap-1.5">
                        <span className="size-2 rounded-full" style={{ background: e.categoryColor }} />
                        {e.categoryName}
                      </span>
                    </td>
                    <td className="text-right">
                      <Amount cents={e.type === 'income' ? e.amountCents : -e.amountCents} tone="auto" className="font-semibold" />
                    </td>
                    <td>
                      <Badge tone={e.status === 'settled' ? 'ok' : e.status === 'partial' ? 'info' : 'neutral'}>{STATUS_LABEL[e.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data.entries.length > limit && (
          <div className="border-line border-t px-5 py-3">
            <button className="text-brand text-[12.5px] font-semibold" onClick={() => setLimit((l) => l + 200)}>
              Mostrar mais ({data.entries.length - limit} restantes)
            </button>
            <span className="text-ink-3 ml-2 text-[12px]">A lista completa vai no PDF e no Excel.</span>
          </div>
        )}
      </Card>
    </div>
  );
}
