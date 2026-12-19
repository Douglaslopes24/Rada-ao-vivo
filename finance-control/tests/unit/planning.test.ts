import { describe, expect, it } from 'vitest';
import { computeAlerts, digestAlerts } from '../../src/core/alerts';
import { balanceAt, buildMonthlyPlan, flowStatus, realizedBalancesByMonth, type FlowItem } from '../../src/core/planning';

let seq = 0;
function item(partial: Partial<FlowItem> & Pick<FlowItem, 'group' | 'dueDate' | 'amountCents'>): FlowItem {
  seq++;
  return {
    key: `t:${seq}`,
    source: partial.group === 'income' ? 'income' : partial.group === 'invoice' ? 'invoice' : 'expense',
    sourceId: seq,
    description: `Item ${seq}`,
    settledCents: 0,
    status: 'pending',
    ...partial,
  };
}

describe('planejamento mensal', () => {
  const today = '2026-12-15';

  it('soma grupos por mês de vencimento e calcula comprometido e saldo do mês', () => {
    const items = [
      item({ group: 'income', dueDate: '2026-12-05', amountCents: 500000, settledCents: 500000, status: 'settled' }),
      item({ group: 'fixed', dueDate: '2026-12-10', amountCents: 150000, settledCents: 150000, status: 'settled' }),
      item({ group: 'variable', dueDate: '2026-12-20', amountCents: 30000 }),
      item({ group: 'installment', dueDate: '2026-12-20', amountCents: 50000 }),
      item({ group: 'invoice', dueDate: '2026-12-25', amountCents: 80000 }),
      item({ group: 'debt', dueDate: '2026-12-28', amountCents: 20000 }),
      item({ group: 'income', dueDate: '2027-01-05', amountCents: 500000 }),
      item({ group: 'fixed', dueDate: '2027-01-10', amountCents: 150000 }),
      item({ group: 'installment', dueDate: '2027-01-20', amountCents: 50000 }),
    ];
    const plan = buildMonthlyPlan(items, ['2026-12', '2027-01', '2027-02'], { today, currentBalance: 350000 });
    const dec = plan[0]!;
    expect(dec.income).toBe(500000);
    expect(dec.committed).toBe(150000 + 30000 + 50000 + 80000 + 20000);
    expect(dec.net).toBe(500000 - 330000);
    // saldo atual 3.500 − pendências do mês (300 + 500 + 800 + 200) = 1.700
    expect(dec.projectedBalance).toBe(350000 - 180000);
    const jan = plan[1]!;
    expect(jan.projectedBalance).toBe(170000 + 500000 - 150000 - 50000);
    const feb = plan[2]!;
    expect(feb.committed).toBe(0);
    expect(feb.projectedBalance).toBe(jan.projectedBalance);
  });

  it('inclui contas atrasadas de meses anteriores no saldo previsto do mês atual', () => {
    const overdue = item({ group: 'variable', dueDate: '2026-11-20', amountCents: 10000 });
    const plan = buildMonthlyPlan([], ['2026-12'], { today, currentBalance: 100000, pendingBefore: [overdue] });
    expect(plan[0]!.projectedBalance).toBe(90000);
  });

  it('considera pagamentos parciais (faturas)', () => {
    const inv = item({ group: 'invoice', dueDate: '2026-12-25', amountCents: 100000, settledCents: 40000, status: 'partial' });
    const plan = buildMonthlyPlan([inv], ['2026-12'], { today, currentBalance: 100000 });
    expect(plan[0]!.invoice).toBe(100000);
    expect(plan[0]!.pendingOutflow).toBe(60000);
    expect(plan[0]!.projectedBalance).toBe(40000);
  });

  it('meses passados exibem saldo realizado e não projeção', () => {
    const realized = new Map([['2026-11', 123400]]);
    const plan = buildMonthlyPlan([], ['2026-11', '2026-12'], { today, currentBalance: 0, realizedBalances: realized });
    expect(plan[0]!.kind).toBe('past');
    expect(plan[0]!.projectedBalance).toBeNull();
    expect(plan[0]!.realizedBalance).toBe(123400);
    expect(plan[1]!.kind).toBe('current');
  });

  it('horizonte iniciando no futuro acumula os meses intermediários', () => {
    const items = [
      item({ group: 'income', dueDate: '2027-01-05', amountCents: 1000 }),
      item({ group: 'fixed', dueDate: '2027-02-05', amountCents: 300 }),
    ];
    const plan = buildMonthlyPlan(items, ['2027-02'], { today, currentBalance: 0 });
    expect(plan[0]!.projectedBalance).toBe(700);
  });

  it('status do fluxo', () => {
    expect(flowStatus(100, 0)).toBe('pending');
    expect(flowStatus(100, 50)).toBe('partial');
    expect(flowStatus(100, 100)).toBe('settled');
  });
});

