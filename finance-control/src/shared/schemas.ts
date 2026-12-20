/**
 * Validação de TODAS as entradas recebidas pelo processo principal (Zod).
 * O mesmo schema é usado nos formulários da interface, garantindo mensagens
 * consistentes, mas o processo principal SEMPRE revalida antes de gravar.
 */
import { z } from 'zod';
import { isValidISODate, isValidMonthKey } from './dates';
import { MAX_CENTS } from './money';
import { PAYMENT_METHODS } from './constants';

export const id = z.number({ error: 'Identificador inválido.' }).int().positive();
export const isoDate = z.string({ error: 'Informe uma data.' }).refine(isValidISODate, 'Data inválida.');
export const monthKeyS = z.string().refine(isValidMonthKey, 'Mês inválido.');
export const positiveCents = z
  .number({ error: 'Informe um valor.' })
  .int('Valor inválido.')
  .min(1, 'O valor deve ser maior que zero.')
  .max(MAX_CENTS, 'Valor muito alto.');
export const nonNegativeCents = z.number().int().min(0, 'O valor não pode ser negativo.').max(MAX_CENTS, 'Valor muito alto.');
export const signedCents = z.number().int().min(-MAX_CENTS).max(MAX_CENTS);
const text = (label: string, max = 120) =>
  z
    .string({ error: `Informe ${label}.` })
    .trim()
    .min(1, `Informe ${label}.`)
    .max(max, `${label[0]!.toUpperCase()}${label.slice(1)} muito longo(a) (máx. ${max} caracteres).`);
export const notes = z
  .string()
  .trim()
  .max(1000, 'Observação muito longa (máx. 1000 caracteres).')
  .nullish()
  .transform((v) => (v ? v : null));
export const optionalId = id.nullish().transform((v) => v ?? null);
export const paymentMethod = z.enum(PAYMENT_METHODS, { error: 'Forma de pagamento inválida.' });
export const dayOfMonth = z.number().int().min(1, 'Dia inválido.').max(31, 'Dia inválido.');
export const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida.');
export const roundingS = z.enum(['first', 'last', 'spread']);

const byId = z.object({ id });
const empty = z.object({}).optional();
const range = z.object({ from: isoDate, to: isoDate }).refine((v) => v.from <= v.to, 'O período é inválido.');

// --- Categorias ---------------------------------------------------------------
export const categoryCreate = z.object({
  name: text('o nome da categoria', 60),
  kind: z.enum(['income', 'expense']),
  color,
  icon: z.string().min(1).max(40),
});
export const categoryUpdate = categoryCreate.omit({ kind: true }).extend({ id });

// --- Receitas -----------------------------------------------------------------
export const incomeCreate = z.object({
  description: text('a descrição'),
  amountCents: positiveCents,
  date: isoDate,
  categoryId: optionalId,
  received: z.boolean().default(false),
  receivedDate: isoDate.nullish(),
  notes,
  force: z.boolean().default(false),
});
export const incomeUpdate = incomeCreate.extend({ id });
export const incomeList = z.object({
  from: isoDate,
  to: isoDate,
  status: z.enum(['all', 'pending', 'received']).default('all'),
  categoryId: optionalId,
  search: z.string().max(100).optional(),
});
export const settleInput = z.object({ id, date: isoDate, amountCents: positiveCents.optional() });

// --- Despesas -----------------------------------------------------------------
export const expenseCreate = z
  .object({
    description: text('a descrição'),
    amountCents: positiveCents,
    dueDate: isoDate,
    categoryId: optionalId,
    paymentMethod,
    cardId: optionalId,
    installments: z.number().int().min(1).max(480).default(1),
    paid: z.boolean().default(false),
    paidDate: isoDate.nullish(),
    notes,
    force: z.boolean().default(false),
  })
  .refine((v) => v.paymentMethod !== 'credit_card' || v.cardId != null, {
    message: 'Escolha o cartão de crédito.',
    path: ['cardId'],
  });
