/**
 * Parcelamentos (compras parceladas, compras no cartão e acordos de dívida).
 *
 * - Cada parcelamento gera TODAS as suas parcelas no momento do cadastro, já com
 *   número, valor (centavos exatos) e vencimento — ou fatura, se for no cartão.
 * - Duplicidade: (plano, número) é UNIQUE no banco, e o cadastro de uma compra igual
 *   a outra já existente exige confirmação explícita (`force`).
 * - Antecipação: parcelas futuras são pagas agora (fora do cartão) ou trazidas para a
 *   fatura atual (no cartão), com desconto opcional rateado com centavos exatos.
 * - Quitação antecipada: antecipa todas as parcelas restantes de uma vez.
 * - Cancelamento: parcelas futuras ainda não faturadas podem ser canceladas.
 */
import {
  buildInstallmentSchedule,
  distributeDiscount,
  summarizeInstallments,
  totalFromInstallmentValue,
} from '../../core/installments';
import { buildCardSchedule, invoiceMonthForPurchase } from '../../core/creditCard';
import { parseISO } from '../../shared/dates';
import { formatBRL } from '../../shared/money';
import { AppError, notFound, rule } from '../../shared/errors';
import type { ApiParsed } from '../../shared/api';
import type { InstallmentRow, InvoiceStatus, PlanDetail, PlanStatus, PlanSummary, SchedulePreview } from '../../shared/types';
import { assertCategory } from './categories';
import { ensureInvoice, getCardRow, pruneEmptyInvoices, queryInvoices, syncInvoice, type CardRow } from './cards';
import { bool, nowStamp, type ServiceContext } from './context';
import { getSettings } from './settings';

type PlanInput = Omit<ApiParsed<'plans.create'>, 'markPastPaid'> & { markPastPaid?: boolean };

export interface PlanLinks {
  debtId?: number | null;
  recurrenceId?: number | null;
  occurrenceDate?: string | null;
}

interface ComputedSchedule {
  totalCents: number;
  firstDueDate: string;
  dueDay: number;
  card: CardRow | null;
  items: { number: number; amountCents: number; dueDate: string; invoiceMonth: string | null }[];
}

function computeSchedule(ctx: ServiceContext, input: PlanInput): ComputedSchedule {
  const totalCents =
    input.mode === 'installment' ? totalFromInstallmentValue(input.installmentCents!, input.installments) : input.totalCents!;
  if (totalCents < input.installments) throw rule('O valor total é menor que a quantidade de parcelas.');
  const rounding = getSettings(ctx).installmentRounding;
  try {
    if (input.paymentMethod === 'credit_card') {
      const card = getCardRow(ctx, input.cardId!);
      if (bool(card.archived)) throw rule('Este cartão está arquivado. Reative-o para lançar novas compras.');
      const schedule = buildCardSchedule(totalCents, input.installments, input.purchaseDate, card, rounding);
      return {
        totalCents,
        card,
        firstDueDate: schedule[0]!.invoice.dueDate,
        dueDay: card.dueDay,
        items: schedule.map((s) => ({
          number: s.number,
          amountCents: s.amountCents,
          dueDate: s.invoice.dueDate,
          invoiceMonth: s.invoice.referenceMonth,
        })),
      };
    }
    const firstDueDate = input.firstDueDate!;
    const dueDay = input.dueDay ?? parseISO(firstDueDate).d;
    const schedule = buildInstallmentSchedule({ totalCents, count: input.installments, firstDueDate, dueDay, rounding });
    return { totalCents, card: null, firstDueDate, dueDay, items: schedule.map((s) => ({ ...s, invoiceMonth: null })) };
  } catch (err) {
    if (err instanceof RangeError) throw new AppError('VALIDATION', err.message);
    throw err;
  }
}

export function previewPlan(ctx: ServiceContext, input: PlanInput): SchedulePreview {
  const s = computeSchedule(ctx, input);
  return { totalCents: s.totalCents, firstDueDate: s.firstDueDate, dueDay: s.dueDay, items: s.items };
}

