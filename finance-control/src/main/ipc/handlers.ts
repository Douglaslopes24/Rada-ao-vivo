/**
 * Implementação de cada método da API. Recebe entradas JÁ VALIDADAS pelo roteador.
 * Tudo que depende do Electron (diálogos, PDF, atalho de inicialização) chega por
 * `PlatformBridge`, permitindo testar os handlers em Node.
 */
import { LATEST_SCHEMA_VERSION } from '../db/migrations';
import { AppError } from '../../shared/errors';
import type { ApiHandlers } from '../../shared/api';
import type { Settings } from '../../shared/types';
import type { AppCore } from '../appCore';
import { exportBackupTo, resolveBackupFile } from '../services/backup';
import * as cards from '../services/cards';
import * as categories from '../services/categories';
import * as debts from '../services/debts';
import * as expenses from '../services/expenses';
import * as goals from '../services/goals';
import * as incomes from '../services/incomes';
import * as plans from '../services/plans';
import * as recurrences from '../services/recurrences';
import { setBudget, getBudgets } from '../services/budgets';
import { currentBalance } from '../services/flows';
import { getAlerts, getBills, getCalendar, getDashboard, getPlanning } from '../services/overview';
import { getReport } from '../services/reports';
import { getSettings, updateSettings } from '../services/settings';
import { reportToHtml, reportToXlsx } from '../export/reportDocuments';

export interface FileFilter {
  name: string;
  extensions: string[];
}

export interface PlatformBridge {
  appVersion: string;
  electronVersion: string;
  platform: string;
  saveDialog(opts: { title: string; defaultPath: string; filters: FileFilter[] }): Promise<string | null>;
  openDialog(opts: { title: string; filters: FileFilter[] }): Promise<string | null>;
  chooseFolder(title: string): Promise<string | null>;
  confirm(opts: { title: string; message: string; detail?: string; confirmLabel: string }): Promise<boolean>;
  openPath(target: string): Promise<void>;
  printToPdf(html: string): Promise<Uint8Array>;
  writeFile(target: string, data: Uint8Array): Promise<void>;
  setOpenAtLogin(open: boolean): void;
  onRestored(): void;
  onSettingsChanged(settings: Settings): void;
}

const safeName = (s: string) => s.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();