export const expenseUpdate = z.object({
  id,
  description: text('a descrição'),
  amountCents: positiveCents,
  dueDate: isoDate,
  categoryId: optionalId,
  paymentMethod: paymentMethod.refine((m) => m !== 'credit_card', 'Para cartão, cadastre uma compra no cartão.'),
  notes,
});
export const expenseList = z.object({
  from: isoDate,
  to: isoDate,
  status: z.enum(['all', 'pending', 'paid', 'overdue']).default('all'),
  type: z.enum(['all', 'variable', 'fixed']).default('all'),
  categoryId: optionalId,
  search: z.string().max(100).optional(),
});

// --- Recorrências -------------------------------------------------------------
export const recurrenceBase = z.object({
  kind: z.enum(['income', 'expense']),
  description: text('a descrição'),
  amountCents: positiveCents,
  categoryId: optionalId,
  paymentMethod: paymentMethod.nullish().transform((v) => v ?? null),
  cardId: optionalId,
  frequency: z.enum(['weekly', 'monthly', 'yearly', 'custom']),
  intervalUnit: z.enum(['day', 'week', 'month', 'year']).default('month'),
  intervalCount: z.number().int().min(1, 'Intervalo inválido.').max(366, 'Intervalo inválido.').default(1),
  startDate: isoDate,
  endDate: isoDate.nullish().transform((v) => v ?? null),
  maxOccurrences: z.number().int().min(1).max(10000).nullish().transform((v) => v ?? null),
  notes,
});
const recurrenceRefine = <T extends z.infer<typeof recurrenceBase>>(v: T, ctx: z.RefinementCtx) => {
  if (v.endDate && v.endDate < v.startDate) ctx.addIssue({ code: 'custom', message: 'A data final deve ser posterior à inicial.', path: ['endDate'] });
  if (v.paymentMethod === 'credit_card' && v.cardId == null) ctx.addIssue({ code: 'custom', message: 'Escolha o cartão de crédito.', path: ['cardId'] });
  if (v.kind === 'income' && v.cardId != null) ctx.addIssue({ code: 'custom', message: 'Receitas não usam cartão.', path: ['cardId'] });
};
export const recurrenceCreate = recurrenceBase.superRefine(recurrenceRefine);
export const recurrenceUpdate = recurrenceBase
  .extend({ id, applyFrom: isoDate.optional() })
  .superRefine(recurrenceRefine);
export const recurrenceAction = z.object({ id, date: isoDate.optional() });
export const recurrenceList = z.object({ kind: z.enum(['income', 'expense']).optional() });

// --- Parcelamentos ------------------------------------------------------------
export const planCreate = z
  .object({
    description: text('a descrição'),
    mode: z.enum(['total', 'installment']).default('total'),
    totalCents: positiveCents.optional(),
    installmentCents: positiveCents.optional(),
    installments: z.number({ error: 'Informe a quantidade de parcelas.' }).int().min(1, 'Mínimo de 1 parcela.').max(480, 'Máximo de 480 parcelas.'),
    purchaseDate: isoDate,
    firstDueDate: isoDate.optional(),
    dueDay: dayOfMonth.optional(),
    categoryId: optionalId,
    paymentMethod,
    cardId: optionalId,
    notes,
    force: z.boolean().default(false),
    /** Marca como pagas as parcelas (ou a parte das faturas) que venceram antes de hoje. */
    markPastPaid: z.boolean().default(false),
  })
  .superRefine((v, ctx) => {
    if (v.mode === 'total' && v.totalCents == null) ctx.addIssue({ code: 'custom', message: 'Informe o valor total.', path: ['totalCents'] });
    if (v.mode === 'installment' && v.installmentCents == null)
      ctx.addIssue({ code: 'custom', message: 'Informe o valor da parcela.', path: ['installmentCents'] });
    if (v.mode === 'total' && v.totalCents != null && v.totalCents < v.installments)
      ctx.addIssue({ code: 'custom', message: 'O valor total é menor que a quantidade de parcelas.', path: ['totalCents'] });
    if (v.paymentMethod === 'credit_card' && v.cardId == null) ctx.addIssue({ code: 'custom', message: 'Escolha o cartão de crédito.', path: ['cardId'] });
    if (v.paymentMethod !== 'credit_card' && !v.firstDueDate)
      ctx.addIssue({ code: 'custom', message: 'Informe o primeiro vencimento.', path: ['firstDueDate'] });
    if (v.firstDueDate && v.firstDueDate < v.purchaseDate)
      ctx.addIssue({ code: 'custom', message: 'O primeiro vencimento não pode ser anterior à compra.', path: ['firstDueDate'] });
  });
