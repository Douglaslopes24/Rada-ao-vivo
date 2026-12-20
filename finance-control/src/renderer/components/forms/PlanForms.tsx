/**
 * Parcelamentos: cadastro com prévia das parcelas e tela de detalhes (pagar, antecipar,
 * quitar, cancelar parcelas futuras).
 */
import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { Ban, CircleCheck, CreditCard, FastForward, Layers, Pencil, Trash2, Undo2, Zap } from 'lucide-react';
import * as S from '@shared/schemas';
import type { PaymentMethod } from '@shared/constants';
import type { InstallmentRow, PlanDetail, SchedulePreview } from '@shared/types';
import { formatDateBR, formatMonthShort, parseISO } from '@shared/dates';
import { api, useAction, useApi } from '@/lib/api';
import { brl, capitalize, formatMonthLong } from '@/lib/format';
import { useApp } from '@/lib/app';
import { Modal, useConfirm } from '../ui/overlay';
import { Badge, Button, IconButton, Loading, Note } from '../ui/core';
import { Checkbox, DateInput, Field, FormGrid, MoneyInput, NumberInput, Segmented, Switch, TextInput, Textarea, useForm } from '../ui/form';
import { Amount, Meter, SettleBadge, settleState, SummaryRow } from '../ui/data';
import { CardSelect, CategorySelect, PaymentSelect, useSubmit } from './common';
import { CategoryBadge } from '@/lib/icons';

