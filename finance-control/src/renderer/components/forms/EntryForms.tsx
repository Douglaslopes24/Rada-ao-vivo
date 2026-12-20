/**
 * Formulários de receitas, despesas e recorrências (despesas fixas / receitas recorrentes).
 */
import { useMemo, useState } from 'react';
import { CalendarClock, CreditCard, Info, Layers, Repeat } from 'lucide-react';
import * as S from '@shared/schemas';
import { splitEvenly } from '@shared/money';
import type { PaymentMethod } from '@shared/constants';
import type { Expense, Income, Recurrence } from '@shared/types';
import { describeRule, frequencyToRule, type Frequency, type IntervalUnit } from '@core/recurrence';
import { addMonths } from '@shared/dates';
import { brl } from '@/lib/format';
import { useApp } from '@/lib/app';
import { Modal } from '../ui/overlay';
import { Button, Note } from '../ui/core';
import { DateInput, Field, FormGrid, MoneyInput, NumberInput, Segmented, Select, Switch, TextInput, Textarea, useForm } from '../ui/form';
import { CardSelect, CategorySelect, PaymentSelect, useSubmit } from './common';

interface BaseProps {
  onClose: () => void;
}

/** "10x de R$ 500,00" ou "3x: 1ª de R$ 333,34 e demais de R$ 333,33". */
export function installmentHint(split: number[]): string {
  const n = split.length;
  const first = split[0]!;
  const last = split[n - 1]!;
  const common = split[Math.floor(n / 2)]!;
  if (split.every((x) => x === first)) return `${n}x de ${brl(first)}`;
  if (first !== common) return `${n}x: 1ª de ${brl(first)} e demais de ${brl(common)} (ajuste de centavos)`;
  if (last !== common) return `${n}x: ${brl(common)} e a última de ${brl(last)} (ajuste de centavos)`;
  return `${n}x de cerca de ${brl(common)} (centavos distribuídos)`;
}

// --- Despesa ---------------------------------------------------------------------------
type ExpenseMode = 'single' | 'installments' | 'fixed';

