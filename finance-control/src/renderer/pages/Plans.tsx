/**
 * Parcelamentos: compras parceladas (no cartão ou em boleto/carnê), com progresso e próximas parcelas.
 */
import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { CalendarClock, CreditCard, Layers, Plus, Wallet } from 'lucide-react';
import { PAYMENT_METHOD_LABEL } from '@shared/constants';
import { monthKey } from '@shared/dates';
import type { PlanSummary } from '@shared/types';
import { useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, plural, relativeDays } from '@/lib/format';
import { CategoryBadge } from '@/lib/icons';
import { Button, EmptyState, ErrorBox, Loading } from '@/components/ui/core';
import { Amount, Meter, PageHeader, StatTile } from '@/components/ui/data';
import { Segmented, Select } from '@/components/ui/form';
import { SearchBox, Toolbar } from '@/components/ui/table';
import { PlanStatusBadge } from '@/components/forms/PlanForms';
import { useForms } from '@/components/forms/FormHost';

type StatusFilter = 'active' | 'finished' | 'settled' | 'cancelled' | 'all';

export default function Plans() {
  const { today, month } = useApp();
  const [status, setStatus] = useState<StatusFilter>('active');
  const [card, setCard] = useState<string>('all');
  const [search, setSearch] = useState('');
  const forms = useForms();
  const { data, error, refetch, isPlaceholderData } = useApi('plans.list', { status, cardId: card !== 'all' && card !== 'none' ? Number(card) : null, includeDebts: false });
  const { data: activeAll = [] } = useApi('plans.list', { status: 'active', cardId: null, includeDebts: false });
  const { data: cards = [] } = useApi('cards.list');

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? []).filter((p) => (card === 'none' ? p.cardId == null : true) && (!q || p.description.toLowerCase().includes(q)));
  }, [data, card, search]);

  const remaining = activeAll.reduce((s, p) => s + p.pendingCents, 0);
  const thisMonth = activeAll.filter((p) => p.nextDueDate && monthKey(p.nextDueDate) <= month).reduce((s, p) => s + (p.nextAmountCents ?? 0), 0);
  const lastEnd = activeAll.reduce<string | null>((m, p) => (p.lastDueDate && (!m || p.lastDueDate > m) ? p.lastDueDate : m), null);

  return (
    <div>
      <PageHeader
        title="Parcelamentos"
        subtitle="Compras parceladas: o sistema divide o valor, calcula os vencimentos e acompanha cada parcela."
        actions={
          <>
            <Button variant="secondary" icon={<CreditCard />} onClick={() => forms.open({ kind: 'plan', card: true })}>
              Parcelar no cartão
            </Button>
            <Button icon={<Plus />} onClick={() => forms.open({ kind: 'plan' })}>
              Nova compra parcelada
            </Button>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile label="Ainda a pagar" icon={<Wallet />} accent="var(--series-3)" value={brl(remaining)} detail={plural(activeAll.length, 'compra em andamento', 'compras em andamento')} />
        <StatTile label="Parcelas deste mês" icon={<CalendarClock />} accent="var(--warn)" value={brl(thisMonth)} detail="Próxima parcela de cada compra que vence até o fim do mês" />
        <StatTile label="Última parcela" icon={<Layers />} value={lastEnd ? formatDateBR(lastEnd) : '—'} detail={lastEnd ? `Livre dos parcelamentos ${relativeDays(lastEnd, today)}` : 'Nenhum parcelamento ativo'} />
      </div>

      <Toolbar>
        <Segmented
          value={status}
          onChange={setStatus}
          options={[
            { value: 'active', label: 'Em andamento' },
            { value: 'finished', label: 'Concluídos' },
            { value: 'settled', label: 'Quitados' },
            { value: 'cancelled', label: 'Cancelados' },
            { value: 'all', label: 'Todos' },
          ]}
        />
        <Select className="w-[200px]" aria-label="Filtrar por cartão" value={card} onChange={(e) => setCard(e.target.value)}>
          <option value="all">Todas as formas</option>
          <option value="none">Fora do cartão</option>
          {cards.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <SearchBox value={search} onChange={setSearch} placeholder="Buscar compra" />
      </Toolbar>

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Layers />}
            title="Nenhum parcelamento aqui"
            description="Ex.: TV de R$ 5.000,00 em 10x — informe o total e a quantidade; as 10 parcelas de R$ 500,00 são criadas com os vencimentos certos."
            action={
              <Button icon={<Plus />} onClick={() => forms.open({ kind: 'plan' })}>
                Nova compra parcelada
              </Button>
            }
          />
        </div>
      ) : (
        <div className={clsx('grid grid-cols-1 gap-4 xl:grid-cols-2', isPlaceholderData && 'opacity-70')}>
          {list.map((p) => (
            <PlanCard key={p.id} plan={p} today={today} onOpen={() => forms.open({ kind: 'planDetail', id: p.id })} />
          ))}
        </div>
      )}
    </div>
  );
}

function PlanCard({ plan: p, today, onOpen }: { plan: PlanSummary; today: string; onOpen: () => void }) {
  const counted = p.installmentsCount - p.cancelledCount;
  return (
    <button onClick={onOpen} className="card hover:border-line-strong group flex flex-col p-5 text-left transition-colors">
      <div className="flex items-start gap-3">
        <CategoryBadge icon={p.categoryIcon ?? 'shopping-bag'} color={p.categoryColor ?? 'var(--series-neutral)'} size={38} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold">{p.description}</div>
          <div className="text-ink-3 mt-0.5 flex items-center gap-1.5 text-[12.5px]">
            {p.cardId ? (
              <>
                <span className="size-2 rounded-full" style={{ background: p.cardColor ?? 'var(--ink-3)' }} />
                {p.cardName}
              </>
            ) : (
              PAYMENT_METHOD_LABEL[p.paymentMethod]
            )}
            <span>· compra em {formatDateBR(p.purchaseDate)}</span>
          </div>
        </div>
        <PlanStatusBadge status={p.status} overdue={p.overdueCount} />
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="num text-[22px] font-bold tracking-tight">{brl(p.totalCents)}</span>
        <span className="text-ink-3 text-[13px]">
          em {p.installmentsCount}× de {brl(p.installmentCents)}
        </span>
      </div>

      <div className="mt-3">
        <Meter value={p.progress} tone={p.overdueCount ? 'danger' : 'brand'} label={`Progresso de ${p.description}`} />
        <div className="text-ink-3 mt-1.5 flex justify-between text-[12px]">
          <span>
            {p.paidCount} de {counted} {counted === 1 ? 'parcela paga' : 'parcelas pagas'}
          </span>
          <span>
            pago <Amount cents={p.paidCents} className="text-ink-2 font-semibold" />
          </span>
        </div>
      </div>

      <div className="border-line mt-4 flex items-center gap-4 border-t pt-3 text-[12.5px]">
        {p.nextDueDate ? (
          <span className="text-ink-2">
            Próxima: <span className="num text-ink font-semibold">{formatDateBR(p.nextDueDate)}</span>{' '}
            <span className="text-ink-3">({relativeDays(p.nextDueDate, today)})</span>
          </span>
        ) : (
          <span className="text-ink-3">Sem parcelas pendentes</span>
        )}
        <span className="text-ink-2 ml-auto">
          Falta <Amount cents={p.pendingCents} className="text-ink font-semibold" />
        </span>
      </div>
    </button>
  );
}
