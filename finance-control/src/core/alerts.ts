/**
 * Alertas financeiros (núcleo puro): vencimentos próximos, contas atrasadas,
 * faturas próximas do vencimento e orçamento ultrapassado.
 */
import { addDays, diffDays, formatDateBR, type ISODate, type MonthKey } from '../shared/dates';
import { formatBRL, type Cents } from '../shared/money';
import { pendingAmount, type FlowItem } from './planning';

export type AlertType = 'overdue' | 'due_soon' | 'invoice_due' | 'budget_exceeded' | 'budget_warning' | 'income_overdue';
export type AlertSeverity = 'danger' | 'warning' | 'info';

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  amountCents?: Cents;
  dueDate?: ISODate;
  link: string;
}

export interface BudgetUsage {
  categoryId: number;
  categoryName: string;
  limitCents: Cents;
  spentCents: Cents;
}

export interface AlertInput {
  today: ISODate;
  month: MonthKey;
  daysBefore: number;
  /** Itens de fluxo pendentes (a pagar e a receber). */
  pending: readonly FlowItem[];
  budgets: readonly BudgetUsage[];
  budgetWarningRatio?: number; // padrão 0.9 (90%)
}

const SEVERITY_ORDER: Record<AlertSeverity, number> = { danger: 0, warning: 1, info: 2 };

export function computeAlerts(input: AlertInput): Alert[] {
  const alerts: Alert[] = [];
  const limitDate = addDays(input.today, input.daysBefore);
  const warningRatio = input.budgetWarningRatio ?? 0.9;

  for (const item of input.pending) {
    const remaining = pendingAmount(item);
    if (remaining <= 0) continue;
    const days = diffDays(input.today, item.dueDate);
    if (item.group === 'income') {
      if (days < 0) {
        alerts.push({
          id: `income_overdue:${item.key}`,
          type: 'income_overdue',
          severity: 'info',
          title: 'Receita não confirmada',
          message: `${item.description} (${formatBRL(remaining)}) estava prevista para ${formatDateBR(item.dueDate)}.`,
          amountCents: remaining,
          dueDate: item.dueDate,
          link: '/receitas',
        });
      }
      continue;
    }
    const isInvoice = item.source === 'invoice';
    const link = isInvoice ? `/cartoes?fatura=${item.sourceId}` : '/contas-a-pagar';
    if (days < 0) {
      alerts.push({
        id: `overdue:${item.key}`,
        type: 'overdue',
        severity: 'danger',
        title: isInvoice ? 'Fatura vencida' : 'Conta atrasada',
        message: `${item.description} venceu em ${formatDateBR(item.dueDate)} (${-days} dia${days === -1 ? '' : 's'}). Valor: ${formatBRL(remaining)}.`,
        amountCents: remaining,
        dueDate: item.dueDate,
        link,
      });
    } else if (item.dueDate <= limitDate) {
      const when = days === 0 ? 'vence hoje' : days === 1 ? 'vence amanhã' : `vence em ${days} dias`;
      alerts.push({
        id: `${isInvoice ? 'invoice_due' : 'due_soon'}:${item.key}`,
        type: isInvoice ? 'invoice_due' : 'due_soon',
        severity: days <= 1 ? 'warning' : 'info',
        title: isInvoice ? 'Fatura próxima do vencimento' : 'Vencimento próximo',
        message: `${item.description} ${when} (${formatDateBR(item.dueDate)}). Valor: ${formatBRL(remaining)}.`,
        amountCents: remaining,
        dueDate: item.dueDate,
        link,
      });
    }
  }

  for (const b of input.budgets) {
    if (b.limitCents <= 0) continue;
    if (b.spentCents > b.limitCents) {
      alerts.push({
        id: `budget_exceeded:${b.categoryId}:${input.month}`,
        type: 'budget_exceeded',
        severity: 'danger',
        title: 'Orçamento ultrapassado',
        message: `${b.categoryName}: ${formatBRL(b.spentCents)} de ${formatBRL(b.limitCents)} (${formatBRL(b.spentCents - b.limitCents)} acima).`,
        amountCents: b.spentCents - b.limitCents,
        link: '/planejamento',
      });
    } else if (b.spentCents >= Math.round(b.limitCents * warningRatio)) {
      alerts.push({
        id: `budget_warning:${b.categoryId}:${input.month}`,
        type: 'budget_warning',
        severity: 'warning',
        title: 'Orçamento quase no limite',
        message: `${b.categoryName}: ${formatBRL(b.spentCents)} de ${formatBRL(b.limitCents)} usados.`,
        amountCents: b.limitCents - b.spentCents,
        link: '/planejamento',
      });
    }
  }

  return alerts.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'),
  );
}

export interface AlertDigest {
  key: string;
  title: string;
  body: string;
  link: string;
}

/**
 * Agrupa alertas em poucas notificações do sistema (uma por tipo), para não
 * incomodar o usuário com dezenas de avisos.
 */
export function digestAlerts(alerts: readonly Alert[], today: ISODate): AlertDigest[] {
  const groups = new Map<AlertType, Alert[]>();
  for (const a of alerts) groups.set(a.type, [...(groups.get(a.type) ?? []), a]);
  const digests: AlertDigest[] = [];
  const total = (list: Alert[]) => list.reduce((s, a) => s + (a.amountCents ?? 0), 0);
  const overdue = groups.get('overdue');
  if (overdue?.length) {
    digests.push({
      key: `overdue:${today}`,
      title: overdue.length === 1 ? '1 conta atrasada' : `${overdue.length} contas atrasadas`,
      body: overdue.length === 1 ? overdue[0]!.message : `Total em atraso: ${formatBRL(total(overdue))}. Abra o Finance Control para regularizar.`,
      link: '/contas-a-pagar',
    });
  }
  const soon = groups.get('due_soon');
  if (soon?.length) {
    digests.push({
      key: `due_soon:${today}`,
      title: soon.length === 1 ? 'Conta próxima do vencimento' : `${soon.length} contas vencem em breve`,
      body: soon.length === 1 ? soon[0]!.message : `Total: ${formatBRL(total(soon))}. A mais próxima vence em ${formatDateBR(soon[0]!.dueDate)}.`,
      link: '/contas-a-pagar',
    });
  }
  for (const inv of groups.get('invoice_due') ?? []) {
    digests.push({ key: `${inv.id}:${today}`, title: inv.title, body: inv.message, link: inv.link });
  }
  for (const b of groups.get('budget_exceeded') ?? []) {
    digests.push({ key: b.id, title: b.title, body: b.message, link: b.link });
  }
  return digests;
}