describe('saldo em regime de caixa', () => {
  const movements = [
    { date: '2026-10-05', amountCents: 500000 },
    { date: '2026-10-10', amountCents: -150000 },
    { date: '2026-11-05', amountCents: 500000 },
    { date: '2026-11-25', amountCents: -400000 },
    { date: '2026-09-01', amountCents: -999999 }, // antes do saldo inicial: ignorado
  ];

  it('saldo atual considera apenas movimentos desde a data do saldo inicial', () => {
    expect(balanceAt(100000, '2026-10-01', movements, '2026-12-15')).toBe(100000 + 500000 - 150000 + 500000 - 400000);
    expect(balanceAt(100000, '2026-10-01', movements, '2026-10-31')).toBe(450000);
  });

  it('saldo realizado por fim de mês', () => {
    const r = realizedBalancesByMonth(100000, '2026-10-01', movements, ['2026-10', '2026-11']);
    expect(r.get('2026-10')).toBe(450000);
    expect(r.get('2026-11')).toBe(550000);
  });
});

describe('alertas', () => {
  const today = '2026-12-15';
  it('classifica atrasadas, próximas, faturas e orçamento', () => {
    const pending = [
      item({ group: 'variable', dueDate: '2026-12-10', amountCents: 5000, description: 'Luz' }),
      item({ group: 'fixed', dueDate: '2026-12-16', amountCents: 9000, description: 'Internet' }),
      item({ group: 'invoice', dueDate: '2026-12-17', amountCents: 70000, description: 'Fatura Nubank' }),
      item({ group: 'fixed', dueDate: '2026-12-30', amountCents: 9000, description: 'Longe' }),
      item({ group: 'income', dueDate: '2026-12-01', amountCents: 9000, description: 'Freela' }),
    ];
    const alerts = computeAlerts({
      today,
      month: '2026-12',
      daysBefore: 3,
      pending,
      budgets: [
        { categoryId: 1, categoryName: 'Mercado', limitCents: 100000, spentCents: 120000 },
        { categoryId: 2, categoryName: 'Lazer', limitCents: 100000, spentCents: 95000 },
        { categoryId: 3, categoryName: 'Saúde', limitCents: 100000, spentCents: 10000 },
      ],
    });
    const types = alerts.map((a) => a.type).sort();
    expect(types).toEqual(['budget_exceeded', 'budget_warning', 'due_soon', 'income_overdue', 'invoice_due', 'overdue'].sort());
    expect(alerts[0]!.severity).toBe('danger');
    const digests = digestAlerts(alerts, today);
    expect(digests.map((d) => d.key)).toContain('overdue:2026-12-15');
    expect(digests.find((d) => d.key.startsWith('budget_exceeded'))).toBeTruthy();
  });

  it('ignora itens já quitados', () => {
    const paid = item({ group: 'variable', dueDate: '2026-12-10', amountCents: 5000, settledCents: 5000, status: 'settled' });
    expect(computeAlerts({ today, month: '2026-12', daysBefore: 3, pending: [paid], budgets: [] })).toEqual([]);
  });
});
