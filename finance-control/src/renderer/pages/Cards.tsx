/**
 * Cartões de crédito: limites, fatura atual, próximas faturas e histórico.
 */
import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { Archive, ArchiveRestore, CreditCard, Info, Pencil, Plus, Receipt, ShoppingBag, Trash2 } from 'lucide-react';
import type { CardSummary, InvoiceSummary } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, monthTitle } from '@/lib/format';
import { Button, Card, CardHeader, EmptyState, ErrorBox, Loading, Note } from '@/components/ui/core';
import { Amount, PageHeader } from '@/components/ui/data';
import { Switch } from '@/components/ui/form';
import { useConfirm } from '@/components/ui/overlay';
import { RowMenu } from '@/components/ui/table';
import { CardVisual, InvoiceBadge } from '@/components/forms/CardForms';
import { useForms } from '@/components/forms/FormHost';

export default function Cards() {
  const { data, error, refetch } = useApi('cards.list');
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const forms = useForms();

  const cards = useMemo(() => (data ?? []).filter((c) => showArchived || !c.archived), [data, showArchived]);
  useEffect(() => {
    if (cards.length && !cards.some((c) => c.id === selected)) setSelected(cards[0]!.id);
  }, [cards, selected]);
  const current = cards.find((c) => c.id === selected) ?? null;
  const archivedCount = (data ?? []).filter((c) => c.archived).length;

  return (
    <div>
      <PageHeader
        title="Cartões de crédito"
        subtitle="Limite, faturas e compras parceladas de cada cartão."
        actions={
          <>
            {archivedCount > 0 && <Switch checked={showArchived} onChange={setShowArchived} label={`Mostrar arquivados (${archivedCount})`} />}
            <Button variant="secondary" icon={<Plus />} onClick={() => forms.open({ kind: 'card' })}>
              Novo cartão
            </Button>
            <Button icon={<ShoppingBag />} disabled={!cards.some((c) => !c.archived)} onClick={() => forms.open({ kind: 'plan', card: true, cardId: current?.archived ? undefined : current?.id })}>
              Nova compra no cartão
            </Button>
          </>
        }
      />

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : cards.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<CreditCard />}
            title="Nenhum cartão cadastrado"
            description="Informe o limite, o dia de fechamento e o de vencimento. As compras entram automaticamente na fatura certa."
            action={
              <Button icon={<Plus />} onClick={() => forms.open({ kind: 'card' })}>
                Cadastrar cartão
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {cards.map((c) => (
              <CardTile key={c.id} card={c} selected={c.id === selected} onSelect={() => setSelected(c.id)} />
            ))}
          </div>
          {current && <InvoiceTimeline card={current} />}
          <div className="mt-4">
            <Note icon={<Info />}>
              Cada compra entra na fatura que vence logo após o fechamento; comprou no dia do fechamento, vai para a fatura seguinte. No saldo e no planejamento
              conta-se só a fatura (quando vence) e o pagamento dela — a compra nunca é contada duas vezes.
            </Note>
          </div>
        </>
      )}
    </div>
  );
}

function CardTile({ card: c, selected, onSelect }: { card: CardSummary; selected: boolean; onSelect: () => void }) {
  const forms = useForms();
  const confirm = useConfirm();
  const archive = useAction('cards.archive', { success: c.archived ? 'Cartão reativado.' : 'Cartão arquivado.' });
  const remove = useAction('cards.delete', { success: 'Cartão excluído.' });
  const usage = c.limitCents ? Math.min(1, c.usedCents / c.limitCents) : 0;
  const next = c.nextPayableInvoice;

  const onDelete = async () => {
    const ok = await confirm({ title: 'Excluir cartão?', message: `O cartão “${c.name}” será excluído.`, confirmLabel: 'Excluir', danger: true });
    if (ok) remove.mutate({ id: c.id });
  };

  return (
    <section
      onClick={onSelect}
      className={clsx('card cursor-pointer p-3 transition-shadow', selected ? 'ring-brand/60 ring-2' : 'hover:border-line-strong', c.archived && 'opacity-70')}
    >
      <CardVisual name={c.name} brand={c.brand} lastDigits={c.lastDigits} color={c.color}>
        <div className="flex items-end justify-between text-[12px] text-white/80">
          <span>Limite usado</span>
          <span className="num font-semibold text-white">
            {brl(c.usedCents)} de {brl(c.limitCents)}
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20" role="meter" aria-label={`Limite usado de ${c.name}`} aria-valuenow={Math.round(usage * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className={clsx('h-full rounded-full', c.usagePercent >= 90 ? 'bg-[#fda4af]' : 'bg-white')} style={{ width: `${usage * 100}%` }} />
        </div>
      </CardVisual>
      <div className="px-2 pt-3 pb-1">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <div className="text-ink-3 text-[12px]">Disponível</div>
            <Amount cents={c.availableCents} className={clsx('text-[18px] font-bold', c.availableCents < 0 && 'text-neg')} />
          </div>
          <div className="flex-1">
            <div className="text-ink-3 text-[12px]">Fatura atual</div>
            <Amount cents={c.openInvoice?.totalCents ?? 0} className="text-[18px] font-bold" />
          </div>
          <RowMenu
            items={[
              { label: 'Editar cartão', icon: <Pencil />, onSelect: () => forms.open({ kind: 'card', card: c }) },
              { label: c.archived ? 'Reativar' : 'Arquivar', icon: c.archived ? <ArchiveRestore /> : <Archive />, onSelect: () => archive.mutate({ id: c.id }) },
              'separator',
              { label: 'Excluir', icon: <Trash2 />, danger: true, onSelect: onDelete },
            ]}
          />
        </div>
        <div className="text-ink-3 mt-2 text-[12px]">{c.cycleText}</div>
        {next && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              forms.open({ kind: 'invoice', id: next.id });
            }}
            className="bg-subtle border-line hover:bg-hover mt-3 flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left"
          >
            <Receipt className="text-ink-3 size-4" />
            <span className="min-w-0 flex-1 text-[12.5px]">
              <span className="text-ink font-semibold">A pagar: fatura de {monthTitle(next.referenceMonth).split(' ')[0]!.toLowerCase()}</span>
              <span className="text-ink-3 block">vence {formatDateBR(next.dueDate)}</span>
            </span>
            <Amount cents={next.remainingCents} className="text-[13.5px] font-bold" />
            <InvoiceBadge status={next.status} />
          </button>
        )}
      </div>
    </section>
  );
}

