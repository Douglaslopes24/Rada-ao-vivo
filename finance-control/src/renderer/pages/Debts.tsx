/**
 * Controle de dívidas: saldo devedor, progresso e próximos pagamentos.
 */
import { useState } from 'react';
import clsx from 'clsx';
import { CalendarClock, Landmark, Plus, Wallet } from 'lucide-react';
import { formatBasisPoints } from '@shared/money';
import type { Debt } from '@shared/types';
import { useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, plural, relativeDays } from '@/lib/format';
import { Button, EmptyState, ErrorBox, Loading } from '@/components/ui/core';
import { Amount, Meter, PageHeader, StatTile } from '@/components/ui/data';
import { Segmented } from '@/components/ui/form';
import { DebtStatusBadge } from '@/components/forms/DebtGoalForms';
import { useForms } from '@/components/forms/FormHost';

export default function Debts() {
  const { today } = useApp();
  const [filter, setFilter] = useState<'active' | 'paid' | 'all'>('active');
  const forms = useForms();
  const { data, error, refetch } = useApi('debts.list');
  const all = data ?? [];
  const active = all.filter((d) => d.status === 'active');
  const list = all.filter((d) => (filter === 'all' ? true : filter === 'active' ? d.status === 'active' : d.status !== 'active'));
  const remaining = active.reduce((s, d) => s + d.remainingCents, 0);
  const paid = active.reduce((s, d) => s + d.paidCents, 0);
  const next = active.filter((d) => d.nextDueDate).sort((a, b) => (a.nextDueDate! < b.nextDueDate! ? -1 : 1))[0];

  return (
    <div>
      <PageHeader
        title="Dívidas"
        subtitle="Empréstimos, financiamentos e acordos: quanto falta e quando termina."
        actions={
          <Button icon={<Plus />} onClick={() => forms.open({ kind: 'debt' })}>
            Nova dívida
          </Button>
        }
      >
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'active', label: 'Em aberto' },
            { value: 'paid', label: 'Quitadas' },
            { value: 'all', label: 'Todas' },
          ]}
        />
      </PageHeader>

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile label="Total devido" icon={<Landmark />} accent="var(--series-5)" value={brl(remaining)} detail={plural(active.length, 'dívida em aberto', 'dívidas em aberto')} />
        <StatTile label="Já pago" icon={<Wallet />} accent="var(--pos)" value={brl(paid)} detail={remaining + paid ? `${Math.round((paid / (remaining + paid)) * 100)}% do total` : '—'} />
        <StatTile
          label="Próximo pagamento"
          icon={<CalendarClock />}
          accent="var(--warn)"
          value={next ? brl(next.nextAmountCents) : '—'}
          detail={next ? `${next.creditor} · ${formatDateBR(next.nextDueDate)} (${relativeDays(next.nextDueDate!, today)})` : 'Nenhum pagamento agendado'}
        />
      </div>

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Landmark />}
            title={filter === 'active' ? 'Nenhuma dívida em aberto' : 'Nada por aqui'}
            description="Cadastre empréstimos com parcelas fixas ou dívidas que você paga quando pode (ex.: valor emprestado de um amigo)."
            action={
              <Button icon={<Plus />} onClick={() => forms.open({ kind: 'debt' })}>
                Nova dívida
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {list.map((d) => (
            <DebtCard key={d.id} debt={d} today={today} onOpen={() => forms.open({ kind: 'debtDetail', id: d.id })} />
          ))}
        </div>
      )}
    </div>
  );
}

function DebtCard({ debt: d, today, onOpen }: { debt: Debt; today: string; onOpen: () => void }) {
  const late = d.nextDueDate != null && d.nextDueDate < today;
  return (
    <button onClick={onOpen} className="card hover:border-line-strong flex flex-col p-5 text-left transition-colors">
      <div className="flex items-start gap-3">
        <span className="bg-hover text-ink-2 flex size-10 items-center justify-center rounded-xl">
          <Landmark className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold">{d.description}</div>
          <div className="text-ink-3 text-[12.5px]">
            {d.creditor}
            {d.interestRateBp != null && ` · juros ${formatBasisPoints(d.interestRateBp)} a.m.`}
          </div>
        </div>
        <DebtStatusBadge status={d.status} />
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-ink-3 text-[12.5px]">Falta pagar</span>
        <span className="num text-[22px] font-bold tracking-tight">{brl(d.remainingCents)}</span>
        <span className="text-ink-3 text-[12.5px]">de {brl(d.totalCents)}</span>
      </div>
      <Meter value={d.progress} className="mt-3" tone={late ? 'danger' : 'brand'} label={`Progresso de ${d.description}`} />
      <div className="text-ink-3 mt-1.5 flex justify-between text-[12px]">
        <span>
          {d.mode === 'installments' && d.installmentsCount
            ? `${d.paidInstallments ?? 0} de ${d.installmentsCount} parcelas pagas`
            : 'Pagamentos livres'}
        </span>
        <span>
          pago <Amount cents={d.paidCents} className="text-ink-2 font-semibold" />
        </span>
      </div>
      {d.status === 'active' && (
        <div className={clsx('border-line mt-4 border-t pt-3 text-[12.5px]', late ? 'text-danger font-semibold' : 'text-ink-2')}>
          {d.nextDueDate ? (
            <>
              Próxima parcela: <span className="num">{formatDateBR(d.nextDueDate)}</span> · <Amount cents={d.nextAmountCents} /> ({relativeDays(d.nextDueDate, today)})
            </>
          ) : (
            'Registre pagamentos sempre que pagar uma parte.'
          )}
        </div>
      )}
    </button>
  );
}