export function ExpenseForm({ onClose, expense, defaults }: BaseProps & { expense?: Expense; defaults?: { dueDate?: string; categoryId?: number } }) {
  const { today, settings } = useApp();
  const submit = useSubmit();
  const editing = !!expense;
  const [mode, setMode] = useState<ExpenseMode>('single');
  const [busy, setBusy] = useState(false);
  const f = useForm({
    description: expense?.description ?? '',
    amountCents: expense?.amountCents ?? (null as number | null),
    dueDate: expense?.dueDate ?? defaults?.dueDate ?? today,
    categoryId: expense?.categoryId ?? defaults?.categoryId ?? (null as number | null),
    paymentMethod: (expense?.paymentMethod ?? 'pix') as PaymentMethod,
    cardId: null as number | null,
    installments: 2 as number | null,
    paid: false,
    notes: expense?.notes ?? '',
  });
  const v = f.values;
  const isCard = v.paymentMethod === 'credit_card';
  const n = mode === 'installments' ? (v.installments ?? 0) : 1;

  const split = useMemo(
    () => (v.amountCents && n > 1 && v.amountCents >= n ? splitEvenly(v.amountCents, n, settings.installmentRounding) : null),
    [v.amountCents, n, settings.installmentRounding],
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing) {
        const input = { id: expense.id, description: v.description, amountCents: v.amountCents ?? 0, dueDate: v.dueDate, categoryId: v.categoryId, paymentMethod: v.paymentMethod, notes: v.notes };
        if (!f.validate(S.expenseUpdate, input)) return;
        if (await submit('expenses.update', input, { setErrors: f.setErrors, success: 'Despesa atualizada.' })) onClose();
        return;
      }
      if (mode === 'fixed') {
        const input = {
          kind: 'expense' as const,
          description: v.description,
          amountCents: v.amountCents ?? 0,
          categoryId: v.categoryId,
          paymentMethod: v.paymentMethod,
          cardId: isCard ? v.cardId : null,
          frequency: 'monthly' as const,
          intervalUnit: 'month' as const,
          intervalCount: 1,
          startDate: v.dueDate,
          endDate: null,
          maxOccurrences: null,
          notes: v.notes,
        };
        if (!f.validate(S.recurrenceCreate, input)) return;
        if (await submit('recurrences.create', input, { setErrors: f.setErrors, success: 'Despesa fixa criada. Os próximos meses já aparecem no planejamento.' })) onClose();
        return;
      }
      const input = {
        description: v.description,
        amountCents: v.amountCents ?? 0,
        dueDate: v.dueDate,
        categoryId: v.categoryId,
        paymentMethod: v.paymentMethod,
        cardId: isCard ? v.cardId : null,
        installments: n,
        paid: !isCard && n === 1 && v.paid,
        paidDate: null,
        notes: v.notes,
        force: false,
      };
      if (!f.validate(S.expenseCreate, input)) return;
      const out = await submit('expenses.create', input, {
        setErrors: f.setErrors,
        success: isCard ? 'Compra lançada no cartão.' : n > 1 ? `Parcelamento criado: ${n} parcelas.` : 'Despesa cadastrada.',
      });
      if (out) onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Editar despesa' : 'Nova despesa'}
      description={editing && expense.recurrenceId ? 'Esta é uma ocorrência de despesa fixa: a alteração vale só para este mês.' : undefined}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="expense-form" loading={busy}>
            {editing ? 'Salvar alterações' : 'Cadastrar despesa'}
          </Button>
        </>
      }
    >
      <form id="expense-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {!editing && (
          <Segmented<ExpenseMode>
            value={mode}
            onChange={setMode}
            className="self-start"
            options={[
              { value: 'single', label: 'Única' },
              { value: 'installments', label: 'Parcelada', icon: <Layers /> },
              { value: 'fixed', label: 'Fixa (todo mês)', icon: <Repeat /> },
            ]}
          />
        )}
        <Field label="Descrição" error={f.errors.description}>
          <TextInput autoFocus value={v.description} onChange={(e) => f.set('description', e.target.value)} placeholder="Ex.: Conta de luz, mercado, farmácia" invalid={!!f.errors.description} maxLength={120} />
        </Field>
        <FormGrid>
          <Field label={mode === 'installments' ? 'Valor total' : 'Valor'} error={f.errors.amountCents}>
            <MoneyInput value={v.amountCents} onChange={(c) => f.set('amountCents', c)} invalid={!!f.errors.amountCents} />
          </Field>
          <Field
            label={mode === 'fixed' ? 'Primeiro vencimento' : isCard ? 'Data da compra' : mode === 'installments' ? '1º vencimento' : 'Vencimento'}
            error={f.errors.dueDate || f.errors.startDate}
          >
            <DateInput value={v.dueDate} onChange={(d) => f.set('dueDate', d)} invalid={!!f.errors.dueDate} />
          </Field>
        </FormGrid>
        {mode === 'installments' && (
          <Field
            label="Quantidade de parcelas"
            error={f.errors.installments}
            hint={split ? installmentHint(split) : 'Entre 2 e 480 parcelas.'}
          >
            <NumberInput value={v.installments} onChange={(x) => f.set('installments', x)} min={2} max={480} suffix="parcelas" invalid={!!f.errors.installments} />
          </Field>
        )}
        <FormGrid>
          <Field label="Categoria" error={f.errors.categoryId}>
            <CategorySelect kind="expense" value={v.categoryId} onChange={(c) => f.set('categoryId', c)} />
          </Field>
          <Field label="Forma de pagamento" error={f.errors.paymentMethod}>
            <PaymentSelect value={v.paymentMethod} onChange={(m) => f.set('paymentMethod', m)} includeCard={!editing} />
          </Field>
        </FormGrid>
        {isCard && !editing && (
          <>
            <Field label="Cartão" error={f.errors.cardId}>
              <CardSelect value={v.cardId} onChange={(c) => f.set('cardId', c)} invalid={!!f.errors.cardId} />
            </Field>
            <Note icon={<CreditCard />}>
              Compras no cartão entram na fatura automaticamente, conforme o dia de fechamento. O valor é contado uma única vez: o pagamento da fatura não
              vira uma nova despesa.
            </Note>
          </>
        )}
        {mode === 'single' && !isCard && !editing && (
          <Switch checked={v.paid} onChange={(x) => f.set('paid', x)} label="Já está paga" description="Marque se você já pagou esta conta." />
        )}
        {mode === 'fixed' && (
          <Note icon={<CalendarClock />}>
            Será lançada todo mês, no mesmo dia, pelos próximos 3 anos (e continua automaticamente). Você pode alterar o valor, pausar ou encerrar em
            Despesas fixas.
          </Note>
        )}
        <Field label="Observações" optional error={f.errors.notes}>
          <Textarea rows={2} value={v.notes} onChange={(e) => f.set('notes', e.target.value)} maxLength={1000} />
        </Field>
      </form>
    </Modal>
  );
}

