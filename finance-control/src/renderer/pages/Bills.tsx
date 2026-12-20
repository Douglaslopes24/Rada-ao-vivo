/**
 * Contas a pagar e a receber: tudo o que está pendente, agrupado por prazo.
 */
import { useMemo, useState } from 'react';
import { CircleAlert, CircleCheck, Clock, CalendarDays, CalendarRange } from 'lucide-react';
import clsx from 'clsx';
import { addDays, addMonthsToKey, monthEnd, monthKey } from '@shared/dates';
import type { FlowItem } from '@shared/types';
import { useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, monthTitle, plural } from '@/lib/format';
import { Card, EmptyState, ErrorBox, Loading } from '@/components/ui/core';
import { PageHeader, StatTile } from '@/components/ui/data';
import { Segmented, Select } from '@/components/ui/form';
import { FlowRow } from '@/components/ui/flow';
import { useForms } from '@/components/forms/FormHost';

interface Section {
  key: string;
  title: string;
  tone?: 'danger' | 'warn';
  items: FlowItem[];
}

const pending = (i: FlowItem) => i.amountCents - i.settledCents;
const sum = (l: FlowItem[]) => l.reduce((s, i) => s + pending(i), 0);

export default function Bills() {
  const { today } = useApp();
  const [side, setSide] = useState<'pay' | 'receive'>('pay');
  const [horizon, setHorizon] = useState<'1' | '3' | '6'>('1');
  const forms = useForms();
  const until = monthEnd(addMonthsToKey(monthKey(today), Number(horizon)));
  const { data, error, refetch } = useApi('bills.get', { until });

  const list = side === 'pay' ? data?.payables : data?.receivables;
  const sections = useMemo<Section[]>(() => {
    if (!list) return [];
    const week = addDays(today, 7);
    const endMonth = monthEnd(monthKey(today));
    const sorted = [...list].sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0));
    const out: Section[] = [
      { key: 'late', title: 'Atrasadas', tone: 'danger', items: sorted.filter((i) => i.dueDate < today) },
      { key: 'today', title: 'Vencem hoje', tone: 'warn', items: sorted.filter((i) => i.dueDate === today) },
      { key: 'week', title: 'Próximos 7 dias', items: sorted.filter((i) => i.dueDate > today && i.dueDate <= week) },
      { key: 'month', title: 'Restante deste mês', items: sorted.filter((i) => i.dueDate > week && i.dueDate <= endMonth) },
    ];
    // Meses seguintes, um grupo por mês.
    const later = sorted.filter((i) => i.dueDate > endMonth && i.dueDate > week);
    const byMonth = new Map<string, FlowItem[]>();
    for (const i of later) {
      const m = monthKey(i.dueDate);
      byMonth.set(m, [...(byMonth.get(m) ?? []), i]);
    }
    for (const [m, items] of byMonth) out.push({ key: m, title: monthTitle(m), items });
    return out.filter((s) => s.items.length > 0);
  }, [list, today]);

  const late = sections.find((s) => s.key === 'late')?.items ?? [];
  const soon = [...(sections.find((s) => s.key === 'today')?.items ?? []), ...(sections.find((s) => s.key === 'week')?.items ?? [])];
  const thisMonth = (list ?? []).filter((i) => i.dueDate >= today && monthKey(i.dueDate) === monthKey(today));
  const income = side === 'receive';

  return (
    <div>
      <PageHeader title={income ? 'Contas a receber' : 'Contas a pagar'} subtitle="Tudo o que ainda está pendente, do mais urgente para o mais distante.">
        <Segmented
          value={side}
          onChange={setSide}
          options={[
            { value: 'pay', label: 'A pagar' },
            { value: 'receive', label: 'A receber' },
          ]}
        />
        <Select className="w-[170px]" aria-label="Período" value={horizon} onChange={(e) => setHorizon(e.target.value as typeof horizon)}>
          <option value="1">Até o próximo mês</option>
          <option value="3">Próximos 3 meses</option>
          <option value="6">Próximos 6 meses</option>
        </Select>
      </PageHeader>

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile
          label={income ? 'Atrasadas a receber' : 'Atrasadas'}
          icon={<CircleAlert />}
          accent="var(--danger)"
          value={brl(sum(late))}
          detail={late.length ? plural(late.length, 'conta', 'contas') : 'Nada em atraso'}
          status={late.length ? 'danger' : 'ok'}
        />
        <StatTile label="Hoje e próximos 7 dias" icon={<Clock />} accent="var(--warn)" value={brl(sum(soon))} detail={plural(soon.length, 'conta', 'contas')} status={soon.length ? 'warn' : undefined} />
        <StatTile label="Até o fim do mês" icon={<CalendarDays />} accent="var(--series-1)" value={brl(sum(thisMonth))} detail={plural(thisMonth.length, 'conta', 'contas')} />
      </div>

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : sections.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CircleCheck />}
            title={income ? 'Nada a receber no período' : 'Tudo em dia!'}
            description={income ? 'Nenhuma receita pendente até o fim do período escolhido.' : 'Nenhuma conta pendente até o fim do período escolhido.'}
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {sections.map((s) => (
            <Card key={s.key}>
              <div className="flex items-center gap-3 px-5 pt-4 pb-1">
                <span
                  className={clsx(
                    'flex size-7 items-center justify-center rounded-lg [&_svg]:size-4',
                    s.tone === 'danger' ? 'bg-danger-soft text-danger' : s.tone === 'warn' ? 'bg-warn-soft text-warn' : 'bg-hover text-ink-3',
                  )}
                >
                  {s.tone === 'danger' ? <CircleAlert /> : s.tone === 'warn' ? <Clock /> : <CalendarRange />}
                </span>
                <h3 className="flex-1 text-[14.5px] font-semibold">
                  {s.title} <span className="text-ink-3 ml-1 text-[12.5px] font-medium">{plural(s.items.length, 'conta', 'contas')}</span>
                </h3>
                <span className={clsx('num text-[14.5px] font-bold', s.tone === 'danger' && 'text-danger')}>{brl(sum(s.items))}</span>
              </div>
              <div className="px-3 pb-2">
                {s.items.map((i) => (
                  <FlowRow key={i.key} item={i} today={today} onSettle={() => forms.openFlowItem(i, 'settle')} onOpen={() => forms.openFlowItem(i, 'view')} />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