function findDuplicate(ctx: ServiceContext, input: PlanInput, totalCents: number): number | undefined {
  return ctx.db.scalar<number>(
    `SELECT id FROM installment_plans
     WHERE lower(trim(description)) = lower(trim($description)) AND total_cents = $total AND installments_count = $count
       AND purchase_date = $purchaseDate AND payment_method = $method AND COALESCE(card_id, 0) = $card AND status <> 'cancelled'
     LIMIT 1`,
    {
      description: input.description,
      total: totalCents,
      count: input.installments,
      purchaseDate: input.purchaseDate,
      method: input.paymentMethod,
      card: input.cardId ?? 0,
    },
  );
}

export function createPlan(ctx: ServiceContext, input: PlanInput, links: PlanLinks = {}): { id: number } {
  assertCategory(ctx, input.categoryId, 'expense');
  const s = computeSchedule(ctx, input);
  if (!input.force && !links.recurrenceId) {
    const dup = findDuplicate(ctx, input, s.totalCents);
    if (dup) {
      throw new AppError(
        'DUPLICATE',
        `Já existe um parcelamento igual: "${input.description}", ${input.installments}x, total de ${formatBRL(s.totalCents)}, na mesma data. Deseja cadastrar mesmo assim?`,
        { duplicateId: dup },
      );
    }
  }
  return ctx.db.transaction(() => {
    const planId = ctx.db.run(
      `INSERT INTO installment_plans (description, total_cents, installments_count, purchase_date, first_due_date, due_day,
         category_id, payment_method, card_id, debt_id, recurrence_id, occurrence_date, rounding, notes)
       VALUES ($description, $total, $count, $purchaseDate, $firstDue, $dueDay, $categoryId, $method, $cardId, $debtId,
         $recurrenceId, $occurrenceDate, $rounding, $notes)`,
      {
        description: input.description,
        total: s.totalCents,
        count: input.installments,
        purchaseDate: input.purchaseDate,
        firstDue: s.firstDueDate,
        dueDay: s.dueDay,
        categoryId: input.categoryId,
        method: input.paymentMethod,
        cardId: s.card?.id ?? null,
        debtId: links.debtId ?? null,
        recurrenceId: links.recurrenceId ?? null,
        occurrenceDate: links.occurrenceDate ?? null,
        rounding: getSettings(ctx).installmentRounding,
        notes: input.notes,
      },
    ).lastId;
    const touched = new Set<number>();
    for (const item of s.items) {
      const invoiceId = s.card && item.invoiceMonth ? ensureInvoice(ctx, s.card, item.invoiceMonth) : null;
      if (invoiceId) touched.add(invoiceId);
      ctx.db.run(
        `INSERT INTO installments (plan_id, number, amount_cents, due_date, invoice_id)
         VALUES ($planId, $number, $amount, $dueDate, $invoiceId)`,
        { planId, number: item.number, amount: item.amountCents, dueDate: item.dueDate, invoiceId },
      );
    }
    if (input.markPastPaid) markPastAsPaid(ctx, planId, touched);
    for (const inv of touched) syncInvoice(ctx, inv);
    return { id: planId };
  });
}

/**
 * Compra antiga cadastrada agora: o que venceu antes de hoje já foi pago.
 * Fora do cartão, a parcela é marcada como paga no próprio vencimento. No cartão, registra-se o
 * pagamento da parte desta compra em cada fatura já vencida (na data de vencimento da fatura).
 */
