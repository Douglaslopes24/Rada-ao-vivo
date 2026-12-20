/**
 * Linha de um lançamento previsto (conta, parcela, fatura, receita) — usada no Painel,
 * em Contas a pagar e no Calendário.
 */
import clsx from 'clsx';
import { ArrowDownLeft, CircleCheck, CreditCard, Landmark, Layers, Repeat, Receipt } from 'lucide-react';
import { FLOW_GROUP_LABEL } from '@core/planning';
import { MONTH_SHORT, parseISO } from '@shared/dates';
import type { FlowItem } from '@shared/types';
import { relativeDays } from '@/lib/format';
import { Button, IconButton } from './core';
import { Amount, SettleBadge, settleState } from './data';

const GROUP_ICON = {
  income: <ArrowDownLeft />,
  fixed: <Repeat />,
  variable: <Receipt />,
  installment: <Layers />,
  invoice: <CreditCard />,
  debt: <Landmark />,
};

export function DateChip({ date, tone }: { date: string; tone?: 'danger' | 'warn' | 'default' }) {
  const { d, m } = parseISO(date);
  return (
    <span
      className={clsx(
        'flex size-11 shrink-0 flex-col items-center justify-center rounded-xl border leading-none',
        tone === 'danger' ? 'border-danger/30 bg-danger-soft text-danger' : tone === 'warn' ? 'border-warn/30 bg-warn-soft text-warn' : 'border-line bg-subtle text-ink',
      )}
    >
      <span className="num text-[15px] font-bold">{d}</span>
      <span className="mt-0.5 text-[10px] font-semibold uppercase opacity-80">{MONTH_SHORT[m - 1]}</span>
    </span>
  );
}

export function flowDetail(i: FlowItem): string {
  const parts: string[] = [];
  if (i.group === 'invoice') parts.push('Fatura do cartão');
  else parts.push(FLOW_GROUP_LABEL[i.group]);
  if (i.categoryName && i.group !== 'invoice') parts.push(i.categoryName);
  return parts.join(' · ');
}

export function FlowRow({
  item,
  today,
  onSettle,
  onOpen,
  compact,
}: {
  item: FlowItem;
  today: string;
  onSettle?: () => void;
  onOpen?: () => void;
  /** Versão estreita (painel do calendário): sem a data, botão só com ícone. */
  compact?: boolean;
}) {
  const state = settleState(item.status, item.dueDate, today);
  const income = item.group === 'income';
  const pending = item.amountCents - item.settledCents;
  return (
    <div className={clsx('group flex items-center gap-3 rounded-xl px-2', compact ? 'py-1.5' : 'py-2.5', onOpen && 'hover:bg-hover/70 cursor-pointer')} onClick={onOpen}>
      {!compact && <DateChip date={item.dueDate} tone={state === 'overdue' ? 'danger' : state === 'today' ? 'warn' : 'default'} />}
      <div className="min-w-0 flex-1">
        <div className="text-ink flex items-center gap-1.5 truncate text-[13.5px] font-semibold">
          <span className="text-ink-3 shrink-0 [&_svg]:size-3.5">{GROUP_ICON[item.group]}</span>
          <span className="truncate">{item.description}</span>
        </div>
        <div className="text-ink-3 truncate text-[12px]">
          {flowDetail(item)}
          {!compact && ` · ${relativeDays(item.dueDate, today)}`}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <Amount cents={item.status === 'settled' ? item.amountCents : pending} tone={income ? 'in' : 'default'} className="text-[13.5px] font-bold" />
        {(!compact || item.status === 'settled' || state === 'overdue') && <SettleBadge state={state} income={income} />}
      </div>
      {onSettle && item.status !== 'settled' && compact && (
        <IconButton
          label={income ? 'Registrar recebimento' : 'Registrar pagamento'}
          className="text-brand hover:text-brand bg-brand-soft hover:bg-brand-soft ml-1"
          onClick={(e) => {
            e.stopPropagation();
            onSettle();
          }}
        >
          <CircleCheck />
        </IconButton>
      )}
      {onSettle && item.status !== 'settled' && !compact && (
        <Button
          size="sm"
          variant="soft"
          icon={<CircleCheck />}
          onClick={(e) => {
            e.stopPropagation();
            onSettle();
          }}
          className="ml-1"
        >
          {income ? 'Receber' : 'Pagar'}
        </Button>
      )}
    </div>
  );
}
