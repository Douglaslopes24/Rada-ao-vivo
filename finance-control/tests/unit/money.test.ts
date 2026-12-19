import { describe, expect, it } from 'vitest';
import { allocateProportionally, formatBRL, parseBRL, splitEvenly, sumCents } from '../../src/shared/money';

const nbsp = '\u00a0';

describe('parseBRL', () => {
  it.each([
    ['5.000,00', 500000],
    ['R$ 1.234,56', 123456],
    ['R$1.234,5', 123450],
    ['1234', 123400],
    ['1234,5', 123450],
    ['0,01', 1],
    [',99', 99],
    ['12.50', 1250],
    ['12.5', 1250],
    ['1.234', 123400],
    ['1.234.567', 123456700],
    ['-12,30', -1230],
    [`R$${nbsp}10,00`, 1000],
  ])('"%s" → %i centavos', (input, expected) => {
    expect(parseBRL(input)).toBe(expected);
  });

  it.each(['', 'abc', '1,2,3', '12,345', '1.2.3,4,5', 'R$'])('rejeita "%s"', (input) => {
    expect(parseBRL(input)).toBeNull();
  });

  it('não sofre erro de ponto flutuante', () => {
    // 0.1 + 0.2 em float = 0.30000000000000004; aqui tudo é inteiro.
    expect(parseBRL('0,10')! + parseBRL('0,20')!).toBe(30);
    expect(parseBRL('1.999.999,99')).toBe(199999999);
  });
});

describe('formatBRL', () => {
  it('formata em reais com separadores brasileiros', () => {
    expect(formatBRL(123456)).toBe(`R$${nbsp}1.234,56`);
    expect(formatBRL(5)).toBe(`R$${nbsp}0,05`);
    expect(formatBRL(-1990)).toBe(`-R$${nbsp}19,90`);
    expect(formatBRL(1000, { signed: true })).toBe(`+R$${nbsp}10,00`);
  });
});

describe('splitEvenly', () => {
  it('divide valores exatos', () => {
    expect(splitEvenly(500000, 10)).toEqual(Array(10).fill(50000));
  });

  it('coloca a diferença de centavos na primeira parcela (padrão)', () => {
    expect(splitEvenly(100000, 3)).toEqual([33334, 33333, 33333]);
  });

  it('pode colocar a diferença na última parcela', () => {
    expect(splitEvenly(100000, 3, 'last')).toEqual([33333, 33333, 33334]);
  });

  it('pode espalhar um centavo nas primeiras parcelas', () => {
    expect(splitEvenly(1000, 6, 'spread')).toEqual([167, 167, 167, 167, 166, 166]);
  });

  it('a soma é sempre exatamente o total', () => {
    for (let total = 1; total < 5000; total += 37) {
      for (const n of [1, 2, 3, 7, 12, 24]) {
        for (const s of ['first', 'last', 'spread'] as const) {
          const parts = splitEvenly(total, n, s);
          expect(sumCents(parts)).toBe(total);
          expect(parts).toHaveLength(n);
          expect(Math.max(...parts) - Math.min(...parts)).toBeLessThanOrEqual(s === 'spread' ? 1 : n - 1);
        }
      }
    }
  });

  it('valida entradas', () => {
    expect(() => splitEvenly(100, 0)).toThrow();
    expect(() => splitEvenly(10.5, 2)).toThrow();
    expect(() => splitEvenly(-100, 2)).toThrow();
  });
});

describe('allocateProportionally', () => {
  it('rateia mantendo a soma exata', () => {
    const r = allocateProportionally(1000, [33334, 33333, 33333]);
    expect(sumCents(r)).toBe(1000);
    expect(r).toEqual([334, 333, 333]);
  });

  it('é exato mesmo com valores enormes (BigInt)', () => {
    const weights = [99999999999, 99999999999, 1];
    const r = allocateProportionally(99999999999, weights);
    expect(sumCents(r)).toBe(99999999999);
  });

  it('com pesos zerados divide igualmente', () => {
    expect(allocateProportionally(10, [0, 0, 0])).toEqual([4, 3, 3]);
  });
});
