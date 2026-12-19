import { describe, expect, it } from 'vitest';
import {
  anticipateInstallments,
  cancelFutureInstallments,
  deletePlan,
  getPlan,
  listPlans,
  payInstallment,
  previewPlan,
  settlePlan,
  unpayInstallment,
} from '../../src/main/services/plans';
import { getPlanning } from '../../src/main/services/overview';
import { currentBalance } from '../../src/main/services/flows';
import { setSettings } from '../../src/main/services/settings';
import { sumCents } from '../../src/shared/money';
import { AppError } from '../../src/shared/errors';
import { makeEnv, plan } from './helpers';

describe('parcelamentos automáticos', () => {
  it('R$ 5.000,00 em 10x cria 10 parcelas de R$ 500,00 distribuídas nos meses', async () => {
    const { ctx, category } = await makeEnv();
    const { id } = plan(ctx, {
      description: 'Notebook',
      totalCents: 500000,
      installments: 10,
      purchaseDate: '2026-12-10',
      firstDueDate: '2027-01-10',
      dueDay: 10,
      categoryId: category('Compras'),
    });
    const p = getPlan(ctx, id);
    expect(p.installments).toHaveLength(10);
    expect(p.installments.every((i) => i.amountCents === 50000)).toBe(true);
    expect(p.installments.map((i) => i.dueDate)).toEqual([
      '2027-01-10',
      '2027-02-10',
      '2027-03-10',
      '2027-04-10',
      '2027-05-10',
      '2027-06-10',
      '2027-07-10',
      '2027-08-10',
      '2027-09-10',
      '2027-10-10',
    ]);
    expect(p.pendingCount).toBe(10);
    expect(p.installmentCents).toBe(50000);
    expect(p.status).toBe('active');

    // Planejamento mensal atualizado automaticamente.
    const planning = getPlanning(ctx, '2027-01', 12);
    expect(planning.months.slice(0, 10).every((m) => m.installment === 50000)).toBe(true);
    expect(planning.months[10]!.installment).toBe(0);
  });

  it('trata diferença de centavos (R$ 1.000,00 em 3x) mantendo o total exato', async () => {
    const { ctx } = await makeEnv();
    const { id } = plan(ctx, { totalCents: 100000, installments: 3, firstDueDate: '2027-01-05' });
    const p = getPlan(ctx, id);
    expect(p.installments.map((i) => i.amountCents)).toEqual([33334, 33333, 33333]);
    expect(sumCents(p.installments.map((i) => i.amountCents))).toBe(100000);
  });

  it('respeita a regra de arredondamento das configurações', async () => {
    const { ctx } = await makeEnv();
    setSettings(ctx, { installmentRounding: 'last' });
    const { id } = plan(ctx, { totalCents: 100000, installments: 3, firstDueDate: '2027-01-05' });
    expect(getPlan(ctx, id).installments.map((i) => i.amountCents)).toEqual([33333, 33333, 33334]);
  });

  it('aceita o valor da parcela em vez do total (12x de R$ 99,90)', async () => {
    const { ctx } = await makeEnv();
    const { id } = plan(ctx, { mode: 'installment', totalCents: undefined, installmentCents: 9990, installments: 12, firstDueDate: '2027-01-05' });
    expect(getPlan(ctx, id).totalCents).toBe(119880);
  });

  it('evita duplicidade: exige confirmação para cadastrar uma compra idêntica', async () => {
    const { ctx } = await makeEnv();
    const input = { description: 'Geladeira', totalCents: 300000, installments: 6, purchaseDate: '2026-12-01', firstDueDate: '2027-01-05' };
    plan(ctx, input);
    let error: unknown;
    try {
      plan(ctx, { ...input, description: '  geladeira ' });
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).code).toBe('DUPLICATE');
    expect(listPlans(ctx, { status: 'all', cardId: null, includeDebts: false })).toHaveLength(1);
    plan(ctx, { ...input, force: true });
    expect(listPlans(ctx, { status: 'all', cardId: null, includeDebts: false })).toHaveLength(2);
    // A restrição UNIQUE impede parcelas duplicadas no banco.
    const planId = listPlans(ctx, { status: 'all', cardId: null, includeDebts: false })[0]!.id;
    expect(() => ctx.db.run("INSERT INTO installments (plan_id, number, amount_cents, due_date) VALUES (?, 1, 1, '2027-01-01')", [planId])).toThrow(
      /UNIQUE/i,
    );
  });

  it('controla parcelas pagas, pendentes e restantes; pagar e desfazer', async () => {
    const env = await makeEnv('2027-01-12');
    const { ctx } = env;
    setSettings(ctx, { initialBalanceDate: '2027-01-01' });
    const { id } = plan(ctx, { totalCents: 120000, installments: 12, purchaseDate: '2027-01-01', firstDueDate: '2027-01-10' });
    const first = getPlan(ctx, id).installments[0]!;
    payInstallment(ctx, { installmentId: first.id, date: '2027-01-10' });
    let p = getPlan(ctx, id);
    expect(p.paidCount).toBe(1);
    expect(p.pendingCount).toBe(11);
    expect(p.pendingCents).toBe(110000);
    expect(p.nextDueDate).toBe('2027-02-10');
    expect(currentBalance(ctx)).toBe(-10000);
    expect(() => payInstallment(ctx, { installmentId: first.id, date: '2027-01-10' })).toThrow(/já está paga/);
    unpayInstallment(ctx, first.id);
    p = getPlan(ctx, id);
    expect(p.paidCount).toBe(0);
    expect(currentBalance(ctx)).toBe(0);
  });

  it('antecipação com desconto: parcelas pagas hoje e removidas dos meses futuros', async () => {
    const { ctx } = await makeEnv('2027-01-12');
    const { id } = plan(ctx, { totalCents: 500000, installments: 10, purchaseDate: '2027-01-01', firstDueDate: '2027-01-10' });
    const inst = getPlan(ctx, id).installments;
    anticipateInstallments(ctx, { planId: id, installmentIds: [inst[8]!.id, inst[9]!.id], date: '2027-01-12', discountCents: 5000 });
    const p = getPlan(ctx, id);
    const [i9, i10] = [p.installments[8]!, p.installments[9]!];
    expect(i9.status).toBe('paid');
    expect(i9.anticipated).toBe(true);
    expect(i9.originalDueDate).toBe('2027-09-10');
    expect(i9.dueDate).toBe('2027-01-12');
    expect(i9.discountCents + i10.discountCents).toBe(5000);
    expect((i9.paidCents ?? 0) + (i10.paidCents ?? 0)).toBe(95000);
    const planning = getPlanning(ctx, '2027-01', 10);
    expect(planning.months[0]!.installment).toBe(50000 + 95000);
    expect(planning.months[8]!.installment).toBe(0);
    expect(planning.months[9]!.installment).toBe(0);
    // Não se antecipa parcela já vencida
    expect(() => anticipateInstallments(ctx, { planId: id, installmentIds: [inst[0]!.id], date: '2027-01-12', discountCents: 0 })).toThrow(/já venceu/);
  });

  it('quitação antecipada com desconto rateado exatamente', async () => {
    const { ctx } = await makeEnv('2027-01-12');
    const { id } = plan(ctx, { totalCents: 350000, installments: 7, purchaseDate: '2027-01-01', firstDueDate: '2027-02-10' });
    settlePlan(ctx, { planId: id, date: '2027-01-12', discountCents: 10000 });
    const p = getPlan(ctx, id);
    expect(p.status).toBe('settled');
    expect(p.pendingCount).toBe(0);
    expect(sumCents(p.installments.map((i) => i.discountCents))).toBe(10000);
    expect(p.paidCents).toBe(340000);
    expect(p.installments.every((i) => i.paidDate === '2027-01-12')).toBe(true);
    expect(() => settlePlan(ctx, { planId: id, date: '2027-01-12', discountCents: 0 })).toThrow(/não está mais ativo/);
  });

  it('cancelamento de parcelas futuras', async () => {
    const { ctx } = await makeEnv('2027-01-12');
    const { id } = plan(ctx, { totalCents: 120000, installments: 12, purchaseDate: '2027-01-01', firstDueDate: '2027-02-10' });
    expect(cancelFutureInstallments(ctx, { planId: id, fromNumber: 7 })).toEqual({ cancelled: 6 });
    let p = getPlan(ctx, id);
    expect(p.cancelledCount).toBe(6);
    expect(p.pendingCount).toBe(6);
    expect(p.status).toBe('active');
    expect(p.pendingCents).toBe(60000);
    cancelFutureInstallments(ctx, { planId: id, fromNumber: 1 });
    p = getPlan(ctx, id);
    expect(p.status).toBe('cancelled');
  });

  it('exclusão bloqueada quando há parcela paga', async () => {
    const { ctx } = await makeEnv('2027-01-12');
    const a = plan(ctx, { description: 'A', totalCents: 2000, installments: 2, firstDueDate: '2027-01-12', purchaseDate: '2027-01-12' });
    payInstallment(ctx, { installmentId: getPlan(ctx, a.id).installments[0]!.id, date: '2027-01-12' });
    expect(() => deletePlan(ctx, a.id)).toThrow(/parcelas pagas/);
    const b = plan(ctx, { description: 'B', totalCents: 2000, installments: 2, firstDueDate: '2027-01-12', purchaseDate: '2027-01-12' });
    deletePlan(ctx, b.id);
    expect(() => getPlan(ctx, b.id)).toThrow(/não encontrado/);
  });

  it('prévia não grava nada', async () => {
    const { ctx } = await makeEnv();
    const preview = previewPlan(ctx, {
      description: 'X',
      mode: 'total',
      totalCents: 1000,
      installments: 3,
      purchaseDate: '2026-12-15',
      firstDueDate: '2027-01-31',
      categoryId: null,
      paymentMethod: 'bank_slip',
      cardId: null,
      notes: null,
      force: false,
    });
    expect(preview.items.map((i) => [i.amountCents, i.dueDate])).toEqual([
      [334, '2027-01-31'],
      [333, '2027-02-28'],
      [333, '2027-03-31'],
    ]);
    expect(ctx.db.scalar('SELECT COUNT(*) FROM installment_plans')).toBe(0);
  });
});
