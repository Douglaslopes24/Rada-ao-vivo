/**
 * Planejamento: mês detalhado (com orçamentos), visão anual e projeção de 12/24/36 meses.
 */
import { Fragment, useMemo, useState } from 'react';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, PiggyBank, Pencil, Target, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { FLOW_GROUP_LABEL } from '@core/planning';
import type { BudgetRow, FlowGroup, FlowItem, MonthPlan } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, monthTitle, plural } from '@/lib/format';
import { CategoryBadge } from '@/lib/icons';
import { Badge, Button, Card, CardHeader, ErrorBox, Loading, Note } from '@/components/ui/core';
import { Amount, Meter, MonthSwitcher, PageHeader, StatTile, SummaryRow } from '@/components/ui/data';
import { Field, MoneyInput, Segmented } from '@/components/ui/form';
import { Modal } from '@/components/ui/overlay';
import { GROUP_SERIES, PlanningChart } from '@/components/charts/Charts';
import { useForms } from '@/components/forms/FormHost';
import { formatMonthShort } from '@shared/dates';

type View = 'month' | 'year' | 'projection';

export default function Planning() {
  const [view, setView] = useState<View>('month');
  return (
    <div>
      <PageHeader title="Planejamento" subtitle="Quanto entra, quanto já está comprometido e quanto deve sobrar em cada mês.">
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'month', label: 'Mensal' },
            { value: 'year', label: 'Anual' },
            { value: 'projection', label: 'Próximos meses' },
          ]}
        />
      </PageHeader>
      {view === 'month' ? <MonthView /> : view === 'year' ? <YearView /> : <ProjectionView />}
    </div>
  );
}

// --- Mensal -------------------------------------------------------------------------------------
function MonthView() {
  const { month: current } = useApp();
  const [month, setMonth] = useState(current);
  const { data, error, refetch } = useApi('planning.get', { startMonth: month, months: 1 });
  const { data: cal } = useApi('calendar.get', { month });
  const plan = data?.months[0];

  const groups = useMemo(() => {
    const map = new Map<FlowGroup, FlowItem[]>();
    for (const i of cal?.items ?? []) map.set(i.group, [...(map.get(i.group) ?? []), i]);
    return map;
  }, [cal]);

  if (error) return <ErrorBox message={error.message} onRetry={() => refetch()} />;
  if (!plan) return <Loading />;
  const pct = plan.income ? plan.committed / plan.income : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <MonthSwitcher month={month} onChange={setMonth} currentMonth={current} />
        <Badge tone={plan.kind === 'past' ? 'muted' : plan.kind === 'current' ? 'brand' : 'info'}>
          {plan.kind === 'past' ? 'Mês encerrado' : plan.kind === 'current' ? 'Mês atual' : 'Previsão'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Receitas" icon={<TrendingUp />} accent="var(--series-1)" value={brl(plan.income)} detail={`${brl(plan.incomeSettled)} já recebido`} />
        <StatTile
          label="Total comprometido"
          icon={<TrendingDown />}
          accent="var(--series-2)"
          value={brl(plan.committed)}
          detail={pct != null ? `${Math.round(pct * 100)}% das receitas` : 'Sem receitas previstas'}
          status={pct != null && pct > 1 ? 'danger' : pct != null && pct > 0.85 ? 'warn' : undefined}
        />
        <StatTile label="Resultado do mês" icon={<Wallet />} value={<span className={plan.net < 0 ? 'text-neg' : ''}>{brl(plan.net)}</span>} detail="Receitas menos comprometido" />
        <StatTile
          label={plan.kind === 'past' ? 'Saldo no fim do mês' : 'Saldo previsto no fim do mês'}
          icon={<PiggyBank />}
          accent="var(--brand)"
          value={<span className={(plan.realizedBalance ?? plan.projectedBalance ?? 0) < 0 ? 'text-neg' : ''}>{brl(plan.realizedBalance ?? plan.projectedBalance)}</span>}
          detail={plan.kind === 'past' ? 'Valor realizado' : 'Saldo atual + o que falta receber − o que falta pagar'}
        />
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 xl:col-span-5">
          <CardHeader title="Composição do mês" subtitle={monthTitle(month)} />
          <div className="px-5 pb-5">
            <SummaryRow label={FLOW_GROUP_LABEL.income} value={brl(plan.income)} swatch="var(--series-neutral)" />
            <div className="border-line my-2 border-t" />
            {GROUP_SERIES.map((g) => (
              <SummaryRow key={g.key} label={g.label} value={brl(plan[g.key])} swatch={g.color} />
            ))}
            <SummaryRow label="Total comprometido" value={brl(plan.committed)} strong />
            <SummaryRow label="Já pago" value={brl(plan.outflowSettled)} muted />
            <SummaryRow label="Falta pagar" value={brl(plan.pendingOutflow)} muted />
            <SummaryRow label="Falta receber" value={brl(plan.pendingIncome)} muted />
            {plan.income > 0 && (
              <div className="mt-4">
                <div className="text-ink-3 mb-1.5 flex justify-between text-[12px]">
                  <span>Renda comprometida</span>
                  <span className="num">{Math.round((pct ?? 0) * 100)}%</span>
                </div>
                <Meter value={Math.min(1, pct ?? 0)} tone={(pct ?? 0) > 1 ? 'danger' : (pct ?? 0) > 0.85 ? 'warn' : 'brand'} label="Renda comprometida" />
              </div>
            )}
          </div>
        </Card>
        <Card className="col-span-12 xl:col-span-7">
          <CardHeader title="O que compõe cada grupo" subtitle="Itens do mês por tipo" />
          <div className="flex flex-col gap-1 px-5 pb-5">
            {(['income', 'fixed', 'installment', 'invoice', 'variable', 'debt'] as FlowGroup[]).map((g) => (
              <GroupList key={g} group={g} items={groups.get(g) ?? []} />
            ))}
          </div>
        </Card>
      </div>

      <BudgetCard month={month} />
    </div>
  );
}

