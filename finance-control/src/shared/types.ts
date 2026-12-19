/**
 * Tipos de dados trafegados entre o processo principal e a interface (DTOs).
 * Valores monetários: centavos inteiros (sufixo "Cents"). Datas: "AAAA-MM-DD".
 */
import type { Alert } from '../core/alerts';
import type { InvoiceStatus } from '../core/creditCard';
import type { IntervalUnit, Frequency } from '../core/recurrence';
import type { FlowGroup, FlowItem, MonthPlan } from '../core/planning';
import type { PaymentMethod } from './constants';
import type { RoundingStrategy } from './money';

export type { Alert, FlowGroup, FlowItem, MonthPlan, InvoiceStatus, IntervalUnit, Frequency, RoundingStrategy, PaymentMethod };

export type CategoryKind = 'income' | 'expense';

export interface CategoryRef {
  categoryId: number | null;
  categoryName: string | null;
  categoryColor: string | null;
  categoryIcon: string | null;
}

export interface Category {
  id: number;
  name: string;
  kind: CategoryKind;
  color: string;
  icon: string;
  archived: boolean;
  system: boolean;
  usageCount: number;
}

export interface Income extends CategoryRef {
  id: number;
  description: string;
  amountCents: number;
  date: string;
  status: 'pending' | 'received' | 'cancelled';
  receivedDate: string | null;
  recurrenceId: number | null;
  notes: string | null;
}

export interface Expense extends CategoryRef {
  id: number;
  description: string;
  amountCents: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'cancelled';
  paidDate: string | null;
  paidCents: number | null;
  expenseType: 'variable' | 'fixed';
  paymentMethod: PaymentMethod;
  recurrenceId: number | null;
  notes: string | null;
}

export interface Recurrence extends CategoryRef {
  id: number;
  kind: CategoryKind;
  description: string;
  amountCents: number;
  paymentMethod: PaymentMethod | null;
  cardId: number | null;
  cardName: string | null;
  frequency: Frequency;
  intervalUnit: IntervalUnit;
  intervalCount: number;
  startDate: string;
  endDate: string | null;
  maxOccurrences: number | null;
  status: 'active' | 'paused' | 'ended';
  pausedAt: string | null;
  notes: string | null;
  ruleText: string;
  nextDate: string | null;
  monthlyCents: number;
  pendingCount: number;
  paidCount: number;
}

export type PlanStatus = 'active' | 'settled' | 'cancelled' | 'finished';

export interface PlanSummary extends CategoryRef {
  id: number;
  description: string;
  totalCents: number;
  installmentsCount: number;
  installmentCents: number;
  purchaseDate: string;
  firstDueDate: string;
  dueDay: number;
  paymentMethod: PaymentMethod;
  cardId: number | null;
  cardName: string | null;
  cardColor: string | null;
  debtId: number | null;
  recurrenceId: number | null;
  status: PlanStatus;
  paidCount: number;
  pendingCount: number;
  cancelledCount: number;
  overdueCount: number;
  paidCents: number;
  pendingCents: number;
  discountCents: number;
  nextDueDate: string | null;
  nextAmountCents: number | null;
  lastDueDate: string | null;
  progress: number;
  notes: string | null;
}

export interface InstallmentRow {
  id: number;
  planId: number;
  number: number;
  amountCents: number;
  discountCents: number;
  effectiveCents: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'cancelled';
  paidDate: string | null;
  paidCents: number | null;
  anticipated: boolean;
  originalDueDate: string | null;
  invoiceId: number | null;
  invoiceMonth: string | null;
  invoiceStatus: InvoiceStatus | null;
  /** Parcela fora do cartão que pode ser marcada como paga. */
  canPay: boolean;
  /** Pode ser antecipada (pendente e ainda não faturada). */
  canAnticipate: boolean;
  canCancel: boolean;
}

export interface PlanDetail extends PlanSummary {
  installments: InstallmentRow[];
}

export interface SchedulePreviewItem {
  number: number;
  amountCents: number;
  dueDate: string;
  invoiceMonth: string | null;
}

export interface SchedulePreview {
  totalCents: number;
  items: SchedulePreviewItem[];
  firstDueDate: string;
  dueDay: number;
}

export interface InvoiceSummary {
  id: number;
  cardId: number;
  cardName: string;
  cardColor: string;
  referenceMonth: string;
  closingDate: string;
  dueDate: string;
  itemsCents: number;
  adjustmentCents: number;
  totalCents: number;
  paidCents: number;
  remainingCents: number;
  itemsCount: number;
  status: InvoiceStatus;
}

export interface InvoiceItem extends CategoryRef {
  installmentId: number;
  planId: number;
  description: string;
  number: number;
  count: number;
  amountCents: number;
  discountCents: number;
  effectiveCents: number;
  purchaseDate: string;
  anticipated: boolean;
  status: 'pending' | 'paid' | 'cancelled';
}

export interface PaymentRecord {
  id: number;
  amountCents: number;
  date: string;
  notes: string | null;
}

export interface InvoiceDetail extends InvoiceSummary {
  items: InvoiceItem[];
  payments: PaymentRecord[];
}

export interface CardSummary {
  id: number;
  name: string;
  brand: string | null;
  lastDigits: string | null;
  limitCents: number;
  closingDay: number;
  dueDay: number;
  color: string;
  archived: boolean;
  usedCents: number;
  availableCents: number;
  usagePercent: number;
  openInvoice: InvoiceSummary | null;
  /** Fatura que vence a seguir e ainda tem saldo (fechada ou aberta). */
  nextPayableInvoice: InvoiceSummary | null;
  activePlans: number;
  cycleText: string;
}