// --- Cadastro ----------------------------------------------------------------------------
export function PlanForm({ onClose, card, cardId }: { onClose: () => void; card?: boolean; cardId?: number }) {
  const { today } = useApp();
  const submit = useSubmit();
  const [busy, setBusy] = useState(false);
  const f = useForm({
    description: '',
    mode: 'total' as 'total' | 'installment',
    totalCents: null as number | null,
    installmentCents: null as number | null,
    installments: (card ? 1 : 10) as number | null,
    purchaseDate: today,
    firstDueDate: today,
    dueDayTouched: false,
    categoryId: null as number | null,
    paymentMethod: (card ? 'credit_card' : 'bank_slip') as PaymentMethod,
    cardId: cardId ?? (null as number | null),
    notes: '',
    markPastPaid: true,
  });
  const v = f.values;
  const isCard = v.paymentMethod === 'credit_card';

  const input = useMemo(
    () => ({
      description: v.description || 'Prévia',
      mode: v.mode,
      totalCents: v.mode === 'total' ? (v.totalCents ?? undefined) : undefined,
      installmentCents: v.mode === 'installment' ? (v.installmentCents ?? undefined) : undefined,
      installments: v.installments ?? 0,
      purchaseDate: v.purchaseDate,
      firstDueDate: isCard ? undefined : v.firstDueDate,
      dueDay: isCard || !v.firstDueDate ? undefined : parseISO(v.firstDueDate).d,
      categoryId: v.categoryId,
      paymentMethod: v.paymentMethod,
      cardId: isCard ? v.cardId : null,
      notes: v.notes,
      force: false,
    }),
    [v, isCard],
  );

  // Prévia ao vivo (calculada pelo mesmo código que grava).
  const [preview, setPreview] = useState<SchedulePreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  useEffect(() => {
    const ok = S.planCreate.safeParse(input);
    if (!ok.success) {
      setPreview(null);
      setPreviewError(null);
      return;
    }
    let alive = true;
    const t = setTimeout(() => {
      api('plans.preview', input)
        .then((p) => alive && (setPreview(p), setPreviewError(null)))
        .catch((e: Error) => alive && (setPreview(null), setPreviewError(e.message)));
    }, 180);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [input]);

  // Compra antiga: parcelas (ou faturas) que já venceram.
  const pastCount = preview?.items.filter((i) => i.dueDate < today).length ?? 0;
  const markPast = pastCount > 0 && v.markPastPaid;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = { ...input, description: v.description, markPastPaid: markPast };
    if (!f.validate(S.planCreate, data)) return;
    setBusy(true);
    try {
      const out = await submit('plans.create', data, {
        setErrors: f.setErrors,
        success: isCard ? 'Compra lançada no cartão.' : `Parcelamento criado com ${v.installments} parcelas.`,
      });
      if (out) onClose();
    } finally {
      setBusy(false);
    }
  }

  const n = v.installments ?? 0;
  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={card ? 'Nova compra no cartão' : 'Novo parcelamento'}
      description="Informe o valor total e a quantidade de parcelas: as parcelas futuras são criadas automaticamente."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="plan-form" loading={busy} disabled={!preview}>
            {isCard ? 'Lançar compra' : 'Criar parcelamento'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-[1fr_360px] gap-6">
        <form id="plan-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <Field label="Descrição" error={f.errors.description}>
            <TextInput autoFocus value={v.description} onChange={(e) => f.set('description', e.target.value)} placeholder="Ex.: Geladeira, notebook, curso" invalid={!!f.errors.description} maxLength={120} />
          </Field>
          <FormGrid>
            <Field label="Forma de pagamento">
              <PaymentSelect value={v.paymentMethod} onChange={(m) => f.set('paymentMethod', m)} />
            </Field>
            {isCard ? (
              <Field label="Cartão" error={f.errors.cardId}>
                <CardSelect value={v.cardId} onChange={(c) => f.set('cardId', c)} invalid={!!f.errors.cardId} />
              </Field>
            ) : (
              <Field label="Categoria">
                <CategorySelect kind="expense" value={v.categoryId} onChange={(c) => f.set('categoryId', c)} />
              </Field>
            )}
          </FormGrid>
          <Segmented
            size="sm"
            value={v.mode}
            onChange={(m) => f.set('mode', m)}
            className="self-start"
            options={[
              { value: 'total', label: 'Sei o valor total' },
              { value: 'installment', label: 'Sei o valor da parcela' },
            ]}
          />
          <FormGrid>
            {v.mode === 'total' ? (
              <Field label="Valor total" error={f.errors.totalCents}>
                <MoneyInput value={v.totalCents} onChange={(c) => f.set('totalCents', c)} invalid={!!f.errors.totalCents} />
              </Field>
            ) : (
              <Field label="Valor de cada parcela" error={f.errors.installmentCents}>
                <MoneyInput value={v.installmentCents} onChange={(c) => f.set('installmentCents', c)} invalid={!!f.errors.installmentCents} />
              </Field>
            )}
            <Field label="Quantidade de parcelas" error={f.errors.installments}>
              <NumberInput value={v.installments} onChange={(x) => f.set('installments', x)} min={1} max={480} suffix={n === 1 ? 'à vista' : 'parcelas'} invalid={!!f.errors.installments} />
            </Field>
          </FormGrid>
          <FormGrid>
            <Field label="Data da compra" error={f.errors.purchaseDate}>
              <DateInput
                value={v.purchaseDate}
                onChange={(d) => {
                  f.set('purchaseDate', d);
                  if (!v.dueDayTouched && d > v.firstDueDate) f.set('firstDueDate', d);
                }}
              />
            </Field>
            {!isCard && (
              <Field label="Primeiro vencimento" error={f.errors.firstDueDate} hint={v.firstDueDate ? `As demais vencem todo dia ${parseISO(v.firstDueDate).d}.` : undefined}>
                <DateInput
                  value={v.firstDueDate}
                  onChange={(d) => {
                    f.set('firstDueDate', d);
                    f.set('dueDayTouched', true);
                  }}
                  invalid={!!f.errors.firstDueDate}
                />
              </Field>
            )}
          </FormGrid>
          {isCard && (
            <Field label="Categoria">
              <CategorySelect kind="expense" value={v.categoryId} onChange={(c) => f.set('categoryId', c)} />
            </Field>
          )}
          {pastCount > 0 && (
            <div className="bg-warn-soft/60 border-warn/25 rounded-xl border px-4 py-3">
              <Switch
                checked={v.markPastPaid}
                onChange={(x) => f.set('markPastPaid', x)}
                label={pastCount === 1 ? 'Já paguei a parcela que venceu antes de hoje' : `Já paguei as ${pastCount} parcelas que venceram antes de hoje`}
                description={
                  isCard
                    ? 'A parte desta compra nas faturas já vencidas fica registrada como paga.'
                    : 'Elas ficam marcadas como pagas na data de vencimento. Desligue se alguma ainda está em aberto.'
                }
              />
            </div>
          )}
          <Field label="Observações" optional>
            <Textarea rows={2} value={v.notes} onChange={(e) => f.set('notes', e.target.value)} maxLength={1000} />
          </Field>
        </form>
        <PreviewPanel preview={preview} error={previewError} isCard={isCard} paidBefore={markPast ? today : null} />
      </div>
    </Modal>
  );
}