// --- Receita ---------------------------------------------------------------------------
export function IncomeForm({ onClose, income, defaults }: BaseProps & { income?: Income; defaults?: { date?: string } }) {
  const { today } = useApp();
  const submit = useSubmit();
  const editing = !!income;
  const [recurring, setRecurring] = useState<'single' | 'monthly' | 'weekly' | 'yearly'>('single');
  const [busy, setBusy] = useState(false);
  const f = useForm({
    description: income?.description ?? '',
    amountCents: income?.amountCents ?? (null as number | null),
    date: income?.date ?? defaults?.date ?? today,
    categoryId: income?.categoryId ?? (null as number | null),
    received: false,
    notes: income?.notes ?? '',
  });
  const v = f.values;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing) {
        const input = { id: income.id, description: v.description, amountCents: v.amountCents ?? 0, date: v.date, categoryId: v.categoryId, notes: v.notes };
        if (!f.validate(S.incomeUpdate, { ...input, received: false })) return;
        if (await submit('incomes.update', input, { setErrors: f.setErrors, success: 'Receita atualizada.' })) onClose();
        return;
      }
      if (recurring !== 'single') {
        const input = {
          kind: 'income' as const,
          description: v.description,
          amountCents: v.amountCents ?? 0,
          categoryId: v.categoryId,
          paymentMethod: null,
          cardId: null,
          frequency: recurring,
          intervalUnit: recurring === 'weekly' ? ('week' as const) : recurring === 'yearly' ? ('year' as const) : ('month' as const),
          intervalCount: 1,
          startDate: v.date,
          endDate: null,
          maxOccurrences: null,
          notes: v.notes,
        };
        if (!f.validate(S.recurrenceCreate, input)) return;
        if (await submit('recurrences.create', input, { setErrors: f.setErrors, success: 'Receita recorrente criada.' })) onClose();
        return;
      }
      const input = {
        description: v.description,
        amountCents: v.amountCents ?? 0,
        date: v.date,
        categoryId: v.categoryId,
        received: v.received,
        receivedDate: v.received ? (v.date <= today ? v.date : today) : null,
        notes: v.notes,
        force: false,
      };
      if (!f.validate(S.incomeCreate, input)) return;
      if (await submit('incomes.create', input, { setErrors: f.setErrors, success: 'Receita cadastrada.' })) onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Editar receita' : 'Nova receita'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="income-form" loading={busy}>
            {editing ? 'Salvar alterações' : 'Cadastrar receita'}
          </Button>
        </>
      }
    >
      <form id="income-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {!editing && (
          <Segmented
            value={recurring}
            onChange={setRecurring}
            className="self-start"
            options={[
              { value: 'single', label: 'Única' },
              { value: 'monthly', label: 'Todo mês', icon: <Repeat /> },
              { value: 'weekly', label: 'Toda semana' },
              { value: 'yearly', label: 'Todo ano' },
            ]}
          />
        )}
        <Field label="Descrição" error={f.errors.description}>
          <TextInput autoFocus value={v.description} onChange={(e) => f.set('description', e.target.value)} placeholder="Ex.: Salário, freela, aluguel recebido" invalid={!!f.errors.description} maxLength={120} />
        </Field>
        <FormGrid>
          <Field label="Valor" error={f.errors.amountCents}>
            <MoneyInput value={v.amountCents} onChange={(c) => f.set('amountCents', c)} invalid={!!f.errors.amountCents} />
          </Field>
          <Field label={recurring === 'single' ? 'Data' : 'Primeiro recebimento'} error={f.errors.date || f.errors.startDate}>
            <DateInput value={v.date} onChange={(d) => f.set('date', d)} invalid={!!f.errors.date} />
          </Field>
        </FormGrid>
        <Field label="Categoria">
          <CategorySelect kind="income" value={v.categoryId} onChange={(c) => f.set('categoryId', c)} />
        </Field>
        {!editing && recurring === 'single' && (
          <Switch checked={v.received} onChange={(x) => f.set('received', x)} label="Já recebi" description="O valor entra no saldo atual." />
        )}
        <Field label="Observações" optional>
          <Textarea rows={2} value={v.notes} onChange={(e) => f.set('notes', e.target.value)} maxLength={1000} />
        </Field>
      </form>
    </Modal>
  );
}

