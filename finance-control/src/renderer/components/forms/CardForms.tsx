/**
 * Cartões de crédito: cadastro e fatura (itens, pagamentos, ajustes).
 */
import { useState } from 'react';
import clsx from 'clsx';
import { Check, CircleCheck, CreditCard, Info, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import * as S from '@shared/schemas';
import { CARD_COLORS } from '@shared/constants';
import type { CardSummary, InvoiceStatus } from '@shared/types';
import { bestPurchaseDay, describeCycle, INVOICE_STATUS_LABEL } from '@core/creditCard';
import { formatDateBR } from '@shared/dates';
import { useAction, useApi } from '@/lib/api';
import { brl, monthTitle } from '@/lib/format';
import { useApp } from '@/lib/app';
import { CategoryBadge } from '@/lib/icons';
import { Modal, useConfirm } from '../ui/overlay';
import { Badge, Button, IconButton, Loading, Note, type Tone } from '../ui/core';
import { DateInput, Field, FormGrid, MoneyInput, NumberInput, Segmented, TextInput, useForm } from '../ui/form';
import { Amount, SummaryRow } from '../ui/data';
import { useSubmit } from './common';
import { useForms } from './FormHost';

export function CardForm({ onClose, card }: { onClose: () => void; card?: CardSummary }) {
  const submit = useSubmit();
  const [busy, setBusy] = useState(false);
  const f = useForm({
    name: card?.name ?? '',
    brand: card?.brand ?? '',
    lastDigits: card?.lastDigits ?? '',
    limitCents: card?.limitCents ?? (null as number | null),
    closingDay: card?.closingDay ?? (null as number | null),
    dueDay: card?.dueDay ?? (null as number | null),
    color: card?.color ?? CARD_COLORS[0]!,
  });
  const v = f.values;
  const cycleOk = v.closingDay && v.dueDay && v.closingDay !== v.dueDay;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input = { ...v, limitCents: v.limitCents ?? 0, closingDay: v.closingDay ?? 0, dueDay: v.dueDay ?? 0 };
    setBusy(true);
    try {
      if (card) {
        const data = { ...input, id: card.id };
        if (!f.validate(S.cardUpdate, data)) return;
        if (await submit('cards.update', data, { setErrors: f.setErrors, success: 'Cartão atualizado.' })) onClose();
      } else {
        if (!f.validate(S.cardCreate, input)) return;
        if (await submit('cards.create', input, { setErrors: f.setErrors, success: 'Cartão cadastrado.' })) onClose();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={card ? 'Editar cartão' : 'Novo cartão de crédito'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="card-form" loading={busy}>
            {card ? 'Salvar' : 'Cadastrar cartão'}
          </Button>
        </>
      }
    >
      <form id="card-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <CardVisual name={v.name || 'Nome do cartão'} brand={v.brand} lastDigits={v.lastDigits} color={v.color} />
        <FormGrid>
          <Field label="Nome do cartão" error={f.errors.name}>
            <TextInput autoFocus value={v.name} onChange={(e) => f.set('name', e.target.value)} placeholder="Ex.: Nubank, Itaú Platinum" invalid={!!f.errors.name} maxLength={60} />
          </Field>
          <Field label="Limite" error={f.errors.limitCents}>
            <MoneyInput value={v.limitCents} onChange={(c) => f.set('limitCents', c)} invalid={!!f.errors.limitCents} />
          </Field>
        </FormGrid>
        <FormGrid>
          <Field label="Dia do fechamento" error={f.errors.closingDay} hint="Compras a partir deste dia vão para a fatura seguinte.">
            <NumberInput value={v.closingDay} onChange={(x) => f.set('closingDay', x)} min={1} max={31} invalid={!!f.errors.closingDay} />
          </Field>
          <Field label="Dia do vencimento" error={f.errors.dueDay}>
            <NumberInput value={v.dueDay} onChange={(x) => f.set('dueDay', x)} min={1} max={31} invalid={!!f.errors.dueDay} />
          </Field>
        </FormGrid>
        {cycleOk && (
          <Note icon={<Info />}>
            {describeCycle({ closingDay: v.closingDay!, dueDay: v.dueDay! })} Melhor dia de compra: dia {bestPurchaseDay({ closingDay: v.closingDay!, dueDay: v.dueDay! })}.
          </Note>
        )}
        <FormGrid>
          <Field label="Bandeira" optional>
            <TextInput value={v.brand} onChange={(e) => f.set('brand', e.target.value)} placeholder="Visa, Mastercard, Elo…" maxLength={30} />
          </Field>
          <Field label="4 últimos dígitos" optional error={f.errors.lastDigits}>
            <TextInput value={v.lastDigits} onChange={(e) => f.set('lastDigits', e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="1234" invalid={!!f.errors.lastDigits} />
          </Field>
        </FormGrid>
        <Field label="Cor">
          <div className="flex flex-wrap gap-2">
            {CARD_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => f.set('color', c)}
                className={clsx('flex size-8 items-center justify-center rounded-lg ring-offset-2 ring-offset-[var(--surface)]', v.color === c && 'ring-2 ring-[var(--brand)]')}
                style={{ background: c }}
                aria-label={`Cor ${c}`}
              >
                {v.color === c && <Check className="size-4 text-white" />}
              </button>
            ))}
          </div>
        </Field>
      </form>
    </Modal>
  );
}

/** Representação visual do cartão (gradiente na cor escolhida). */
export function CardVisual({
  name,
  brand,
  lastDigits,
  color,
  compact,
  children,
}: {
  name: string;
  brand?: string | null;
  lastDigits?: string | null;
  color: string;
  compact?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={clsx('relative overflow-hidden rounded-2xl text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/0.35)]', compact ? 'p-4' : 'p-5')}
      style={{ background: `linear-gradient(135deg, ${color} 0%, color-mix(in srgb, ${color} 55%, #020617) 100%)` }}
    >
      <div className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -right-20 -bottom-24 size-56 rounded-full bg-white/[0.06]" />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[15px] font-bold tracking-tight">{name}</div>
          <div className="text-[11.5px] text-white/70">{brand || 'Cartão de crédito'}</div>
        </div>
        <CreditCard className="size-5 text-white/80" />
      </div>
      {!compact && (
        <div className="relative mt-6 flex items-end justify-between">
          <span className="num text-[15px] tracking-[0.2em] text-white/90">•••• •••• •••• {lastDigits || '••••'}</span>
        </div>
      )}
      {children && <div className="relative mt-4">{children}</div>}
    </div>
  );
}

export const INVOICE_TONE: Record<InvoiceStatus, Tone> = {
  future: 'neutral',
  open: 'info',
  closed: 'warn',
  partial: 'warn',
  paid: 'ok',
  overdue: 'danger',
  empty: 'muted',
};

export function InvoiceBadge({ status }: { status: InvoiceStatus }) {
  return <Badge tone={INVOICE_TONE[status]}>{INVOICE_STATUS_LABEL[status]}</Badge>;
}

// --- Fatura --------------------------------------------------------------------------------
export function InvoiceModal({ id, onClose }: { id: number; onClose: () => void }) {
  const { data: inv, isLoading } = useApi('invoices.get', { id });
  const [mode, setMode] = useState<null | 'pay' | 'adjust'>(null);
  const confirm = useConfirm();
  const forms = useForms();
  const delPayment = useAction('invoices.deletePayment', { success: 'Pagamento excluído.' });

  if (isLoading || !inv) {
    return (
      <Modal open onClose={onClose} title="Fatura" size="lg">
        <Loading />
      </Modal>
    );
  }
  const canPay = inv.remainingCents > 0 && inv.status !== 'future';
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={`Fatura de ${monthTitle(inv.referenceMonth)}`}
      leading={
        <span className="flex size-10 items-center justify-center rounded-xl text-white" style={{ background: inv.cardColor }}>
          <CreditCard className="size-5" />
        </span>
      }
      description={
        <span className="flex items-center gap-2">
          {inv.cardName} · fecha em {formatDateBR(inv.closingDate)} · vence em {formatDateBR(inv.dueDate)} <InvoiceBadge status={inv.status} />
        </span>
      }
      footer={
        <>
          <Button variant="ghost" icon={<SlidersHorizontal />} onClick={() => setMode('adjust')} className="mr-auto">
            Juros, tarifas ou estornos
          </Button>
          <Button variant="secondary" icon={<Plus />} onClick={() => forms.open({ kind: 'plan', card: true, cardId: inv.cardId })}>
            Nova compra
          </Button>
          {canPay && (
            <Button icon={<CircleCheck />} onClick={() => setMode('pay')}>
              Pagar fatura
            </Button>
          )}
        </>
      }
    >
      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="bg-subtle border-line rounded-xl border px-4 py-3">
          <div className="text-ink-3 text-[11.5px] font-semibold">Total da fatura</div>
          <div className="num mt-1 text-[20px] font-bold">{brl(inv.totalCents)}</div>
          {inv.adjustmentCents !== 0 && <div className="text-ink-3 text-[11.5px]">inclui ajustes de {brl(inv.adjustmentCents)}</div>}
        </div>
        <div className="bg-subtle border-line rounded-xl border px-4 py-3">
          <div className="text-ink-3 text-[11.5px] font-semibold">Pago</div>
          <div className="num text-pos mt-1 text-[20px] font-bold">{brl(inv.paidCents)}</div>
        </div>
        <div className="bg-subtle border-line rounded-xl border px-4 py-3">
          <div className="text-ink-3 text-[11.5px] font-semibold">Falta pagar</div>
          <div className={clsx('num mt-1 text-[20px] font-bold', inv.status === 'overdue' && 'text-danger')}>{brl(inv.remainingCents)}</div>
        </div>
      </div>

      <h4 className="text-ink-2 mb-2 text-[12.5px] font-semibold">Compras nesta fatura ({inv.items.length})</h4>
      <div className="border-line mb-5 max-h-[300px] overflow-y-auto rounded-xl border">
        {inv.items.length === 0 ? (
          <p className="text-ink-3 px-4 py-6 text-center text-[13px]">Nenhuma compra nesta fatura.</p>
        ) : (
          <table className="table-base text-[13px]">
            <tbody>
              {inv.items.map((it) => (
                <tr key={it.installmentId} className="cursor-pointer" onClick={() => forms.open({ kind: 'planDetail', id: it.planId })}>
                  <td className="w-10 pr-0">
                    <CategoryBadge icon={it.categoryIcon} color={it.categoryColor} size={28} />
                  </td>
                  <td>
                    <div className="font-medium">{it.description}</div>
                    <div className="text-ink-3 text-[11.5px]">
                      {it.count > 1 ? `Parcela ${it.number}/${it.count}` : 'À vista'} · compra em {formatDateBR(it.purchaseDate)}
                      {it.anticipated && ' · antecipada'}
                    </div>
                  </td>
                  <td className="text-ink-3">{it.categoryName ?? 'Sem categoria'}</td>
                  <td className="text-right">
                    <Amount cents={it.effectiveCents} className="font-semibold" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {inv.payments.length > 0 && (
        <>
          <h4 className="text-ink-2 mb-2 text-[12.5px] font-semibold">Pagamentos</h4>
          <div className="border-line rounded-xl border">
            {inv.payments.map((p) => (
              <div key={p.id} className="border-line flex items-center gap-3 border-b px-4 py-2.5 text-[13px] last:border-0">
                <CircleCheck className="text-pos size-4" />
                <span className="num flex-1">
                  {formatDateBR(p.date)}
                  {p.notes ? ` · ${p.notes}` : ''}
                </span>
                <Amount cents={p.amountCents} className="font-semibold" />
                <IconButton
                  label="Excluir pagamento"
                  tone="danger"
                  onClick={async () => {
                    if (await confirm({ title: 'Excluir este pagamento?', message: 'A fatura volta a ficar em aberto pelo valor do pagamento.', confirmLabel: 'Excluir', danger: true }))
                      delPayment.mutate({ paymentId: p.id });
                  }}
                >
                  <Trash2 />
                </IconButton>
              </div>
            ))}
          </div>
        </>
      )}
      <Note icon={<Info />}>
        As compras já foram contadas como despesas (por categoria). O pagamento da fatura só reduz o seu saldo: não é somado de novo nos relatórios.
      </Note>
      {mode === 'pay' && <PayInvoiceModal invoiceId={inv.id} remaining={inv.remainingCents} onClose={() => setMode(null)} />}
      {mode === 'adjust' && <AdjustInvoiceModal invoiceId={inv.id} current={inv.adjustmentCents} onClose={() => setMode(null)} />}
    </Modal>
  );
}

function PayInvoiceModal({ invoiceId, remaining, onClose }: { invoiceId: number; remaining: number; onClose: () => void }) {
  const { today } = useApp();
  const [kind, setKind] = useState<'total' | 'partial'>('total');
  const [amount, setAmount] = useState<number | null>(remaining);
  const [date, setDate] = useState(today);
  const pay = useAction('invoices.pay', { success: 'Pagamento da fatura registrado.', onSuccess: onClose });
  const value = kind === 'total' ? remaining : (amount ?? 0);
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Pagar fatura"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={pay.isPending} disabled={value <= 0 || value > remaining} onClick={() => pay.mutate({ invoiceId, amountCents: value, date, notes: null })}>
            Registrar pagamento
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
            { value: 'total', label: 'Valor total' },
            { value: 'partial', label: 'Outro valor' },
          ]}
        />
        {kind === 'total' ? (
          <SummaryRow label="Valor a pagar" value={brl(remaining)} strong />
        ) : (
          <Field label="Valor pago" error={value > remaining ? `O máximo é ${brl(remaining)}.` : undefined}>
            <MoneyInput value={amount} onChange={setAmount} autoFocus />
          </Field>
        )}
        <Field label="Data do pagamento">
          <DateInput value={date} onChange={setDate} />
        </Field>
      </div>
    </Modal>
  );
}

function AdjustInvoiceModal({ invoiceId, current, onClose }: { invoiceId: number; current: number; onClose: () => void }) {
  const [value, setValue] = useState<number | null>(current || null);
  const adjust = useAction('invoices.adjust', { success: 'Ajuste aplicado à fatura.', onSuccess: onClose });
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Ajustes da fatura"
      description="Juros, IOF, anuidade (valor positivo) ou estornos e créditos (valor negativo, tecle “-”)."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={adjust.isPending} onClick={() => adjust.mutate({ invoiceId, adjustmentCents: value ?? 0, notes: null })}>
            Aplicar
          </Button>
        </>
      }
    >
      <Field label="Valor do ajuste" hint="Este valor substitui o ajuste anterior desta fatura.">
        <MoneyInput value={value} onChange={setValue} allowNegative autoFocus />
      </Field>
    </Modal>
  );
}
