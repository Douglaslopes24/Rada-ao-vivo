/**
 * Despesas: contas avulsas e ocorrências das despesas fixas no mês.
 * Compras no cartão e parceladas aparecem nas telas próprias (sem dupla contagem).
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowUpRight, CircleAlert, CircleCheck, Clock, CreditCard, Pencil, Plus, Repeat, RotateCcw, Trash2 } from 'lucide-react';
import { PAYMENT_METHOD_LABEL } from '@shared/constants';
import { monthEnd, monthStart } from '@shared/dates';
import type { Expense, FlowItem } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, plural } from '@/lib/format';
import { CategoryBadge } from '@/lib/icons';
import { Button, EmptyState, ErrorBox, Loading } from '@/components/ui/core';
import { Amount, MonthSwitcher, PageHeader, SettleBadge, settleState, StatTile } from '@/components/ui/data';
import { Segmented, Select } from '@/components/ui/form';
import { useConfirm } from '@/components/ui/overlay';
import { CategoryFilter, RowMenu, SearchBox, TableCard, Toolbar } from '@/components/ui/table';
import { useForms } from '@/components/forms/FormHost';

export function expenseToFlow(e: Expense): FlowItem {
  return {
    key: `expense:${e.id}`,
    source: 'expense',
    sourceId: e.id,
    group: e.expenseType === 'fixed' ? 'fixed' : 'variable',
    description: e.description,
    dueDate: e.dueDate,
    amountCents: e.amountCents,
    settledCents: e.status === 'paid' ? (e.paidCents ?? e.amountCents) : 0,
    status: e.status === 'paid' ? 'settled' : 'pending',
    categoryId: e.categoryId,
    categoryName: e.categoryName,
    categoryColor: e.categoryColor,
    paymentMethod: e.paymentMethod,
  };
}

export default function Expenses() {
  const { month: current, today } = useApp();
  const [month, setMonth] = useState(current);
  const [status, setStatus] = useState<'all' | 'pending' | 'paid' | 'overdue'>('all');
  const [type, setType] = useState<'all' | 'variable' | 'fixed'>('all');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const forms = useForms();
  const confirm = useConfirm();
  const navigate = useNavigate();

  const range = { from: monthStart(month), to: monthEnd(month) };
  const { data, error, refetch, isPlaceholderData } = useApi('expenses.list', { ...range, status, type, categoryId, search: search.trim() || undefined });
  const { data: all = [] } = useApi('expenses.list', { ...range, status: 'all', type: 'all', categoryId: null });
  const unpay = useAction('expenses.unpay', { success: 'Pagamento desfeito.' });
  const remove = useAction('expenses.delete', { success: 'Despesa excluída.' });

  const total = all.reduce((s, e) => s + e.amountCents, 0);
  const paid = all.filter((e) => e.status === 'paid').reduce((s, e) => s + (e.paidCents ?? e.amountCents), 0);
  const pendingList = all.filter((e) => e.status === 'pending');
  const overdue = pendingList.filter((e) => e.dueDate < today);

  const onDelete = async (e: Expense) => {
    const ok = await confirm({
      title: 'Excluir despesa?',
      message: e.recurrenceId
        ? `“${e.description}” é uma despesa fixa. Somente a conta de ${formatDateBR(e.dueDate)} será excluída; os outros meses continuam. Para parar a despesa fixa, use a tela Despesas fixas.`
        : `“${e.description}” de ${brl(e.amountCents)} será excluída.`,
      confirmLabel: 'Excluir',
      danger: true,
    });
    if (ok) remove.mutate({ id: e.id });
  };

  return (
    <div>
      <PageHeader
        title="Despesas"
        subtitle="Contas do dia a dia e as despesas fixas de cada mês."
        actions={
          <>
            <Button variant="secondary" icon={<CreditCard />} onClick={() => forms.open({ kind: 'plan', card: true })}>
              Compra no cartão
            </Button>
            <Button icon={<Plus />} onClick={() => forms.open({ kind: 'expense', defaults: month === current ? undefined : { dueDate: monthStart(month) } })}>
              Nova despesa
            </Button>
          </>
        }
      >
        <MonthSwitcher month={month} onChange={setMonth} currentMonth={current} />
      </PageHeader>

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Total do mês" icon={<ArrowUpRight />} accent="var(--series-2)" value={brl(total)} detail={plural(all.length, 'conta', 'contas')} />
        <StatTile label="Pago" icon={<CircleCheck />} accent="var(--pos)" value={brl(paid)} detail={plural(all.length - pendingList.length, 'conta paga', 'contas pagas')} />
        <StatTile
          label="A pagar"
          icon={<Clock />}
          accent="var(--warn)"
          value={brl(pendingList.reduce((s, e) => s + e.amountCents, 0))}
          detail={plural(pendingList.length, 'conta pendente', 'contas pendentes')}
        />
        <StatTile
          label="Atrasadas"
          icon={<CircleAlert />}
          accent="var(--danger)"
          value={brl(overdue.reduce((s, e) => s + e.amountCents, 0))}
          detail={overdue.length ? plural(overdue.length, 'conta atrasada', 'contas atrasadas') : 'Nenhuma em atraso'}
          status={overdue.length ? 'danger' : undefined}
          onClick={overdue.length ? () => setStatus('overdue') : undefined}
        />
      </div>

      <Toolbar>
        <Segmented
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'pending', label: 'A pagar' },
            { value: 'overdue', label: 'Atrasadas' },
            { value: 'paid', label: 'Pagas' },
          ]}
        />
        <Select className="w-[170px]" aria-label="Tipo de despesa" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
          <option value="all">Fixas e variáveis</option>
          <option value="fixed">Só despesas fixas</option>
          <option value="variable">Só variáveis</option>
        </Select>
        <CategoryFilter kind="expense" value={categoryId} onChange={setCategoryId} />
        <SearchBox value={search} onChange={setSearch} placeholder="Buscar despesa" />
      </Toolbar>

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<ArrowUpRight />}
            title={all.length ? 'Nenhuma despesa com esses filtros' : 'Nenhuma despesa neste mês'}
            description="Lance contas avulsas aqui. Aluguel, internet e outras contas que se repetem ficam melhor como despesa fixa."
            action={
              <div className="flex gap-2">
                <Button variant="secondary" icon={<Repeat />} onClick={() => forms.open({ kind: 'recurrence', recurrenceKind: 'expense' })}>
                  Despesa fixa
                </Button>
                <Button icon={<Plus />} onClick={() => forms.open({ kind: 'expense' })}>
                  Nova despesa
                </Button>
              </div>
            }
          />
        </div>
      ) : (
        <TableCard
          footer={
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                {plural(data.length, 'despesa', 'despesas')} · {brl(data.reduce((s, e) => s + e.amountCents, 0))}
              </span>
              <span className="ml-auto">
                Compras no cartão entram pela fatura —{' '}
                <button className="text-brand font-semibold" onClick={() => navigate('/cartoes')}>
                  ver cartões
                </button>
                {' · '}
                <button className="text-brand font-semibold" onClick={() => navigate('/parcelamentos')}>
                  parcelamentos
                </button>
              </span>
            </span>
          }
        >
          <table className={clsx('table-base', isPlaceholderData && 'opacity-70')}>
            <thead>
              <tr>
                <th className="w-[110px]">Vencimento</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th>Pagamento</th>
                <th className="text-right">Valor</th>
                <th>Situação</th>
                <th className="w-[140px]" />
              </tr>
            </thead>
            <tbody>
              {data.map((e) => {
                const state = settleState(e.status, e.dueDate, today);
                return (
                  <tr key={e.id} className="cursor-pointer" onClick={() => forms.open({ kind: 'expense', expense: e })}>
                    <td className={clsx('num text-[13px]', state === 'overdue' ? 'text-danger font-semibold' : 'text-ink-2')}>{formatDateBR(e.dueDate)}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        <CategoryBadge icon={e.categoryIcon ?? 'tag'} color={e.categoryColor ?? 'var(--series-neutral)'} size={30} />
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-semibold">{e.description}</div>
                          {e.expenseType === 'fixed' && (
                            <div className="text-ink-3 flex items-center gap-1 text-[11.5px]">
                              <Repeat className="size-3" /> Despesa fixa
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-ink-2 text-[13px]">{e.categoryName ?? 'Sem categoria'}</td>
                    <td className="text-ink-2 text-[13px]">{PAYMENT_METHOD_LABEL[e.paymentMethod]}</td>
                    <td className="text-right">
                      <Amount cents={e.status === 'paid' ? (e.paidCents ?? e.amountCents) : e.amountCents} className="text-[13.5px] font-semibold" />
                      {e.status === 'paid' && e.paidCents != null && e.paidCents !== e.amountCents && (
                        <div className="text-ink-3 num text-[11.5px]">previsto {brl(e.amountCents)}</div>
                      )}
                    </td>
                    <td>
                      <SettleBadge state={state} />
                      {e.paidDate && <div className="text-ink-3 mt-0.5 text-[11.5px]">em {formatDateBR(e.paidDate)}</div>}
                    </td>
                    <td onClick={(ev) => ev.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        {e.status === 'pending' && (
                          <Button size="sm" variant="soft" icon={<CircleCheck />} onClick={() => forms.open({ kind: 'settle', item: expenseToFlow(e) })}>
                            Pagar
                          </Button>
                        )}
                        <RowMenu
                          items={[
                            { label: 'Editar', icon: <Pencil />, onSelect: () => forms.open({ kind: 'expense', expense: e }) },
                            e.status === 'paid' && { label: 'Desfazer pagamento', icon: <RotateCcw />, onSelect: () => unpay.mutate({ id: e.id }) },
                            'separator',
                            { label: 'Excluir', icon: <Trash2 />, danger: true, onSelect: () => onDelete(e) },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableCard>
      )}
    </div>
  );
}
