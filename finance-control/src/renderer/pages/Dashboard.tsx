/**
 * Painel: saldo, indicadores do mês, gráficos, próximos vencimentos, cartões e metas.
 */
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownLeft, ArrowRight, ArrowUpRight, CalendarClock, CircleAlert, CircleCheck, Clock, CreditCard, Landmark, Layers, PiggyBank, Scale, Target,
  TrendingDown, TrendingUp,
} from 'lucide-react';
import clsx from 'clsx';
import { useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, capitalize, greeting, longDate, monthTitle, plural } from '@/lib/format';
import { Button, Card, CardHeader, EmptyState, ErrorBox, Loading } from '@/components/ui/core';
import { Amount, Meter, StatTile } from '@/components/ui/data';
import { FlowRow } from '@/components/ui/flow';
import { BalanceChart, CashflowChart, CategoryBars } from '@/components/charts/Charts';
import { useForms } from '@/components/forms/FormHost';
import { CategoryIcon } from '@/lib/icons';

export default function Dashboard() {
  const { today, month, settings } = useApp();
  const { data: d, error, refetch, isPlaceholderData } = useApi('dashboard.get');
  const forms = useForms();
  const navigate = useNavigate();

  if (error) return <ErrorBox message={error.message} onRetry={() => refetch()} />;
  if (!d) return <Loading />;

  const delta = d.projectedEndOfMonthCents - d.balanceCents;
  const empty = d.income.totalCents === 0 && d.expenses.totalCents === 0 && d.upcoming.length === 0;

  return (
    <div className={clsx('flex flex-col gap-5 transition-opacity', isPlaceholderData && 'opacity-70')}>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1">
          <p className="text-ink-3 text-[13px]">{capitalize(longDate(today))}</p>
          <h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">
            {greeting()}
            {settings.userName ? `, ${settings.userName}` : ''}
          </h1>
        </div>
        <Button variant="secondary" icon={<CalendarClock />} onClick={() => navigate('/contas-a-pagar')}>
          Contas a pagar
        </Button>
        <Button variant="secondary" icon={<Layers />} onClick={() => navigate('/planejamento')}>
          Ver planejamento
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* Saldo: número principal do painel */}
        <section className="card relative col-span-12 flex flex-col overflow-hidden p-6 xl:col-span-4">
          <div
            className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full opacity-60 blur-2xl"
            style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--brand) 22%, transparent), transparent)' }}
          />
          <div className="relative flex items-center gap-2">
            <span className="text-ink-2 text-[13px] font-semibold">Saldo atual</span>
            <button
              onClick={() => forms.open({ kind: 'adjustBalance' })}
              className="text-ink-3 hover:text-brand ml-auto inline-flex items-center gap-1 text-[12px] font-semibold"
            >
              <Scale className="size-3.5" /> Ajustar
            </button>
          </div>
          <div className={clsx('relative mt-3 text-[46px] leading-none font-bold tracking-[-0.03em]', d.balanceCents < 0 && 'text-neg')}>{brl(d.balanceCents)}</div>
          <div className="relative mt-auto pt-6">
            <div className="bg-subtle border-line flex items-center gap-3 rounded-xl border px-4 py-3">
              <span className={clsx('flex size-8 items-center justify-center rounded-lg', delta >= 0 ? 'bg-ok-soft text-pos' : 'bg-danger-soft text-neg')}>
                {delta >= 0 ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-ink-3 text-[12px]">Previsto para o fim de {monthTitle(month).split(' ')[0]!.toLowerCase()}</div>
                <div className={clsx('num text-[17px] font-bold', d.projectedEndOfMonthCents < 0 && 'text-neg')}>{brl(d.projectedEndOfMonthCents)}</div>
              </div>
              <span className={clsx('num text-[12.5px] font-semibold', delta >= 0 ? 'text-pos' : 'text-neg')}>
                {delta >= 0 ? '+' : ''}
                {brl(delta)}
              </span>
            </div>
          </div>
        </section>

        <div className="col-span-12 grid grid-cols-2 gap-4 md:grid-cols-3 xl:col-span-8">
          <StatTile
            label="Receitas do mês"
            icon={<ArrowDownLeft />}
            accent="var(--series-1)"
            value={brl(d.income.totalCents)}
            detail={d.income.pendingCents > 0 ? `${brl(d.income.receivedCents)} recebido · falta ${brl(d.income.pendingCents)}` : 'Tudo recebido'}
            onClick={() => navigate('/receitas')}
          />
          <StatTile
            label="Despesas do mês"
            icon={<ArrowUpRight />}
            accent="var(--series-2)"
            value={brl(d.expenses.totalCents)}
            detail={`${brl(d.expenses.paidCents)} pago · falta ${brl(d.expenses.pendingCents)}`}
            onClick={() => navigate('/planejamento')}
          />
          <StatTile
            label="A vencer em 7 dias"
            icon={<Clock />}
            accent="var(--warn)"
            value={brl(d.dueSoon.totalCents)}
            detail={d.dueSoon.count ? plural(d.dueSoon.count, 'conta', 'contas') : 'Nenhuma conta nos próximos dias'}
            status={d.dueSoon.count ? 'warn' : undefined}
            onClick={() => navigate('/contas-a-pagar')}
          />
          <StatTile
            label="Contas atrasadas"
            icon={<CircleAlert />}
            accent="var(--danger)"
            value={brl(d.overdue.totalCents)}
            detail={d.overdue.count ? `${plural(d.overdue.count, 'conta', 'contas')} em atraso` : 'Nenhuma conta atrasada'}
            status={d.overdue.count ? 'danger' : 'ok'}
            onClick={() => navigate('/contas-a-pagar')}
          />
          <StatTile
            label="Total de dívidas"
            icon={<Landmark />}
            accent="var(--series-5)"
            value={brl(d.debts.totalCents)}
            detail={d.debts.count ? plural(d.debts.count, 'dívida ativa', 'dívidas ativas') : 'Nenhuma dívida cadastrada'}
            onClick={() => navigate('/dividas')}
          />
          <StatTile
            label="Parcelas futuras"
            icon={<Layers />}
            accent="var(--series-3)"
            value={brl(d.futureInstallments.totalCents)}
            detail={d.futureInstallments.count ? `${plural(d.futureInstallments.count, 'parcela', 'parcelas')} em ${plural(d.futureInstallments.plans, 'compra', 'compras')}` : 'Nenhum parcelamento em aberto'}
            onClick={() => navigate('/parcelamentos')}
          />
        </div>
      </div>

      {empty && (
        <Card>
          <EmptyState
            icon={<PiggyBank />}
            title="Comece lançando suas contas do mês"
            description="Cadastre o salário, as contas fixas (aluguel, internet…) e as compras parceladas. O painel e o planejamento se montam sozinhos."
            action={
              <div className="flex gap-2">
                <Button icon={<ArrowDownLeft />} variant="secondary" onClick={() => forms.open({ kind: 'recurrence', recurrenceKind: 'income' })}>
                  Cadastrar salário
                </Button>
                <Button icon={<ArrowUpRight />} onClick={() => forms.open({ kind: 'expense' })}>
                  Nova despesa
                </Button>
              </div>
            }
          />
        </Card>
      )}

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 xl:col-span-7">
          <CashflowChart months={d.cashflow} currentMonth={month} />
        </div>
        <div className="col-span-12 xl:col-span-5">
          <BalanceChart series={d.balanceSeries} />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 xl:col-span-7">
          <CardHeader
            title="Próximos vencimentos"
            subtitle="Atrasadas e as que vencem nos próximos 30 dias"
            icon={<CalendarClock />}
            actions={
              <Button size="sm" variant="ghost" onClick={() => navigate('/contas-a-pagar')} icon={<ArrowRight />}>
                Ver todas
              </Button>
            }
          />
          <div className="px-3 pb-3">
            {d.upcoming.length === 0 ? (
              <div className="text-ink-3 flex items-center justify-center gap-2 py-10 text-[13px]">
                <CircleCheck className="text-brand size-4" /> Nada a pagar nos próximos 30 dias.
              </div>
            ) : (
              d.upcoming.map((i) => (
                <FlowRow key={i.key} item={i} today={today} onSettle={() => forms.openFlowItem(i, 'settle')} onOpen={() => forms.openFlowItem(i, 'view')} />
              ))
            )}
          </div>
        </Card>
        <Card className="col-span-12 xl:col-span-5">
          <CardHeader title="Despesas por categoria" subtitle={monthTitle(month)} />
          <div className="px-5 pb-5">
            <CategoryBars items={d.expensesByCategory} empty={<p className="text-ink-3 py-8 text-center text-[13px]">Sem despesas neste mês.</p>} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-6">
          <CardHeader
            title="Cartões de crédito"
            icon={<CreditCard />}
            actions={
              <Button size="sm" variant="ghost" onClick={() => navigate('/cartoes')} icon={<ArrowRight />}>
                Abrir
              </Button>
            }
          />
          <div className="flex flex-col gap-4 px-5 pb-5">
            {d.cards.length === 0 && <p className="text-ink-3 py-4 text-[13px]">Nenhum cartão cadastrado.</p>}
            {d.cards.map((c) => (
              <button key={c.id} className="text-left" onClick={() => (c.nextPayableInvoice ? forms.open({ kind: 'invoice', id: c.nextPayableInvoice.id }) : navigate('/cartoes'))}>
                <div className="mb-1.5 flex items-center gap-2 text-[13px]">
                  <span className="size-2.5 rounded-full" style={{ background: c.color }} />
                  <span className="flex-1 font-semibold">{c.name}</span>
                  <span className="text-ink-3">
                    disponível <Amount cents={c.availableCents} className="text-ink font-semibold" />
                  </span>
                </div>
                <Meter value={c.limitCents ? c.usedCents / c.limitCents : 0} tone={c.usagePercent >= 90 ? 'danger' : c.usagePercent >= 70 ? 'warn' : 'series'} label={`Limite usado de ${c.name}`} />
                {c.nextPayableInvoice && (
                  <div className="text-ink-3 mt-1.5 text-[12px]">
                    Fatura de {monthTitle(c.nextPayableInvoice.referenceMonth).split(' ')[0]!.toLowerCase()}: {brl(c.nextPayableInvoice.remainingCents)} · vence {c.nextPayableInvoice.dueDate.split('-').reverse().slice(0, 2).join('/')}
                  </div>
                )}
              </button>
            ))}
          </div>
        </Card>
        <Card className="col-span-12 lg:col-span-6">
          <CardHeader
            title="Metas"
            icon={<Target />}
            actions={
              <Button size="sm" variant="ghost" onClick={() => navigate('/metas')} icon={<ArrowRight />}>
                Abrir
              </Button>
            }
          />
          <div className="flex flex-col gap-4 px-5 pb-5">
            {d.goals.length === 0 && (
              <p className="text-ink-3 py-4 text-[13px]">
                Nenhuma meta ainda.{' '}
                <button className="text-brand font-semibold" onClick={() => forms.open({ kind: 'goal' })}>
                  Criar uma meta
                </button>
              </p>
            )}
            {d.goals.map((g) => (
              <button key={g.id} className="text-left" onClick={() => forms.open({ kind: 'contribute', goal: g })}>
                <div className="mb-1.5 flex items-center gap-2 text-[13px]">
                  <span className="flex size-6 items-center justify-center rounded-md" style={{ background: `color-mix(in srgb, ${g.color} 16%, transparent)`, color: g.color }}>
                    <CategoryIcon name={g.icon} className="size-3.5" />
                  </span>
                  <span className="flex-1 font-semibold">{g.name}</span>
                  <span className="num text-ink-3">
                    {brl(g.savedCents)} de {brl(g.targetCents)}
                  </span>
                </div>
                <Meter value={g.progress} label={`Progresso da meta ${g.name}`} />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
