/**
 * Orçamento mensal por categoria. Um orçamento pode ser "padrão" (vale para todos os
 * meses) ou específico de um mês (tem prioridade sobre o padrão).
 */
import { monthEnd, monthStart } from '../../shared/dates';
import type { ApiParsed } from '../../shared/api';
import type { BudgetOverview, BudgetRow } from '../../shared/types';
import type { BudgetUsage } from '../../core/alerts';
import { rule } from '../../shared/errors';
import { assertCategory } from './categories';
import { nowStamp, type ServiceContext } from './context';
import { expenseLines } from './lines';

export function getBudgets(ctx: ServiceContext, month: string): BudgetOverview {
  const categories = ctx.db.all<{ id: number; name: string; color: string; icon: string; archived: number }>(
    "SELECT id, name, color, icon, archived FROM categories WHERE kind = 'expense' ORDER BY name COLLATE NOCASE",
  );
  const budgets = ctx.db.all<{ categoryId: number; month: string | null; amount: number }>(
    'SELECT category_id AS categoryId, month, amount_cents AS amount FROM budgets WHERE month IS NULL OR month = ?',
    [month],
  );
  const spent = new Map<number, number>();
  for (const l of expenseLines(ctx, monthStart(month), monthEnd(month))) {
    if (l.categoryId != null) spent.set(l.categoryId, (spent.get(l.categoryId) ?? 0) + l.amountCents);
  }
  const rows: BudgetRow[] = [];
  for (const c of categories) {
    const def = budgets.find((b) => b.categoryId === c.id && b.month === null)?.amount ?? null;
    const specific = budgets.find((b) => b.categoryId === c.id && b.month === month)?.amount ?? null;
    const budget = specific ?? def;
    const s = spent.get(c.id) ?? 0;
    if (c.archived && budget == null && s === 0) continue;
    rows.push({
      categoryId: c.id,
      categoryName: c.name,
      categoryColor: c.color,
      categoryIcon: c.icon,
      budgetCents: budget,
      defaultBudgetCents: def,
      monthBudgetCents: specific,
      spentCents: s,
      remainingCents: budget == null ? null : budget - s,
      usage: budget == null || budget === 0 ? null : Math.round((s / budget) * 1000) / 10,
    });
  }
  rows.sort((a, b) => Number(b.budgetCents != null) - Number(a.budgetCents != null) || b.spentCents - a.spentCents);
  return {
    month,
    rows,
    totalBudgetCents: rows.reduce((t, r) => t + (r.budgetCents ?? 0), 0),
    totalSpentCents: rows.reduce((t, r) => t + r.spentCents, 0),
  };
}

export function budgetUsage(ctx: ServiceContext, month: string): BudgetUsage[] {
  return getBudgets(ctx, month)
    .rows.filter((r) => r.budgetCents != null)
    .map((r) => ({ categoryId: r.categoryId, categoryName: r.categoryName, limitCents: r.budgetCents!, spentCents: r.spentCents }));
}

export function setBudget(ctx: ServiceContext, input: ApiParsed<'budgets.set'>): { ok: true } {
  assertCategory(ctx, input.categoryId, 'expense');
  if (input.scope === 'month' && !input.month) throw rule('Informe o mês do orçamento.');
  const month = input.scope === 'month' ? input.month! : null;
  ctx.db.transaction(() => {
    if (month === null) ctx.db.run('DELETE FROM budgets WHERE category_id = ? AND month IS NULL', [input.categoryId]);
    else ctx.db.run('DELETE FROM budgets WHERE category_id = ? AND month = ?', [input.categoryId, month]);
    if (input.amountCents > 0) {
      ctx.db.run('INSERT INTO budgets (category_id, month, amount_cents, updated_at) VALUES (?, ?, ?, ?)', [
        input.categoryId,
        month,
        input.amountCents,
        nowStamp(),
      ]);
    }
  });
  return { ok: true };
}
