/**
 * Dívidas (parceladas ou com pagamentos livres) e metas financeiras.
 */
import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Ban, Check, CircleCheck, HandCoins, Landmark, Pencil, PiggyBank, Trash2 } from 'lucide-react';
import * as S from '@shared/schemas';
import { CATEGORY_COLORS, type PaymentMethod } from '@shared/constants';
import { formatBasisPoints, parsePercentToBasisPoints } from '@shared/money';
import { formatDateBR, addMonths } from '@shared/dates';
import type { Debt, Goal } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { brl } from '@/lib/format';
import { useApp } from '@/lib/app';
import { CATEGORY_ICON_MAP, CategoryIcon } from '@/lib/icons';
import { Modal, useConfirm } from '../ui/overlay';
import { Badge, Button, IconButton, Loading, Note } from '../ui/core';
import { DateInput, Field, FormGrid, MoneyInput, NumberInput, Segmented, Switch, TextInput, Textarea, useForm } from '../ui/form';
import { Amount, Meter, SettleBadge, settleState, SummaryRow } from '../ui/data';
import { CategorySelect, PaymentSelect, useSubmit } from './common';

// --- Dívida --------------------------------------------------------------------------------
export function DebtForm({ onClose, debt }: { onClose: () => void; debt?: Debt }) {
  const { today } = useApp();
  const submit = useSubmit();
  const [busy, setBusy] = useState(false);
  const f = useForm({
    creditor: debt?.creditor ?? '',
    description: debt?.description ?? '',
    mode: (debt?.mode ?? 'installments') as 'installments' | 'free',
    valueKind: 'installment' as 'installment' | 'total',
    totalCents: debt?.totalCents ?? (null as number | null),
    installmentCents: null as number | null,
    installments: 12 as number | null,
    rate: debt?.interestRateBp != null ? formatBasisPoints(debt.interestRateBp).replace('%', '').trim() : '',
    startDate: debt?.startDate ?? today,
    firstDueDate: addMonths(today, 1),
    paymentMethod: 'bank_slip' as PaymentMethod,
    categoryId: null as number | null,
    notes: debt?.notes ?? '',
    markPastPaid: true,
  });
  const v = f.values;
  const rateBp = v.rate.trim() ? parsePercentToBasisPoints(v.rate) : null;
  // Dívida antiga: quantas parcelas já venceram antes de hoje.
  const pastCount = useMemo(() => {
    if (debt || v.mode !== 'installments' || !v.installments || !v.firstDueDate) return 0;
    const day = Number(v.firstDueDate.slice(8, 10));
    let n = 0;
    while (n < v.installments && addMonths(v.firstDueDate, n, day) < today) n++;
    return n;
  }, [debt, v.mode, v.installments, v.firstDueDate, today]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (debt) {
        const input = {
          id: debt.id,
          creditor: v.creditor,
          description: v.description,
          totalCents: debt.mode === 'free' ? (v.totalCents ?? undefined) : undefined,
          interestRateBp: rateBp,
          notes: v.notes,
        };
        if (!f.validate(S.debtUpdate, input)) return;
        if (await submit('debts.update', input, { setErrors: f.setErrors, success: 'Dívida atualizada.' })) onClose();
        return;
      }
      const input = {
        creditor: v.creditor,
        description: v.description,
        totalCents: v.mode === 'free' || v.valueKind === 'total' ? (v.totalCents ?? undefined) : undefined,
        installmentCents: v.mode === 'installments' && v.valueKind === 'installment' ? (v.installmentCents ?? undefined) : undefined,
        installments: v.mode === 'installments' ? (v.installments ?? undefined) : undefined,
        interestRateBp: rateBp,
        startDate: v.startDate,
        firstDueDate: v.mode === 'installments' ? v.firstDueDate : undefined,
        mode: v.mode,
        paymentMethod: v.paymentMethod,
        categoryId: v.categoryId,
        notes: v.notes,
        markPastPaid: pastCount > 0 && v.markPastPaid,
      };
      if (!f.validate(S.debtCreate, input)) return;
      if (await submit('debts.create', input, { setErrors: f.setErrors, success: 'Dívida cadastrada.' })) onClose();
    } finally {
      setBusy(false);
    }
  }

  const total = v.mode === 'installments' && v.valueKind === 'installment' && v.installmentCents && v.installments ? v.installmentCents * v.installments : null;
  return (
    <Modal
      open
      onClose={onClose}
      title={debt ? 'Editar dívida' : 'Nova dívida'}
      description="Empréstimos, financiamentos, acordos ou valores devidos a alguém."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="debt-form" loading={busy}>
            {debt ? 'Salvar' : 'Cadastrar dívida'}
          </Button>
        </>
      }
    >
      <form id="debt-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {!debt && (
          <Segmented
            value={v.mode}
            onChange={(m) => f.set('mode', m)}
            className="self-start"
            options={[
              { value: 'installments', label: 'Com parcelas fixas' },
              { value: 'free', label: 'Pagamentos livres' },
            ]}
          />
        )}
        <FormGrid>
          <Field label="Credor" error={f.errors.creditor}>
            <TextInput autoFocus value={v.creditor} onChange={(e) => f.set('creditor', e.target.value)} placeholder="Ex.: Banco, financeira, pessoa" invalid={!!f.errors.creditor} maxLength={80} />
          </Field>
          <Field label="Descrição" error={f.errors.description}>
            <TextInput value={v.description} onChange={(e) => f.set('description', e.target.value)} placeholder="Ex.: Empréstimo pessoal" invalid={!!f.errors.description} maxLength={120} />
          </Field>
        </FormGrid>
        {!debt && v.mode === 'installments' && (
          <>
            <Segmented
              size="sm"
              value={v.valueKind}
              onChange={(k) => f.set('valueKind', k)}
              className="self-start"
              options={[
                { value: 'installment', label: 'Sei o valor da parcela' },
                { value: 'total', label: 'Sei o total' },
              ]}
            />
            <FormGrid cols={3}>
              {v.valueKind === 'installment' ? (
                <Field label="Valor da parcela" error={f.errors.installmentCents}>
                  <MoneyInput value={v.installmentCents} onChange={(c) => f.set('installmentCents', c)} invalid={!!f.errors.installmentCents} />
                </Field>
              ) : (
                <Field label="Valor total" error={f.errors.totalCents}>
                  <MoneyInput value={v.totalCents} onChange={(c) => f.set('totalCents', c)} invalid={!!f.errors.totalCents} />
                </Field>
              )}
              <Field label="Parcelas" error={f.errors.installments}>
                <NumberInput value={v.installments} onChange={(x) => f.set('installments', x)} min={1} max={480} />
              </Field>
              <Field label="1º vencimento" error={f.errors.firstDueDate}>
                <DateInput value={v.firstDueDate} onChange={(d) => f.set('firstDueDate', d)} />
              </Field>
            </FormGrid>
            {total && <p className="text-ink-2 -mt-1 text-[12.5px]">Total a pagar: {brl(total)}</p>}
            {pastCount > 0 && (
              <div className="bg-warn-soft/60 border-warn/25 rounded-xl border px-4 py-3">
                <Switch
                  checked={v.markPastPaid}
                  onChange={(x) => f.set('markPastPaid', x)}
                  label={pastCount === 1 ? 'Já paguei a parcela que venceu antes de hoje' : `Já paguei as ${pastCount} parcelas que venceram antes de hoje`}
                  description="Elas ficam marcadas como pagas na data de vencimento. Desligue se alguma ainda está em aberto."
                />
              </div>
            )}
            <FormGrid>
              <Field label="Forma de pagamento" error={f.errors.paymentMethod}>
                <PaymentSelect value={v.paymentMethod} onChange={(m) => f.set('paymentMethod', m)} includeCard={false} />
              </Field>
              <Field label="Categoria">
                <CategorySelect kind="expense" value={v.categoryId} onChange={(c) => f.set('categoryId', c)} allowEmpty />
              </Field>
            </FormGrid>
          </>
        )}
        {(v.mode === 'free' || debt?.mode === 'free') && (
          <Field label="Valor devido" error={f.errors.totalCents}>
            <MoneyInput value={v.totalCents} onChange={(c) => f.set('totalCents', c)} invalid={!!f.errors.totalCents} />
          </Field>
        )}
        <FormGrid>
          <Field label="Juros ao mês" optional hint="Apenas para referência (ex.: 2,5).">
            <TextInput value={v.rate} onChange={(e) => f.set('rate', e.target.value.replace(/[^\d,.]/g, ''))} placeholder="0,0" inputMode="decimal" />
          </Field>
          {!debt && (
            <Field label="Data de início">
              <DateInput value={v.startDate} onChange={(d) => f.set('startDate', d)} />
            </Field>
          )}
        </FormGrid>
        {!debt && v.mode === 'installments' && (
          <Note icon={<Landmark />}>As parcelas entram no planejamento e em Contas a pagar. Marque cada uma como paga quando pagar.</Note>
        )}
        <Field label="Observações" optional>
          <Textarea rows={2} value={v.notes} onChange={(e) => f.set('notes', e.target.value)} maxLength={1000} />
        </Field>
      </form>
    </Modal>
  );
}

