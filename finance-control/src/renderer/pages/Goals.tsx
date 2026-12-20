/**
 * Metas financeiras: quanto guardar, até quando, e o ritmo mensal necessário.
 */
import { useState } from 'react';
import clsx from 'clsx';
import { Archive, ArchiveRestore, CalendarCheck, HandCoins, Pencil, PiggyBank, Plus, Target, Trash2, Trophy } from 'lucide-react';
import type { Goal } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { brl, formatDateBR, plural } from '@/lib/format';
import { CategoryIcon } from '@/lib/icons';
import { Badge, Button, EmptyState, ErrorBox, Loading } from '@/components/ui/core';
import { PageHeader, StatTile } from '@/components/ui/data';
import { Switch } from '@/components/ui/form';
import { useConfirm } from '@/components/ui/overlay';
import { RowMenu } from '@/components/ui/table';
import { useForms } from '@/components/forms/FormHost';

export default function Goals() {
  const [showArchived, setShowArchived] = useState(false);
  const forms = useForms();
  const { data, error, refetch } = useApi('goals.list');
  const all = data ?? [];
  const list = all.filter((g) => showArchived || !g.archived);
  const active = all.filter((g) => !g.archived);
  const saved = active.reduce((s, g) => s + g.savedCents, 0);
  const target = active.reduce((s, g) => s + g.targetCents, 0);
  const monthly = active.filter((g) => !g.achieved).reduce((s, g) => s + (g.monthlyNeededCents ?? 0), 0);
  const archivedCount = all.length - active.length;

  return (
    <div>
      <PageHeader
        title="Metas"
        subtitle="Reserva de emergência, viagem, troca do carro… acompanhe quanto já guardou."
        actions={
          <>
            {archivedCount > 0 && <Switch checked={showArchived} onChange={setShowArchived} label={`Arquivadas (${archivedCount})`} />}
            <Button icon={<Plus />} onClick={() => forms.open({ kind: 'goal' })}>
              Nova meta
            </Button>
          </>
        }
      />
      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile label="Total guardado" icon={<PiggyBank />} accent="var(--brand)" value={brl(saved)} detail={target ? `${Math.round((saved / target) * 100)}% de ${brl(target)}` : '—'} />
        <StatTile label="Guardar por mês" icon={<CalendarCheck />} accent="var(--series-1)" value={brl(monthly)} detail="Para cumprir as metas com data no prazo" />
        <StatTile
          label="Metas"
          icon={<Trophy />}
          value={active.length.toLocaleString('pt-BR')}
          detail={plural(active.filter((g) => g.achieved).length, 'alcançada', 'alcançadas')}
        />
      </div>

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Target />}
            title="Nenhuma meta ainda"
            description="Defina um valor e, se quiser, uma data. O sistema mostra quanto guardar por mês para chegar lá."
            action={
              <Button icon={<Plus />} onClick={() => forms.open({ kind: 'goal' })}>
                Criar meta
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {list.map((g) => (
            <GoalCard key={g.id} goal={g} />
          ))}
        </div>
      )}
    </div>
  );
}

function Ring({ value, color, size = 84 }: { value: number; color: string; size?: number }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${Math.round(v * 100)}% concluído`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--meter-track)" strokeWidth={8} />
      {v > 0 && <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={`${c * v} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />}
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="num" fontSize={16} fontWeight={700} fill="var(--ink)">
        {Math.round(v * 100)}%
      </text>
    </svg>
  );
}

function GoalCard({ goal: g }: { goal: Goal }) {
  const forms = useForms();
  const confirm = useConfirm();
  const remove = useAction('goals.delete', { success: 'Meta excluída.' });
  const update = useAction('goals.update', { success: g.archived ? 'Meta reativada.' : 'Meta arquivada.' });
  const onDelete = async () => {
    const ok = await confirm({
      title: 'Excluir meta?',
      message: `A meta “${g.name}” e o histórico de ${plural(g.contributions.length, 'depósito', 'depósitos')} serão excluídos.`,
      confirmLabel: 'Excluir',
      danger: true,
    });
    if (ok) remove.mutate({ id: g.id });
  };
  return (
    <section className={clsx('card flex flex-col p-5', g.archived && 'opacity-70')}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl" style={{ background: `color-mix(in srgb, ${g.color} 15%, transparent)`, color: g.color }}>
          <CategoryIcon name={g.icon} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold">{g.name}</div>
          <div className="text-ink-3 text-[12.5px]">{g.targetDate ? `até ${formatDateBR(g.targetDate)}` : 'Sem data definida'}</div>
        </div>
        {g.achieved && <Badge tone="ok" icon={<Trophy />}>Alcançada</Badge>}
        <RowMenu
          items={[
            { label: 'Editar', icon: <Pencil />, onSelect: () => forms.open({ kind: 'goal', goal: g }) },
            {
              label: g.archived ? 'Reativar' : 'Arquivar',
              icon: g.archived ? <ArchiveRestore /> : <Archive />,
              onSelect: () =>
                update.mutate({ id: g.id, name: g.name, targetCents: g.targetCents, targetDate: g.targetDate, color: g.color, icon: g.icon, notes: g.notes, archived: !g.archived }),
            },
            'separator',
            { label: 'Excluir', icon: <Trash2 />, danger: true, onSelect: onDelete },
          ]}
        />
      </div>
      <div className="mt-4 flex items-center gap-5">
        <Ring value={g.progress} color={g.color} />
        <div className="min-w-0 flex-1">
          <div className="text-ink-3 text-[12px]">Guardado</div>
          <div className="num text-[20px] font-bold tracking-tight">{brl(g.savedCents)}</div>
          <div className="text-ink-3 text-[12.5px]">de {brl(g.targetCents)}</div>
        </div>
      </div>
      <div className="border-line text-ink-2 mt-4 border-t pt-3 text-[12.5px]">
        {g.achieved ? (
          'Parabéns! Meta concluída.'
        ) : g.monthlyNeededCents != null ? (
          <>
            Guarde <strong className="num text-ink">{brl(g.monthlyNeededCents)}</strong> por mês
            {g.monthsLeft != null && ` nos próximos ${plural(g.monthsLeft, 'mês', 'meses')}`}.
          </>
        ) : (
          <>
            Faltam <strong className="num text-ink">{brl(g.remainingCents)}</strong>.
          </>
        )}
      </div>
      {!g.archived && (
        <Button className="mt-3" variant="soft" icon={<HandCoins />} onClick={() => forms.open({ kind: 'contribute', goal: g })}>
          Guardar dinheiro
        </Button>
      )}
    </section>
  );
}
