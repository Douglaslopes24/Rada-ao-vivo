/**
 * Contrato tipado da API: para cada método, o schema de entrada (Zod) e o tipo de saída.
 */
import type { z } from 'zod';
import * as S from './schemas';
import type * as T from './types';
import type { ApiMethod } from './api-methods';

export const API_SCHEMAS = {
  'app.info': S.empty,
  'dashboard.get': S.dashboardGet,
  'categories.list': S.empty,
  'categories.create': S.categoryCreate,
  'categories.update': S.categoryUpdate,
  'categories.archive': S.byId,
  'categories.delete': S.byId,
  'incomes.list': S.incomeList,
  'incomes.create': S.incomeCreate,
  'incomes.update': S.incomeUpdate,
  'incomes.delete': S.byId,
  'incomes.receive': S.settleInput,
  'incomes.unreceive': S.byId,
  'expenses.list': S.expenseList,
  'expenses.create': S.expenseCreate,
  'expenses.update': S.expenseUpdate,
  'expenses.delete': S.byId,
  'expenses.pay': S.settleInput,
  'expenses.unpay': S.byId,
  'recurrences.list': S.recurrenceList,
  'recurrences.create': S.recurrenceCreate,
  'recurrences.update': S.recurrenceUpdate,
  'recurrences.pause': S.recurrenceAction,
  'recurrences.resume': S.recurrenceAction,
  'recurrences.end': S.recurrenceAction,
  'recurrences.delete': S.byId,
  'plans.list': S.planList,
  'plans.get': S.byId,
  'plans.preview': S.planCreate,
  'plans.create': S.planCreate,
  'plans.update': S.planUpdate,
  'plans.delete': S.byId,
  'plans.payInstallment': S.installmentPay,
  'plans.unpayInstallment': S.installmentUnpay,
  'plans.anticipate': S.planAnticipate,
  'plans.settle': S.planSettle,
  'plans.cancelFuture': S.planCancelFuture,
  'cards.list': S.empty,
  'cards.create': S.cardCreate,
  'cards.update': S.cardUpdate,
  'cards.archive': S.byId,
  'cards.delete': S.byId,
  'cards.invoices': S.cardInvoices,
  'invoices.get': S.byId,
  'invoices.pay': S.invoicePay,
  'invoices.deletePayment': S.paymentDelete,
  'invoices.adjust': S.invoiceAdjust,
  'debts.list': S.empty,
  'debts.get': S.byId,
  'debts.create': S.debtCreate,
  'debts.update': S.debtUpdate,
  'debts.delete': S.byId,
  'debts.cancel': S.byId,
  'debts.pay': S.debtPay,
  'debts.deletePayment': S.paymentDelete,
  'goals.list': S.empty,
  'goals.create': S.goalCreate,
  'goals.update': S.goalUpdate,
  'goals.delete': S.byId,
  'goals.contribute': S.goalContribute,
  'goals.deleteContribution': S.contributionDelete,
  'budgets.get': S.budgetGet,
  'budgets.set': S.budgetSet,
  'planning.get': S.planningGet,
  'calendar.get': S.calendarGet,
  'bills.get': S.billsGet,
  'notifications.list': S.empty,
  'reports.get': S.reportFilters,
  'reports.exportPdf': S.reportFilters,
  'reports.exportExcel': S.reportFilters,
  'settings.get': S.empty,
  'settings.update': S.settingsUpdate,
  'settings.adjustBalance': S.adjustBalance,
  'backup.list': S.empty,
  'backup.create': S.empty,
  'backup.export': S.empty,
  'backup.restore': S.backupRestore,
  'backup.restoreFromFile': S.empty,
  'backup.openFolder': S.empty,
  'backup.chooseFolder': S.empty,
} satisfies Record<ApiMethod, z.ZodType>;

type Id = { id: number };
type Ok = { ok: true };

export interface ApiOutputs {
  'app.info': T.AppInfo;
  'dashboard.get': T.DashboardData;
  'categories.list': T.Category[];
  'categories.create': Id;
  'categories.update': Ok;
  'categories.archive': Ok;
  'categories.delete': Ok;
  'incomes.list': T.Income[];
  'incomes.create': Id;
  'incomes.update': Ok;
  'incomes.delete': Ok;
  'incomes.receive': Ok;
  'incomes.unreceive': Ok;
  'expenses.list': T.Expense[];
  'expenses.create': { kind: 'expense' | 'plan'; id: number };
  'expenses.update': Ok;
  'expenses.delete': Ok;
  'expenses.pay': Ok;
  'expenses.unpay': Ok;
  'recurrences.list': T.Recurrence[];
  'recurrences.create': Id;
  'recurrences.update': Ok;
  'recurrences.pause': Ok;
  'recurrences.resume': Ok;
  'recurrences.end': Ok;
  'recurrences.delete': Ok;
  'plans.list': T.PlanSummary[];
  'plans.get': T.PlanDetail;
  'plans.preview': T.SchedulePreview;
  'plans.create': Id;
  'plans.update': Ok;
  'plans.delete': Ok;
  'plans.payInstallment': Ok;
  'plans.unpayInstallment': Ok;
  'plans.anticipate': Ok;
  'plans.settle': Ok;
  'plans.cancelFuture': { cancelled: number };
  'cards.list': T.CardSummary[];
  'cards.create': Id;
  'cards.update': Ok;
  'cards.archive': Ok;
  'cards.delete': Ok;
  'cards.invoices': T.InvoiceSummary[];
  'invoices.get': T.InvoiceDetail;
  'invoices.pay': Ok;
  'invoices.deletePayment': Ok;
  'invoices.adjust': Ok;
  'debts.list': T.Debt[];
  'debts.get': T.DebtDetail;
  'debts.create': Id;
  'debts.update': Ok;
  'debts.delete': Ok;
  'debts.cancel': Ok;
  'debts.pay': Ok;
  'debts.deletePayment': Ok;
  'goals.list': T.Goal[];
  'goals.create': Id;
  'goals.update': Ok;
  'goals.delete': Ok;
  'goals.contribute': Ok;
  'goals.deleteContribution': Ok;
  'budgets.get': T.BudgetOverview;
  'budgets.set': Ok;
  'planning.get': T.PlanningData;
  'calendar.get': T.CalendarData;
  'bills.get': T.BillsData;
  'notifications.list': T.Alert[];
  'reports.get': T.ReportData;
  'reports.exportPdf': T.ExportResult | null;
  'reports.exportExcel': T.ExportResult | null;
  'settings.get': T.Settings;
  'settings.update': T.Settings;
  'settings.adjustBalance': T.Settings;
  'backup.list': T.BackupInfo[];
  'backup.create': T.BackupInfo;
  'backup.export': T.ExportResult | null;
  'backup.restore': Ok;
  'backup.restoreFromFile': Ok | null;
  'backup.openFolder': Ok;
  'backup.chooseFolder': T.Settings | null;
}

type Schemas = typeof API_SCHEMAS;
/** Entrada como a interface envia (antes de defaults/transformações). */
export type ApiInput<M extends ApiMethod> = z.input<Schemas[M]>;
/** Entrada já validada, como o processo principal recebe. */
export type ApiParsed<M extends ApiMethod> = z.output<Schemas[M]>;
export type ApiOutput<M extends ApiMethod> = ApiOutputs[M];

export type ApiHandlers = { [M in ApiMethod]: (input: ApiParsed<M>) => ApiOutput<M> | Promise<ApiOutput<M>> };
