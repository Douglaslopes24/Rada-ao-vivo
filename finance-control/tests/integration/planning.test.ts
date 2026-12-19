import { describe, expect, it } from 'vitest';
import { getAlerts, getBills, getCalendar, getDashboard, getPlanning } from '../../src/main/services/overview';
import { currentBalance } from '../../src/main/services/flows';
import { expenseLines } from '../../src/main/services/lines';
import { createExpense, payExpense } from '../../src/main/services/expenses';
import { createIncome } from '../../src/main/services/incomes';
import { createDebt, deleteDebtPayment, getDebt, listDebts, payDebt } from '../../src/main/services/debts';
import { contributeGoal, createGoal, listGoals } from '../../src/main/services/goals';
import { getBudgets, setBudget } from '../../src/main/services/budgets';
import { setSettings } from '../../src/main/services/settings';
import { payInstallment, getPlan } from '../../src/main/services/plans';
import type { ServiceContext } from '../../src/main/services/context';
import { card, makeEnv, plan, type TestEnv } from './helpers';

function expense(ctx: ServiceContext, description: string, amountCents: number, dueDate: string, extra: Record<string, unknown> = {}) {
  return createExpense(ctx, {
    description,
    amountCents,
    dueDate,
    categoryId: null,
    paymentMethod: 'pix',
    cardId: null,
    installments: 1,
    paid: false,
    paidDate: null,
    notes: null,
    force: false,
    ...extra,
  }).id;
}

function income(ctx: ServiceContext, description: string, amountCents: number, date: string, received = false) {
  return createIncome(ctx, {
    description,
    amountCents,
    date,
    categoryId: null,
    received,
    receivedDate: received ? date : null,
    notes: null,
    force: true,
  }).id;
}

/**
 * Cenário em 15/12/2026, saldo inicial R$ 10.000,00 em 01/12/2026:
 *  - salário recebido R$ 5.000 (05/12) e salário a receber R$ 5.000 (05/01)
 *  - mercado pago R$ 300 (12/12), luz atrasada R$ 200 (10/12), internet a vencer R$ 100 (20/12)
 *  - geladeira no boleto 3x R$ 300 (jan–mar), tênis no cartão 2x R$ 300 (faturas jan–fev)
 *  - empréstimo 6x R$ 500 (jan–jun)
 */
async function scenario(): Promise<TestEnv & { debtId: number; fridgeId: number }> {
  const env = await makeEnv('2026-12-15');
  const { ctx } = env;
  setSettings(ctx, { initialBalanceDate: '2026-12-01', initialBalanceCents: 1000000 });
  income(ctx, 'Salário', 500000, '2026-12-05', true);
  income(ctx, 'Salário', 500000, '2027-01-05');
  expense(ctx, 'Mercado', 30000, '2026-12-12', { paid: true, paidDate: '2026-12-12', categoryId: env.category('Mercado') });
  expense(ctx, 'Luz', 20000, '2026-12-10');
  expense(ctx, 'Internet', 10000, '2026-12-20');
  const fridgeId = plan(ctx, { description: 'Geladeira', totalCents: 90000, installments: 3, purchaseDate: '2026-12-15', firstDueDate: '2027-01-10' }).id;
  const cardId = card(ctx);
  plan(ctx, { description: 'Tênis', totalCents: 60000, installments: 2, purchaseDate: '2026-12-14', firstDueDate: undefined, paymentMethod: 'credit_card', cardId });
  const debtId = createDebt(ctx, {
    creditor: 'Banco',
    description: 'Empréstimo pessoal',
    totalCents: undefined,
    installmentCents: 50000,
    installments: 6,
    interestRateBp: null,
    startDate: '2026-12-15',
    firstDueDate: '2027-01-15',
    mode: 'installments',
    paymentMethod: 'bank_slip',
    categoryId: null,
    notes: null,
  }).id;
  return { ...env, debtId, fridgeId };
}

