/**
 * Categoria, pagamento/recebimento rápido de um lançamento e ajuste do saldo atual.
 */
import { useState } from 'react';
import clsx from 'clsx';
import { Check, Scale } from 'lucide-react';
import * as S from '@shared/schemas';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@shared/constants';
import type { Category, CategoryKind, FlowItem } from '@shared/types';
import { formatDateBR } from '@shared/dates';
import { useAction, useApi } from '@/lib/api';
import { brl } from '@/lib/format';
import { useApp } from '@/lib/app';
import { CategoryIcon } from '@/lib/icons';
import { Modal } from '../ui/overlay';
import { Button, Note } from '../ui/core';
import { DateInput, Field, MoneyInput, Segmented, TextInput, useForm } from '../ui/form';
import { SummaryRow } from '../ui/data';
import { useSubmit } from './common';

export function CategoryForm({ onClose, category, kind }: { onClose: () => void; category?: Category; kind: CategoryKind }) {
  const submit = useSubmit();
  const [busy, setBusy] = useState(false);
  const f = useForm({
    name: category?.name ?? '',
    kind: category?.kind ?? kind,
    color: category?.color ?? CATEGORY_COLORS[0]!,
    icon: category?.icon ?? 'tag',
  });
  const v = f.values;
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (category) {
        const input = { id: category.id, name: v.name, color: v.color, icon: v.icon };
        if (!f.validate(S.categoryUpdate, input)) return;
        if (await submit('categories.update', input, { setErrors: f.setErrors, success: 'Categoria atualizada.' })) onClose();
      } else {
        if (!f.validate(S.categoryCreate, v)) return;
        if (await submit('categories.create', v, { setErrors: f.setErrors, success: 'Categoria criada.' })) onClose();
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={category ? 'Editar categoria' : 'Nova categoria'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="category-form" loading={busy}>
            Salvar
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {!category && (
          <Segmented
            value={v.kind}
            onChange={(k) => f.set('kind', k)}
            className="self-start"
            options={[
              { value: 'expense', label: 'Despesa' },
              { value: 'income', label: 'Receita' },
            ]}
          />
        )}
        <Field label="Nome" error={f.errors.name}>
          <TextInput autoFocus value={v.name} onChange={(e) => f.set('name', e.target.value)} maxLength={60} invalid={!!f.errors.name} />
        </Field>
        <Field label="Cor">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_COLORS.map((c) => (
              <button key={c} type="button" onClick={() => f.set('color', c)} className="flex size-7 items-center justify-center rounded-full" style={{ background: c }} aria-label={`Cor ${c}`}>
                {v.color === c && <Check className="size-3.5 text-white" />}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Ícone">
          <div className="grid grid-cols-10 gap-1.5">
            {CATEGORY_ICONS.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => f.set('icon', i)}
                className={clsx('flex size-8 items-center justify-center rounded-lg', v.icon === i ? 'text-white' : 'text-ink-3 hover:bg-hover')}
                style={v.icon === i ? { background: v.color } : undefined}
                aria-label={`Ícone ${i}`}
              >
                <CategoryIcon name={i} className="size-4" />
              </button>
            ))}
          </div>
        </Field>
      </form>
    </Modal>
  );
}

/**
 * Pagar (ou receber) um item vindo de Contas a pagar / Calendário / Painel.
 * Faturas de cartão abrem a própria fatura (pagamento total ou parcial).
 */
export function SettleItemModal({ item, onClose }: { item: FlowItem; onClose: () => void }) {
  const { today } = useApp();
  const [date, setDate] = useState(today);
  const [amount, setAmount] = useState<number | null>(item.amountCents - item.settledCents);
  const income = item.group === 'income';
  const done = { onSuccess: onClose };
  const payExpense = useAction('expenses.pay', { ...done, success: 'Conta marcada como paga.' });
  const receive = useAction('incomes.receive', { ...done, success: 'Recebimento registrado.' });
  const payInst = useAction('plans.payInstallment', { ...done, success: 'Parcela marcada como paga.' });
  const busy = payExpense.isPending || receive.isPending || payInst.isPending;

  const confirm = () => {
    if (item.source === 'expense') payExpense.mutate({ id: item.sourceId, date, amountCents: amount ?? undefined });
    else if (item.source === 'income') receive.mutate({ id: item.sourceId, date, amountCents: amount ?? undefined });
    else if (item.source === 'installment') payInst.mutate({ installmentId: item.sourceId, date, paidCents: amount ?? undefined });
  };
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={income ? 'Registrar recebimento' : 'Registrar pagamento'}
      description={item.description}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={busy} disabled={!amount} onClick={confirm}>
            {income ? 'Confirmar recebimento' : 'Confirmar pagamento'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryRow label="Vencimento" value={formatDateBR(item.dueDate)} />
        <SummaryRow label="Valor previsto" value={brl(item.amountCents)} />
        <Field label={income ? 'Valor recebido' : 'Valor pago'} hint="Altere se pagou com juros ou desconto.">
          <MoneyInput value={amount} onChange={setAmount} autoFocus />
        </Field>
        <Field label="Data">
          <DateInput value={date} onChange={setDate} />
        </Field>
      </div>
    </Modal>
  );
}

export function AdjustBalanceModal({ onClose }: { onClose: () => void }) {
  const { data: dash } = useApi('dashboard.get');
  const [target, setTarget] = useState<number | null>(null);
  const adjust = useAction('settings.adjustBalance', { success: 'Saldo ajustado.', onSuccess: onClose });
  const current = dash?.balanceCents ?? 0;
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Ajustar saldo atual"
      leading={
        <span className="bg-brand-soft text-brand flex size-10 items-center justify-center rounded-xl">
          <Scale className="size-5" />
        </span>
      }
      description="Informe quanto você tem hoje somando suas contas e carteira."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={adjust.isPending} disabled={target == null} onClick={() => adjust.mutate({ targetCents: target ?? 0 })}>
            Ajustar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryRow label="Saldo calculado pelo sistema" value={brl(current)} />
        <Field label="Saldo real hoje" hint="Para valor negativo (cheque especial), tecle “-”.">
          <MoneyInput value={target} onChange={setTarget} allowNegative autoFocus />
        </Field>
        {target != null && target !== current && (
          <SummaryRow label="Diferença a corrigir" value={`${target - current > 0 ? '+' : ''}${brl(target - current)}`} strong />
        )}
        <Note>O ajuste corrige o saldo inicial. Nenhum lançamento é criado ou alterado.</Note>
      </div>
    </Modal>
  );
}
