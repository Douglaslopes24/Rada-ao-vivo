import { describe, expect, it } from 'vitest';
import {
  buildInstallmentSchedule,
  distributeDiscount,
  installmentDueDate,
  summarizeInstallments,
  totalFromInstallmentValue,
} from '../../src/core/installments';
import { sumCents } from '../../src/shared/money';

describe('cálculo de parcelas', () => {
  it('exemplo do enunciado: R$ 5.000,00 em 10x = 10 parcelas de R$ 500,00', () => {
    const s = buildInstallmentSchedule({ totalCents: 500000, count: 10, firstDueDate: '2027-01-10', dueDay: 10 });
    expect(s).toHaveLength(10);
    expect(s.every((i) => i.amountCents === 50000)).toBe(true);
    expect(s.map((i) => i.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('trata diferença de centavos: R$ 1.000,00 em 3x', () => {
    const s = buildInstallmentSchedule({ totalCents: 100000, count: 3, firstDueDate: '2027-01-10', dueDay: 10 });
    expect(s.map((i) => i.amountCents)).toEqual([33334, 33333, 33333]);
    expect(sumCents(s.map((i) => i.amountCents))).toBe(100000);
  });

  it('R$ 100,00 em 7x com diferença na última parcela', () => {
    const s = buildInstallmentSchedule({ totalCents: 10000, count: 7, firstDueDate: '2027-01-05', dueDay: 5, rounding: 'last' });
    expect(s.map((i) => i.amountCents)).toEqual([1428, 1428, 1428, 1428, 1428, 1428, 1432]);
  });

  it('soma das parcelas sempre igual ao total (varredura)', () => {
    for (let total = 1; total <= 100003; total += 977) {
      for (let n = 1; n <= 24; n += 5) {
        if (total < n) continue;
        const s = buildInstallmentSchedule({ totalCents: total, count: n, firstDueDate: '2027-01-10', dueDay: 10 });
        expect(sumCents(s.map((i) => i.amountCents))).toBe(total);
      }
    }
  });

  it('converte valor da parcela em total', () => {
    expect(totalFromInstallmentValue(9990, 12)).toBe(119880);
  });
});

describe('distribuição mensal e vencimentos', () => {
  it('distribui uma parcela por mês, no dia de vencimento', () => {
    const s = buildInstallmentSchedule({ totalCents: 120000, count: 12, firstDueDate: '2027-01-15', dueDay: 15 });
    expect(s.map((i) => i.dueDate)).toEqual([
      '2027-01-15',
      '2027-02-15',
      '2027-03-15',
      '2027-04-15',
      '2027-05-15',
      '2027-06-15',
      '2027-07-15',
      '2027-08-15',
      '2027-09-15',
      '2027-10-15',
      '2027-11-15',
      '2027-12-15',
    ]);
  });

  it('dia 31 é limitado ao último dia de meses curtos e volta ao 31', () => {
    const s = buildInstallmentSchedule({ totalCents: 40000, count: 4, firstDueDate: '2027-01-31', dueDay: 31 });
    expect(s.map((i) => i.dueDate)).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
  });

  it('primeiro vencimento diferente do dia de vencimento recorrente', () => {
    expect(installmentDueDate('2027-01-20', 10, 1)).toBe('2027-01-20');
    expect(installmentDueDate('2027-01-20', 10, 2)).toBe('2027-02-10');
    expect(installmentDueDate('2027-11-20', 10, 3)).toBe('2028-01-10');
  });

  it('valida quantidade e dia', () => {
    expect(() => buildInstallmentSchedule({ totalCents: 100, count: 0, firstDueDate: '2027-01-01', dueDay: 1 })).toThrow();
    expect(() => buildInstallmentSchedule({ totalCents: 100, count: 2, firstDueDate: '2027-01-01', dueDay: 32 })).toThrow();
    expect(() => buildInstallmentSchedule({ totalCents: 0, count: 2, firstDueDate: '2027-01-01', dueDay: 1 })).toThrow();
  });
});

describe('desconto de antecipação', () => {
  it('rateia o desconto proporcionalmente e com soma exata', () => {
    const d = distributeDiscount([33334, 33333, 33333], 5000);
    expect(sumCents(d)).toBe(5000);
    expect(d).toEqual([1667, 1667, 1666]);
  });

  it('não permite desconto maior que o valor', () => {
    expect(() => distributeDiscount([100, 100], 201)).toThrow();
  });
});

describe('resumo de parcelas', () => {
  it('conta pagas, pendentes, canceladas, atrasadas e próxima', () => {
    const list = [
      { number: 1, amountCents: 1000, discountCents: 0, dueDate: '2026-10-10', status: 'paid' as const, paidCents: 1000 },
      { number: 2, amountCents: 1000, discountCents: 0, dueDate: '2026-11-10', status: 'pending' as const },
      { number: 3, amountCents: 1000, discountCents: 100, dueDate: '2026-12-10', status: 'pending' as const },
      { number: 4, amountCents: 1000, discountCents: 0, dueDate: '2027-01-10', status: 'cancelled' as const },
    ];
    const s = summarizeInstallments(list, '2026-12-01');
    expect(s.paidCount).toBe(1);
    expect(s.pendingCount).toBe(2);
    expect(s.cancelledCount).toBe(1);
    expect(s.overdueCount).toBe(1);
    expect(s.pendingCents).toBe(1900);
    expect(s.nextDue).toEqual({ number: 2, dueDate: '2026-11-10', amountCents: 1000 });
    expect(s.progress).toBeCloseTo(1 / 3);
  });
});
