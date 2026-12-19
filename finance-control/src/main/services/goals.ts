/**
 * Metas financeiras (reserva de emergência, viagem, troca de carro…).
 * As contribuições são registros de quanto foi guardado para a meta; elas não
 * alteram o saldo em conta (o dinheiro continua sendo seu, apenas reservado).
 */
import { monthDiff, monthKey } from '../../shared/dates';
import { formatBRL } from '../../shared/money';
import { notFound, rule } from '../../shared/errors';
import type { ApiParsed } from '../../shared/api';
import type { Goal, GoalContribution } from '../../shared/types';
import { bool, nowStamp, type ServiceContext } from './context';

interface GoalRow {
  id: number;
  name: string;
  targetCents: number;
  targetDate: string | null;
  color: string;
  icon: string;
  archived: number;
  notes: string | null;
}

export function listGoals(ctx: ServiceContext): Goal[] {
  const today = ctx.today();
  const goals = ctx.db.all<GoalRow>(
    `SELECT id, name, target_cents AS targetCents, target_date AS targetDate, color, icon, archived, notes
     FROM goals ORDER BY archived, COALESCE(target_date, '9999-12-31'), name COLLATE NOCASE`,
  );
  const contributions = ctx.db.all<GoalContribution>(
    'SELECT id, goal_id AS goalId, amount_cents AS amountCents, date, notes FROM goal_contributions ORDER BY date DESC, id DESC',
  );
  return goals.map((g) => {
    const own = contributions.filter((c) => c.goalId === g.id);
    const savedCents = own.reduce((s, c) => s + c.amountCents, 0);
    const remainingCents = Math.max(0, g.targetCents - savedCents);
    let monthsLeft: number | null = null;
    let monthlyNeededCents: number | null = null;
    if (g.targetDate) {
      monthsLeft = Math.max(0, monthDiff(monthKey(today), monthKey(g.targetDate)));
      // Inclui o mês atual na conta: até o mês da data-alvo.
      const months = Math.max(1, monthsLeft + (g.targetDate >= today ? 1 : 0));
      monthlyNeededCents = remainingCents === 0 ? 0 : Math.ceil(remainingCents / months);
    }
    return {
      id: g.id,
      name: g.name,
      targetCents: g.targetCents,
      targetDate: g.targetDate,
      color: g.color,
      icon: g.icon,
      archived: bool(g.archived),
      notes: g.notes,
      savedCents,
      remainingCents,
      progress: Math.min(1, Math.max(0, savedCents / g.targetCents)),
      achieved: savedCents >= g.targetCents,
      monthsLeft,
      monthlyNeededCents,
      contributions: own,
    };
  });
}

function assertGoal(ctx: ServiceContext, id: number): void {
  if (!ctx.db.scalar<number>('SELECT COUNT(*) FROM goals WHERE id = ?', [id])) throw notFound('Meta');
}

export function createGoal(ctx: ServiceContext, input: ApiParsed<'goals.create'>): { id: number } {
  return ctx.db.transaction(() => ({
    id: ctx.db.run(
      'INSERT INTO goals (name, target_cents, target_date, color, icon, notes) VALUES ($name, $targetCents, $targetDate, $color, $icon, $notes)',
      input,
    ).lastId,
  }));
}

export function updateGoal(ctx: ServiceContext, input: ApiParsed<'goals.update'>): { ok: true } {
  assertGoal(ctx, input.id);
  ctx.db.transaction(() =>
    ctx.db.run(
      `UPDATE goals SET name = $name, target_cents = $targetCents, target_date = $targetDate, color = $color, icon = $icon,
         notes = $notes, archived = $archived, updated_at = $now WHERE id = $id`,
      { ...input, now: nowStamp() },
    ),
  );
  return { ok: true };
}

export function deleteGoal(ctx: ServiceContext, id: number): { ok: true } {
  assertGoal(ctx, id);
  ctx.db.transaction(() => ctx.db.run('DELETE FROM goals WHERE id = ?', [id]));
  return { ok: true };
}

export function contributeGoal(ctx: ServiceContext, input: ApiParsed<'goals.contribute'>): { ok: true } {
  assertGoal(ctx, input.goalId);
  if (input.amountCents < 0) {
    const saved = ctx.db.scalar<number>('SELECT COALESCE(SUM(amount_cents), 0) FROM goal_contributions WHERE goal_id = ?', [input.goalId]) ?? 0;
    if (saved + input.amountCents < 0) throw rule(`Não é possível retirar mais do que o guardado (${formatBRL(saved)}).`);
  }
  ctx.db.transaction(() =>
    ctx.db.run('INSERT INTO goal_contributions (goal_id, amount_cents, date, notes) VALUES ($goalId, $amountCents, $date, $notes)', input),
  );
  return { ok: true };
}

export function deleteContribution(ctx: ServiceContext, id: number): { ok: true } {
  if (!ctx.db.scalar<number>('SELECT COUNT(*) FROM goal_contributions WHERE id = ?', [id])) throw notFound('Contribuição');
  ctx.db.transaction(() => ctx.db.run('DELETE FROM goal_contributions WHERE id = ?', [id]));
  return { ok: true };
}
