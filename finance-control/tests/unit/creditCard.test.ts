import { describe, expect, it } from 'vitest';
import { buildCardSchedule, invoiceDates, invoiceMonthForPurchase, invoiceStatus } from '../../src/core/creditCard';
import { sumCents } from '../../src/shared/money';

describe('ciclo da fatura', () => {
  it('fechamento antes do vencimento no mesmo mês (fecha 3, vence 10)', () => {
    expect(invoiceDates('2027-01', { closingDay: 3, dueDay: 10 })).toEqual({
      referenceMonth: '2027-01',
      closingDate: '2027-01-03',
      dueDate: '2027-01-10',
    });
  });

  it('fechamento no mês anterior (fecha 25, vence 5)', () => {
    expect(invoiceDates('2027-01', { closingDay: 25, dueDay: 5 })).toEqual({
      referenceMonth: '2027-01',
      closingDate: '2026-12-25',
      dueDate: '2027-01-05',
    });
  });

  it('dias 29–31 em fevereiro', () => {
    expect(invoiceDates('2027-03', { closingDay: 30, dueDay: 8 })).toEqual({
      referenceMonth: '2027-03',
      closingDate: '2027-02-28',
      dueDate: '2027-03-08',
    });
  });
});

describe('fatura de cada compra', () => {
  const cycle = { closingDay: 25, dueDay: 5 };

  it('compra antes do fechamento entra na fatura do próximo vencimento', () => {
    expect(invoiceMonthForPurchase('2026-12-20', cycle)).toBe('2027-01');
  });

  it('compra no dia do fechamento vai para a fatura seguinte', () => {
    expect(invoiceMonthForPurchase('2026-12-25', cycle)).toBe('2027-02');
  });

  it('compra logo após o fechamento', () => {
    expect(invoiceMonthForPurchase('2026-12-26', cycle)).toBe('2027-02');
  });

  it('ciclo no mesmo mês (fecha 3, vence 10)', () => {
    const c = { closingDay: 3, dueDay: 10 };
    expect(invoiceMonthForPurchase('2026-12-02', c)).toBe('2026-12');
    expect(invoiceMonthForPurchase('2026-12-03', c)).toBe('2027-01');
    expect(invoiceMonthForPurchase('2026-12-31', c)).toBe('2027-01');
  });
});

describe('compras parceladas distribuídas entre faturas', () => {
  it('R$ 1.000,00 em 3x a partir da fatura correta', () => {
    const s = buildCardSchedule(100000, 3, '2026-12-26', { closingDay: 25, dueDay: 5 });
    expect(s.map((i) => [i.number, i.amountCents, i.invoice.referenceMonth, i.invoice.dueDate])).toEqual([
      [1, 33334, '2027-02', '2027-02-05'],
      [2, 33333, '2027-03', '2027-03-05'],
      [3, 33333, '2027-04', '2027-04-05'],
    ]);
    expect(sumCents(s.map((i) => i.amountCents))).toBe(100000);
  });

  it('virada de ano', () => {
    const s = buildCardSchedule(120000, 12, '2026-11-10', { closingDay: 3, dueDay: 10 });
    expect(s[0]!.invoice.referenceMonth).toBe('2026-12');
    expect(s[11]!.invoice.referenceMonth).toBe('2027-11');
  });
});

describe('situação da fatura', () => {
  const base = { closingDate: '2027-01-03', dueDate: '2027-01-10', referenceMonth: '2027-01' };
  it('aberta, fechada, parcial, paga, vencida e futura', () => {
    expect(invoiceStatus({ ...base, totalCents: 1000, paidCents: 0 }, '2027-01-01', '2027-01')).toBe('open');
    expect(invoiceStatus({ ...base, totalCents: 1000, paidCents: 0 }, '2027-01-01', '2026-12')).toBe('future');
    expect(invoiceStatus({ ...base, totalCents: 1000, paidCents: 0 }, '2027-01-05', '2027-02')).toBe('closed');
    expect(invoiceStatus({ ...base, totalCents: 1000, paidCents: 400 }, '2027-01-05', '2027-02')).toBe('partial');
    expect(invoiceStatus({ ...base, totalCents: 1000, paidCents: 1000 }, '2027-01-05', '2027-02')).toBe('paid');
    expect(invoiceStatus({ ...base, totalCents: 1000, paidCents: 400 }, '2027-01-11', '2027-02')).toBe('overdue');
    expect(invoiceStatus({ ...base, totalCents: 0, paidCents: 0 }, '2027-01-11', '2027-02')).toBe('empty');
  });
});