// --- Recorrência -----------------------------------------------------------------------
type EndMode = 'never' | 'date' | 'count';

export function RecurrenceForm({ onClose, recurrence, kind }: BaseProps & { recurrence?: Recurrence; kind: 'income' | 'expense' }) {
  const { today } = useApp();
  const submit = useSubmit();
  const editing = !!recurrence;
  const [busy, setBusy] = useState(false);
  const f = useForm({
    description: recurrence?.description ?? '',
    amountCents: recurrence?.amountCents ?? (null as number | null),
    categoryId: recurrence?.categoryId ?? (null as number | null),
    paymentMethod: (recurrence?.paymentMethod ?? (kind === 'expense' ? 'bank_slip' : null)) as PaymentMethod | null,
    cardId: recurrence?.cardId ?? (null as number | null),
    frequency: (recurrence?.frequency ?? 'monthly') as Frequency,
    intervalUnit: (recurrence?.intervalUnit ?? 'month') as IntervalUnit,
    intervalCount: recurrence?.intervalCount ?? (1 as number | null),
    startDate: recurrence?.startDate ?? today,
    endMode: (recurrence?.endDate ? 'date' : recurrence?.maxOccurrences ? 'count' : 'never') as EndMode,
    endDate: recurrence?.endDate ?? addMonths(today, 12),
    maxOccurrences: recurrence?.maxOccurrences ?? (12 as number | null),
    applyFrom: today,
    notes: recurrence?.notes ?? '',
  });
  const v = f.values;
  const rule = frequencyToRule(v.frequency, { unit: v.intervalUnit, interval: v.intervalCount ?? 1 });
  const ruleText = v.startDate ? describeRule({ ...rule, startDate: v.startDate, endDate: null }) : '';

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const base = {
        kind,
        description: v.description,
        amountCents: v.amountCents ?? 0,
        categoryId: v.categoryId,
        paymentMethod: kind === 'expense' ? v.paymentMethod : null,
        cardId: kind === 'expense' && v.paymentMethod === 'credit_card' ? v.cardId : null,
        frequency: v.frequency,
        intervalUnit: rule.unit,
        intervalCount: rule.interval,
        startDate: v.startDate,
        endDate: v.endMode === 'date' ? v.endDate : null,
        maxOccurrences: v.endMode === 'count' ? v.maxOccurrences : null,
        notes: v.notes,
      };
      if (editing) {
        const input = { ...base, id: recurrence.id, applyFrom: v.applyFrom };
        if (!f.validate(S.recurrenceUpdate, input)) return;
        if (await submit('recurrences.update', input, { setErrors: f.setErrors, success: 'Alterações aplicadas aos próximos lançamentos.' })) onClose();
      } else {
        if (!f.validate(S.recurrenceCreate, base)) return;
        if (await submit('recurrences.create', base, { setErrors: f.setErrors, success: kind === 'expense' ? 'Despesa fixa criada.' : 'Receita recorrente criada.' })) onClose();
      }
    } finally {
      setBusy(false);
    }
  }

  const noun = kind === 'expense' ? 'despesa fixa' : 'receita recorrente';
  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      title={editing ? `Editar ${noun}` : kind === 'expense' ? 'Nova despesa fixa' : 'Nova receita recorrente'}
      description={kind === 'expense' ? 'Aluguel, internet, escola, assinaturas: contas que se repetem.' : 'Salário, pensão, aluguel recebido.'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="recurrence-form" loading={busy}>
            {editing ? 'Salvar alterações' : 'Criar'}
          </Button>
        </>
      }
    >
      <form id="recurrence-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Field label="Descrição" error={f.errors.description}>
          <TextInput autoFocus value={v.description} onChange={(e) => f.set('description', e.target.value)} invalid={!!f.errors.description} maxLength={120} placeholder={kind === 'expense' ? 'Ex.: Aluguel' : 'Ex.: Salário'} />
        </Field>
        <FormGrid>
          <Field label="Valor" error={f.errors.amountCents}>
            <MoneyInput value={v.amountCents} onChange={(c) => f.set('amountCents', c)} invalid={!!f.errors.amountCents} />
          </Field>
          <Field label="Categoria">
            <CategorySelect kind={kind} value={v.categoryId} onChange={(c) => f.set('categoryId', c)} />
          </Field>
        </FormGrid>
        <FormGrid>
          <Field label="Repetição">
            <Select value={v.frequency} onChange={(e) => f.set('frequency', e.target.value as Frequency)}>
              <option value="monthly">Mensal</option>
              <option value="weekly">Semanal</option>
              <option value="yearly">Anual</option>
              <option value="custom">Personalizada</option>
            </Select>
          </Field>
          <Field label={kind === 'expense' ? 'Primeiro vencimento' : 'Primeiro recebimento'} error={f.errors.startDate}>
            <DateInput value={v.startDate} onChange={(d) => f.set('startDate', d)} invalid={!!f.errors.startDate} />
          </Field>
        </FormGrid>
        {v.frequency === 'custom' && (
          <FormGrid>
            <Field label="A cada" error={f.errors.intervalCount}>
              <NumberInput value={v.intervalCount} onChange={(x) => f.set('intervalCount', x)} min={1} max={366} />
            </Field>
            <Field label="Unidade">
              <Select value={v.intervalUnit} onChange={(e) => f.set('intervalUnit', e.target.value as IntervalUnit)}>
                <option value="day">dia(s)</option>
                <option value="week">semana(s)</option>
                <option value="month">mês(es)</option>
                <option value="year">ano(s)</option>
              </Select>
            </Field>
          </FormGrid>
        )}
        {ruleText && (
          <p className="text-ink-2 -mt-1 flex items-center gap-2 text-[12.5px]">
            <Repeat className="text-brand size-3.5" /> {ruleText}
          </p>
        )}
        <FormGrid>
          <Field label="Termina">
            <Select value={v.endMode} onChange={(e) => f.set('endMode', e.target.value as EndMode)}>
              <option value="never">Sem data para terminar</option>
              <option value="date">Em uma data</option>
              <option value="count">Após um número de vezes</option>
            </Select>
          </Field>
          {v.endMode === 'date' && (
            <Field label="Última ocorrência até" error={f.errors.endDate}>
              <DateInput value={v.endDate} onChange={(d) => f.set('endDate', d)} invalid={!!f.errors.endDate} />
            </Field>
          )}
          {v.endMode === 'count' && (
            <Field label="Número de vezes" error={f.errors.maxOccurrences}>
              <NumberInput value={v.maxOccurrences} onChange={(x) => f.set('maxOccurrences', x)} min={1} max={10000} suffix="vezes" />
            </Field>
          )}
        </FormGrid>
        {kind === 'expense' && (
          <FormGrid>
            <Field label="Forma de pagamento">
              <PaymentSelect value={v.paymentMethod ?? 'bank_slip'} onChange={(m) => f.set('paymentMethod', m)} />
            </Field>
            {v.paymentMethod === 'credit_card' && (
              <Field label="Cartão" error={f.errors.cardId}>
                <CardSelect value={v.cardId} onChange={(c) => f.set('cardId', c)} invalid={!!f.errors.cardId} />
              </Field>
            )}
          </FormGrid>
        )}
        {editing && (
          <Field label="Aplicar alterações a partir de" hint="Lançamentos anteriores, já pagos ou editados individualmente não mudam." error={f.errors.applyFrom}>
            <DateInput value={v.applyFrom} onChange={(d) => f.set('applyFrom', d)} />
          </Field>
        )}
        {v.paymentMethod === 'credit_card' && kind === 'expense' && (
          <Note icon={<Info />}>Assinaturas no cartão entram em cada fatura automaticamente (uma compra por mês).</Note>
        )}
        <Field label="Observações" optional>
          <Textarea rows={2} value={v.notes} onChange={(e) => f.set('notes', e.target.value)} maxLength={1000} />
        </Field>
      </form>
    </Modal>
  );
}
