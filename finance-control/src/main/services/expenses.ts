/**
 * Despesas avulsas (variáveis) e ocorrências de despesas fixas.
 * Compras no cartão de crédito NÃO ficam aqui: viram parcelamentos no cartão
 * (1x ou mais), e entram nas faturas — regra que evita dupla contagem.
 */
import { formatDateBR } from '../../shared/dates';
import { formatBRL } from '../../shared/money';
import { AppError, notFound, rule } from '../../shared/errors';
import type { ApiParsed } from '../../shared/api';
import type { Expense } from '../../shared/types';
import { assertCategory } from './categories';
import { likePattern, nowStamp, type ServiceContext } from './context';
import { createPlan } from './plans';

const EXPENSE_SELECT = `
SELECT e.id, e.description, e.amount_cents AS amountCents, e.due_date AS dueDate, e.status, e.paid_date AS paidDate,
  e.paid_cents AS paidCents, e.expense_type AS expenseType, e.payment_method AS paymentMethod, e.recurrence_id AS recurrenceId,
  e.notes, e.category_id AS categoryId, c.name AS categoryName, c.color AS categoryColor, c.icon AS categoryIcon
FROM expenses e LEFT JOIN categories c ON c.id = e.category_id`;

export function listExpenses(ctx: ServiceContext, f: ApiParsed<'expenses.list'>): Expense[] {
  const where = ["e.due_date BETWEEN $from AND $to", "e.status <> 'cancelled'"];
  const params: Record<string, string | number> = { from: f.from, to: f.to, today: ctx.today() };
  if (f.status === 'pending') where.push("e.status = 'pending'");
  if (f.status === 'paid') where.push("e.status = 'paid'");
  if (f.status === 'overdue') where.push("e.status = 'pending' AND e.due_date < $today");
  if (f.type !== 'all') {
    where.push('e.expense_type = $type');
    params.type = f.type;
  }
  if (f.categoryId) {
    where.push('e.category_id = $categoryId');
    params.categoryId = f.categoryId;
  }
  if (f.search?.trim()) {
    where.push("e.description LIKE $search ESCAPE '\\'");
    params.search = likePattern(f.search.trim());
  }
  return ctx.db.all<Expense>(`${EXPENSE_SELECT} WHERE ${where.join(' AND ')} ORDER BY e.due_date, e.id`, params);
}

export function getExpense(ctx: ServiceContext, id: number): Expense {
  const row = ctx.db.get<Expense>(`${EXPENSE_SELECT} WHERE e.id = ?`, [id]);
  if (!row) throw notFound('Despesa');
  return row;
}

export function createExpense(ctx: ServiceContext, input: ApiParsed<'expenses.create'>): { kind: 'expense' | 'plan'; id: number } {
  assertCategory(ctx, input.categoryId, 'expense');
  // Compra no cartão ou parcelada: vira parcelamento (com faturas, se for cartão).
  if (input.paymentMethod === 'credit_card' || input.installments > 1) {
    const plan = createPlan(ctx, {
      description: input.description,
      mode: 'total',
      totalCents: input.amountCents,
      installments: input.installments,
      purchaseDate: input.dueDate,
      firstDueDate: input.paymentMethod === 'credit_card' ? undefined : input.dueDate,
      categoryId: input.categoryId,
      paymentMethod: input.paymentMethod,
      cardId: input.paymentMethod === 'credit_card' ? input.cardId : null,
      notes: input.notes,
      force: input.force,
    });
    return { kind: 'plan', id: plan.id };
  }
  if (!input.force) {
    const dup = ctx.db.scalar<number>(
      `SELECT id FROM expenses WHERE lower(trim(description)) = lower(trim(?)) AND amount_cents = ? AND due_date = ? AND status <> 'cancelled' LIMIT 1`,
      [input.description, input.amountCents, input.dueDate],
    );
    if (dup) {
      throw new AppError(
        'DUPLICATE',
        `Já existe a despesa "${input.description}" de ${formatBRL(input.amountCents)} com vencimento em ${formatDateBR(input.dueDate)}. Deseja cadastrar mesmo assim?`,
        { duplicateId: dup },
      );
    }
  }
  const paidDate = input.paid ? (input.paidDate ?? (input.dueDate <= ctx.today() ? input.dueDate : ctx.today())) : null;
  return ctx.db.transaction(() => {
    const id = ctx.db.run(
      `INSERT INTO expenses (description, amount_cents, due_date, status, paid_date, paid_cents, category_id, payment_method, notes)
       VALUES ($description, $amount, $dueDate, $status, $paidDate, $paidCents, $categoryId, $method, $notes)`,
      {
        description: input.description,
        amount: input.amountCents,
        dueDate: input.dueDate,
        status: input.paid ? 'paid' : 'pending',
        paidDate,
        paidCents: input.paid ? input.amountCents : null,
        categoryId: input.categoryId,
        method: input.paymentMethod,
        notes: input.notes,
      },
    ).lastId;
    return { kind: 'expense' as const, id };
  });
}

export function updateExpense(ctx: ServiceContext, input: ApiParsed<'expenses.update'>): { ok: true } {
  getExpense(ctx, input.id);
  assertCategory(ctx, input.categoryId, 'expense');
  ctx.db.transaction(() => {
    ctx.db.run(
      `UPDATE expenses SET description = $description, amount_cents = $amount, due_date = $dueDate, category_id = $categoryId,
         payment_method = $method, notes = $notes,
         paid_cents = CASE WHEN status = 'paid' AND paid_cents = amount_cents THEN $amount ELSE paid_cents END,
         customized = CASE WHEN recurrence_id IS NOT NULL THEN 1 ELSE customized END, updated_at = $now
       WHERE id = $id`,
      {
        id: input.id,
        description: input.description,
        amount: input.amountCents,
        dueDate: input.dueDate,
        categoryId: input.categoryId,
        method: input.paymentMethod,
        notes: input.notes,
        now: nowStamp(),
      },
    );
  });
  return { ok: true };
}

export function deleteExpense(ctx: ServiceContext, id: number): { ok: true } {
  const e = getExpense(ctx, id);
  ctx.db.transaction(() => {
    if (e.recurrenceId) {
      // Ocorrência de despesa fixa: marca como cancelada para não ser gerada novamente.
      ctx.db.run("UPDATE expenses SET status = 'cancelled', paid_date = NULL, paid_cents = NULL, customized = 1, updated_at = ? WHERE id = ?", [
        nowStamp(),
        id,
      ]);
    } else {
      ctx.db.run('DELETE FROM expenses WHERE id = ?', [id]);
    }
  });
  return { ok: true };
}

export function payExpense(ctx: ServiceContext, input: ApiParsed<'expenses.pay'>): { ok: true } {
  const e = getExpense(ctx, input.id);
  if (e.status === 'paid') throw rule('Esta despesa já está paga.');
  ctx.db.transaction(() => {
    ctx.db.run("UPDATE expenses SET status = 'paid', paid_date = $date, paid_cents = $paid, updated_at = $now WHERE id = $id", {
      id: input.id,
      date: input.date,
      paid: input.amountCents ?? e.amountCents,
      now: nowStamp(),
    });
  });
  return { ok: true };
}

export function unpayExpense(ctx: ServiceContext, id: number): { ok: true } {
  const e = getExpense(ctx, id);
  if (e.status !== 'paid') throw rule('Esta despesa não está paga.');
  ctx.db.transaction(() => {
    ctx.db.run("UPDATE expenses SET status = 'pending', paid_date = NULL, paid_cents = NULL, updated_at = ? WHERE id = ?", [nowStamp(), id]);
  });
  return { ok: true };
}