export function createHandlers(core: AppCore, platform: PlatformBridge): ApiHandlers {
  const ctx = () => core.ctx;
  return {
    'app.info': () => ({
      version: platform.appVersion,
      dataDir: core.paths.dataDir,
      dbPath: core.paths.dbPath,
      backupDir: core.backupDir(),
      schemaVersion: LATEST_SCHEMA_VERSION,
      platform: platform.platform,
      electronVersion: platform.electronVersion,
      today: ctx().today(),
    }),
    'dashboard.get': () => getDashboard(ctx()),

    'categories.list': () => categories.listCategories(ctx()),
    'categories.create': (i) => categories.createCategory(ctx(), i),
    'categories.update': (i) => categories.updateCategory(ctx(), i),
    'categories.archive': (i) => categories.toggleArchiveCategory(ctx(), i.id),
    'categories.delete': (i) => categories.deleteCategory(ctx(), i.id),

    'incomes.list': (i) => incomes.listIncomes(ctx(), i),
    'incomes.create': (i) => incomes.createIncome(ctx(), i),
    'incomes.update': (i) => incomes.updateIncome(ctx(), i),
    'incomes.delete': (i) => incomes.deleteIncome(ctx(), i.id),
    'incomes.receive': (i) => incomes.receiveIncome(ctx(), i),
    'incomes.unreceive': (i) => incomes.unreceiveIncome(ctx(), i.id),

    'expenses.list': (i) => expenses.listExpenses(ctx(), i),
    'expenses.create': (i) => expenses.createExpense(ctx(), i),
    'expenses.update': (i) => expenses.updateExpense(ctx(), i),
    'expenses.delete': (i) => expenses.deleteExpense(ctx(), i.id),
    'expenses.pay': (i) => expenses.payExpense(ctx(), i),
    'expenses.unpay': (i) => expenses.unpayExpense(ctx(), i.id),

    'recurrences.list': (i) => recurrences.listRecurrences(ctx(), i.kind),
    'recurrences.create': (i) => recurrences.createRecurrence(ctx(), i),
    'recurrences.update': (i) => recurrences.updateRecurrence(ctx(), i),
    'recurrences.pause': (i) => recurrences.pauseRecurrence(ctx(), i.id, i.date),
    'recurrences.resume': (i) => recurrences.resumeRecurrence(ctx(), i.id, i.date),
    'recurrences.end': (i) => recurrences.endRecurrence(ctx(), i.id, i.date),
    'recurrences.delete': (i) => recurrences.deleteRecurrence(ctx(), i.id),

    'plans.list': (i) => plans.listPlans(ctx(), i),
    'plans.get': (i) => plans.getPlan(ctx(), i.id),
    'plans.preview': (i) => plans.previewPlan(ctx(), i),
    'plans.create': (i) => plans.createPlan(ctx(), i),
    'plans.update': (i) => plans.updatePlan(ctx(), i),
    'plans.delete': (i) => plans.deletePlan(ctx(), i.id),
    'plans.payInstallment': (i) => plans.payInstallment(ctx(), i),
    'plans.unpayInstallment': (i) => plans.unpayInstallment(ctx(), i.installmentId),
    'plans.anticipate': (i) => plans.anticipateInstallments(ctx(), i),
    'plans.settle': (i) => plans.settlePlan(ctx(), i),
    'plans.cancelFuture': (i) => plans.cancelFutureInstallments(ctx(), i),

    'cards.list': () => cards.listCards(ctx()),
    'cards.create': (i) => cards.createCard(ctx(), i),
    'cards.update': (i) => cards.updateCard(ctx(), i),
    'cards.archive': (i) => cards.toggleArchiveCard(ctx(), i.id),
    'cards.delete': (i) => cards.deleteCard(ctx(), i.id),
    'cards.invoices': (i) => cards.listCardInvoices(ctx(), i.cardId),
    'invoices.get': (i) => cards.getInvoiceDetail(ctx(), i.id),
    'invoices.pay': (i) => cards.payInvoice(ctx(), i),
    'invoices.deletePayment': (i) => cards.deleteInvoicePayment(ctx(), i.paymentId),
    'invoices.adjust': (i) => cards.adjustInvoice(ctx(), i),

    'debts.list': () => debts.listDebts(ctx()),
    'debts.get': (i) => debts.getDebt(ctx(), i.id),
    'debts.create': (i) => debts.createDebt(ctx(), i),
    'debts.update': (i) => debts.updateDebt(ctx(), i),
    'debts.delete': (i) => debts.deleteDebt(ctx(), i.id),
    'debts.cancel': (i) => debts.cancelDebt(ctx(), i.id),
    'debts.pay': (i) => debts.payDebt(ctx(), i),
    'debts.deletePayment': (i) => debts.deleteDebtPayment(ctx(), i.paymentId),

    'goals.list': () => goals.listGoals(ctx()),
    'goals.create': (i) => goals.createGoal(ctx(), i),
    'goals.update': (i) => goals.updateGoal(ctx(), i),
    'goals.delete': (i) => goals.deleteGoal(ctx(), i.id),
    'goals.contribute': (i) => goals.contributeGoal(ctx(), i),
    'goals.deleteContribution': (i) => goals.deleteContribution(ctx(), i.id),

    'budgets.get': (i) => getBudgets(ctx(), i.month),
    'budgets.set': (i) => setBudget(ctx(), i),
    'planning.get': (i) => getPlanning(ctx(), i.startMonth, i.months),
    'calendar.get': (i) => getCalendar(ctx(), i.month),
    'bills.get': (i) => getBills(ctx(), i?.until),
    'notifications.list': () => getAlerts(ctx()),

    'reports.get': (i) => getReport(ctx(), i),
    'reports.exportPdf': async (i) => {
      const report = getReport(ctx(), i);
      const target = await platform.saveDialog({
        title: 'Exportar relatório em PDF',
        defaultPath: `Relatório Finance Control - ${safeName(report.periodLabel)}.pdf`,
        filters: [{ name: 'PDF', extensions: ['pdf'] }],
      });
      if (!target) return null;
      await platform.writeFile(target, await platform.printToPdf(reportToHtml(report)));
      return { path: target };
    },
    'reports.exportExcel': async (i) => {
      const report = getReport(ctx(), i);
      const target = await platform.saveDialog({
        title: 'Exportar relatório para Excel',
        defaultPath: `Relatório Finance Control - ${safeName(report.periodLabel)}.xlsx`,
        filters: [{ name: 'Planilha do Excel', extensions: ['xlsx'] }],
      });
      if (!target) return null;
      await platform.writeFile(target, reportToXlsx(report));
      return { path: target };
    },

    'settings.get': () => getSettings(ctx()),
    'settings.update': (i) => {
      const s = updateSettings(ctx(), i);
      if (i.openAtLogin !== undefined) platform.setOpenAtLogin(i.openAtLogin);
      platform.onSettingsChanged(s);
      return s;
    },
    'settings.adjustBalance': (i) => {
      const s = getSettings(ctx());
      const delta = i.targetCents - currentBalance(ctx());
      return updateSettings(ctx(), { initialBalanceCents: s.initialBalanceCents + delta });
    },

    'backup.list': () => core.listBackups(),
    'backup.create': () => core.createBackup('manual'),
    'backup.export': async () => {
      const target = await platform.saveDialog({
        title: 'Salvar cópia de segurança',
        defaultPath: `Backup Finance Control ${ctx().today()}.sqlite`,
        filters: [{ name: 'Backup do Finance Control', extensions: ['sqlite'] }],
      });
      if (!target) return null;
      exportBackupTo(core.db, target);
      return { path: target };
    },
    'backup.restore': async (i) => {
      const file = resolveBackupFile(core.backupDir(), i.fileName);
      const ok = await platform.confirm({
        title: 'Restaurar backup',
        message: 'Substituir os dados atuais por este backup?',
        detail: 'Antes da restauração, uma cópia de segurança dos dados atuais será criada automaticamente.',
        confirmLabel: 'Restaurar',
      });
      if (!ok) throw new AppError('CANCELLED', 'Restauração cancelada.');
      await core.restoreFromFile(file);
      platform.onRestored();
      return { ok: true };
    },
    'backup.restoreFromFile': async () => {
      const file = await platform.openDialog({
        title: 'Escolha o arquivo de backup',
        filters: [{ name: 'Backup do Finance Control', extensions: ['sqlite', 'db', 'fcbackup'] }],
      });
      if (!file) return null;
      const ok = await platform.confirm({
        title: 'Restaurar backup',
        message: 'Substituir os dados atuais pelo conteúdo deste arquivo?',
        detail: `${file}\n\nO arquivo será verificado antes. Uma cópia de segurança dos dados atuais será criada automaticamente.`,
        confirmLabel: 'Restaurar',
      });
      if (!ok) return null;
      await core.restoreFromFile(file);
      platform.onRestored();
      return { ok: true };
    },
    'backup.openFolder': async () => {
      await platform.openPath(core.backupDir());
      return { ok: true };
    },
    'backup.chooseFolder': async () => {
      const dir = await platform.chooseFolder('Escolha a pasta para os backups');
      if (!dir) return null;
      return updateSettings(ctx(), { backupDir: dir });
    },
  };
}
