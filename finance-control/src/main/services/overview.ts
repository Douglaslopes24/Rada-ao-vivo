/**
 * Visões consolidadas: planejamento mensal/anual, dashboard, contas a pagar/receber,
 * calendário e alertas.
 */
import { computeAlerts, type Alert } from '../../core/alerts';
import { buildMonthlyPlan, isOutflow, pendingAmount, type FlowItem } from '../../core/planning';
import { addDays, addMonthsToKey, monthEnd, monthKey, monthsRange, monthStart } from '../../shared/dates';
import type { BillsData, CalendarData, DashboardData, PlanningData } from '../../shared/types';
import { budgetUsage } from './budgets';
import { listCards } from './cards';
import type { ServiceContext } from './context';
import { listDebts } from './debts';
import { currentBalance, gatherFlows, pendingBefore, realizedBalances } from './flows';
import { listGoals } from './goals';
import { expenseLines, totalsByCategory } from './lines';
import { getSettings } from './settings';

export function getPlanning(ctx: ServiceContext, startMonth: string, count: number): PlanningData {
  const today = ctx.today();
  const current = monthKey(today);
  const months = monthsRange(startMonth, count);
  const last = months[months.length - 1]!;
  // Busca desde o mês atual (ou antes) para projetar corretamente meses futuros.
  const fetchFrom = startMonth < current ? startMonth : current;
  const fetchTo = last > current ? last : current;
  const items = gatherFlows(ctx, monthStart(fetchFrom), monthEnd(fetchTo));
  const balance = currentBalance(ctx);
  const plan = buildMonthlyPlan(items, months, {
    today,
    currentBalance: balance,
    pendingBefore: pendingBefore(ctx, monthStart(fetchFrom)),
    realizedBalances: realizedBalances(
      ctx,
      months.filter((m) => m < current),
    ),
  });
  return { today, currentBalanceCents: balance, months: plan };
}

export function getAlerts(ctx: ServiceContext): Alert[] {
  const today = ctx.today();
  const s = getSettings(ctx);
  const limit = addDays(today, Math.max(s.alertDaysBefore, 0));
  const pending = [...pendingBefore(ctx, today), ...gatherFlows(ctx, today, limit, { pendingOnly: true })];
  return computeAlerts({
    today,
    month: monthKey(today),
    daysBefore: s.alertDaysBefore,
    pending,
    budgets: budgetUsage(ctx, monthKey(today)),
  });
}

export function getDashboard(ctx: ServiceContext): DashboardData {
  const today = ctx.today();
  const month = monthKey(today);
  const settings = getSettings(ctx);
  const balanceCents = currentBalance(ctx);

  const monthItems = gatherFlows(ctx, monthStart(month), monthEnd(month));
  const incomeItems = monthItems.filter((i) => !isOutflow(i));
  const outItems = monthItems.filter(isOutflow);
  const sum = (list: FlowItem[], f: (i: FlowItem) => number) => list.reduce((s, i) => s + f(i), 0);

  const overdueItems = pendingBefore(ctx, today).filter(isOutflow);
  const soonLimit = addDays(today, 7);
  const upcomingAll = gatherFlows(ctx, today, addDays(today, 30), { pendingOnly: true });
  const dueSoonItems = upcomingAll.filter((i) => isOutflow(i) && i.dueDate <= soonLimit);

  const debts = listDebts(ctx).filter((d) => d.status === 'active');
  const future = ctx.db.get<{ n: number; total: number; plans: number }>(
    `SELECT COUNT(*) AS n, COALESCE(SUM(i.amount_cents - i.discount_cents), 0) AS total, COUNT(DISTINCT i.plan_id) AS plans
     FROM installments i JOIN installment_plans p ON p.id = i.plan_id
     WHERE p.debt_id IS NULL AND i.status = 'pending' AND (p.installments_count > 1)`,
  ) ?? { n: 0, total: 0, plans: 0 };

  const planning = getPlanning(ctx, addMonthsToKey(month, -5), 12);
  const currentPlan = planning.months.find((m) => m.month === month)!;

  return {
    today,
    month,
    userName: settings.userName,
    balanceCents,
    income: {
      totalCents: sum(incomeItems, (i) => i.amountCents),
      receivedCents: sum(incomeItems, (i) => i.settledCents),
      pendingCents: sum(incomeItems, pendingAmount),
    },
    expenses: {
      totalCents: sum(outItems, (i) => i.amountCents),
      paidCents: sum(outItems, (i) => i.settledCents),
      pendingCents: sum(outItems, pendingAmount),
    },
    dueSoon: { count: dueSoonItems.length, totalCents: sum(dueSoonItems, pendingAmount) },
    overdue: { count: overdueItems.length, totalCents: sum(overdueItems, pendingAmount) },
    debts: { count: debts.length, totalCents: debts.reduce((s, d) => s + d.remainingCents, 0) },
    futureInstallments: { count: future.n, totalCents: future.total, plans: future.plans },
    projectedEndOfMonthCents: currentPlan.projectedBalance ?? balanceCents,
    cashflow: planning.months,
    balanceSeries: planning.months.map((m) => ({
      month: m.month,
      realizedCents: m.kind === 'past' ? m.realizedBalance : m.kind === 'current' ? balanceCents : null,
      projectedCents: m.kind === 'past' ? null : m.projectedBalance,
    })),
    expensesByCategory: totalsByCategory(expenseLines(ctx, monthStart(month), monthEnd(month))),
    upcoming: [...overdueItems, ...upcomingAll].slice(0, 8),
    alerts: getAlerts(ctx),
    cards: listCards(ctx).filter((c) => !c.archived),
    goals: listGoals(ctx)
      .filter((g) => !g.archived)
      .slice(0, 4),
  };
}

/** Contas a pagar e a receber: atrasadas + próximas (até `until`, padrão: fim do mês seguinte). */
export function getBills(ctx: ServiceContext, until?: string): BillsData {
  const today = ctx.today();
  const limit = until ?? monthEnd(addMonthsToKey(monthKey(today), 1));
  const items = [...pendingBefore(ctx, today), ...gatherFlows(ctx, today, limit, { pendingOnly: true })];
  return {
    today,
    payables: items.filter(isOutflow),
    receivables: items.filter((i) => !isOutflow(i)),
  };
}

export function getCalendar(ctx: ServiceContext, month: string): CalendarData {
  return { month, items: gatherFlows(ctx, monthStart(month), monthEnd(month)) };
}