function PreviewPanel({ preview, error, isCard, paidBefore }: { preview: SchedulePreview | null; error: string | null; isCard: boolean; paidBefore: string | null }) {
  const items = preview?.items ?? [];
  const distinct = new Set(items.map((i) => i.amountCents));
  return (
    <aside className="bg-subtle border-line flex max-h-[520px] flex-col rounded-2xl border">
      <div className="border-line border-b px-4 py-3">
        <div className="eyebrow">Prévia das parcelas</div>
        {preview ? (
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-[20px] font-bold tracking-tight">{brl(preview.totalCents)}</span>
            <span className="text-ink-3 text-[12.5px]">{items.length === 1 ? 'à vista' : `${items.length} parcelas`}</span>
          </div>
        ) : (
          <p className="text-ink-3 mt-1.5 text-[12.5px]">{error ?? 'Preencha valor, parcelas e datas para ver o cronograma.'}</p>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1.5">
        {items.map((it) => (
          <div key={it.number} className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-[13px]">
            <span className="text-ink-3 num w-12 text-[12px]">
              {it.number}/{items.length}
            </span>
            <span className="num text-ink-2 flex-1">
              {isCard && it.invoiceMonth ? `Fatura ${formatMonthShort(it.invoiceMonth)} · ${formatDateBR(it.dueDate).slice(0, 5)}` : formatDateBR(it.dueDate)}
            </span>
            {paidBefore && it.dueDate < paidBefore && <Badge tone="ok">Paga</Badge>}
            <span className="num font-semibold">{brl(it.amountCents)}</span>
          </div>
        ))}
      </div>
      {preview && distinct.size > 1 && (
        <div className="border-line text-ink-3 border-t px-4 py-2.5 text-[12px] leading-snug">
          A soma das parcelas é exatamente {brl(preview.totalCents)}: a diferença de centavos foi ajustada conforme a regra das Configurações.
        </div>
      )}
      {preview && isCard && items[0]?.invoiceMonth && (
        <div className="border-line text-ink-3 flex items-center gap-2 border-t px-4 py-2.5 text-[12px]">
          <CreditCard className="size-3.5" /> Primeira parcela na fatura de {formatMonthLong(items[0].invoiceMonth)}.
        </div>
      )}
    </aside>
  );
}

// --- Detalhes ----------------------------------------------------------------------------
export function PlanDetailModal({ id, onClose }: { id: number; onClose: () => void }) {
  const { today } = useApp();
  const { data: plan, isLoading } = useApi('plans.get', { id });
  const confirm = useConfirm();
  const [selected, setSelected] = useState<number[]>([]);
  const [action, setAction] = useState<null | 'anticipate' | 'settle' | 'edit'>(null);
  const pay = useAction('plans.payInstallment', { success: 'Parcela marcada como paga.' });
  const unpay = useAction('plans.unpayInstallment', { success: 'Pagamento desfeito.' });
  const cancelFuture = useAction('plans.cancelFuture', { success: 'Parcelas futuras canceladas.' });
  const del = useAction('plans.delete', { success: 'Parcelamento excluído.', onSuccess: onClose });

  if (isLoading || !plan) {
    return (
      <Modal open onClose={onClose} title="Parcelamento" size="xl">
        <Loading />
      </Modal>
    );
  }
  const isCard = !!plan.cardId;
  const selectable = plan.installments.filter((i) => i.canAnticipate);
  const toggle = (iid: number) => setSelected((s) => (s.includes(iid) ? s.filter((x) => x !== iid) : [...s, iid]));
  const firstPending = plan.installments.find((i) => i.status === 'pending' && i.canCancel);
  const active = plan.status === 'active';

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={plan.description}
      leading={<CategoryBadge icon={plan.categoryIcon ?? 'tag'} color={plan.categoryColor} size={38} />}
      description={
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {isCard ? (
            <span className="inline-flex items-center gap-1">
              <CreditCard className="size-3.5" /> {plan.cardName}
            </span>
          ) : (
            <span>{plan.categoryName ?? 'Sem categoria'}</span>
          )}
          <span>· compra em {formatDateBR(plan.purchaseDate)}</span>
          {plan.debtId && <Badge tone="info">Dívida</Badge>}
        </span>
      }
      footer={
        <>
          <Button
            variant="ghost"
            className="text-danger! mr-auto"
            icon={<Trash2 />}
            onClick={async () => {
              const ok = await confirm({
                title: 'Excluir parcelamento?',
                message: plan.paidCount > 0 ? 'Há parcelas pagas: o sistema vai recusar. Prefira "Cancelar parcelas futuras".' : 'Todas as parcelas serão removidas do planejamento.',
                confirmLabel: 'Excluir',
                danger: true,
              });
              if (ok) del.mutate({ id: plan.id });
            }}
          >
            Excluir
          </Button>
          <Button variant="secondary" icon={<Pencil />} onClick={() => setAction('edit')}>
            Editar
          </Button>
          {active && firstPending && (
            <Button
              variant="secondary"
              icon={<Ban />}
              onClick={async () => {
                const ok = await confirm({
                  title: `Cancelar parcelas a partir da ${firstPending.number}ª?`,
                  message: 'As parcelas pendentes deixam de aparecer no planejamento e (no cartão) liberam o limite. As já pagas são mantidas.',
                  confirmLabel: 'Cancelar parcelas futuras',
                  danger: true,
                });
                if (ok) cancelFuture.mutate({ planId: plan.id, fromNumber: firstPending.number });
              }}
            >
              Cancelar futuras
            </Button>
          )}
          {active && plan.pendingCount > 0 && (
            <Button icon={<Zap />} onClick={() => setAction('settle')}>
              Quitar tudo
            </Button>
          )}
        </>
      }
    >
      <div className="mb-5 grid grid-cols-4 gap-3">
        <MiniStat label="Valor total" value={brl(plan.totalCents)} />
        <MiniStat label="Pago" value={brl(plan.paidCents)} detail={`${plan.paidCount} de ${plan.installmentsCount} parcelas`} />
        <MiniStat label="Restante" value={brl(plan.pendingCents)} detail={`${plan.pendingCount} parcela(s)`} />
        <MiniStat label="Próximo vencimento" value={plan.nextDueDate ? formatDateBR(plan.nextDueDate) : '—'} detail={plan.nextAmountCents ? brl(plan.nextAmountCents) : undefined} />
      </div>
      <Meter value={plan.progress} className="mb-5" label="Progresso de pagamento" />

      {selectable.length > 0 && active && (
        <div className="mb-3 flex items-center gap-3">
          <p className="text-ink-3 flex-1 text-[12.5px]">
            {isCard
              ? 'Selecione parcelas futuras para antecipar: elas vão para a fatura aberta.'
              : 'Selecione parcelas para antecipar (pagar hoje, com desconto opcional).'}
          </p>
          <Button size="sm" variant="soft" icon={<FastForward />} disabled={selected.length === 0} onClick={() => setAction('anticipate')}>
            Antecipar {selected.length > 0 ? `(${selected.length})` : ''}
          </Button>
        </div>
      )}

      <div className="border-line overflow-hidden rounded-xl border">
        <table className="table-base text-[13px]">
          <thead>
            <tr>
              <th className="w-10" />
              <th>Parcela</th>
              <th>{isCard ? 'Fatura' : 'Vencimento'}</th>
              <th className="text-right">Valor</th>
              <th>Situação</th>
              <th className="w-24" />
            </tr>
          </thead>
          <tbody>
            {plan.installments.map((i) => (
              <InstallmentLine
                key={i.id}
                inst={i}
                count={plan.installmentsCount}
                today={today}
                isCard={isCard}
                checked={selected.includes(i.id)}
                onToggle={() => toggle(i.id)}
                onPay={() => pay.mutate({ installmentId: i.id, date: today })}
                onUnpay={() => unpay.mutate({ installmentId: i.id })}
              />
            ))}
          </tbody>
        </table>
      </div>
      {plan.discountCents > 0 && (
        <p className="text-ink-3 mt-3 text-[12.5px]">
          Descontos obtidos em antecipações: <strong className="text-pos">{brl(plan.discountCents)}</strong>
        </p>
      )}
      {action === 'anticipate' && (
        <AnticipateModal plan={plan} ids={selected} onClose={() => setAction(null)} onDone={() => setSelected([])} />
      )}
      {action === 'settle' && <SettleModal plan={plan} onClose={() => setAction(null)} />}
      {action === 'edit' && <EditPlanModal plan={plan} onClose={() => setAction(null)} />}
    </Modal>
  );
}

function MiniStat({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="bg-subtle border-line rounded-xl border px-3.5 py-3">
      <div className="text-ink-3 text-[11.5px] font-semibold">{label}</div>
      <div className="num mt-1 text-[16px] font-bold">{value}</div>
      {detail && <div className="text-ink-3 mt-0.5 text-[11.5px]">{detail}</div>}
    </div>
  );
}

function InstallmentLine({
  inst: i,
  count,
  today,
  isCard,
  checked,
  onToggle,
  onPay,
  onUnpay,
}: {
  inst: InstallmentRow;
  count: number;
  today: string;
  isCard: boolean;
  checked: boolean;
  onToggle: () => void;
  onPay: () => void;
  onUnpay: () => void;
}) {
  const state = settleState(i.status, i.dueDate, today);
  return (
    <tr className={clsx(i.status === 'cancelled' && 'opacity-50')}>
      <td>{i.canAnticipate && <Checkbox checked={checked} onChange={onToggle} label={<span className="sr-only">Selecionar parcela {i.number}</span>} />}</td>
      <td className="num font-medium">
        {i.number}/{count}
        {i.anticipated && (
          <Badge tone="info" className="ml-2">
            Antecipada
          </Badge>
        )}
      </td>
      <td className="num text-ink-2">
        {isCard && i.invoiceMonth ? `${capitalize(formatMonthLong(i.invoiceMonth))} · vence ${formatDateBR(i.dueDate).slice(0, 5)}` : formatDateBR(i.dueDate)}
      </td>
      <td className="text-right">
        <Amount cents={i.status === 'paid' ? (i.paidCents ?? i.effectiveCents) : i.effectiveCents} className="font-semibold" />
        {i.discountCents > 0 && <div className="text-pos text-[11px]">desconto {brl(i.discountCents)}</div>}
      </td>
      <td>
        {isCard && i.status === 'pending' ? (
          <Badge tone={i.invoiceStatus === 'overdue' ? 'danger' : 'neutral'}>{i.invoiceStatus === 'open' ? 'Fatura aberta' : i.invoiceStatus === 'closed' ? 'Fatura fechada' : i.invoiceStatus === 'overdue' ? 'Fatura vencida' : 'Fatura futura'}</Badge>
        ) : (
          <SettleBadge state={state} />
        )}
        {i.paidDate && <div className="text-ink-3 mt-0.5 text-[11px]">em {formatDateBR(i.paidDate)}</div>}
      </td>
      <td className="text-right">
        {i.canPay && i.status === 'pending' && (
          <Button size="sm" variant="soft" icon={<CircleCheck />} onClick={onPay}>
            Pagar
          </Button>
        )}
        {!isCard && i.status === 'paid' && (
          <IconButton label="Desfazer pagamento" onClick={onUnpay}>
            <Undo2 />
          </IconButton>
        )}
      </td>
    </tr>
  );
}

function AnticipateModal({ plan, ids, onClose, onDone }: { plan: PlanDetail; ids: number[]; onClose: () => void; onDone: () => void }) {
  const { today } = useApp();
  const [discount, setDiscount] = useState<number | null>(null);
  const [date, setDate] = useState(today);
  const chosen = plan.installments.filter((i) => ids.includes(i.id));
  const total = chosen.reduce((s, i) => s + i.effectiveCents, 0);
  const act = useAction('plans.anticipate', {
    success: plan.cardId ? 'Parcelas antecipadas para a fatura aberta.' : 'Parcelas antecipadas e pagas.',
    onSuccess: () => {
      onDone();
      onClose();
    },
  });
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={`Antecipar ${chosen.length} parcela(s)`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={act.isPending} onClick={() => act.mutate({ planId: plan.id, installmentIds: ids, date, discountCents: discount ?? 0 })}>
            Confirmar antecipação
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryRow label="Valor das parcelas" value={brl(total)} />
        <Field label="Desconto obtido" hint="Deixe em branco se não houve desconto." optional>
          <MoneyInput value={discount} onChange={setDiscount} />
        </Field>
        {!plan.cardId && (
          <Field label="Data do pagamento">
            <DateInput value={date} onChange={setDate} />
          </Field>
        )}
        <SummaryRow label="Total a pagar" value={brl(total - (discount ?? 0))} strong />
        {plan.cardId && <Note icon={<CreditCard />}>No cartão, as parcelas antecipadas passam a compor a fatura aberta.</Note>}
      </div>
    </Modal>
  );
}

function SettleModal({ plan, onClose }: { plan: PlanDetail; onClose: () => void }) {
  const { today } = useApp();
  const [discount, setDiscount] = useState<number | null>(null);
  const [date, setDate] = useState(today);
  const act = useAction('plans.settle', { success: 'Parcelamento quitado.', onSuccess: onClose });
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Quitar parcelamento"
      description="Todas as parcelas pendentes serão pagas de uma vez."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={act.isPending} onClick={() => act.mutate({ planId: plan.id, date, discountCents: discount ?? 0 })}>
            Quitar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <SummaryRow label="Saldo devedor" value={brl(plan.pendingCents)} />
        <Field label="Desconto pela quitação" optional>
          <MoneyInput value={discount} onChange={setDiscount} />
        </Field>
        {!plan.cardId && (
          <Field label="Data do pagamento">
            <DateInput value={date} onChange={setDate} />
          </Field>
        )}
        <SummaryRow label="Total a pagar" value={brl(plan.pendingCents - (discount ?? 0))} strong />
      </div>
    </Modal>
  );
}

