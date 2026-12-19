import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  addMonthsToKey,
  diffDays,
  formatDateBR,
  formatMonthLong,
  isValidISODate,
  monthDiff,
  monthEnd,
  parseDateBR,
  relativeDays,
  weekday,
} from '../../src/shared/dates';

describe('datas', () => {
  it('valida datas reais', () => {
    expect(isValidISODate('2024-02-29')).toBe(true);
    expect(isValidISODate('2025-02-29')).toBe(false);
    expect(isValidISODate('2026-13-01')).toBe(false);
    expect(isValidISODate('2026-1-01')).toBe(false);
  });

  it('soma meses preservando o dia âncora', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-01-31', 2)).toBe('2026-03-31');
    expect(addMonths('2026-11-15', 3)).toBe('2027-02-15');
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28');
  });

  it('meses e dias', () => {
    expect(addMonthsToKey('2026-12', 1)).toBe('2027-01');
    expect(addMonthsToKey('2026-01', -1)).toBe('2025-12');
    expect(monthDiff('2026-11', '2027-02')).toBe(3);
    expect(monthEnd('2026-02')).toBe('2026-02-28');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(diffDays('2026-12-19', '2027-01-02')).toBe(14);
  });

  it('dia da semana sem depender do fuso', () => {
    expect(weekday('2026-12-19')).toBe(6); // sábado
    expect(weekday('2026-12-20')).toBe(0); // domingo
    expect(weekday('1970-01-01')).toBe(4); // quinta
  });

  it('formatação brasileira', () => {
    expect(formatDateBR('2026-03-05')).toBe('05/03/2026');
    expect(formatMonthLong('2026-12')).toBe('dezembro de 2026');
    expect(parseDateBR('5/3/2026')).toBe('2026-03-05');
    expect(parseDateBR('31/02/2026')).toBeNull();
    expect(relativeDays('2026-12-20', '2026-12-19')).toBe('amanhã');
    expect(relativeDays('2026-12-16', '2026-12-19')).toBe('há 3 dias');
  });
});
