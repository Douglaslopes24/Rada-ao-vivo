/**
 * Receitas: lançamentos do mês (avulsos e recorrentes), recebimento e edição.
 */
import { useState } from 'react';
import clsx from 'clsx';
import { ArrowDownLeft, CircleCheck, Pencil, Plus, Repeat, RotateCcw, Trash2, Wallet } from 'lucide-react';
import { monthEnd, monthStart } from '@shared/dates';
import type { FlowItem, Income } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, plural } from '@/lib/format';
import { CategoryBadge } from '@/lib/icons';
import { Button, EmptyState, ErrorBox, Loading } from '@/components/ui/core';
import { Amount, MonthSwitcher, PageHeader, SettleBadge, settleState, StatTile } from '@/components/ui/data';
import { Segmented } from '@/components/ui/form';
import { useConfirm } from '@/components/ui/overlay';
import { CategoryFilter, RowMenu, SearchBox, TableCard, Toolbar } from '@/components/ui/table';
import { useForms } from '@/components/forms/FormHost';

export function incomeToFlow(i: Income): FlowItem {
  return {
    key: `income:${i.id}`,
    source: 'income',
    sourceId: i.id,
    group: 'income',
    description: i.description,
    dueDate: i.date,
    amountCents: i.amountCents,
    settledCents: i.status === 'received' ? i.amountCents : 0,
    status: i.status === 'received' ? 'settled' : 'pending',
    categoryId: i.categoryId,
    categoryName: i.categoryName,
    categoryColor: i.categoryColor,
  };
}

export default function Incomes() {
  const { month: current, today } = useApp();
  const [month, setMonth] = useState(current);
  const [status, setStatus] = useState<'all' | 'pending' | 'received'>('all');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const forms = useForms();
  const confirm = useConfirm();

  const { data, error, refetch, isPlaceholderData } = useApi('incomes.list', {
    from: monthStart(month),
    to: monthEnd(month),
    status,
    categoryId,
    search: search.trim() || undefined,
  });
  // Totais do mês inteiro (independentes dos filtros de situação/busca).
  const { data: all = [] } = useApi('incomes.list', { from: monthStart(month), to: monthEnd(month), status: 'all', categoryId: null });
  const unreceive = useAction('incomes.unreceive', { success: 'Recebimento desfeito.' });
  const remove = useAction('incomes.delete', { success: 'Receita excluída.' });

  const total = all.reduce((s, i) => s + i.amountCents, 0);
  const received = all.filter((i) => i.status === 'received').reduce((s, i) => s + i.amountCents, 0);

  const onDelete = async (i: Income) => {
    const ok = await confirm({
      title: 'Excluir receita?',
      message: i.recurrenceId
        ? `“${i.description}” faz parte de uma receita recorrente. Somente a ocorrência de ${formatDateBR(i.date)} será excluída; as demais continuam.`
        : `“${i.description}” de ${brl(i.amountCents)} será excluída.`,
      confirmLabel: 'Excluir',
      danger: true,
    });
    if (ok) remove.mutate({ id: i.id });
  };

  return (
    <div>
      <PageHeader
        title="Receitas"
        subtitle="Salário, renda extra e tudo o que entra."
        actions={
          <>
            <Button variant="secondary" icon={<Repeat />} onClick={() => forms.open({ kind: 'recurrence', recurrenceKind: 'income' })}>
              Receita recorrente
            </Button>
            <Button icon={<Plus />} onClick={() => forms.open({ kind: 'income', defaults: month === current ? undefined : { date: monthStart(month) } })}>
              Nova receita
            </Button>
          </>
        }
      >
        <MonthSwitcher month={month} onChange={setMonth} currentMonth={current} />
      </PageHeader>

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile label="Total do mês" icon={<ArrowDownLeft />} accent="var(--series-1)" value={brl(total)} detail={plural(all.length, 'lançamento', 'lançamentos')} />
        <StatTile label="Recebido" icon={<CircleCheck />} accent="var(--pos)" value={brl(received)} detail={total ? `${Math.round((received / total) * 100)}% do previsto` : '—'} />
        <StatTile label="A receber" icon={<Wallet />} accent="var(--warn)" value={brl(total - received)} detail={plural(all.filter((i) => i.status === 'pending').length, 'pendente', 'pendentes')} />
      </div>

      <Toolbar>
        <Segmented
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'pending', label: 'A receber' },
            { value: 'received', label: 'Recebidas' },
          ]}
        />
        <CategoryFilter kind="income" value={categoryId} onChange={setCategoryId} />
        <SearchBox value={search} onChange={setSearch} placeholder="Buscar receita" />
      </Toolbar>

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<ArrowDownLeft />}
            title={all.length ? 'Nenhuma receita com esses filtros' : 'Nenhuma receita neste mês'}
            description="Cadastre o salário como receita recorrente para que ele apareça automaticamente todos os meses."
            action={
              <Button icon={<Plus />} onClick={() => forms.open({ kind: 'income' })}>
                Nova receita
              </Button>
            }
          />
        </div>
      ) : (
        <TableCard footer={`${plural(data.length, 'receita', 'receitas')} · ${brl(data.reduce((s, i) => s + i.amountCents, 0))}`}>
          <table className={clsx('table-base', isPlaceholderData && 'opacity-70')}>
            <thead>
              <tr>
                <th className="w-[110px]">Data</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th className="text-right">Valor</th>
                <th>Situação</th>
                <th className="w-[150px]" />
              </tr>
            </thead>
            <tbody>
              {data.map((i) => {
                const state = settleState(i.status, i.date, today);
                return (
                  <tr key={i.id} className="cursor-pointer" onClick={() => forms.open({ kind: 'income', income: i })}>
                    <td className="num text-ink-2 text-[13px]">{formatDateBR(i.date)}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        <CategoryBadge icon={i.categoryIcon ?? 'wallet'} color={i.categoryColor ?? 'var(--series-1)'} size={30} />
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-semibold">{i.description}</div>
                          {i.recurrenceId && (
                            <div className="text-ink-3 flex items-center gap-1 text-[11.5px]">
                              <Repeat className="size-3" /> Recorrente
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-ink-2 text-[13px]">{i.categoryName ?? 'Sem categoria'}</td>
                    <td className="text-right">
                      <Amount cents={i.amountCents} tone="in" className="text-[13.5px] font-semibold" />
                    </td>
                    <td>
                      <SettleBadge state={state} income />
                      {i.receivedDate && <div className="text-ink-3 mt-0.5 text-[11.5px]">em {formatDateBR(i.receivedDate)}</div>}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        {i.status === 'pending' ? (
                          <Button size="sm" variant="soft" icon={<CircleCheck />} onClick={() => forms.open({ kind: 'settle', item: incomeToFlow(i) })}>
                            Receber
                          </Button>
                        ) : null}
                        <RowMenu
                          items={[
                            { label: 'Editar', icon: <Pencil />, onSelect: () => forms.open({ kind: 'income', income: i }) },
                            i.status === 'received' && { label: 'Desfazer recebimento', icon: <RotateCcw />, onSelect: () => unreceive.mutate({ id: i.id }) },
                            'separator',
                            { label: 'Excluir', icon: <Trash2 />, danger: true, onSelect: () => onDelete(i) },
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
