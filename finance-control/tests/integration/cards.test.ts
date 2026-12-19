import { describe, expect, it } from 'vitest';
import {
  adjustInvoice,
  deleteCard,
  deleteInvoicePayment,
  getInvoiceDetail,
  listCardInvoices,
  listCards,
  payInvoice,
  updateCard,
} from '../../src/main/services/cards';
import { anticipateInstallments, cancelFutureInstallments, getPlan } from '../../src/main/services/plans';
import { currentBalance } from '../../src/main/services/flows';
import { getReport } from '../../src/main/services/reports';
import { getPlanning } from '../../src/main/services/overview';
import { createExpense } from '../../src/main/services/expenses';
import { setSettings } from '../../src/main/services/settings';
import { card, makeEnv, plan } from './helpers';

async function scenario() {
  const env = await makeEnv('2026-12-15');
  setSettings(env.ctx, { initialBalanceDate: '2026-12-01', initialBalanceCents: 1000000 });
  const cardId = card(env.ctx, { closingDay: 25, dueDay: 5, limitCents: 500000 });
  const tv = plan(env.ctx, {
    description: 'TV',
    totalCents: 300000,
    installments: 3,
    purchaseDate: '2026-12-10',
    paymentMethod: 'credit_card',
    cardId,
    firstDueDate: undefined,
    categoryId: env.category('Compras'),
  });
  const market = plan(env.ctx, {
    description: 'Mercado',
    totalCents: 25000,
    installments: 1,
    purchaseDate: '2026-12-14',
    paymentMethod: 'credit_card',
    cardId,
    firstDueDate: undefined,
    categoryId: env.category('Mercado'),
  });
  return { ...env, cardId, tvId: tv.id, marketId: market.id };
}

