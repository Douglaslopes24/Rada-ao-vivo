/**
 * Compras e dívidas antigas cadastradas agora: opção "já paguei o que venceu antes de hoje".
 */
import { describe, expect, it } from 'vitest';
import { getPlan } from '../../src/main/services/plans';
import { getInvoiceDetail, listCardInvoices } from '../../src/main/services/cards';
import { createDebt, getDebt } from '../../src/main/services/debts';
import { getDashboard } from '../../src/main/services/overview';
import { updateSettings } from '../../src/main/services/settings';
import { card, makeEnv, plan } from './helpers';

describe('marcar como pagas as parcelas vencidas antes de hoje', () => {
  it('fora do cartão: parcelas passadas ficam pagas no próprio vencimento, as futuras continuam pendentes', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    const { id } = plan(ctx, { totalCents: 600000, installments: 6, purchaseDate: '2026-09-01', firstDueDate: '2026-09-10', markPastPaid: true });
    const p = getPlan(ctx, id);
    expect(p.installments.map((i) => i.status)).toEqual(['paid', 'paid', 'paid', 'paid', 'pending', 'pending']);
    expect(p.installments[0]!.paidDate).toBe('2026-09-10');
    expect(p.installments[3]!.paidCents).toBe(100000);
    expect(p.overdueCount).toBe(0);
    expect(p.pendingCents).toBe(200000);
  });

  it('sem a opção, as parcelas passadas ficam atrasadas (comportamento padrão)', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    const { id } = plan(ctx, { totalCents: 600000, installments: 6, purchaseDate: '2026-09-01', firstDueDate: '2026-09-10' });
    expect(getPlan(ctx, id).overdueCount).toBe(4);
  });

  it('parcela que vence hoje não é marcada como paga', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    const { id } = plan(ctx, { totalCents: 30000, installments: 3, purchaseDate: '2026-10-01', firstDueDate: '2026-10-15', markPastPaid: true });
    expect(getPlan(ctx, id).installments.map((i) => i.status)).toEqual(['paid', 'paid', 'pending']);
  });

  it('no cartão: paga a parte desta compra nas faturas vencidas, sem mexer nas abertas', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    const cardId = card(ctx, { closingDay: 25, dueDay: 5 });
    // Outra compra já existente na fatura de novembro (não deve ser paga automaticamente).
    plan(ctx, { description: 'Outra', totalCents: 10000, installments: 1, purchaseDate: '2026-10-10', paymentMethod: 'credit_card', cardId, firstDueDate: undefined });
    plan(ctx, { description: 'Notebook', totalCents: 360000, installments: 12, purchaseDate: '2026-10-02', paymentMethod: 'credit_card', cardId, firstDueDate: undefined, markPastPaid: true });
    const invoices = listCardInvoices(ctx, cardId);
    const nov = invoices.find((i) => i.referenceMonth === '2026-11')!;
    const dec = invoices.find((i) => i.referenceMonth === '2026-12')!;
    const jan = invoices.find((i) => i.referenceMonth === '2027-01')!;
    // Novembro (vence 05/11): notebook pago, a outra compra continua devendo → vencida com saldo.
    expect(nov.totalCents).toBe(40000);
    expect(nov.paidCents).toBe(30000);
    expect(nov.remainingCents).toBe(10000);
    expect(nov.status).toBe('overdue');
    // Dezembro (vence 05/12, já passou): só tem o notebook → quitada.
    expect(dec.paidCents).toBe(30000);
    expect(dec.status).toBe('paid');
    expect(getInvoiceDetail(ctx, dec.id).payments[0]!.date).toBe('2026-12-05');
    // Janeiro (aberta): nada pago.
    expect(jan.paidCents).toBe(0);
  });

  it('pagamentos antigos só afetam o saldo se forem depois da data do saldo inicial', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    updateSettings(ctx, { initialBalanceCents: 100000, initialBalanceDate: '2026-12-15' });
    plan(ctx, { totalCents: 600000, installments: 6, purchaseDate: '2026-09-01', firstDueDate: '2026-09-10', markPastPaid: true });
    expect(getDashboard(ctx).balanceCents).toBe(100000);
    updateSettings(ctx, { initialBalanceDate: '2026-12-01' });
    // A parcela de 10/12 foi paga depois de 01/12 → sai do saldo.
    expect(getDashboard(ctx).balanceCents).toBe(0);
  });

  it('dívida parcelada antiga: só as parcelas vencidas ficam pagas', async () => {
    const { ctx } = await makeEnv('2026-12-15');
    const { id } = createDebt(ctx, {
      creditor: 'Banco',
      description: 'Empréstimo',
      totalCents: undefined,
      installmentCents: 50000,
      installments: 10,
      interestRateBp: null,
      startDate: '2026-06-01',
      firstDueDate: '2026-07-05',
      mode: 'installments',
      paymentMethod: 'bank_slip',
      categoryId: null,
      notes: null,
      markPastPaid: true,
    });
    const d = getDebt(ctx, id);
    expect(d.paidInstallments).toBe(6);
    expect(d.paidCents).toBe(300000);
    expect(d.remainingCents).toBe(200000);
  });
});