function markPastAsPaid(ctx: ServiceContext, planId: number, invoiceIds: Set<number>): void {
  const today = ctx.today();
  if (invoiceIds.size === 0) {
    ctx.db.run(
      `UPDATE installments SET status = 'paid', paid_date = due_date, paid_cents = amount_cents - discount_cents, updated_at = $now
       WHERE plan_id = $planId AND status = 'pending' AND due_date < $today`,
      { planId, today, now: nowStamp() },
    );
    return;
  }
  for (const invoiceId of invoiceIds) {
    const row = ctx.db.get<{ dueDate: string; amount: number }>(
      `SELECT inv.due_date AS dueDate,
         (SELECT COALESCE(SUM(i.amount_cents - i.discount_cents), 0) FROM installments i WHERE i.invoice_id = inv.id AND i.plan_id = $planId) AS amount
       FROM invoices inv WHERE inv.id = $invoiceId`,
      { invoiceId, planId },
    );
    if (row && row.dueDate < today && row.amount > 0) {
      ctx.db.run("INSERT INTO payments (kind, invoice_id, amount_cents, date, notes) VALUES ('invoice', $id, $amount, $date, $notes)", {
        id: invoiceId,
        amount: row.amount,
        date: row.dueDate,
        notes: 'Pago antes do cadastro da compra',
      });
    }
  }
}

// ---------------------------------------------------------------------------
// Consultas
// ---------------------------------------------------------------------------

interface PlanRaw extends Omit<PlanSummary, 'status' | 'paidCount' | 'pendingCount' | 'cancelledCount' | 'overdueCount' | 'paidCents' | 'pendingCents' | 'discountCents' | 'nextDueDate' | 'nextAmountCents' | 'lastDueDate' | 'progress'> {
  storedStatus: 'active' | 'settled' | 'cancelled';
}

const PLAN_SELECT = `
SELECT p.id, p.description, p.total_cents AS totalCents, p.installments_count AS installmentsCount,
  (SELECT MIN(amount_cents) FROM installments WHERE plan_id = p.id) AS installmentCents,
  p.purchase_date AS purchaseDate, p.first_due_date AS firstDueDate, p.due_day AS dueDay,
  p.category_id AS categoryId, cat.name AS categoryName, cat.color AS categoryColor, cat.icon AS categoryIcon,
  p.payment_method AS paymentMethod, p.card_id AS cardId, c.name AS cardName, c.color AS cardColor,
  p.debt_id AS debtId, p.recurrence_id AS recurrenceId, p.status AS storedStatus, p.notes
FROM installment_plans p
LEFT JOIN categories cat ON cat.id = p.category_id
LEFT JOIN cards c ON c.id = p.card_id`;

interface InstallmentRaw {
  id: number;
  planId: number;
  number: number;
  amountCents: number;
  discountCents: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'cancelled';
  paidDate: string | null;
  paidCents: number | null;
  anticipated: number;
  originalDueDate: string | null;
  invoiceId: number | null;
  invoiceMonth: string | null;
  invoiceClosingDate: string | null;
}

const INSTALLMENT_SELECT = `
SELECT i.id, i.plan_id AS planId, i.number, i.amount_cents AS amountCents, i.discount_cents AS discountCents,
  i.due_date AS dueDate, i.status, i.paid_date AS paidDate, i.paid_cents AS paidCents, i.anticipated,
  i.original_due_date AS originalDueDate, i.invoice_id AS invoiceId, inv.reference_month AS invoiceMonth,
  inv.closing_date AS invoiceClosingDate
FROM installments i LEFT JOIN invoices inv ON inv.id = i.invoice_id`;

function summarize(ctx: ServiceContext, raw: PlanRaw, installments: InstallmentRaw[]): PlanSummary {
  const today = ctx.today();
  const sum = summarizeInstallments(installments, today);
  const lastDueDate = installments.filter((i) => i.status !== 'cancelled').reduce<string | null>((m, i) => (!m || i.dueDate > m ? i.dueDate : m), null);
  let status: PlanStatus = raw.storedStatus;
  if (status === 'active' && sum.pendingCount === 0) status = 'finished';
  const { storedStatus: _ignored, ...rest } = raw;
  void _ignored;
  return {
    ...rest,
    status,
    paidCount: sum.paidCount,
    pendingCount: sum.pendingCount,
    cancelledCount: sum.cancelledCount,
    overdueCount: raw.cardId ? 0 : sum.overdueCount,
    paidCents: sum.paidCents,
    pendingCents: sum.pendingCents,
    discountCents: sum.discountCents,
    nextDueDate: sum.nextDue?.dueDate ?? null,
    nextAmountCents: sum.nextDue?.amountCents ?? null,
    lastDueDate,
    progress: sum.progress,
  };
}