function InvoiceTimeline({ card }: { card: CardSummary }) {
  const { month } = useApp();
  const forms = useForms();
  const { data } = useApi('cards.invoices', { cardId: card.id });
  const [showAll, setShowAll] = useState(false);
  // Abertas/futuras em ordem de vencimento; fechadas da mais recente para a mais antiga.
  const upcoming = useMemo(
    () => (data ?? []).filter((i) => (i.status === 'open' || i.status === 'future') && (i.totalCents > 0 || i.status === 'open')).sort((a, b) => (a.referenceMonth < b.referenceMonth ? -1 : 1)),
    [data],
  );
  const closed = useMemo(
    () => (data ?? []).filter((i) => i.status !== 'open' && i.status !== 'future' && !(i.status === 'empty' && i.referenceMonth > month)).sort((a, b) => (a.referenceMonth < b.referenceMonth ? 1 : -1)),
    [data, month],
  );
  const visibleClosed = showAll ? closed : closed.slice(0, 6);
  const futureTotal = upcoming.reduce((s, i) => s + i.totalCents, 0);

  return (
    <Card className="mt-5">
      <CardHeader
        title={`Faturas — ${card.name}`}
        subtitle={upcoming.length ? `Abertas e futuras somam ${brl(futureTotal)} em compras já feitas` : 'Nenhuma compra em faturas futuras'}
        icon={<Receipt />}
        actions={
          !card.archived && (
            <Button size="sm" variant="secondary" icon={<Plus />} onClick={() => forms.open({ kind: 'plan', card: true, cardId: card.id })}>
              Compra neste cartão
            </Button>
          )
        }
      />
      {upcoming.length + closed.length === 0 ? (
        <p className="text-ink-3 px-5 pb-6 text-[13px]">Nenhuma fatura ainda. Cadastre uma compra para começar.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Fatura</th>
                <th>Fechamento</th>
                <th>Vencimento</th>
                <th className="text-right">Itens</th>
                <th className="text-right">Total</th>
                <th className="text-right">Pago</th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.length > 0 && <GroupRow label="Aberta e próximas" />}
              {upcoming.map((i) => (
                <InvoiceRow key={i.id} inv={i} onOpen={() => forms.open({ kind: 'invoice', id: i.id })} />
              ))}
              {closed.length > 0 && <GroupRow label="Fechadas" />}
              {visibleClosed.map((i) => (
                <InvoiceRow key={i.id} inv={i} onOpen={() => forms.open({ kind: 'invoice', id: i.id })} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {closed.length > 6 && (
        <div className="border-line border-t px-5 py-3">
          <button className="text-brand text-[12.5px] font-semibold" onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'Mostrar menos' : `Mostrar todas as ${closed.length} faturas fechadas`}
          </button>
        </div>
      )}
    </Card>
  );
}

function GroupRow({ label }: { label: string }) {
  return (
    <tr>
      <td colSpan={7} className="bg-canvas/60 text-ink-3 py-1.5! text-[11.5px] font-semibold tracking-wide uppercase">
        {label}
      </td>
    </tr>
  );
}

function InvoiceRow({ inv: i, onOpen }: { inv: InvoiceSummary; onOpen: () => void }) {
  return (
    <tr className="cursor-pointer" onClick={onOpen}>
      <td className="text-[13.5px] font-semibold">{monthTitle(i.referenceMonth)}</td>
      <td className="num text-ink-2 text-[13px]">{formatDateBR(i.closingDate)}</td>
      <td className="num text-ink-2 text-[13px]">{formatDateBR(i.dueDate)}</td>
      <td className="text-ink-2 text-right text-[13px]">{i.itemsCount}</td>
      <td className="text-right">
        <Amount cents={i.totalCents} className="text-[13.5px] font-semibold" />
      </td>
      <td className="text-right">
        <Amount cents={i.paidCents} tone="muted" className="text-[13px]" />
      </td>
      <td>
        <InvoiceBadge status={i.status} />
      </td>
    </tr>
  );
}