describe('planejamento mensal e saldo', () => {
  it('saldo atual considera apenas o que foi efetivamente pago/recebido', async () => {
    const { ctx } = await scenario();
    expect(currentBalance(ctx)).toBe(1000000 + 500000 - 30000);
  });

  it('monta cada mês com receitas, fixas, variáveis, parcelas, faturas e dívidas', async () => {
    const { ctx } = await scenario();
    const p = getPlanning(ctx, '2026-12', 7);
    const pick = (i: number) => {
      const m = p.months[i]!;
      return [m.month, m.kind, m.income, m.variable, m.installment, m.invoice, m.debt, m.committed, m.projectedBalance];
    };
    expect(pick(0)).toEqual(['2026-12', 'current', 500000, 60000, 0, 0, 0, 60000, 1440000]);
    expect(pick(1)).toEqual(['2027-01', 'future', 500000, 0, 30000, 30000, 50000, 110000, 1830000]);
    expect(pick(2)).toEqual(['2027-02', 'future', 0, 0, 30000, 30000, 50000, 110000, 1720000]);
    expect(pick(3)).toEqual(['2027-03', 'future', 0, 0, 30000, 0, 50000, 80000, 1640000]);
    expect(pick(6)).toEqual(['2027-06', 'future', 0, 0, 0, 0, 50000, 50000, 1490000]);
  });

  it('projeção começando em mês futuro parte do fim do mês corrente', async () => {
    const { ctx } = await scenario();
    const p = getPlanning(ctx, '2027-02', 2);
    expect(p.months.map((m) => m.projectedBalance)).toEqual([1720000, 1640000]);
  });

  it('visões de 12, 24 e 36 meses', async () => {
    const { ctx } = await scenario();
    for (const n of [12, 24, 36]) {
      const p = getPlanning(ctx, '2026-12', n);
      expect(p.months).toHaveLength(n);
    }
    expect(getPlanning(ctx, '2026-12', 36).months.at(-1)!.month).toBe('2029-11');
  });

  it('total comprometido no planejamento bate com o total de despesas por categoria', async () => {
    const { ctx } = await scenario();
    const months = getPlanning(ctx, '2026-12', 7).months;
    const committed = months.reduce((s, m) => s + m.committed, 0);
    const lines = expenseLines(ctx, '2026-12-01', '2027-06-30');
    expect(committed).toBe(510000);
    expect(lines.reduce((s, l) => s + l.amountCents, 0)).toBe(committed);
  });

  it('meses encerrados mostram o saldo realizado', async () => {
    const env = await scenario();
    env.setToday('2027-01-20');
    payExpense(env.ctx, { id: env.db.scalar<number>("SELECT id FROM expenses WHERE description = 'Luz'")!, date: '2027-01-02' });
    const fridge = getPlan(env.ctx, env.fridgeId).installments[0]!;
    payInstallment(env.ctx, { installmentId: fridge.id, date: '2027-01-10' });
    const p = getPlanning(env.ctx, '2026-12', 2);
    expect(p.months[0]).toMatchObject({ month: '2026-12', kind: 'past', realizedBalance: 1470000, projectedBalance: null });
    expect(p.months[1]!.kind).toBe('current');
    expect(currentBalance(env.ctx)).toBe(1470000 - 20000 - 30000);
  });
});

describe('dashboard, contas e alertas', () => {
  it('indicadores do mês', async () => {
    const { ctx } = await scenario();
    const d = getDashboard(ctx);
    expect(d.balanceCents).toBe(1470000);
    expect(d.income).toEqual({ totalCents: 500000, receivedCents: 500000, pendingCents: 0 });
    expect(d.expenses).toEqual({ totalCents: 60000, paidCents: 30000, pendingCents: 30000 });
    expect(d.overdue).toEqual({ count: 1, totalCents: 20000 });
    expect(d.dueSoon).toEqual({ count: 1, totalCents: 10000 });
    expect(d.debts).toEqual({ count: 1, totalCents: 300000 });
    expect(d.futureInstallments).toEqual({ count: 5, totalCents: 150000, plans: 2 });
    expect(d.projectedEndOfMonthCents).toBe(1440000);
    expect(d.cashflow).toHaveLength(12);
    expect(d.balanceSeries.find((b) => b.month === '2026-12')).toEqual({ month: '2026-12', realizedCents: 1470000, projectedCents: 1440000 });
    expect(d.expensesByCategory.find((c) => c.name === 'Mercado')?.totalCents).toBe(30000);
  });

  it('contas a pagar e calendário', async () => {
    const { ctx } = await scenario();
    const bills = getBills(ctx);
    expect(bills.payables.map((b) => b.description)).toEqual(expect.arrayContaining(['Luz', 'Internet']));
    expect(bills.receivables.map((b) => b.dueDate)).toEqual(['2027-01-05']);
    const jan = getCalendar(ctx, '2027-01');
    expect(jan.items.map((i) => i.dueDate).sort()).toEqual(['2027-01-05', '2027-01-05', '2027-01-10', '2027-01-15']);
  });

  it('alertas de atraso, vencimento próximo e orçamento estourado', async () => {
    const env = await scenario();
    setBudget(env.ctx, { categoryId: env.category('Mercado'), amountCents: 50000, scope: 'default' });
    expect(getAlerts(env.ctx).map((a) => a.type)).toContain('overdue');
    expect(getAlerts(env.ctx).map((a) => a.type)).not.toContain('budget_exceeded');
    expense(env.ctx, 'Mercado 2', 25000, '2026-12-16', { categoryId: env.category('Mercado') });
    const types = getAlerts(env.ctx).map((a) => a.type);
    expect(types).toContain('budget_exceeded');
    env.setToday('2026-12-18');
    expect(getAlerts(env.ctx).map((a) => a.type)).toContain('due_soon');
  });
});