export function listPlans(ctx: ServiceContext, filters: ApiParsed<'plans.list'>): PlanSummary[] {
  const where: string[] = [];
  const params: (number | string)[] = [];
  if (!filters.includeDebts) where.push('p.debt_id IS NULL');
  if (filters.cardId) {
    where.push('p.card_id = ?');
    params.push(filters.cardId);
  }
  const plans = ctx.db.all<PlanRaw>(`${PLAN_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY p.purchase_date DESC, p.id DESC`, params);
  if (plans.length === 0) return [];
  const all = ctx.db.all<InstallmentRaw>(`${INSTALLMENT_SELECT} WHERE i.plan_id IN (${plans.map((p) => p.id).join(',')}) ORDER BY i.number`);
  const byPlan = new Map<number, InstallmentRaw[]>();
  for (const i of all) byPlan.set(i.planId, [...(byPlan.get(i.planId) ?? []), i]);
  const result = plans.map((p) => summarize(ctx, p, byPlan.get(p.id) ?? []));
  return filters.status === 'all' ? result : result.filter((p) => p.status === filters.status);
}

function getPlanRaw(ctx: ServiceContext, id: number): PlanRaw {
  const raw = ctx.db.get<PlanRaw>(`${PLAN_SELECT} WHERE p.id = ?`, [id]);
  if (!raw) throw notFound('Parcelamento');
  return raw;
}

function getInstallments(ctx: ServiceContext, planId: number): InstallmentRaw[] {
  return ctx.db.all<InstallmentRaw>(`${INSTALLMENT_SELECT} WHERE i.plan_id = ? ORDER BY i.number`, [planId]);
}

export function toInstallmentRows(ctx: ServiceContext, isCard: boolean, list: InstallmentRaw[]): InstallmentRow[] {
  const today = ctx.today();
  const invoiceStatuses = new Map<number, InvoiceStatus>();
  if (isCard) {
    const ids = [...new Set(list.map((i) => i.invoiceId).filter((v): v is number => v != null))];
    if (ids.length) for (const inv of queryInvoices(ctx, `inv.id IN (${ids.join(',')})`)) invoiceStatuses.set(inv.id, inv.status);
  }
  return list.map((i) => {
    const notBilled = !isCard || (i.invoiceClosingDate != null && i.invoiceClosingDate > today);
    return {
      id: i.id,
      planId: i.planId,
      number: i.number,
      amountCents: i.amountCents,
      discountCents: i.discountCents,
      effectiveCents: i.amountCents - i.discountCents,
      dueDate: i.dueDate,
      status: i.status,
      paidDate: i.paidDate,
      paidCents: i.paidCents,
      anticipated: bool(i.anticipated),
      originalDueDate: i.originalDueDate,
      invoiceId: i.invoiceId,
      invoiceMonth: i.invoiceMonth,
      invoiceStatus: i.invoiceId ? (invoiceStatuses.get(i.invoiceId) ?? null) : null,
      canPay: !isCard && i.status === 'pending',
      canAnticipate: i.status === 'pending' && (isCard ? notBilled : i.dueDate > today),
      canCancel: i.status === 'pending' && notBilled,
    };
  });
}

export function getPlan(ctx: ServiceContext, id: number): PlanDetail {
  const raw = getPlanRaw(ctx, id);
  const installments = getInstallments(ctx, id);
  return { ...summarize(ctx, raw, installments), installments: toInstallmentRows(ctx, raw.cardId != null, installments) };
}

