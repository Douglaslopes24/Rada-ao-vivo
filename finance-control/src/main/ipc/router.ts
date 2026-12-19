/**
 * Roteador da API: valida o método (allowlist), valida a entrada (Zod), executa o
 * handler e converte erros em mensagens amigáveis. Independente do Electron.
 */
import { ZodError } from 'zod';
import { API_SCHEMAS, type ApiHandlers } from '../../shared/api';
import { API_METHODS, type ApiMethod } from '../../shared/api-methods';
import { AppError, type IpcResult, type SerializedError } from '../../shared/errors';

const METHOD_SET = new Set<string>(API_METHODS);

/** Métodos que apenas leem dados (os demais avisam a interface para recarregar). */
const READ_ONLY = new Set<ApiMethod>([
  'app.info',
  'dashboard.get',
  'categories.list',
  'incomes.list',
  'expenses.list',
  'recurrences.list',
  'plans.list',
  'plans.get',
  'plans.preview',
  'cards.list',
  'cards.invoices',
  'invoices.get',
  'debts.list',
  'debts.get',
  'goals.list',
  'budgets.get',
  'planning.get',
  'calendar.get',
  'bills.get',
  'notifications.list',
  'reports.get',
  'reports.exportPdf',
  'reports.exportExcel',
  'settings.get',
  'backup.list',
  'backup.export',
  'backup.openFolder',
]);

export function isMutation(method: ApiMethod): boolean {
  return !READ_ONLY.has(method);
}

const FIELD_LABEL: Record<string, string> = {
  description: 'Descrição',
  amountCents: 'Valor',
  totalCents: 'Valor total',
  installmentCents: 'Valor da parcela',
  installments: 'Parcelas',
  date: 'Data',
  dueDate: 'Vencimento',
  firstDueDate: 'Primeiro vencimento',
  purchaseDate: 'Data da compra',
  cardId: 'Cartão',
  categoryId: 'Categoria',
  name: 'Nome',
  closingDay: 'Fechamento',
  dueDay: 'Vencimento',
  limitCents: 'Limite',
  startDate: 'Início',
  endDate: 'Fim',
  creditor: 'Credor',
  targetCents: 'Valor da meta',
};

export function formatZodError(err: ZodError): SerializedError {
  const issues = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
  const first = issues[0];
  const label = first?.path ? FIELD_LABEL[first.path.split('.')[0]!] : undefined;
  return {
    code: 'VALIDATION',
    message: first ? `${label ? `${label}: ` : ''}${first.message}` : 'Dados inválidos.',
    details: { issues },
  };
}

export type ErrorLogger = (method: string, err: unknown) => void;

export function createRouter(handlers: ApiHandlers, logError: ErrorLogger = () => {}) {
  return async function dispatch(method: unknown, payload: unknown): Promise<IpcResult<unknown>> {
    if (typeof method !== 'string' || !METHOD_SET.has(method)) {
      return { ok: false, error: { code: 'VALIDATION', message: 'Operação desconhecida.' } };
    }
    const m = method as ApiMethod;
    try {
      const input = API_SCHEMAS[m].parse(payload ?? undefined);
      const handler = handlers[m] as (i: unknown) => unknown;
      const data = await handler(input);
      return { ok: true, data };
    } catch (err) {
      if (err instanceof ZodError) return { ok: false, error: formatZodError(err) };
      if (err instanceof AppError) return { ok: false, error: { code: err.code, message: err.message, details: err.details } };
      if (err instanceof RangeError) return { ok: false, error: { code: 'VALIDATION', message: err.message } };
      logError(m, err);
      const message = (err as Error)?.message ?? String(err);
      if (/constraint/i.test(message)) {
        return {
          ok: false,
          error: { code: 'CONFLICT', message: 'A operação violaria a integridade dos dados e foi desfeita. Nenhuma alteração foi gravada.' },
        };
      }
      return { ok: false, error: { code: 'INTERNAL', message: 'Ocorreu um erro inesperado. Nenhuma alteração foi gravada. Detalhes no arquivo de log.' } };
    }
  };
}
