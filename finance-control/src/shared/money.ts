/**
 * Regras monetárias do Finance Control.
 *
 * TODOS os valores são armazenados e calculados como inteiros em centavos.
 * Nunca usamos ponto flutuante para somar, dividir ou comparar dinheiro.
 * A conversão para reais (÷ 100) acontece apenas na formatação para exibição.
 */

export type Cents = number;

export type RoundingStrategy = 'first' | 'last' | 'spread';

export const MAX_CENTS = 999_999_999_99; // R$ 999.999.999,99

export function isValidCents(value: unknown): value is Cents {
  return typeof value === 'number' && Number.isSafeInteger(value) && Math.abs(value) <= MAX_CENTS;
}

export function assertCents(value: number, field = 'valor'): void {
  if (!isValidCents(value)) {
    throw new RangeError(`O ${field} informado não é um valor monetário válido.`);
  }
}

export function sumCents(values: readonly Cents[]): Cents {
  let total = 0;
  for (const v of values) total += v;
  return total;
}

/**
 * Converte texto digitado pelo usuário em centavos, sem ponto flutuante.
 * Aceita: "5.000,00", "R$ 1.234,56", "1234,5", "1234", "-12,30", "12.50", "1.234.567".
 * Regra de ambiguidade: se houver vírgula, ela é o separador decimal e os pontos são
 * separadores de milhar. Sem vírgula, um único ponto seguido de 1 ou 2 dígitos é decimal.
 */
export function parseBRL(input: string): Cents | null {
  if (typeof input !== 'string') return null;
  let s = input.replace(/\s|\u00a0/g, '').replace(/^R\$/i, '');
  let negative = false;
  if (s.startsWith('-')) {
    negative = true;
    s = s.slice(1);
  }
  s = s.replace(/^R\$/i, '');
  if (s === '') return null;

  let intPart: string;
  let decPart = '';
  if (s.includes(',')) {
    const parts = s.split(',');
    if (parts.length !== 2) return null;
    intPart = parts[0]!.replace(/\./g, '');
    decPart = parts[1]!;
  } else {
    const dots = s.split('.');
    if (dots.length === 2 && dots[1]!.length >= 1 && dots[1]!.length <= 2) {
      intPart = dots[0]!;
      decPart = dots[1]!;
    } else {
      intPart = s.replace(/\./g, '');
    }
  }
  if (intPart === '') intPart = '0';
  if (!/^\d+$/.test(intPart) || !/^\d{0,2}$/.test(decPart)) return null;
  const cents = Number(intPart) * 100 + Number(decPart.padEnd(2, '0'));
  if (!isValidCents(cents)) return null;
  return negative ? -cents : cents;
}

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const brlCompact = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const decimalFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formata centavos como moeda brasileira: 123456 → "R$ 1.234,56". */
export function formatBRL(cents: Cents, opts: { signed?: boolean; compact?: boolean } = {}): string {
  const value = cents / 100;
  const text = opts.compact && Math.abs(cents) >= 1_000_00 ? brlCompact.format(value) : brlFormatter.format(value);
  if (opts.signed && cents > 0) return `+${text}`;
  return text;
}

/** Formata centavos sem o símbolo da moeda: 123456 → "1.234,56". */
export function formatDecimal(cents: Cents): string {
  return decimalFormatter.format(cents / 100);
}

/**
 * Divide um total em N partes inteiras cuja soma é EXATAMENTE o total.
 * A diferença de centavos (resto da divisão) vai para:
 *  - 'first': a primeira parcela (padrão do comércio brasileiro: 333,34 + 333,33 + 333,33);
 *  - 'last': a última parcela;
 *  - 'spread': um centavo a mais em cada uma das primeiras parcelas.
 */
export function splitEvenly(total: Cents, parts: number, strategy: RoundingStrategy = 'first'): Cents[] {
  assertCents(total, 'valor total');
  if (!Number.isInteger(parts) || parts < 1) throw new RangeError('A quantidade de parcelas deve ser um inteiro maior que zero.');
  if (total < 0) throw new RangeError('O valor total não pode ser negativo.');
  const base = Math.floor(total / parts);
  const remainder = total - base * parts;
  const result = new Array<Cents>(parts).fill(base);
  if (remainder === 0) return result;
  if (strategy === 'first') result[0] = base + remainder;
  else if (strategy === 'last') result[parts - 1] = base + remainder;
  else for (let i = 0; i < remainder; i++) result[i] = base + 1;
  return result;
}

/**
 * Distribui um valor entre itens proporcionalmente aos pesos (método do maior resto).
 * A soma do resultado é sempre exatamente `total`. Usado para ratear descontos de
 * antecipação/quitação entre parcelas.
 */
export function allocateProportionally(total: Cents, weights: readonly Cents[]): Cents[] {
  assertCents(total, 'valor');
  if (weights.length === 0) return [];
  const weightSum = sumCents(weights);
  if (weightSum <= 0) {
    return splitEvenly(total, weights.length, 'first');
  }
  // Aritmética exata com BigInt: total × peso pode ultrapassar 2^53.
  const bigTotal = BigInt(total);
  const bigSum = BigInt(weightSum);
  const floors: Cents[] = [];
  const remainders: { i: number; rem: bigint }[] = [];
  weights.forEach((w, i) => {
    const product = bigTotal * BigInt(w);
    floors.push(Number(product / bigSum));
    remainders.push({ i, rem: product % bigSum });
  });
  let missing = total - sumCents(floors);
  remainders.sort((a, b) => (a.rem === b.rem ? a.i - b.i : a.rem > b.rem ? -1 : 1));
  for (let k = 0; missing > 0; k = (k + 1) % remainders.length, missing--) {
    floors[remainders[k]!.i]! += 1;
  }
  return floors;
}

/** Percentual (0–100, duas casas) de `part` sobre `whole`, protegido contra divisão por zero. */
export function percentage(part: Cents, whole: Cents): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 10000) / 100;
}

/**
 * Converte uma taxa percentual em texto ("2,5") para centésimos de ponto percentual (250).
 * Usada para juros mensais de dívidas (apenas informativo).
 */
export function parsePercentToBasisPoints(input: string): number | null {
  const cents = parseBRL(input);
  return cents === null ? null : cents;
}

export function formatBasisPoints(bp: number): string {
  return `${decimalFormatter.format(bp / 100)}%`;
}