function GroupList({ group, items }: { group: FlowGroup; items: FlowItem[] }) {
  const [open, setOpen] = useState(false);
  const forms = useForms();
  if (!items.length) return null;
  const total = items.reduce((s, i) => s + i.amountCents, 0);
  const shown = open ? items : items.slice(0, 4);
  return (
    <div className="border-line border-b py-2.5 last:border-b-0">
      <div className="flex items-center gap-2 text-[13px] font-semibold">
        <span className="size-2.5 rounded-[3px]" style={{ background: group === 'income' ? 'var(--series-neutral)' : GROUP_SERIES.find((s) => s.key === group)?.color }} />
        <span className="flex-1">
          {FLOW_GROUP_LABEL[group]} <span className="text-ink-3 font-medium">· {items.length}</span>
        </span>
        <Amount cents={total} />
      </div>
      <ul className="mt-1.5 flex flex-col">
        {shown.map((i) => (
          <li key={i.key}>
            <button onClick={() => forms.openFlowItem(i, 'view')} className="hover:bg-hover/70 flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-[12.5px]">
              <span className="num text-ink-3 w-[42px]">{formatDateBR(i.dueDate).slice(0, 5)}</span>
              <span className="text-ink-2 min-w-0 flex-1 truncate">
                {i.description}
                {i.installmentsCount && i.installmentsCount > 1 ? ` (${i.installmentNumber}/${i.installmentsCount})` : ''}
              </span>
              {i.status === 'settled' && <Badge tone="ok">{group === 'income' ? 'Recebido' : 'Pago'}</Badge>}
              <Amount cents={i.amountCents} className="text-ink-2" />
            </button>
          </li>
        ))}
      </ul>
      {items.length > 4 && (
        <button onClick={() => setOpen((v) => !v)} className="text-brand ml-2 text-[12px] font-semibold">
          {open ? 'Mostrar menos' : `Mostrar mais ${items.length - 4}`}
        </button>
      )}
    </div>
  );
}