export const planUpdate = z.object({ id, description: text('a descrição'), categoryId: optionalId, notes });
export const planList = z.object({
  status: z.enum(['all', 'active', 'finished', 'settled', 'cancelled']).default('all'),
  cardId: optionalId,
  includeDebts: z.boolean().default(false),
});
export const installmentPay = z.object({ installmentId: id, date: isoDate, paidCents: nonNegativeCents.optional() });
export const installmentUnpay = z.object({ installmentId: id });
export const planAnticipate = z.object({
  planId: id,
  installmentIds: z.array(id).min(1, 'Selecione ao menos uma parcela.'),
  date: isoDate,
  discountCents: nonNegativeCents.default(0),
});
export const planSettle = z.object({ planId: id, date: isoDate, discountCents: nonNegativeCents.default(0) });
export const planCancelFuture = z.object({ planId: id, fromNumber: z.number().int().min(1) });

// --- Cartões e faturas --------------------------------------------------------
export const cardCreate = z
  .object({
    name: text('o nome do cartão', 60),
    brand: z.string().trim().max(30).nullish().transform((v) => v || null),
    lastDigits: z
      .string()
      .trim()
      .regex(/^\d{4}$/, 'Informe os 4 últimos dígitos.')
      .nullish()
      .or(z.literal(''))
      .transform((v) => v || null),
    limitCents: nonNegativeCents,
    closingDay: dayOfMonth,
    dueDay: dayOfMonth,
    color,
  })
  .refine((v) => v.closingDay !== v.dueDay, { message: 'O fechamento e o vencimento não podem ser no mesmo dia.', path: ['dueDay'] });
export const cardUpdate = z
  .object({
    id,
    name: text('o nome do cartão', 60),
    brand: z.string().trim().max(30).nullish().transform((v) => v || null),
    lastDigits: z
      .string()
      .trim()
      .regex(/^\d{4}$/, 'Informe os 4 últimos dígitos.')
      .nullish()
      .or(z.literal(''))
      .transform((v) => v || null),
    limitCents: nonNegativeCents,
    closingDay: dayOfMonth,
    dueDay: dayOfMonth,
    color,
  })
  .refine((v) => v.closingDay !== v.dueDay, { message: 'O fechamento e o vencimento não podem ser no mesmo dia.', path: ['dueDay'] });
export const cardInvoices = z.object({ cardId: id });
export const invoicePay = z.object({ invoiceId: id, amountCents: positiveCents, date: isoDate, notes });
export const invoiceAdjust = z.object({ invoiceId: id, adjustmentCents: signedCents, notes });
export const paymentDelete = z.object({ paymentId: id });