export function updatePlan(ctx: ServiceContext, input: ApiParsed<'plans.update'>): { ok: true } {
  getPlanRaw(ctx, input.id);
  assertCategory(ctx, input.categoryId, 'expense');
  ctx.db.transaction(() =>
    ctx.db.run('UPDATE installment_plans SET description = $description, category_id = $categoryId, notes = $notes, updated_at = $now WHERE id = $id', {
      ...input,
      now: nowStamp(),
    }),
  );
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Pagamento, antecipação, quitação e cancelamento
// ---------------------------------------------------------------------------

function getInstallment(ctx: ServiceContext, installmentId: number): InstallmentRaw & { cardId: number | null; planStatus: string } {
  const row = ctx.db.get<InstallmentRaw & { cardId: number | null; planStatus: string }>(
    `SELECT i.id, i.plan_id AS planId, i.number, i.amount_cents AS amountCents, i.discount_cents AS discountCents,
       i.due_date AS dueDate, i.status, i.paid_date AS paidDate, i.paid_cents AS paidCents, i.anticipated,
       i.original_due_date AS originalDueDate, i.invoice_id AS invoiceId, NULL AS invoiceMonth, NULL AS invoiceClosingDate,
       p.card_id AS cardId, p.status AS planStatus
     FROM installments i JOIN installment_plans p ON p.id = i.plan_id WHERE i.id = ?`,
    [installmentId],
  );
  if (!row) throw notFound('Parcela');
  return row;
}

export function payInstallment(ctx: ServiceContext, input: ApiParsed<'plans.payInstallment'>): { ok: true } {
  const inst = getInstallment(ctx, input.installmentId);
  if (inst.cardId) throw rule('Parcelas de cartão são quitadas pelo pagamento da fatura do cartão.');
  if (inst.status !== 'pending') throw rule(inst.status === 'paid' ? 'Esta parcela já está paga.' : 'Esta parcela foi cancelada.');
  ctx.db.transaction(() => {
    ctx.db.run("UPDATE installments SET status = 'paid', paid_date = $date, paid_cents = $paid, updated_at = $now WHERE id = $id", {
      id: inst.id,
      date: input.date,
      paid: input.paidCents ?? inst.amountCents - inst.discountCents,
      now: nowStamp(),
    });
  });
  return { ok: true };
}

export function unpayInstallment(ctx: ServiceContext, installmentId: number): { ok: true } {
  const inst = getInstallment(ctx, installmentId);
  if (inst.cardId) throw rule('Para desfazer, exclua o pagamento da fatura do cartão.');
  if (inst.status !== 'paid') throw rule('Esta parcela não está paga.');
  ctx.db.transaction(() => {
    ctx.db.run(
      `UPDATE installments SET status = 'pending', paid_date = NULL, paid_cents = NULL,
         due_date = CASE WHEN anticipated = 1 AND original_due_date IS NOT NULL THEN original_due_date ELSE due_date END,
         discount_cents = CASE WHEN anticipated = 1 THEN 0 ELSE discount_cents END,
         original_due_date = CASE WHEN anticipated = 1 THEN NULL ELSE original_due_date END,
         anticipated = 0, updated_at = $now
       WHERE id = $id`,
      { id: inst.id, now: nowStamp() },
    );
    if (inst.planStatus === 'settled') ctx.db.run("UPDATE installment_plans SET status = 'active', updated_at = ? WHERE id = ?", [nowStamp(), inst.planId]);
  });
  return { ok: true };
}

/**
 * Antecipa as parcelas indicadas na data `date`, com desconto total opcional.
 * Fora do cartão: as parcelas ficam pagas hoje (vencimento original preservado).
 * No cartão: as parcelas são trazidas para a fatura aberta na data.
 */
function anticipateInternal(ctx: ServiceContext, planId: number, installmentIds: number[], date: string, discountCents: number): void {
  const plan = getPlanRaw(ctx, planId);
  if (plan.storedStatus !== 'active') throw rule('Este parcelamento não está mais ativo.');
  const rows = toInstallmentRows(ctx, plan.cardId != null, getInstallments(ctx, planId));
  const selected = rows.filter((r) => installmentIds.includes(r.id));
  if (selected.length !== new Set(installmentIds).size) throw rule('Uma das parcelas selecionadas não pertence a este parcelamento.');
  const card = plan.cardId ? getCardRow(ctx, plan.cardId) : null;
  const targetMonth = card ? invoiceMonthForPurchase(date, card) : null;
  for (const r of selected) {
    if (r.status !== 'pending') throw rule(`A parcela ${r.number} não está pendente.`);
    if (card) {
      if (!r.canAnticipate || (r.invoiceMonth && targetMonth && r.invoiceMonth <= targetMonth)) {
        throw rule(`A parcela ${r.number} já está na fatura atual ou em uma fatura fechada.`);
      }
    } else if (r.dueDate <= date) {
      throw rule(`A parcela ${r.number} já venceu; use "Pagar" em vez de antecipar.`);
    }
  }
  const effective = selected.map((r) => r.effectiveCents);
  let shares: number[];
  try {
    shares = distributeDiscount(effective, discountCents);
  } catch (err) {
    throw new AppError('VALIDATION', (err as Error).message);
  }
  const now = nowStamp();
  if (card) {
    const target = ensureInvoice(ctx, card, targetMonth!);
    const targetDue = ctx.db.scalar<string>('SELECT due_date FROM invoices WHERE id = ?', [target])!;
    const touched = new Set<number>([target]);
    selected.forEach((r, k) => {
      if (r.invoiceId) touched.add(r.invoiceId);
      ctx.db.run(
        `UPDATE installments SET original_invoice_id = COALESCE(original_invoice_id, invoice_id),
           original_due_date = COALESCE(original_due_date, due_date), invoice_id = $target, due_date = $due,
           discount_cents = discount_cents + $discount, anticipated = 1, updated_at = $now WHERE id = $id`,
        { id: r.id, target, due: targetDue, discount: shares[k]!, now },
      );
    });
    for (const inv of touched) syncInvoice(ctx, inv);
  } else {
    selected.forEach((r, k) => {
      ctx.db.run(
        `UPDATE installments SET status = 'paid', paid_date = $date, discount_cents = discount_cents + $discount,
           paid_cents = amount_cents - discount_cents - $discount, anticipated = 1,
           original_due_date = COALESCE(original_due_date, due_date), due_date = $date, updated_at = $now WHERE id = $id`,
        { id: r.id, date, discount: shares[k]!, now },
      );
    });
  }
}

export function anticipateInstallments(ctx: ServiceContext, input: ApiParsed<'plans.anticipate'>): { ok: true } {
  ctx.db.transaction(() => anticipateInternal(ctx, input.planId, input.installmentIds, input.date, input.discountCents));
  return { ok: true };
}

/** Quitação antecipada: paga/antecipa todas as parcelas restantes. */
export function settlePlan(ctx: ServiceContext, input: ApiParsed<'plans.settle'>): { ok: true } {
  const plan = getPlanRaw(ctx, input.planId);
  if (plan.storedStatus !== 'active') throw rule('Este parcelamento não está mais ativo.');
  const rows = toInstallmentRows(ctx, plan.cardId != null, getInstallments(ctx, input.planId));
  ctx.db.transaction(() => {
    if (plan.cardId) {
      const card = getCardRow(ctx, plan.cardId);
      const targetMonth = invoiceMonthForPurchase(input.date, card);
      const movable = rows.filter((r) => r.status === 'pending' && r.canAnticipate && r.invoiceMonth != null && r.invoiceMonth > targetMonth);
      if (movable.length === 0) throw rule('Não há parcelas futuras para quitar: as restantes já estão em faturas atuais ou fechadas.');
      anticipateInternal(ctx, plan.id, movable.map((r) => r.id), input.date, input.discountCents);
    } else {
      const pending = rows.filter((r) => r.status === 'pending');
      if (pending.length === 0) throw rule('Não há parcelas pendentes neste parcelamento.');
      let shares: number[];
      try {
        shares = distributeDiscount(pending.map((r) => r.effectiveCents), input.discountCents);
      } catch (err) {
        throw new AppError('VALIDATION', (err as Error).message);
      }
      const now = nowStamp();
      pending.forEach((r, k) => {
        const future = r.dueDate > input.date;
        ctx.db.run(
          `UPDATE installments SET status = 'paid', paid_date = $date, discount_cents = discount_cents + $discount,
             paid_cents = amount_cents - discount_cents - $discount, anticipated = $anticipated,
             original_due_date = CASE WHEN $anticipated = 1 THEN COALESCE(original_due_date, due_date) ELSE original_due_date END,
             due_date = CASE WHEN $anticipated = 1 THEN $date ELSE due_date END, updated_at = $now WHERE id = $id`,
          { id: r.id, date: input.date, discount: shares[k]!, anticipated: future ? 1 : 0, now },
        );
      });
    }
    ctx.db.run("UPDATE installment_plans SET status = 'settled', updated_at = ? WHERE id = ?", [nowStamp(), plan.id]);
  });
  return { ok: true };
}

/** Cancela parcelas pendentes e ainda não faturadas a partir do número informado. */
export function cancelFutureInstallments(ctx: ServiceContext, input: ApiParsed<'plans.cancelFuture'>): { cancelled: number } {
  const plan = getPlanRaw(ctx, input.planId);
  const rows = toInstallmentRows(ctx, plan.cardId != null, getInstallments(ctx, input.planId));
  const targets = rows.filter((r) => r.number >= input.fromNumber && r.canCancel);
  if (targets.length === 0) throw rule('Não há parcelas futuras que possam ser canceladas a partir dessa parcela.');
  return ctx.db.transaction(() => {
    const now = nowStamp();
    const touched = new Set<number>();
    for (const r of targets) {
      ctx.db.run("UPDATE installments SET status = 'cancelled', updated_at = ? WHERE id = ?", [now, r.id]);
      if (r.invoiceId) touched.add(r.invoiceId);
    }
    for (const inv of touched) syncInvoice(ctx, inv);
    const pendingLeft = ctx.db.scalar<number>("SELECT COUNT(*) FROM installments WHERE plan_id = ? AND status = 'pending'", [plan.id]) ?? 0;
    if (pendingLeft === 0) ctx.db.run("UPDATE installment_plans SET status = 'cancelled', updated_at = ? WHERE id = ?", [now, plan.id]);
    return { cancelled: targets.length };
  });
}

export function deletePlan(ctx: ServiceContext, id: number, opts: { allowDebt?: boolean } = {}): { ok: true } {
  const plan = getPlanRaw(ctx, id);
  if (plan.debtId && !opts.allowDebt) throw rule('Este parcelamento pertence a uma dívida. Exclua-o pela tela de Dívidas.');
  const paid = ctx.db.scalar<number>("SELECT COUNT(*) FROM installments WHERE plan_id = ? AND status = 'paid'", [id]) ?? 0;
  const withPayments =
    ctx.db.scalar<number>(
      `SELECT COUNT(*) FROM installments i JOIN payments p ON p.invoice_id = i.invoice_id WHERE i.plan_id = ? AND i.status <> 'cancelled'`,
      [id],
    ) ?? 0;
  if (paid > 0 || withPayments > 0) {
    throw rule('Este parcelamento já possui parcelas pagas. Para preservar o histórico, use "Cancelar parcelas futuras" ou "Quitar".');
  }
  ctx.db.transaction(() => {
    const invoiceIds = ctx.db
      .all<{ invoiceId: number }>('SELECT DISTINCT invoice_id AS invoiceId FROM installments WHERE plan_id = ? AND invoice_id IS NOT NULL', [id])
      .map((r) => r.invoiceId);
    if (plan.recurrenceId) {
      // Ocorrência de recorrência: mantém o registro (cancelado) para não ser gerada de novo.
      ctx.db.run("UPDATE installments SET status = 'cancelled', updated_at = ? WHERE plan_id = ?", [nowStamp(), id]);
      ctx.db.run("UPDATE installment_plans SET status = 'cancelled', updated_at = ? WHERE id = ?", [nowStamp(), id]);
      for (const inv of invoiceIds) syncInvoice(ctx, inv);
    } else {
      ctx.db.run('DELETE FROM installments WHERE plan_id = ?', [id]);
      ctx.db.run('DELETE FROM installment_plans WHERE id = ?', [id]);
      if (plan.cardId) pruneEmptyInvoices(ctx, plan.cardId);
    }
  });
  return { ok: true };
}
