import { formatDateBR } from '../../shared/dates';
import { formatBRL } from '../../shared/money';
import { AppError, notFound, rule } from '../../shared/errors';
import type { ApiParsed } from '../../shared/api';
import type { Income } from '../../shared/types';
import { assertCategory } from './categories';
import { likePattern, nowStamp, type ServiceContext } from './context';

const INCOME_SELECT = `
SELECT i.id, i.description, i.amount_cents AS amountCents, i.date, i.status, i.received_date AS receivedDate,
  i.recurrence_id AS recurrenceId, i.notes, i.category_id AS categoryId, c.name AS categoryName,
  c.color AS categoryColor, c.icon AS categoryIcon
FROM incomes i LEFT JOIN categories c ON c.id = i.category_id`;

export function listIncomes(ctx: ServiceContext, f: ApiParsed<'incomes.list'>): Income[] {
  const where = ['i.date BETWEEN $from AND $to', "i.status <> 'cancelled'"];
  const params: Record<string, string | number> = { from: f.from, to: f.to };
  if (f.status !== 'all') {
    where.push('i.status = $status');
    params.status = f.status;
  }
  if (f.categoryId) {
    where.push('i.category_id = $categoryId');
    params.categoryId = f.categoryId;
  }
  if (f.search?.trim()) {
    where.push("i.description LIKE $search ESCAPE '\\'");
    params.search = likePattern(f.search.trim());
  }
  return ctx.db.all<Income>(`${INCOME_SELECT} WHERE ${where.join(' AND ')} ORDER BY i.date, i.id`, params);
}

export function getIncome(ctx: ServiceContext, id: number): Income {
  const row = ctx.db.get<Income>(`${INCOME_SELECT} WHERE i.id = ?`, [id]);
  if (!row) throw notFound('Receita');
  return row;
}

export function createIncome(ctx: ServiceContext, input: ApiParsed<'incomes.create'>): { id: number } {
  assertCategory(ctx, input.categoryId, 'income');
  const dup = ctx.db.scalar<number>(
    `SELECT id FROM incomes WHERE lower(trim(description)) = lower(trim(?)) AND amount_cents = ? AND date = ? AND status <> 'cancelled' LIMIT 1`,
    [input.description, input.amountCents, input.date],
  );
  if (dup && !input.force) {
    throw new AppError(
      'DUPLICATE',
      `Já existe a receita "${input.description}" de ${formatBRL(input.amountCents)} em ${formatDateBR(input.date)}. Deseja cadastrar mesmo assim?`,
      { duplicateId: dup },
    );
  }
  const receivedDate = input.received ? (input.receivedDate ?? (input.date <= ctx.today() ? input.date : ctx.today())) : null;
  return ctx.db.transaction(() => ({
    id: ctx.db.run(
      `INSERT INTO incomes (description, amount_cents, date, status, received_date, category_id, notes)
       VALUES ($description, $amount, $date, $status, $receivedDate, $categoryId, $notes)`,
      {
        description: input.description,
        amount: input.amountCents,
        date: input.date,
        status: input.received ? 'received' : 'pending',
        receivedDate,
        categoryId: input.categoryId,
        notes: input.notes,
      },
    ).lastId,
  }));
}

export function updateIncome(ctx: ServiceContext, input: ApiParsed<'incomes.update'>): { ok: true } {
  getIncome(ctx, input.id);
  assertCategory(ctx, input.categoryId, 'income');
  ctx.db.transaction(() => {
    ctx.db.run(
      `UPDATE incomes SET description = $description, amount_cents = $amount, date = $date, category_id = $categoryId,
         notes = $notes, status = $status, received_date = $receivedDate,
         customized = CASE WHEN recurrence_id IS NOT NULL THEN 1 ELSE customized END, updated_at = $now
       WHERE id = $id`,
      {
        id: input.id,
        description: input.description,
        amount: input.amountCents,
        date: input.date,
        categoryId: input.categoryId,
        notes: input.notes,
        status: input.received ? 'received' : 'pending',
        receivedDate: input.received ? (input.receivedDate ?? input.date) : null,
        now: nowStamp(),
      },
    );
  });
  return { ok: true };
}

export function deleteIncome(ctx: ServiceContext, id: number): { ok: true } {
  const inc = getIncome(ctx, id);
  ctx.db.transaction(() => {
    if (inc.recurrenceId) {
      ctx.db.run("UPDATE incomes SET status = 'cancelled', received_date = NULL, customized = 1, updated_at = ? WHERE id = ?", [nowStamp(), id]);
    } else {
      ctx.db.run('DELETE FROM incomes WHERE id = ?', [id]);
    }
  });
  return { ok: true };
}

export function receiveIncome(ctx: ServiceContext, input: ApiParsed<'incomes.receive'>): { ok: true } {
  const inc = getIncome(ctx, input.id);
  if (inc.status === 'received') throw rule('Esta receita já foi recebida.');
  ctx.db.transaction(() => {
    ctx.db.run(
      `UPDATE incomes SET status = 'received', received_date = $date, amount_cents = $amount, updated_at = $now,
         customized = CASE WHEN recurrence_id IS NOT NULL AND $amount <> amount_cents THEN 1 ELSE customized END WHERE id = $id`,
      { id: input.id, date: input.date, amount: input.amountCents ?? inc.amountCents, now: nowStamp() },
    );
  });
  return { ok: true };
}

export function unreceiveIncome(ctx: ServiceContext, id: number): { ok: true } {
  const inc = getIncome(ctx, id);
  if (inc.status !== 'received') throw rule('Esta receita não está marcada como recebida.');
  ctx.db.transaction(() => {
    ctx.db.run("UPDATE incomes SET status = 'pending', received_date = NULL, updated_at = ? WHERE id = ?", [nowStamp(), id]);
  });
  return { ok: true };
}
