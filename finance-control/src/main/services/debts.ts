/**
 * Controle de dívidas.
 *  - Modo "installments" (acordo parcelado): gera um parcelamento vinculado à dívida;
 *    o saldo devedor é a soma das parcelas pendentes. No planejamento, essas parcelas
 *    aparecem no grupo "Dívidas" (e não em "Parcelamentos").
 *  - Modo "free" (pagamentos avulsos): saldo = total − pagamentos registrados.
 */
import { formatBRL } from '../../shared/money';
import { parseISO } from '../../shared/dates';
import { AppError, notFound, rule } from '../../shared/errors';
import type { ApiParsed } from '../../shared/api';
import type { Debt, DebtDetail, PaymentRecord } from '../../shared/types';
import { nowStamp, type ServiceContext } from './context';
import { createPlan, deletePlan, getPlan, listPlans } from './plans';
import { assertCategory } from './categories';

interface DebtRow {
  id: number;
  creditor: string;
  description: string;
  totalCents: number;
  interestRateBp: number | null;
  startDate: string;
  mode: 'installments' | 'free';
  status: 'active' | 'cancelled';
  notes: string | null;
  paymentsCents: number;
  planId: number | null;
}

const DEBT_SELECT = `
SELECT d.id, d.creditor, d.description, d.total_cents AS totalCents, d.interest_rate_bp AS interestRateBp,
  d.start_date AS startDate, d.mode, d.status, d.notes,
  COALESCE((SELECT SUM(amount_cents) FROM payments WHERE debt_id = d.id), 0) AS paymentsCents,
  (SELECT id FROM installment_plans WHERE debt_id = d.id ORDER BY id LIMIT 1) AS planId
FROM debts d`;

function toDebt(ctx: ServiceContext, row: DebtRow): Debt {
  let paidCents = row.paymentsCents;
  let remainingCents = Math.max(0, row.totalCents - row.paymentsCents);
  let nextDueDate: string | null = null;
  let nextAmountCents: number | null = null;
  let installmentsCount: number | null = null;
  let paidInstallments: number | null = null;
  if (row.mode === 'installments' && row.planId) {
    const plan = getPlan(ctx, row.planId);
    paidCents = plan.paidCents;
    remainingCents = plan.pendingCents;
    nextDueDate = plan.nextDueDate;
    nextAmountCents = plan.nextAmountCents;
    installmentsCount = plan.installmentsCount - plan.cancelledCount;
    paidInstallments = plan.paidCount;
  }
  const status: Debt['status'] = row.status === 'cancelled' ? 'cancelled' : remainingCents === 0 ? 'paid' : 'active';
  const base = paidCents + remainingCents;
  return {
    id: row.id,
    creditor: row.creditor,
    description: row.description,
    totalCents: row.totalCents,
    interestRateBp: row.interestRateBp,
    startDate: row.startDate,
    mode: row.mode,
    status,
    paidCents,
    remainingCents: row.status === 'cancelled' ? 0 : remainingCents,
    planId: row.planId,
    installmentsCount,
    paidInstallments,
    nextDueDate,
    nextAmountCents,
    progress: base > 0 ? paidCents / base : 1,
    notes: row.notes,
  };
}

export function listDebts(ctx: ServiceContext): Debt[] {
  return ctx.db
    .all<DebtRow>(`${DEBT_SELECT} ORDER BY CASE d.status WHEN 'active' THEN 0 ELSE 1 END, d.start_date DESC`)
    .map((r) => toDebt(ctx, r))
    .sort((a, b) => Number(a.status !== 'active') - Number(b.status !== 'active'));
}

function getDebtRow(ctx: ServiceContext, id: number): DebtRow {
  const row = ctx.db.get<DebtRow>(`${DEBT_SELECT} WHERE d.id = ?`, [id]);
  if (!row) throw notFound('Dívida');
  return row;
}

export function getDebt(ctx: ServiceContext, id: number): DebtDetail {
  const row = getDebtRow(ctx, id);
  const payments = ctx.db.all<PaymentRecord>(
    'SELECT id, amount_cents AS amountCents, date, notes FROM payments WHERE debt_id = ? ORDER BY date, id',
    [id],
  );
  const installments = row.planId ? getPlan(ctx, row.planId).installments : [];
  return { ...toDebt(ctx, row), payments, installments };
}

