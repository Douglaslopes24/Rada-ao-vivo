import { describe, expect, it } from 'vitest';
import {
  createRecurrence,
  deleteRecurrence,
  endRecurrence,
  ensureRecurrencesGenerated,
  listRecurrences,
  pauseRecurrence,
  resumeRecurrence,
  updateRecurrence,
} from '../../src/main/services/recurrences';
import { deleteExpense, listExpenses, payExpense, updateExpense } from '../../src/main/services/expenses';
import { listIncomes } from '../../src/main/services/incomes';
import { listCardInvoices } from '../../src/main/services/cards';
import type { ApiParsed } from '../../src/shared/api';
import type { ServiceContext } from '../../src/main/services/context';
import { card, makeEnv } from './helpers';

function rec(ctx: ServiceContext, o: Partial<ApiParsed<'recurrences.create'>> = {}) {
  return createRecurrence(ctx, {
    kind: 'expense',
    description: 'Aluguel',
    amountCents: 150000,
    categoryId: null,
    paymentMethod: 'bank_slip',
    cardId: null,
    frequency: 'monthly',
    intervalUnit: 'month',
    intervalCount: 1,
    startDate: '2026-12-05',
    endDate: null,
    maxOccurrences: null,
    notes: null,
    ...o,
  }).id;
}

const allExpenses = (ctx: ServiceContext) => listExpenses(ctx, { from: '1900-01-01', to: '2100-12-31', status: 'all', type: 'all', categoryId: null });

