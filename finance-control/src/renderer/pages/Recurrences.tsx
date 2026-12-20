/**
 * Despesas fixas e receitas recorrentes: regras que geram lançamentos automaticamente.
 */
import { useState } from 'react';
import clsx from 'clsx';
import { CalendarX2, CreditCard, Pause, Pencil, Play, Plus, Repeat, Trash2 } from 'lucide-react';
import { PAYMENT_METHOD_LABEL } from '@shared/constants';
import type { Recurrence } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, plural, relativeDays } from '@/lib/format';
import { CategoryBadge } from '@/lib/icons';
import { Badge, Button, EmptyState, ErrorBox, Loading, Note } from '@/components/ui/core';
import { Amount, PageHeader, StatTile } from '@/components/ui/data';
import { DateInput, Field, Segmented } from '@/components/ui/form';
import { Modal, useConfirm } from '@/components/ui/overlay';
import { RowMenu, TableCard } from '@/components/ui/table';
import { useForms } from '@/components/forms/FormHost';

const STATUS = {
  active: { label: 'Ativa', tone: 'ok' },
  paused: { label: 'Pausada', tone: 'warn' },
  ended: { label: 'Encerrada', tone: 'muted' },
} as const;

export default function Recurrences() {
  const [kind, setKind] = useState<'expense' | 'income'>('expense');
  const [showEnded, setShowEnded] = useState(false);
  const [ending, setEnding] = useState<Recurrence | null>(null);
  const { today } = useApp();
  const forms = useForms();
  const confirm = useConfirm();
  const { data, error, refetch } = useApi('recurrences.list', { kind });
  const pause = useAction('recurrences.pause', { success: 'Recorrência pausada. Os lançamentos futuros foram retirados do planejamento.' });
  const resume = useAction('recurrences.resume', { success: 'Recorrência retomada.' });
  const remove = useAction('recurrences.delete', { success: 'Recorrência excluída.' });

  const income = kind === 'income';
  const list = (data ?? []).filter((r) => showEnded || r.status !== 'ended');
  const active = (data ?? []).filter((r) => r.status === 'active');
  const monthly = active.reduce((s, r) => s + r.monthlyCents, 0);
  const endedCount = (data ?? []).filter((r) => r.status === 'ended').length;

  const onPause = async (r: Recurrence) => {
    const ok = await confirm({
      title: 'Pausar recorrência?',
      message: `Os lançamentos ainda não pagos de “${r.description}” a partir de hoje deixam de aparecer. Você pode retomar quando quiser.`,
      confirmLabel: 'Pausar',
    });
    if (ok) pause.mutate({ id: r.id, date: today });
  };
  const onDelete = async (r: Recurrence) => {
    const ok = await confirm({
      title: 'Excluir recorrência?',
      message: `Os lançamentos futuros e pendentes de “${r.description}” serão removidos. Os que já foram ${income ? 'recebidos' : 'pagos'} continuam no histórico.`,
      confirmLabel: 'Excluir',
      danger: true,
    });
    if (ok) remove.mutate({ id: r.id });
  };

  return (
    <div>
      <PageHeader
        title={income ? 'Receitas recorrentes' : 'Despesas fixas'}
        subtitle="Cadastre uma vez e o lançamento aparece sozinho em cada período, nos próximos 36 meses."
        actions={
          <Button icon={<Plus />} onClick={() => forms.open({ kind: 'recurrence', recurrenceKind: kind })}>
            {income ? 'Nova receita recorrente' : 'Nova despesa fixa'}
          </Button>
        }
      >
        <Segmented
          value={kind}
          onChange={setKind}
          options={[
            { value: 'expense', label: 'Despesas fixas' },
            { value: 'income', label: 'Receitas recorrentes' },
          ]}
        />
      </PageHeader>

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile
          label={income ? 'Entra por mês (média)' : 'Comprometido por mês (média)'}
          icon={<Repeat />}
          accent={income ? 'var(--series-1)' : 'var(--series-2)'}
          value={brl(monthly)}
          detail="Soma das recorrências ativas, convertidas para valor mensal"
        />
        <StatTile label="Ativas" value={active.length.toLocaleString('pt-BR')} detail={plural((data ?? []).filter((r) => r.status === 'paused').length, 'pausada', 'pausadas')} />
        <StatTile label="Por ano" value={brl(monthly * 12)} detail="Estimativa para 12 meses" />
      </div>

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Repeat />}
            title={income ? 'Nenhuma receita recorrente' : 'Nenhuma despesa fixa'}
            description={income ? 'Ex.: salário todo dia 5, aluguel que você recebe, pensão.' : 'Ex.: aluguel, condomínio, internet, academia, assinaturas.'}
            action={
              <Button icon={<Plus />} onClick={() => forms.open({ kind: 'recurrence', recurrenceKind: kind })}>
                Cadastrar
              </Button>
            }
          />
        </div>
      ) : (
        <TableCard
          footer={
            endedCount > 0 ? (
              <button className="text-brand font-semibold" onClick={() => setShowEnded((v) => !v)}>
                {showEnded ? 'Ocultar encerradas' : `Mostrar ${plural(endedCount, 'encerrada', 'encerradas')}`}
              </button>
            ) : (
              'Alterações de valor podem valer a partir de uma data: os meses anteriores ficam como estão.'
            )
          }
        >
          <table className="table-base">
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Repetição</th>
                <th>Próximo</th>
                <th className="text-right">Valor</th>
                <th>Situação</th>
                <th className="w-[60px]" />
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} className={clsx('cursor-pointer', r.status !== 'active' && 'opacity-75')} onClick={() => forms.open({ kind: 'recurrence', recurrence: r, recurrenceKind: r.kind })}>
                  <td>
                    <div className="flex items-center gap-3">
                      <CategoryBadge icon={r.categoryIcon ?? 'repeat'} color={r.categoryColor ?? 'var(--series-neutral)'} size={30} />
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-semibold">{r.description}</div>
                        <div className="text-ink-3 flex items-center gap-1 text-[11.5px]">
                          {r.cardId ? (
                            <>
                              <CreditCard className="size-3" /> {r.cardName}
                            </>
                          ) : (
                            <>
                              {r.categoryName ?? 'Sem categoria'}
                              {r.paymentMethod && ` · ${PAYMENT_METHOD_LABEL[r.paymentMethod]}`}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="text-ink-2 text-[13px]">
                    {r.ruleText}
                    <div className="text-ink-3 text-[11.5px]">
                      desde {formatDateBR(r.startDate)}
                      {r.endDate ? ` · até ${formatDateBR(r.endDate)}` : r.maxOccurrences ? ` · ${r.maxOccurrences} vezes` : ''}
                    </div>
                  </td>
                  <td className="text-[13px]">
                    {r.nextDate && r.status === 'active' ? (
                      <>
                        <span className="num">{formatDateBR(r.nextDate)}</span>
                        <div className="text-ink-3 text-[11.5px]">{relativeDays(r.nextDate, today)}</div>
                      </>
                    ) : (
                      <span className="text-ink-3">—</span>
                    )}
                  </td>
                  <td className="text-right">
                    <Amount cents={r.amountCents} tone={income ? 'in' : 'default'} className="text-[13.5px] font-semibold" />
                    {r.monthlyCents !== r.amountCents && <div className="text-ink-3 num text-[11.5px]">≈ {brl(r.monthlyCents)}/mês</div>}
                  </td>
                  <td>
                    <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge>
                    {r.status === 'paused' && r.pausedAt && <div className="text-ink-3 mt-0.5 text-[11.5px]">desde {formatDateBR(r.pausedAt)}</div>}
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <RowMenu
                      items={[
                        { label: 'Editar', icon: <Pencil />, onSelect: () => forms.open({ kind: 'recurrence', recurrence: r, recurrenceKind: r.kind }) },
                        r.status === 'active' && { label: 'Pausar', icon: <Pause />, onSelect: () => onPause(r) },
                        r.status === 'paused' && { label: 'Retomar a partir de hoje', icon: <Play />, onSelect: () => resume.mutate({ id: r.id, date: today }) },
                        r.status !== 'ended' && { label: 'Encerrar em uma data', icon: <CalendarX2 />, onSelect: () => setEnding(r) },
                        'separator',
                        { label: 'Excluir', icon: <Trash2 />, danger: true, onSelect: () => onDelete(r) },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      )}
      {ending && <EndModal rec={ending} onClose={() => setEnding(null)} />}
    </div>
  );
}

function EndModal({ rec, onClose }: { rec: Recurrence; onClose: () => void }) {
  const { today } = useApp();
  const [date, setDate] = useState(today < rec.startDate ? rec.startDate : today);
  const end = useAction('recurrences.end', { success: 'Recorrência encerrada.', onSuccess: onClose });
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Encerrar recorrência"
      description={rec.description}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={end.isPending} onClick={() => end.mutate({ id: rec.id, date })}>
            Encerrar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Última data" hint="Lançamentos depois desta data são removidos.">
          <DateInput value={date} onChange={setDate} />
        </Field>
        <Note>O que já foi pago ou recebido continua no histórico.</Note>
      </div>
    </Modal>
  );
}