function BudgetCard({ month }: { month: string }) {
  const { data } = useApi('budgets.get', { month });
  const [editing, setEditing] = useState<BudgetRow | null>(null);
  const [showAll, setShowAll] = useState(false);
  if (!data) return null;
  const withBudget = data.rows.filter((r) => r.budgetCents != null);
  const rows = showAll ? data.rows : data.rows.filter((r) => r.budgetCents != null || r.spentCents > 0);
  const totalUsage = data.totalBudgetCents ? data.totalSpentCents / data.totalBudgetCents : 0;
  return (
    <Card>
      <CardHeader
        title="Orçamento por categoria"
        subtitle={
          withBudget.length
            ? `Gasto ${brl(data.totalSpentCents)} de ${brl(data.totalBudgetCents)} planejados`
            : 'Defina um limite de gasto por categoria e receba um aviso quando passar dele'
        }
        icon={<Target />}
        actions={
          <Button size="sm" variant="ghost" onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'Só categorias usadas' : 'Todas as categorias'}
          </Button>
        }
      />
      {withBudget.length > 0 && (
        <div className="px-5 pb-2">
          <Meter value={Math.min(1, totalUsage)} tone={totalUsage > 1 ? 'danger' : totalUsage > 0.85 ? 'warn' : 'brand'} height={8} label="Uso total do orçamento" />
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-8 px-5 pb-4 lg:grid-cols-2">
        {rows.length === 0 && <p className="text-ink-3 py-4 text-[13px]">Nenhum gasto neste mês.</p>}
        {rows.map((r) => {
          const usage = r.usage != null ? r.usage / 100 : null;
          return (
            <div key={r.categoryId} className="border-line flex items-center gap-3 border-b py-3">
              <CategoryBadge icon={r.categoryIcon} color={r.categoryColor} size={30} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[13px]">
                  <span className="flex-1 truncate font-semibold">{r.categoryName}</span>
                  <span className="num text-ink-2">
                    {brl(r.spentCents)}
                    {r.budgetCents != null && <span className="text-ink-3"> / {brl(r.budgetCents)}</span>}
                  </span>
                </div>
                {usage != null ? (
                  <>
                    <Meter value={Math.min(1, usage)} tone={usage > 1 ? 'danger' : usage > 0.85 ? 'warn' : 'brand'} className="mt-1.5" label={`Orçamento de ${r.categoryName}`} />
                    <div className={clsx('mt-1 text-[11.5px]', usage > 1 ? 'text-danger font-semibold' : 'text-ink-3')}>
                      {usage > 1 ? `Passou ${brl(-(r.remainingCents ?? 0))} do limite` : `Restam ${brl(r.remainingCents)}`}
                      {r.monthBudgetCents != null && ' · limite só deste mês'}
                    </div>
                  </>
                ) : (
                  <div className="text-ink-3 mt-0.5 text-[11.5px]">Sem limite definido</div>
                )}
              </div>
              <Button size="sm" variant="ghost" icon={<Pencil />} onClick={() => setEditing(r)} aria-label={`Definir orçamento de ${r.categoryName}`}>
                Limite
              </Button>
            </div>
          );
        })}
      </div>
      {editing && <BudgetModal row={editing} month={month} onClose={() => setEditing(null)} />}
    </Card>
  );
}

function BudgetModal({ row, month, onClose }: { row: BudgetRow; month: string; onClose: () => void }) {
  const [scope, setScope] = useState<'default' | 'month'>(row.monthBudgetCents != null ? 'month' : 'default');
  const [amount, setAmount] = useState<number | null>((scope === 'month' ? row.monthBudgetCents : row.defaultBudgetCents) ?? null);
  const set = useAction('budgets.set', { success: 'Orçamento salvo.', onSuccess: onClose });
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={`Limite para ${row.categoryName}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={set.isPending} onClick={() => set.mutate({ categoryId: row.categoryId, amountCents: amount ?? 0, scope, month: scope === 'month' ? month : undefined })}>
            Salvar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Segmented
          value={scope}
          onChange={(v) => {
            setScope(v);
            setAmount((v === 'month' ? row.monthBudgetCents : row.defaultBudgetCents) ?? amount);
          }}
          options={[
            { value: 'default', label: 'Todos os meses' },
            { value: 'month', label: `Só ${monthTitle(month).toLowerCase()}` },
          ]}
        />
        <Field label="Limite de gasto" hint="Deixe R$ 0,00 para remover o limite.">
          <MoneyInput value={amount} onChange={setAmount} autoFocus />
        </Field>
        <SummaryRow label="Gasto neste mês" value={brl(row.spentCents)} />
        <Note>O limite considera despesas, parcelas e compras no cartão da categoria pelo mês de vencimento.</Note>
      </div>
    </Modal>
  );
}

// --- Anual --------------------------------------------------------------------------------------
function YearView() {
  const { month: current } = useApp();
  const [year, setYear] = useState(Number(current.slice(0, 4)));
  const { data, error, refetch } = useApi('planning.get', { startMonth: `${year}-01`, months: 12 });
  if (error) return <ErrorBox message={error.message} onRetry={() => refetch()} />;
  if (!data) return <Loading />;
  const t = totals(data.months);
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-surface border-line shadow-card inline-flex h-10 items-center self-start rounded-xl border">
        <button onClick={() => setYear(year - 1)} className="text-ink-3 hover:text-ink hover:bg-hover h-full rounded-l-xl px-2.5" aria-label="Ano anterior">
          <ChevronLeft className="size-4" />
        </button>
        <span className="num min-w-[80px] text-center text-[13.5px] font-semibold">{year}</span>
        <button onClick={() => setYear(year + 1)} className="text-ink-3 hover:text-ink hover:bg-hover h-full rounded-r-xl px-2.5" aria-label="Próximo ano">
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label={`Receitas de ${year}`} accent="var(--series-1)" value={brl(t.income)} />
        <StatTile label="Comprometido no ano" accent="var(--series-2)" value={brl(t.committed)} detail={t.income ? `${Math.round((t.committed / t.income) * 100)}% das receitas` : undefined} />
        <StatTile label="Resultado do ano" value={<span className={t.net < 0 ? 'text-neg' : ''}>{brl(t.net)}</span>} />
        <StatTile
          label="Saldo em dezembro"
          accent="var(--brand)"
          value={brl(data.months[11]?.realizedBalance ?? data.months[11]?.projectedBalance)}
          detail={data.months[11]?.kind === 'past' ? 'Realizado' : 'Previsto'}
        />
      </div>
      <PlanningChart months={data.months} currentMonth={current} />
      <PlanTable months={data.months} />
    </div>
  );
}

// --- Projeção -----------------------------------------------------------------------------------
function ProjectionView() {
  const { month: current } = useApp();
  const [n, setN] = useState<'12' | '24' | '36'>('12');
  const { data, error, refetch, isPlaceholderData } = useApi('planning.get', { startMonth: current, months: Number(n) });
  if (error) return <ErrorBox message={error.message} onRetry={() => refetch()} />;
  if (!data) return <Loading />;
  const months = data.months;
  const t = totals(months);
  const lowest = months.reduce<MonthPlan | null>((min, m) => (m.projectedBalance != null && (!min || m.projectedBalance < (min.projectedBalance ?? 0)) ? m : min), null);
  const negatives = months.filter((m) => m.net < 0);
  const freeFromInstallments = [...months].reverse().find((m) => m.installment + m.invoice > 0);
  return (
    <div className={clsx('flex flex-col gap-4', isPlaceholderData && 'opacity-70')}>
      <Segmented
        className="self-start"
        value={n}
        onChange={setN}
        options={[
          { value: '12', label: '12 meses' },
          { value: '24', label: '24 meses' },
          { value: '36', label: '36 meses' },
        ]}
      />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Saldo atual" accent="var(--brand)" value={brl(data.currentBalanceCents)} />
        <StatTile
          label={`Saldo previsto em ${monthTitle(months[months.length - 1]!.month).toLowerCase()}`}
          value={<span className={(months[months.length - 1]!.projectedBalance ?? 0) < 0 ? 'text-neg' : ''}>{brl(months[months.length - 1]!.projectedBalance)}</span>}
          detail={`Resultado acumulado: ${brl(t.net)}`}
        />
        <StatTile
          label="Menor saldo previsto"
          value={<span className={(lowest?.projectedBalance ?? 0) < 0 ? 'text-neg' : ''}>{brl(lowest?.projectedBalance)}</span>}
          detail={lowest ? `em ${monthTitle(lowest.month).toLowerCase()}` : undefined}
          status={(lowest?.projectedBalance ?? 0) < 0 ? 'danger' : undefined}
        />
        <StatTile
          label="Meses no vermelho"
          value={negatives.length.toLocaleString('pt-BR')}
          detail={negatives.length ? `Gastos maiores que as receitas em ${plural(negatives.length, 'mês', 'meses')}` : 'Receitas cobrem as despesas em todos os meses'}
          status={negatives.length ? 'warn' : 'ok'}
        />
      </div>
      {freeFromInstallments && (
        <Note>
          Parcelamentos e faturas já assumidas vão até <strong>{monthTitle(freeFromInstallments.month).toLowerCase()}</strong>. Valores futuros consideram apenas o
          que está cadastrado hoje (recorrências, parcelas e faturas já lançadas).
        </Note>
      )}
      <PlanningChart months={months} currentMonth={current} />
      <PlanTable months={months} />
    </div>
  );
}

function totals(months: MonthPlan[]) {
  return months.reduce(
    (t, m) => ({
      income: t.income + m.income,
      fixed: t.fixed + m.fixed,
      installment: t.installment + m.installment,
      invoice: t.invoice + m.invoice,
      variable: t.variable + m.variable,
      debt: t.debt + m.debt,
      committed: t.committed + m.committed,
      net: t.net + m.net,
    }),
    { income: 0, fixed: 0, installment: 0, invoice: 0, variable: 0, debt: 0, committed: 0, net: 0 },
  );
}

/** Tabela mês a mês com subtotal por ano. */
function PlanTable({ months }: { months: MonthPlan[] }) {
  const years = useMemo(() => {
    const map = new Map<string, MonthPlan[]>();
    for (const m of months) map.set(m.month.slice(0, 4), [...(map.get(m.month.slice(0, 4)) ?? []), m]);
    return [...map.entries()];
  }, [months]);
  const cols = ['Receitas', 'Fixas', 'Parcelas', 'Faturas', 'Variáveis', 'Dívidas', 'Comprometido', 'Resultado', 'Saldo previsto'];
  return (
    <Card className="overflow-hidden">
      <div className="max-h-[560px] overflow-auto">
        <table className="table-base text-[12.5px]">
          <thead>
            <tr>
              <th>Mês</th>
              {cols.map((c) => (
                <th key={c} className="text-right">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {years.map(([year, list]) => {
              const t = totals(list);
              return (
                <Fragment key={year}>
                  {list.map((m) => {
                    const bal = m.realizedBalance ?? m.projectedBalance;
                    return (
                      <tr key={m.month} className={m.kind === 'current' ? 'bg-brand-soft/40' : undefined}>
                        <td className="font-semibold whitespace-nowrap">
                          {formatMonthShort(m.month)}
                          {m.kind === 'current' && <span className="text-brand ml-1.5 text-[10.5px] font-bold uppercase">atual</span>}
                        </td>
                        {[m.income, m.fixed, m.installment, m.invoice, m.variable, m.debt, m.committed].map((v, i) => (
                          <td key={i} className={clsx('num text-right', v === 0 && 'text-ink-3')}>
                            {brl(v)}
                          </td>
                        ))}
                        <td className={clsx('num text-right font-semibold', m.net < 0 ? 'text-neg' : 'text-pos')}>{brl(m.net)}</td>
                        <td className={clsx('num text-right font-semibold', (bal ?? 0) < 0 && 'text-neg')}>{brl(bal)}</td>
                      </tr>
                    );
                  })}
                  {(years.length > 1 || list.length === 12) && (
                    <tr className="bg-subtle">
                      <td className="font-bold">Total {year}</td>
                      {[t.income, t.fixed, t.installment, t.invoice, t.variable, t.debt, t.committed].map((v, i) => (
                        <td key={i} className="num text-right font-bold">
                          {brl(v)}
                        </td>
                      ))}
                      <td className={clsx('num text-right font-bold', t.net < 0 ? 'text-neg' : 'text-pos')}>{brl(t.net)}</td>
                      <td />
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