function EditPlanModal({ plan, onClose }: { plan: PlanDetail; onClose: () => void }) {
  const f = useForm({ description: plan.description, categoryId: plan.categoryId, notes: plan.notes ?? '' });
  const save = useAction('plans.update', { success: 'Parcelamento atualizado.', onSuccess: onClose });
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Editar parcelamento"
      description="Valores e datas não mudam aqui: para isso, cancele as parcelas futuras e cadastre de novo."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            loading={save.isPending}
            onClick={() => {
              const input = { id: plan.id, ...f.values };
              if (f.validate(S.planUpdate, input)) save.mutate(input);
            }}
          >
            Salvar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Descrição" error={f.errors.description}>
          <TextInput value={f.values.description} onChange={(e) => f.set('description', e.target.value)} maxLength={120} />
        </Field>
        <Field label="Categoria">
          <CategorySelect kind="expense" value={f.values.categoryId} onChange={(c) => f.set('categoryId', c)} />
        </Field>
        <Field label="Observações" optional>
          <Textarea rows={2} value={f.values.notes} onChange={(e) => f.set('notes', e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

export function PlanStatusBadge({ status, overdue }: { status: string; overdue?: number }) {
  if (overdue && overdue > 0) return <Badge tone="danger">{overdue} em atraso</Badge>;
  const map: Record<string, { tone: 'brand' | 'ok' | 'muted' | 'info'; label: string }> = {
    active: { tone: 'brand', label: 'Em andamento' },
    finished: { tone: 'ok', label: 'Concluído' },
    settled: { tone: 'info', label: 'Quitado' },
    cancelled: { tone: 'muted', label: 'Cancelado' },
  };
  const m = map[status] ?? map.active!;
  return (
    <Badge tone={m.tone} icon={status === 'active' ? <Layers /> : undefined}>
      {m.label}
    </Badge>
  );
}