export function createDebt(ctx: ServiceContext, input: Omit<ApiParsed<'debts.create'>, 'markPastPaid'> & { markPastPaid?: boolean }): { id: number } {
  assertCategory(ctx, input.categoryId, 'expense');
  const total =
    input.mode === 'installments'
      ? input.installmentCents != null
        ? input.installmentCents * input.installments!
        : input.totalCents!
      : input.totalCents!;
  return ctx.db.transaction(() => {
    const id = ctx.db.run(
      `INSERT INTO debts (creditor, description, total_cents, interest_rate_bp, start_date, mode, notes)
       VALUES ($creditor, $description, $total, $rate, $start, $mode, $notes)`,
      {
        creditor: input.creditor,
        description: input.description,
        total,
        rate: input.interestRateBp,
        start: input.startDate,
        mode: input.mode,
        notes: input.notes,
      },
    ).lastId;
    if (input.mode === 'installments') {
      const categoryId =
        input.categoryId ??
        ctx.db.scalar<number>("SELECT id FROM categories WHERE kind = 'expense' AND name = 'Dívidas e empréstimos'") ??
        null;
      createPlan(
        ctx,
        {
          description: `${input.creditor} · ${input.description}`.slice(0, 120),
          mode: 'total',
          totalCents: total,
          installments: input.installments!,
          purchaseDate: input.startDate <= input.firstDueDate! ? input.startDate : input.firstDueDate!,
          firstDueDate: input.firstDueDate!,
          dueDay: parseISO(input.firstDueDate!).d,
          categoryId,
          paymentMethod: input.paymentMethod,
          cardId: null,
          notes: input.notes,
          force: true,
          markPastPaid: input.markPastPaid,
        },
        { debtId: id },
      );
    }
    return { id };
  });
}

export function updateDebt(ctx: ServiceContext, input: ApiParsed<'debts.update'>): { ok: true } {
  const row = getDebtRow(ctx, input.id);
  if (row.mode === 'free' && input.totalCents != null && input.totalCents < row.paymentsCents) {
    throw rule(`O valor total não pode ser menor que o já pago (${formatBRL(row.paymentsCents)}).`);
  }
  ctx.db.transaction(() => {
    ctx.db.run(
      `UPDATE debts SET creditor = $creditor, description = $description, interest_rate_bp = $rate, notes = $notes,
         total_cents = CASE WHEN mode = 'free' AND $total IS NOT NULL THEN $total ELSE total_cents END, updated_at = $now WHERE id = $id`,
      {
        id: input.id,
        creditor: input.creditor,
        description: input.description,
        rate: input.interestRateBp,
        notes: input.notes,
        total: input.totalCents ?? null,
        now: nowStamp(),
      },
    );
  });
  return { ok: true };
}

export function payDebt(ctx: ServiceContext, input: ApiParsed<'debts.pay'>): { ok: true } {
  const debt = toDebt(ctx, getDebtRow(ctx, input.debtId));
  if (debt.mode === 'installments') throw rule('Esta dívida é parcelada: registre o pagamento marcando a parcela como paga.');
  if (debt.status !== 'active') throw rule('Esta dívida não está ativa.');
  if (input.amountCents > debt.remainingCents) {
    throw new AppError('VALIDATION', `O valor é maior que o saldo devedor (${formatBRL(debt.remainingCents)}).`);
  }
  ctx.db.transaction(() => {
    ctx.db.run("INSERT INTO payments (kind, debt_id, amount_cents, date, notes) VALUES ('debt', $id, $amount, $date, $notes)", {
      id: input.debtId,
      amount: input.amountCents,
      date: input.date,
      notes: input.notes,
    });
  });
  return { ok: true };
}

export function deleteDebtPayment(ctx: ServiceContext, paymentId: number): { ok: true } {
  const exists = ctx.db.scalar<number>("SELECT COUNT(*) FROM payments WHERE id = ? AND kind = 'debt'", [paymentId]) ?? 0;
  if (!exists) throw notFound('Pagamento');
  ctx.db.transaction(() => ctx.db.run('DELETE FROM payments WHERE id = ?', [paymentId]));
  return { ok: true };
}

/** Cancela a dívida (ex.: renegociada ou perdoada): parcelas futuras pendentes são canceladas. */
export function cancelDebt(ctx: ServiceContext, id: number): { ok: true } {
  const row = getDebtRow(ctx, id);
  ctx.db.transaction(() => {
    ctx.db.run("UPDATE debts SET status = 'cancelled', updated_at = ? WHERE id = ?", [nowStamp(), id]);
    if (row.planId) {
      ctx.db.run("UPDATE installments SET status = 'cancelled', updated_at = ? WHERE plan_id = ? AND status = 'pending'", [nowStamp(), row.planId]);
      ctx.db.run("UPDATE installment_plans SET status = 'cancelled', updated_at = ? WHERE id = ?", [nowStamp(), row.planId]);
    }
  });
  return { ok: true };
}

export function deleteDebt(ctx: ServiceContext, id: number): { ok: true } {
  const row = getDebtRow(ctx, id);
  const paidInstallments = row.planId
    ? (ctx.db.scalar<number>("SELECT COUNT(*) FROM installments WHERE plan_id = ? AND status = 'paid'", [row.planId]) ?? 0)
    : 0;
  if (row.paymentsCents > 0 || paidInstallments > 0) {
    throw rule('Esta dívida já tem pagamentos registrados. Para manter o histórico, use "Cancelar dívida".');
  }
  ctx.db.transaction(() => {
    for (const plan of listPlans(ctx, { status: 'all', cardId: null, includeDebts: true }).filter((p) => p.debtId === id)) {
      deletePlan(ctx, plan.id, { allowDebt: true });
    }
    ctx.db.run('DELETE FROM debts WHERE id = ?', [id]);
  });
  return { ok: true };
}