// --- Dívidas ------------------------------------------------------------------
export const debtCreate = z
  .object({
    creditor: text('o credor', 80),
    description: text('a descrição'),
    totalCents: positiveCents.optional(),
    interestRateBp: z.number().int().min(0).max(100000).nullish().transform((v) => v ?? null),
    startDate: isoDate,
    mode: z.enum(['installments', 'free']),
    installments: z.number().int().min(1).max(480).optional(),
    installmentCents: positiveCents.optional(),
    firstDueDate: isoDate.optional(),
    paymentMethod: paymentMethod.default('bank_slip'),
    categoryId: optionalId,
    notes,
    /** Marca como pagas as parcelas que venceram antes de hoje. */
    markPastPaid: z.boolean().default(false),
  })
  .superRefine((v, ctx) => {
    if (v.mode === 'free' && v.totalCents == null) ctx.addIssue({ code: 'custom', message: 'Informe o valor da dívida.', path: ['totalCents'] });
    if (v.mode === 'installments') {
      if (!v.installments) ctx.addIssue({ code: 'custom', message: 'Informe a quantidade de parcelas.', path: ['installments'] });
      if (v.installmentCents == null && v.totalCents == null)
        ctx.addIssue({ code: 'custom', message: 'Informe o valor da parcela ou o total.', path: ['installmentCents'] });
      if (!v.firstDueDate) ctx.addIssue({ code: 'custom', message: 'Informe o primeiro vencimento.', path: ['firstDueDate'] });
      if (v.paymentMethod === 'credit_card')
        ctx.addIssue({ code: 'custom', message: 'Para dívidas no cartão, cadastre uma compra parcelada.', path: ['paymentMethod'] });
    }
  });
export const debtUpdate = z.object({
  id,
  creditor: text('o credor', 80),
  description: text('a descrição'),
  totalCents: positiveCents.optional(),
  interestRateBp: z.number().int().min(0).max(100000).nullish().transform((v) => v ?? null),
  notes,
});
export const debtPay = z.object({ debtId: id, amountCents: positiveCents, date: isoDate, notes });

// --- Metas --------------------------------------------------------------------
export const goalCreate = z.object({
  name: text('o nome da meta', 80),
  targetCents: positiveCents,
  targetDate: isoDate.nullish().transform((v) => v ?? null),
  color,
  icon: z.string().min(1).max(40),
  notes,
});
export const goalUpdate = goalCreate.extend({ id, archived: z.boolean().default(false) });
export const goalContribute = z.object({
  goalId: id,
  amountCents: signedCents.refine((v) => v !== 0, 'Informe um valor.'),
  date: isoDate,
  notes,
});
export const contributionDelete = z.object({ id });

// --- Orçamentos e planejamento ------------------------------------------------
export const budgetGet = z.object({ month: monthKeyS });
export const budgetSet = z.object({
  categoryId: id,
  amountCents: nonNegativeCents,
  scope: z.enum(['default', 'month']),
  month: monthKeyS.optional(),
});
export const planningGet = z.object({ startMonth: monthKeyS, months: z.number().int().min(1).max(48) });
export const calendarGet = z.object({ month: monthKeyS });
export const dashboardGet = z.object({ month: monthKeyS.optional() }).optional();
export const billsGet = z.object({ until: isoDate.optional() }).optional();

// --- Relatórios ---------------------------------------------------------------
export const reportFilters = z
  .object({
    from: isoDate,
    to: isoDate,
    categoryIds: z.array(id).max(200).optional(),
    type: z.enum(['all', 'income', 'expense']).default('all'),
  })
  .refine((v) => v.from <= v.to, 'O período é inválido.');

// --- Configurações e backup ---------------------------------------------------
export const settingsUpdate = z
  .object({
    userName: z.string().trim().max(60),
    theme: z.enum(['system', 'light', 'dark']),
    initialBalanceCents: signedCents,
    initialBalanceDate: isoDate,
    alertDaysBefore: z.number().int().min(0).max(30),
    systemNotifications: z.boolean(),
    autoBackup: z.boolean(),
    backupRetention: z.number().int().min(3).max(365),
    backupDir: z.string().max(500),
    installmentRounding: roundingS,
    openAtLogin: z.boolean(),
    onboardingDone: z.boolean(),
  })
  .partial();
export const adjustBalance = z.object({ targetCents: signedCents });
export const backupRestore = z.object({ fileName: z.string().min(1).max(260) });
export const searchInput = z.object({ query: z.string().trim().min(2).max(100) });

export { byId, empty, range };