describe('dívidas, metas e orçamentos', () => {
  it('dívida parcelada acompanha as parcelas pagas', async () => {
    const env = await scenario();
    const debt = getDebt(env.ctx, env.debtId);
    expect(debt.installments).toHaveLength(6);
    expect(debt.nextDueDate).toBe('2027-01-15');
    payInstallment(env.ctx, { installmentId: debt.installments[0]!.id, date: '2027-01-15' });
    const after = getDebt(env.ctx, env.debtId);
    expect(after.paidCents).toBe(50000);
    expect(after.remainingCents).toBe(250000);
    expect(after.paidInstallments).toBe(1);
    expect(() => payDebt(env.ctx, { debtId: env.debtId, amountCents: 100, date: '2026-12-15', notes: null })).toThrow(/parcela/);
  });

  it('dívida livre: pagamentos avulsos reduzem saldo devedor e o caixa', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    const id = createDebt(ctx, {
      creditor: 'João',
      description: 'Empréstimo',
      totalCents: 100000,
      interestRateBp: null,
      startDate: '2026-12-01',
      mode: 'free',
      paymentMethod: 'pix',
      categoryId: null,
      notes: null,
    }).id;
    const before = currentBalance(ctx);
    payDebt(ctx, { debtId: id, amountCents: 40000, date: '2026-12-15', notes: null });
    expect(getDebt(ctx, id)).toMatchObject({ paidCents: 40000, remainingCents: 60000, status: 'active' });
    expect(currentBalance(ctx)).toBe(before - 40000);
    expect(() => payDebt(ctx, { debtId: id, amountCents: 60001, date: '2026-12-15', notes: null })).toThrow(/maior que o saldo devedor/);
    payDebt(ctx, { debtId: id, amountCents: 60000, date: '2026-12-15', notes: null });
    expect(listDebts(ctx)[0]!.status).toBe('paid');
    deleteDebtPayment(ctx, getDebt(ctx, id).payments[0]!.id);
    expect(getDebt(ctx, id).status).toBe('active');
  });

  it('metas: progresso, retirada e valor mensal necessário', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    const id = createGoal(ctx, { name: 'Reserva', targetCents: 1200000, targetDate: '2027-11-30', color: '#10b981', icon: 'piggy-bank', notes: null }).id;
    contributeGoal(ctx, { goalId: id, amountCents: 300000, date: '2026-12-15', notes: null });
    contributeGoal(ctx, { goalId: id, amountCents: -60000, date: '2026-12-15', notes: 'retirada' });
    const [g] = listGoals(ctx);
    expect(g).toMatchObject({ savedCents: 240000, remainingCents: 960000, achieved: false, monthsLeft: 11 });
    expect(g!.progress).toBeCloseTo(0.2);
    expect(g!.monthlyNeededCents).toBe(80000); // 960.000 / 12 meses (dez a nov)
  });

  it('orçamento padrão e específico do mês', async () => {
    const env = await scenario();
    const mercado = env.category('Mercado');
    setBudget(env.ctx, { categoryId: mercado, amountCents: 50000, scope: 'default' });
    setBudget(env.ctx, { categoryId: mercado, amountCents: 20000, scope: 'month', month: '2026-12' });
    const dec = getBudgets(env.ctx, '2026-12').rows.find((r) => r.categoryId === mercado)!;
    expect(dec).toMatchObject({ budgetCents: 20000, spentCents: 30000, remainingCents: -10000 });
    const jan = getBudgets(env.ctx, '2027-01').rows.find((r) => r.categoryId === mercado)!;
    expect(jan).toMatchObject({ budgetCents: 50000, spentCents: 0 });
  });
});
