/**
 * Calendário financeiro: vencimentos e recebimentos dia a dia.
 */
import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { CalendarDays, Check, Plus } from 'lucide-react';
import { addDays, daysInMonth, monthKey, monthStart, parseMonthKey, toISO, weekday, WEEKDAY_SHORT } from '@shared/dates';
import type { FlowItem } from '@shared/types';
import { useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, brlCompact, capitalize, longDate, plural } from '@/lib/format';
import { Button, Card, ErrorBox, Loading } from '@/components/ui/core';
import { MonthSwitcher, PageHeader, SummaryRow } from '@/components/ui/data';
import { FlowRow } from '@/components/ui/flow';
import { useForms } from '@/components/forms/FormHost';

const left = (i: FlowItem) => i.amountCents - i.settledCents;

export default function Calendar() {
  const { month: current, today } = useApp();
  const [month, setMonth] = useState(current);
  const [selected, setSelected] = useState<string>(today);
  const forms = useForms();
  const { data, error, refetch, isPlaceholderData } = useApi('calendar.get', { month });

  const byDay = useMemo(() => {
    const map = new Map<string, FlowItem[]>();
    for (const i of data?.items ?? []) map.set(i.dueDate, [...(map.get(i.dueDate) ?? []), i]);
    return map;
  }, [data]);

  const { y, m } = parseMonthKey(month);
  const first = monthStart(month);
  const lead = weekday(first); // 0 = domingo
  const total = daysInMonth(y, m);
  const cells: (string | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: total }, (_, k) => toISO(y, m, k + 1))];
  while (cells.length % 7) cells.push(null);

  const changeMonth = (mk: string) => {
    setMonth(mk);
    setSelected(mk === monthKey(today) ? today : monthStart(mk));
  };

  const items = data?.items ?? [];
  const incomeTotal = items.filter((i) => i.group === 'income').reduce((s, i) => s + i.amountCents, 0);
  const outTotal = items.filter((i) => i.group !== 'income').reduce((s, i) => s + i.amountCents, 0);
  const dayItems = byDay.get(selected) ?? [];

  return (
    <div>
      <PageHeader title="Calendário financeiro" subtitle="Clique em um dia para ver e pagar o que vence nele.">
        <MonthSwitcher month={month} onChange={changeMonth} currentMonth={current} />
      </PageHeader>

      {error ? (
        <ErrorBox message={error.message} onRetry={() => refetch()} />
      ) : !data ? (
        <Loading />
      ) : (
        <div className="grid grid-cols-12 gap-4">
          <Card className={clsx('col-span-12 overflow-hidden xl:col-span-8', isPlaceholderData && 'opacity-70')}>
            <div className="border-line bg-subtle grid grid-cols-7 border-b">
              {WEEKDAY_SHORT.map((d) => (
                <div key={d} className="text-ink-3 px-3 py-2 text-[11.5px] font-semibold tracking-wide uppercase">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7" role="grid" aria-label="Dias do mês">
              {cells.map((date, idx) => {
                if (!date) return <div key={`x${idx}`} className="border-line bg-subtle/40 min-h-[96px] border-r border-b last:border-r-0 [&:nth-child(7n)]:border-r-0" />;
                const list = byDay.get(date) ?? [];
                const inc = list.filter((i) => i.group === 'income').reduce((s, i) => s + i.amountCents, 0);
                const out = list.filter((i) => i.group !== 'income').reduce((s, i) => s + i.amountCents, 0);
                const late = list.some((i) => i.status !== 'settled' && i.group !== 'income' && date < today);
                const allDone = list.length > 0 && list.every((i) => i.status === 'settled');
                const isToday = date === today;
                const isSel = date === selected;
                return (
                  <button
                    key={date}
                    role="gridcell"
                    aria-selected={isSel}
                    aria-label={`${longDate(date)}${list.length ? `, ${plural(list.length, 'lançamento', 'lançamentos')}` : ''}`}
                    onClick={() => setSelected(date)}
                    className={clsx(
                      'border-line relative flex min-h-[96px] flex-col items-stretch gap-1 border-r border-b p-2 text-left transition-colors [&:nth-child(7n)]:border-r-0',
                      isSel ? 'bg-brand-soft/60' : 'hover:bg-hover/60',
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <span
                        className={clsx(
                          'num flex size-6 items-center justify-center rounded-full text-[12.5px] font-semibold',
                          isToday ? 'bg-brand text-brand-ink' : date < today ? 'text-ink-3' : 'text-ink',
                        )}
                      >
                        {Number(date.slice(8))}
                      </span>
                      {late && <span className="bg-danger size-1.5 rounded-full" title="Há contas atrasadas" />}
                      {allDone && <Check className="text-pos size-3.5" aria-label="Tudo pago" />}
                    </span>
                    {inc > 0 && <span className="num text-pos truncate text-[11.5px] font-semibold">+{brlCompact(inc)}</span>}
                    {out > 0 && <span className={clsx('num truncate text-[11.5px] font-semibold', late ? 'text-danger' : 'text-ink-2')}>−{brlCompact(out)}</span>}
                    {list.length > 0 && (
                      <span className="text-ink-3 mt-auto truncate text-[11px]">{list.length === 1 ? list[0]!.description : plural(list.length, 'item', 'itens')}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="col-span-12 flex flex-col gap-4 xl:col-span-4">
            <Card>
              <div className="flex items-start gap-3 px-5 pt-4">
                <div className="min-w-0 flex-1">
                  <div className="text-ink-3 text-[12px]">{selected === today ? 'Hoje' : 'Dia selecionado'}</div>
                  <h3 className="text-[15px] font-semibold">{capitalize(longDate(selected))}</h3>
                </div>
                <Button size="sm" variant="secondary" icon={<Plus />} onClick={() => forms.open({ kind: 'expense', defaults: { dueDate: selected } })}>
                  Despesa
                </Button>
              </div>
              <div className="px-3 pt-2 pb-3">
                {dayItems.length === 0 ? (
                  <div className="text-ink-3 flex flex-col items-center gap-2 py-8 text-[13px]">
                    <CalendarDays className="size-5" /> Nada vence neste dia.
                  </div>
                ) : (
                  dayItems.map((i) => (
                    <FlowRow key={i.key} item={i} today={today} compact onSettle={() => forms.openFlowItem(i, 'settle')} onOpen={() => forms.openFlowItem(i, 'view')} />
                  ))
                )}
              </div>
            </Card>
            <Card className="px-5 py-4">
              <h3 className="mb-2 text-[14px] font-semibold">Resumo do mês</h3>
              <SummaryRow label="Entradas previstas" value={brl(incomeTotal)} swatch="var(--pos)" />
              <SummaryRow label="Saídas previstas" value={brl(outTotal)} swatch="var(--ink-3)" />
              <SummaryRow label="A pagar ainda" value={brl(items.filter((i) => i.group !== 'income').reduce((s, i) => s + left(i), 0))} muted />
              <SummaryRow label="Resultado do mês" value={`${incomeTotal - outTotal > 0 ? '+' : ''}${brl(incomeTotal - outTotal)}`} strong />
              <p className="text-ink-3 mt-2 text-[12px]">
                Faturas de cartão aparecem no dia do vencimento; as compras ficam dentro da fatura. Próximo dia com contas:{' '}
                {nextBusyDay(byDay, addDays(selected, 1)) ?? '—'}
              </p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function nextBusyDay(byDay: Map<string, FlowItem[]>, from: string): string | null {
  const days = [...byDay.keys()].filter((d) => d >= from && byDay.get(d)!.some((i) => i.status !== 'settled')).sort();
  return days[0] ? days[0].split('-').reverse().slice(0, 2).join('/') : null;
}