describe('cartões de crédito e faturas', () => {
  it('distribui compras parceladas entre as faturas corretas', async () => {
    const { ctx, cardId, tvId } = await scenario();
    const invoices = listCardInvoices(ctx, cardId);
    expect(invoices.map((i) => [i.referenceMonth, i.dueDate, i.totalCents])).toEqual([
      ['2027-01', '2027-01-05', 125000],
      ['2027-02', '2027-02-05', 100000],
      ['2027-03', '2027-03-05', 100000],
    ]);
    expect(invoices[0]!.status).toBe('open');
    expect(invoices[1]!.status).toBe('future');
    const tv = getPlan(ctx, tvId);
    expect(tv.firstDueDate).toBe('2027-01-05');
    expect(tv.installments.map((i) => i.invoiceMonth)).toEqual(['2027-01', '2027-02', '2027-03']);
    // Parcelas de cartão não podem ser "pagas" individualmente: paga-se a fatura.
    expect(tv.installments.every((i) => !i.canPay)).toBe(true);
  });

  it('controla limite utilizado e disponível', async () => {
    const { ctx } = await scenario();
    const [c] = listCards(ctx);
    expect(c!.usedCents).toBe(325000);
    expect(c!.availableCents).toBe(175000);
    expect(c!.usagePercent).toBe(65);
    expect(c!.openInvoice?.referenceMonth).toBe('2027-01');
    expect(c!.activePlans).toBe(2);
  });

  it('pagamento parcial e total da fatura; excluir pagamento desfaz', async () => {
    const env = await scenario();
    const { ctx, cardId, setToday } = env;
    setToday('2027-01-04');
    const jan = listCardInvoices(ctx, cardId)[0]!;
    expect(jan.status).toBe('closed');
    payInvoice(ctx, { invoiceId: jan.id, amountCents: 50000, date: '2027-01-04', notes: null });
    let detail = getInvoiceDetail(ctx, jan.id);
    expect(detail.status).toBe('partial');
    expect(detail.remainingCents).toBe(75000);
    expect(listCards(ctx)[0]!.usedCents).toBe(275000);
    expect(() => payInvoice(ctx, { invoiceId: jan.id, amountCents: 80000, date: '2027-01-04', notes: null })).toThrow(/maior que o saldo/);

    payInvoice(ctx, { invoiceId: jan.id, amountCents: 75000, date: '2027-01-04', notes: null });
    detail = getInvoiceDetail(ctx, jan.id);
    expect(detail.status).toBe('paid');
    expect(detail.items.every((i) => i.status === 'paid')).toBe(true);
    expect(listCards(ctx)[0]!.usedCents).toBe(200000);
    expect(getPlan(ctx, env.tvId).paidCount).toBe(1);

    deleteInvoicePayment(ctx, detail.payments[1]!.id);
    detail = getInvoiceDetail(ctx, jan.id);
    expect(detail.status).toBe('partial');
    expect(detail.items.every((i) => i.status === 'pending')).toBe(true);
  });

  it('fatura vencida e não paga', async () => {
    const { ctx, cardId, setToday } = await scenario();
    setToday('2027-01-06');
    expect(listCardInvoices(ctx, cardId)[0]!.status).toBe('overdue');
  });

  it('NÃO conta compra e pagamento da fatura como duas despesas', async () => {
    const { ctx, cardId, setToday } = await scenario();
    // Compras no cartão não alteram o saldo.
    expect(currentBalance(ctx)).toBe(1000000);
    setToday('2027-01-04');
    const jan = listCardInvoices(ctx, cardId)[0]!;
    payInvoice(ctx, { invoiceId: jan.id, amountCents: 125000, date: '2027-01-04', notes: null });
    // O pagamento da fatura reduz o saldo uma única vez.
    expect(currentBalance(ctx)).toBe(1000000 - 125000);

    const report = getReport(ctx, { from: '2026-12-01', to: '2027-03-31', type: 'all' });
    // Despesas por categoria contam as compras (325.000), nunca o pagamento da fatura.
    expect(report.totals.expenseCents).toBe(325000);
    expect(report.expensesByCategory.map((c) => [c.name, c.totalCents])).toEqual([
      ['Compras', 300000],
      ['Mercado', 25000],
    ]);
    // O fluxo de caixa conta o pagamento da fatura (e não as compras).
    expect(report.cashflow.invoicePaymentsCents).toBe(125000);
    expect(report.cashflow.paidDirectCents).toBe(0);

    // No planejamento, o cartão aparece apenas como fatura.
    const planning = getPlanning(ctx, '2027-01', 3);
    expect(planning.months.map((m) => [m.invoice, m.installment])).toEqual([
      [125000, 0],
      [100000, 0],
      [100000, 0],
    ]);
  });

  it('despesa lançada como "cartão de crédito" vira compra na fatura', async () => {
    const { ctx, cardId, category } = await scenario();
    const r = createExpense(ctx, {
      description: 'Farmácia',
      amountCents: 4590,
      dueDate: '2026-12-15',
      categoryId: category('Saúde'),
      paymentMethod: 'credit_card',
      cardId,
      installments: 1,
      paid: false,
      paidDate: null,
      notes: null,
      force: false,
    });
    expect(r.kind).toBe('plan');
    expect(listCardInvoices(ctx, cardId)[0]!.totalCents).toBe(125000 + 4590);
    expect(ctx.db.scalar('SELECT COUNT(*) FROM expenses')).toBe(0);
  });

  it('antecipação no cartão traz a parcela para a fatura aberta, com desconto', async () => {
    const { ctx, cardId, tvId, setToday } = await scenario();
    setToday('2027-01-04'); // fatura aberta agora: 2027-02
    const third = getPlan(ctx, tvId).installments[2]!;
    anticipateInstallments(ctx, { planId: tvId, installmentIds: [third.id], date: '2027-01-04', discountCents: 1000 });
    const invoices = listCardInvoices(ctx, cardId);
    expect(invoices.map((i) => [i.referenceMonth, i.totalCents])).toEqual([
      ['2027-01', 125000],
      ['2027-02', 199000],
    ]);
    const moved = getPlan(ctx, tvId).installments[2]!;
    expect(moved.invoiceMonth).toBe('2027-02');
    expect(moved.anticipated).toBe(true);
    expect(moved.effectiveCents).toBe(99000);
  });

  it('cancelar parcelas futuras libera o limite', async () => {
    const { ctx, tvId } = await scenario();
    cancelFutureInstallments(ctx, { planId: tvId, fromNumber: 2 });
    const [c] = listCards(ctx);
    expect(c!.usedCents).toBe(125000);
  });

  it('ajustes de fatura (juros/estornos) entram no total', async () => {
    const { ctx, cardId } = await scenario();
    const jan = listCardInvoices(ctx, cardId)[0]!;
    adjustInvoice(ctx, { invoiceId: jan.id, adjustmentCents: 1590, notes: 'IOF' });
    expect(getInvoiceDetail(ctx, jan.id).totalCents).toBe(126590);
    expect(() => adjustInvoice(ctx, { invoiceId: jan.id, adjustmentCents: -200000, notes: null })).toThrow(/negativo/);
  });

  it('mudança no dia de fechamento recalcula faturas futuras', async () => {
    const { ctx, cardId } = await scenario();
    updateCard(ctx, { id: cardId, name: 'Cartão', brand: null, lastDigits: null, limitCents: 500000, closingDay: 28, dueDay: 8, color: '#111827' });
    const inv = listCardInvoices(ctx, cardId);
    expect(inv[0]!.closingDate).toBe('2026-12-28');
    expect(inv[0]!.dueDate).toBe('2027-01-08');
    expect(getPlan(ctx, getPlan(ctx, 1).id).installments[0]!.dueDate).toBe('2027-01-08');
  });

  it('não exclui cartão com compras', async () => {
    const { ctx, cardId } = await scenario();
    expect(() => deleteCard(ctx, cardId)).toThrow(/arquive/);
  });
});