export interface Debt {
  id: number;
  creditor: string;
  description: string;
  totalCents: number;
  interestRateBp: number | null;
  startDate: string;
  mode: 'installments' | 'free';
  status: 'active' | 'paid' | 'cancelled';
  paidCents: number;
  remainingCents: number;
  planId: number | null;
  installmentsCount: number | null;
  paidInstallments: number | null;
  nextDueDate: string | null;
  nextAmountCents: number | null;
  progress: number;
  notes: string | null;
}

export interface DebtDetail extends Debt {
  payments: PaymentRecord[];
  installments: InstallmentRow[];
}

export interface GoalContribution {
  id: number;
  goalId: number;
  amountCents: number;
  date: string;
  notes: string | null;
}

export interface Goal {
  id: number;
  name: string;
  targetCents: number;
  targetDate: string | null;
  color: string;
  icon: string;
  archived: boolean;
  notes: string | null;
  savedCents: number;
  remainingCents: number;
  progress: number;
  achieved: boolean;
  monthsLeft: number | null;
  monthlyNeededCents: number | null;
  contributions: GoalContribution[];
}

export interface BudgetRow {
  categoryId: number;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  budgetCents: number | null;
  defaultBudgetCents: number | null;
  monthBudgetCents: number | null;
  spentCents: number;
  remainingCents: number | null;
  usage: number | null;
}

export interface BudgetOverview {
  month: string;
  rows: BudgetRow[];
  totalBudgetCents: number;
  totalSpentCents: number;
}

export type ThemePreference = 'system' | 'light' | 'dark';

export interface Settings {
  userName: string;
  theme: ThemePreference;
  initialBalanceCents: number;
  initialBalanceDate: string;
  alertDaysBefore: number;
  systemNotifications: boolean;
  autoBackup: boolean;
  backupRetention: number;
  backupDir: string;
  installmentRounding: RoundingStrategy;
  openAtLogin: boolean;
  onboardingDone: boolean;
  lastAutoBackupAt: string;
}

export interface CategoryTotal {
  categoryId: number | null;
  name: string;
  color: string;
  icon: string;
  totalCents: number;
  count: number;
  percent: number;
}

export interface BalancePoint {
  month: string;
  realizedCents: number | null;
  projectedCents: number | null;
}

export interface DashboardData {
  today: string;
  month: string;
  userName: string;
  balanceCents: number;
  income: { totalCents: number; receivedCents: number; pendingCents: number };
  expenses: { totalCents: number; paidCents: number; pendingCents: number };
  dueSoon: { count: number; totalCents: number };
  overdue: { count: number; totalCents: number };
  debts: { count: number; totalCents: number };
  futureInstallments: { count: number; totalCents: number; plans: number };
  projectedEndOfMonthCents: number;
  cashflow: MonthPlan[];
  balanceSeries: BalancePoint[];
  expensesByCategory: CategoryTotal[];
  upcoming: FlowItem[];
  alerts: Alert[];
  cards: CardSummary[];
  goals: Goal[];
}

export interface PlanningData {
  today: string;
  currentBalanceCents: number;
  months: MonthPlan[];
}

export interface ReportFilters {
  from: string;
  to: string;
  categoryIds?: number[];
  type: 'all' | 'income' | 'expense';
}

export interface ReportEntry {
  date: string;
  description: string;
  type: 'income' | 'expense';
  group: FlowGroup;
  groupLabel: string;
  categoryName: string;
  categoryColor: string;
  amountCents: number;
  status: 'pending' | 'settled' | 'partial';
  detail: string;
}

export interface ReportMonthRow {
  month: string;
  incomeCents: number;
  expenseCents: number;
  netCents: number;
}

export interface ReportData {
  filters: ReportFilters;
  generatedAt: string;
  periodLabel: string;
  totals: { incomeCents: number; expenseCents: number; netCents: number; settledIncomeCents: number; settledExpenseCents: number };
  monthly: ReportMonthRow[];
  expensesByCategory: CategoryTotal[];
  incomesByCategory: CategoryTotal[];
  byGroup: { group: FlowGroup; label: string; totalCents: number }[];
  entries: ReportEntry[];
  cashflow: { receivedCents: number; paidDirectCents: number; invoicePaymentsCents: number; netCents: number };
}

export type BackupKind = 'auto' | 'manual' | 'pre-restore' | 'pre-migration';

export interface BackupInfo {
  fileName: string;
  path: string;
  kind: BackupKind;
  createdAt: string;
  sizeBytes: number;
}

export interface BackupValidation {
  ok: boolean;
  schemaVersion: number;
  counts: Record<string, number>;
  message: string;
}

export interface AppInfo {
  version: string;
  dataDir: string;
  dbPath: string;
  backupDir: string;
  schemaVersion: number;
  platform: string;
  electronVersion: string;
  today: string;
}

export interface ExportResult {
  path: string;
}

export interface BillsData {
  today: string;
  payables: FlowItem[];
  receivables: FlowItem[];
}

export interface CalendarData {
  month: string;
  items: FlowItem[];
}

export interface SearchResult {
  incomes: Income[];
  expenses: Expense[];
  plans: PlanSummary[];
}
