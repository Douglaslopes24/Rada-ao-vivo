import { describe, expect, it } from 'vitest';
import {
  describeRule,
  monthlyEquivalent,
  nextOccurrence,
  occurrenceAt,
  occurrencesBetween,
  periodKey,
  type RecurrenceRule,
} from '../../src/core/recurrence';

const dates = (rule: RecurrenceRule, from: string, to: string) => occurrencesBetween(rule, from, to).map((o) => o.date);

describe('recorrências', () => {
  it('mensal preserva o dia 31', () => {
    const rule: RecurrenceRule = { startDate: '2027-01-31', unit: 'month', interval: 1 };
    expect(dates(rule, '2027-01-01', '2027-05-31')).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31']);
  });

  it('semanal', () => {
    const rule: RecurrenceRule = { startDate: '2026-12-04', unit: 'week', interval: 1 };
    expect(dates(rule, '2026-12-10', '2026-12-31')).toEqual(['2026-12-11', '2026-12-18', '2026-12-25']);
  });

  it('quinzenal (a cada 2 semanas)', () => {
    const rule: RecurrenceRule = { startDate: '2026-12-01', unit: 'week', interval: 2 };
    expect(dates(rule, '2026-12-01', '2027-01-15')).toEqual(['2026-12-01', '2026-12-15', '2026-12-29', '2027-01-12']);
  });

  it('anual (inclusive 29/02)', () => {
    const rule: RecurrenceRule = { startDate: '2028-02-29', unit: 'year', interval: 1 };
    expect(dates(rule, '2028-01-01', '2032-12-31')).toEqual(['2028-02-29', '2029-02-28', '2030-02-28', '2031-02-28', '2032-02-29']);
  });

  it('personalizada: a cada 3 meses', () => {
    const rule: RecurrenceRule = { startDate: '2026-11-10', unit: 'month', interval: 3 };
    expect(dates(rule, '2026-12-01', '2027-12-31')).toEqual(['2027-02-10', '2027-05-10', '2027-08-10', '2027-11-10']);
  });

  it('personalizada: a cada 10 dias', () => {
    const rule: RecurrenceRule = { startDate: '2026-12-01', unit: 'day', interval: 10 };
    expect(dates(rule, '2026-12-05', '2027-01-05')).toEqual(['2026-12-11', '2026-12-21', '2026-12-31']);
  });

  it('respeita data final e quantidade máxima', () => {
    expect(dates({ startDate: '2027-01-05', unit: 'month', interval: 1, endDate: '2027-03-31' }, '2027-01-01', '2027-12-31')).toEqual([
      '2027-01-05',
      '2027-02-05',
      '2027-03-05',
    ]);
    expect(dates({ startDate: '2027-01-05', unit: 'month', interval: 1, maxOccurrences: 2 }, '2027-01-01', '2027-12-31')).toEqual([
      '2027-01-05',
      '2027-02-05',
    ]);
  });

  it('janela bem distante do início (performance e exatidão)', () => {
    const rule: RecurrenceRule = { startDate: '2000-01-31', unit: 'month', interval: 1 };
    expect(dates(rule, '2030-02-01', '2030-03-31')).toEqual(['2030-02-28', '2030-03-31']);
    expect(occurrenceAt(rule, 12)).toBe('2001-01-31');
  });

  it('próxima ocorrência', () => {
    expect(nextOccurrence({ startDate: '2026-01-10', unit: 'month', interval: 1 }, '2026-12-11')).toBe('2027-01-10');
  });

  it('chave de período', () => {
    expect(periodKey('2026-12-19', 'month')).toBe('2026-12');
    expect(periodKey('2026-12-19', 'week')).toBe('2026-12-13');
    expect(periodKey('2026-12-19', 'year')).toBe('2026');
  });

  it('equivalente mensal', () => {
    expect(monthlyEquivalent(12000, 'year', 1)).toBe(1000);
    expect(monthlyEquivalent(1000, 'week', 1)).toBe(4333);
    expect(monthlyEquivalent(3000, 'month', 3)).toBe(1000);
  });

  it('descrição em português', () => {
    expect(describeRule({ startDate: '2026-12-10', unit: 'month', interval: 1 })).toBe('Todo mês, no dia 10');
    expect(describeRule({ startDate: '2026-12-18', unit: 'week', interval: 1 })).toBe('Toda semana (sexta-feira)');
    expect(describeRule({ startDate: '2026-03-15', unit: 'year', interval: 1, maxOccurrences: 3 })).toBe('Todo ano, em 15/03 · 3 vezes');
  });

  it('valida a regra', () => {
    expect(() => occurrencesBetween({ startDate: '2027-01-01', unit: 'month', interval: 0 }, '2027-01-01', '2027-02-01')).toThrow();
    expect(() =>
      occurrencesBetween({ startDate: '2027-01-01', unit: 'month', interval: 1, endDate: '2026-01-01' }, '2027-01-01', '2027-02-01'),
    ).toThrow();
  });
});