export function DebtDetailModal({ id, onClose, onEdit }: { id: number; onClose: () => void; onEdit: (d: Debt) => void }) {
  const { today } = useApp();
  const { data: d, isLoading } = useApi('debts.get', { id });
  const confirm = useConfirm();
  const [paying, setPaying] = useState(false);
  const payInst = useAction('plans.payInstallment', { success: 'Parcela paga.' });
  const unpayInst = useAction('plans.unpayInstallment', { success: 'Pagamento desfeito.' });
  const delPay = useAction('debts.deletePayment', { success: 'Pagamento excluído.' });
  const cancel = useAction('debts.cancel', { success: 'Dívida cancelada.' });
  const del = useAction('debts.delete', { success: 'Dívida excluída.', onSuccess: onClose });

  if (isLoading || !d) {
    return (
      <Modal open onClose={onClose} title="Dívida" size="lg">
        <Loading />
      </Modal>
    );
  }
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={`${d.creditor} · ${d.description}`}
      leading={
        <span className="bg-danger-soft text-danger flex size-10 items-center justify-center rounded-xl">
          <Landmark className="size-5" />
        </span>
      }
      description={
        <span className="flex items-center gap-2">
          Desde {formatDateBR(d.startDate)}
          {d.interestRateBp != null && ` · juros de ${formatBasisPoints(d.interestRateBp)} ao mês`}
          <DebtStatusBadge status={d.status} />
        </span>
      }
      footer={
        <>
          <Button
            variant="ghost"
            className="text-danger! mr-auto"
            icon={<Trash2 />}
            onClick={async () => {
              if (await confirm({ title: 'Excluir dívida?', message: 'Só é possível excluir dívidas sem pagamentos registrados.', confirmLabel: 'Excluir', danger: true })) del.mutate({ id: d.id });
            }}
          >
            Excluir
          </Button>
          <Button variant="secondary" icon={<Pencil />} onClick={() => onEdit(d)}>
            Editar
          </Button>
          {d.status === 'active' && (
            <Button
              variant="secondary"
              icon={<Ban />}
              onClick={async () => {
                if (
                  await confirm({
                    title: 'Cancelar dívida?',
                    message: 'Use quando a dívida foi renegociada ou perdoada. Parcelas pendentes deixam de aparecer no planejamento; pagamentos feitos são mantidos.',
                    confirmLabel: 'Cancelar dívida',
                    danger: true,
                  })
                )
                  cancel.mutate({ id: d.id });
              }}
            >
              Cancelar dívida
            </Button>
          )}
          {d.status === 'active' && d.mode === 'free' && (
            <Button icon={<HandCoins />} onClick={() => setPaying(true)}>
              Registrar pagamento
            </Button>
          )}
        </>
      }
    >
      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-subtle border-line rounded-xl border px-4 py-3">
          <div className="text-ink-3 text-[11.5px] font-semibold">Valor total</div>
          <div className="num mt-1 text-[18px] font-bold">{brl(d.totalCents)}</div>
        </div>
        <div className="bg-subtle border-line rounded-xl border px-4 py-3">
          <div className="text-ink-3 text-[11.5px] font-semibold">Pago</div>
          <div className="num text-pos mt-1 text-[18px] font-bold">{brl(d.paidCents)}</div>
        </div>
        <div className="bg-subtle border-line rounded-xl border px-4 py-3">
          <div className="text-ink-3 text-[11.5px] font-semibold">Saldo devedor</div>
          <div className="num mt-1 text-[18px] font-bold">{brl(d.remainingCents)}</div>
        </div>
      </div>
      <Meter value={d.progress} className="mb-5" label="Quanto já foi pago" />
      {d.mode === 'installments' ? (
        <div className="border-line max-h-[340px] overflow-y-auto rounded-xl border">
          <table className="table-base text-[13px]">
            <thead>
              <tr>
                <th>Parcela</th>
                <th>Vencimento</th>
                <th className="text-right">Valor</th>
                <th>Situação</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {d.installments.map((i) => (
                <tr key={i.id} className={clsx(i.status === 'cancelled' && 'opacity-50')}>
                  <td className="num">
                    {i.number}/{d.installmentsCount}
                  </td>
                  <td className="num">{formatDateBR(i.dueDate)}</td>
                  <td className="text-right">
                    <Amount cents={i.effectiveCents} className="font-semibold" />
                  </td>
                  <td>
                    <SettleBadge state={settleState(i.status, i.dueDate, today)} />
                  </td>
                  <td className="text-right">
                    {i.status === 'pending' && (
                      <Button size="sm" variant="soft" icon={<CircleCheck />} onClick={() => payInst.mutate({ installmentId: i.id, date: today })}>
                        Pagar
                      </Button>
                    )}
                    {i.status === 'paid' && (
                      <Button size="sm" variant="ghost" onClick={() => unpayInst.mutate({ installmentId: i.id })}>
                        Desfazer
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : d.payments.length === 0 ? (
        <p className="text-ink-3 py-6 text-center text-[13px]">Nenhum pagamento registrado ainda.</p>
      ) : (
        <div className="border-line rounded-xl border">
          {d.payments.map((p) => (
            <div key={p.id} className="border-line flex items-center gap-3 border-b px-4 py-2.5 text-[13px] last:border-0">
              <CircleCheck className="text-pos size-4" />
              <span className="num flex-1">
                {formatDateBR(p.date)}
                {p.notes ? ` · ${p.notes}` : ''}
              </span>
              <Amount cents={p.amountCents} className="font-semibold" />
              <IconButton label="Excluir pagamento" tone="danger" onClick={() => delPay.mutate({ paymentId: p.id })}>
                <Trash2 />
              </IconButton>
            </div>
          ))}
        </div>
      )}
      {paying && <DebtPayModal debt={d} onClose={() => setPaying(false)} />}
    </Modal>
  );
}

function DebtPayModal({ debt, onClose }: { debt: Debt; onClose: () => void }) {
  const { today } = useApp();
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState(today);
  const [notes, setNotes] = useState('');
  const pay = useAction('debts.pay', { success: 'Pagamento registrado.', onSuccess: onClose });
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Registrar pagamento"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={pay.isPending} disabled={!amount} onClick={() => pay.mutate({ debtId: debt.id, amountCents: amount ?? 0, date, notes })}>
            Registrar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryRow label="Saldo devedor" value={brl(debt.remainingCents)} />
        <Field label="Valor pago">
          <MoneyInput value={amount} onChange={setAmount} autoFocus />
        </Field>
        <Field label="Data">
          <DateInput value={date} onChange={setDate} />
        </Field>
        <Field label="Observação" optional>
          <TextInput value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={200} />
        </Field>
      </div>
    </Modal>
  );
}

export function DebtStatusBadge({ status }: { status: Debt['status'] }) {
  if (status === 'paid') return <Badge tone="ok">Quitada</Badge>;
  if (status === 'cancelled') return <Badge tone="muted">Cancelada</Badge>;
  return <Badge tone="info">Em aberto</Badge>;
}

// --- Metas ---------------------------------------------------------------------------------
const GOAL_ICONS = ['piggy-bank', 'target', 'plane', 'home', 'car', 'graduation-cap', 'umbrella', 'gift', 'laptop', 'heart-pulse', 'baby', 'sparkles'];

export function GoalForm({ onClose, goal }: { onClose: () => void; goal?: Goal }) {
  const submit = useSubmit();
  const [busy, setBusy] = useState(false);
  const f = useForm({
    name: goal?.name ?? '',
    targetCents: goal?.targetCents ?? (null as number | null),
    hasDate: !!goal?.targetDate,
    targetDate: goal?.targetDate ?? '',
    color: goal?.color ?? '#0ea371',
    icon: goal?.icon ?? 'piggy-bank',
    notes: goal?.notes ?? '',
  });
  const v = f.values;
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const base = { name: v.name, targetCents: v.targetCents ?? 0, targetDate: v.hasDate && v.targetDate ? v.targetDate : null, color: v.color, icon: v.icon, notes: v.notes };
    setBusy(true);
    try {
      if (goal) {
        const input = { ...base, id: goal.id, archived: goal.archived };
        if (!f.validate(S.goalUpdate, input)) return;
        if (await submit('goals.update', input, { setErrors: f.setErrors, success: 'Meta atualizada.' })) onClose();
      } else {
        if (!f.validate(S.goalCreate, base)) return;
        if (await submit('goals.create', base, { setErrors: f.setErrors, success: 'Meta criada.' })) onClose();
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      open
      onClose={onClose}
      title={goal ? 'Editar meta' : 'Nova meta'}
      description="Reserva de emergência, viagem, troca de carro… acompanhe quanto já guardou."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="goal-form" loading={busy}>
            {goal ? 'Salvar' : 'Criar meta'}
          </Button>
        </>
      }
    >
      <form id="goal-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Field label="Nome da meta" error={f.errors.name}>
          <TextInput autoFocus value={v.name} onChange={(e) => f.set('name', e.target.value)} placeholder="Ex.: Reserva de emergência" invalid={!!f.errors.name} maxLength={80} />
        </Field>
        <FormGrid>
          <Field label="Valor que quero juntar" error={f.errors.targetCents}>
            <MoneyInput value={v.targetCents} onChange={(c) => f.set('targetCents', c)} invalid={!!f.errors.targetCents} />
          </Field>
          <Field label="Data desejada" optional error={f.errors.targetDate}>
            <DateInput value={v.targetDate} onChange={(d) => (f.set('targetDate', d), f.set('hasDate', !!d))} />
          </Field>
        </FormGrid>
        <Field label="Ícone e cor">
          <div className="flex flex-wrap gap-1.5">
            {GOAL_ICONS.filter((i) => CATEGORY_ICON_MAP[i]).map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => f.set('icon', i)}
                className={clsx('border-line flex size-9 items-center justify-center rounded-lg border', v.icon === i ? 'border-brand bg-brand-soft text-brand' : 'text-ink-3 hover:bg-hover')}
                aria-label={`Ícone ${i}`}
              >
                <CategoryIcon name={i} className="size-4" />
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CATEGORY_COLORS.slice(0, 12).map((c) => (
              <button key={c} type="button" onClick={() => f.set('color', c)} className="flex size-7 items-center justify-center rounded-full" style={{ background: c }} aria-label={`Cor ${c}`}>
                {v.color === c && <Check className="size-3.5 text-white" />}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Observações" optional>
          <Textarea rows={2} value={v.notes} onChange={(e) => f.set('notes', e.target.value)} maxLength={1000} />
        </Field>
      </form>
    </Modal>
  );
}

export function ContributeModal({ goal: initial, onClose }: { goal: Goal; onClose: () => void }) {
  const { today } = useApp();
  const { data: goals } = useApi('goals.list');
  const goal = goals?.find((g) => g.id === initial.id) ?? initial;
  const [kind, setKind] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState<number | null>(goal.monthlyNeededCents || null);
  const [date, setDate] = useState(today);
  const act = useAction('goals.contribute', { success: kind === 'in' ? 'Valor guardado na meta.' : 'Retirada registrada.', onSuccess: onClose });
  const del = useAction('goals.deleteContribution', { success: 'Movimento excluído.' });
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={goal.name}
      leading={
        <span className="flex size-10 items-center justify-center rounded-xl" style={{ background: `color-mix(in srgb, ${goal.color} 16%, transparent)`, color: goal.color }}>
          <PiggyBank className="size-5" />
        </span>
      }
      description={`${brl(goal.savedCents)} de ${brl(goal.targetCents)}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Fechar
          </Button>
          <Button loading={act.isPending} disabled={!amount} onClick={() => act.mutate({ goalId: goal.id, amountCents: kind === 'in' ? (amount ?? 0) : -(amount ?? 0), date, notes: null })}>
            {kind === 'in' ? 'Guardar' : 'Retirar'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Segmented
          value={kind}
          onChange={setKind}
          className="self-start"
          options={[
            { value: 'in', label: 'Guardar dinheiro' },
            { value: 'out', label: 'Retirar' },
          ]}
        />
        <FormGrid>
          <Field label="Valor">
            <MoneyInput value={amount} onChange={setAmount} autoFocus />
          </Field>
          <Field label="Data">
            <DateInput value={date} onChange={setDate} />
          </Field>
        </FormGrid>
        <Note icon={<PiggyBank />}>A meta registra quanto você separou. Ela não altera o saldo da conta: é um controle do dinheiro reservado.</Note>
        {goal.contributions.length > 0 && (
          <div>
            <div className="text-ink-2 mb-1.5 text-[12.5px] font-semibold">Movimentos</div>
            <div className="border-line max-h-[180px] overflow-y-auto rounded-xl border">
              {goal.contributions.map((c) => (
                <div key={c.id} className="border-line flex items-center gap-2 border-b px-3 py-2 text-[13px] last:border-0">
                  <span className="num text-ink-3 flex-1">{formatDateBR(c.date)}</span>
                  <Amount cents={c.amountCents} tone="auto" signed className="font-semibold" />
                  <IconButton label="Excluir movimento" tone="danger" onClick={() => del.mutate({ id: c.id })}>
                    <Trash2 />
                  </IconButton>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