describe('recorrências e despesas fixas', () => {
  it('gera vencimentos mensais futuros até o horizonte de 36 meses, sem duplicar', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    rec(ctx);
    const list = allExpenses(ctx);
    expect(list).toHaveLength(37); // dez/2026 a dez/2029
    expect(list[0]!.dueDate).toBe('2026-12-05');
    expect(list[36]!.dueDate).toBe('2029-12-05');
    expect(list.every((e) => e.expenseType === 'fixed')).toBe(true);
    expect(ensureRecurrencesGenerated(ctx)).toBe(0);
    expect(allExpenses(ctx)).toHaveLength(37);
  });

  it('estende o horizonte com a passagem do tempo', async () => {
    const env = await makeEnv('2026-12-15');
    rec(env.ctx);
    env.setToday('2027-01-20');
    expect(ensureRecurrencesGenerated(env.ctx)).toBe(1);
    expect(allExpenses(env.ctx).at(-1)!.dueDate).toBe('2030-01-05');
  });

  it('pausar remove pendências futuras; retomar volta a gerar a partir da data', async () => {
    const env = await makeEnv('2026-12-15');
    const id = rec(env.ctx);
    env.setToday('2027-01-20');
    pauseRecurrence(env.ctx, id);
    expect(allExpenses(env.ctx).map((e) => e.dueDate)).toEqual(['2026-12-05', '2027-01-05']);
    expect(listRecurrences(env.ctx)[0]!.status).toBe('paused');
    expect(ensureRecurrencesGenerated(env.ctx)).toBe(0);

    env.setToday('2027-03-10');
    resumeRecurrence(env.ctx, id);
    const dates = allExpenses(env.ctx).map((e) => e.dueDate);
    expect(dates.slice(0, 3)).toEqual(['2026-12-05', '2027-01-05', '2027-04-05']);
    expect(dates.at(-1)).toBe('2030-03-05');
  });

  it('alterar valor vale dali em diante e preserva pagas e editadas', async () => {
    const env = await makeEnv('2026-12-15');
    const id = rec(env.ctx);
    const [dec, jan, feb] = allExpenses(env.ctx);
    payExpense(env.ctx, { id: dec!.id, date: '2026-12-05' });
    updateExpense(env.ctx, { id: feb!.id, description: 'Aluguel (reajuste negociado)', amountCents: 155000, dueDate: '2027-02-05', categoryId: null, paymentMethod: 'bank_slip', notes: null });
    updateRecurrence(env.ctx, {
      id,
      kind: 'expense',
      description: 'Aluguel',
      amountCents: 160000,
      categoryId: null,
      paymentMethod: 'bank_slip',
      cardId: null,
      frequency: 'monthly',
      intervalUnit: 'month',
      intervalCount: 1,
      startDate: '2026-12-05',
      endDate: null,
      maxOccurrences: null,
      notes: null,
      applyFrom: '2026-12-15',
    });
    const list = allExpenses(env.ctx);
    expect(list).toHaveLength(37);
    expect(list[0]).toMatchObject({ dueDate: '2026-12-05', amountCents: 150000, status: 'paid' });
    expect(list[1]).toMatchObject({ dueDate: '2027-01-05', amountCents: 160000 });
    expect(list[2]).toMatchObject({ dueDate: '2027-02-05', amountCents: 155000 });
    expect(list[3]).toMatchObject({ dueDate: '2027-03-05', amountCents: 160000 });
    void jan;
  });

  it('mudar o dia não duplica o mês que já tem ocorrência paga', async () => {
    const env = await makeEnv('2026-12-15');
    const id = rec(env.ctx);
    payExpense(env.ctx, { id: allExpenses(env.ctx)[0]!.id, date: '2026-12-05' });
    updateRecurrence(env.ctx, {
      id,
      kind: 'expense',
      description: 'Aluguel',
      amountCents: 150000,
      categoryId: null,
      paymentMethod: 'bank_slip',
      cardId: null,
      frequency: 'monthly',
      intervalUnit: 'month',
      intervalCount: 1,
      startDate: '2026-12-20',
      endDate: null,
      maxOccurrences: null,
      notes: null,
      applyFrom: '2026-12-15',
    });
    const dec = allExpenses(env.ctx).filter((e) => e.dueDate.startsWith('2026-12'));
    expect(dec).toHaveLength(1);
    expect(allExpenses(env.ctx)[1]!.dueDate).toBe('2027-01-20');
  });

  it('excluir uma ocorrência a pula sem recriá-la', async () => {
    const env = await makeEnv('2026-12-15');
    rec(env.ctx);
    const jan = allExpenses(env.ctx)[1]!;
    deleteExpense(env.ctx, jan.id);
    ensureRecurrencesGenerated(env.ctx);
    expect(allExpenses(env.ctx).find((e) => e.dueDate === '2027-01-05')).toBeUndefined();
    expect(allExpenses(env.ctx)).toHaveLength(36);
  });

  it('encerrar remove ocorrências posteriores e impede novas', async () => {
    const env = await makeEnv('2026-12-15');
    const id = rec(env.ctx);
    endRecurrence(env.ctx, id, '2027-03-31');
    expect(allExpenses(env.ctx).map((e) => e.dueDate)).toEqual(['2026-12-05', '2027-01-05', '2027-02-05', '2027-03-05']);
    env.setToday('2027-04-10');
    ensureRecurrencesGenerated(env.ctx);
    expect(allExpenses(env.ctx)).toHaveLength(4);
    expect(listRecurrences(env.ctx)[0]!.status).toBe('ended');
  });

  it('semanal, anual e com quantidade limitada', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    createRecurrence(ctx, {
      kind: 'income',
      description: 'Freela semanal',
      amountCents: 30000,
      categoryId: null,
      paymentMethod: null,
      cardId: null,
      frequency: 'weekly',
      intervalUnit: 'week',
      intervalCount: 1,
      startDate: '2026-12-04',
      endDate: '2026-12-31',
      maxOccurrences: null,
      notes: null,
    });
    expect(listIncomes(ctx, { from: '2026-01-01', to: '2030-12-31', status: 'all', categoryId: null }).map((i) => i.date)).toEqual([
      '2026-12-04',
      '2026-12-11',
      '2026-12-18',
      '2026-12-25',
    ]);
    rec(ctx, { description: 'IPVA', frequency: 'yearly', startDate: '2027-01-20' });
    expect(allExpenses(ctx).map((e) => e.dueDate)).toEqual(['2027-01-20', '2028-01-20', '2029-01-20']);
    rec(ctx, { description: 'Curso', frequency: 'monthly', startDate: '2026-11-10', maxOccurrences: 6 });
    // 6 ocorrências a partir de nov/2026; nov já passou e não é gerada automaticamente.
    expect(allExpenses(ctx).filter((e) => e.description === 'Curso').map((e) => e.dueDate)).toEqual([
      '2026-12-10',
      '2027-01-10',
      '2027-02-10',
      '2027-03-10',
      '2027-04-10',
    ]);
  });

  it('personalizada: a cada 2 meses', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    rec(ctx, { description: 'Dedetização', frequency: 'custom', intervalUnit: 'month', intervalCount: 2, startDate: '2026-12-01', endDate: '2027-06-30' });
    expect(allExpenses(ctx).map((e) => e.dueDate)).toEqual(['2026-12-01', '2027-02-01', '2027-04-01', '2027-06-01']);
  });

  it('assinatura no cartão vira compra mensal na fatura', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    const cardId = card(ctx, { closingDay: 25, dueDay: 5 });
    const id = rec(ctx, { description: 'Streaming', amountCents: 3990, paymentMethod: 'credit_card', cardId, startDate: '2026-12-08' });
    const invoices = listCardInvoices(ctx, cardId);
    expect(invoices[0]).toMatchObject({ referenceMonth: '2027-01', totalCents: 3990 });
    expect(invoices).toHaveLength(37);
    expect(ensureRecurrencesGenerated(ctx)).toBe(0);
    pauseRecurrence(ctx, id);
    // Compra de 08/12 já aconteceu (antes de hoje)? Não: ainda não faturada, mas é anterior à pausa? A pausa vale a partir de hoje.
    expect(listCardInvoices(ctx, cardId).map((i) => i.referenceMonth)).toEqual(['2027-01']);
    deleteRecurrence(ctx, id);
    expect(listRecurrences(ctx)).toHaveLength(0);
  });
});
