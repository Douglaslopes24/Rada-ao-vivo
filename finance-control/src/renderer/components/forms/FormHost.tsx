/**
 * Ponto único para abrir formulários e detalhes de qualquer tela
 * (ex.: o botão "Novo lançamento" da barra superior).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CardSummary, Category, CategoryKind, Debt, Expense, FlowItem, Goal, Income, Recurrence } from '@shared/types';
import { ExpenseForm, IncomeForm, RecurrenceForm } from './EntryForms';
import { PlanDetailModal, PlanForm } from './PlanForms';
import { CardForm, InvoiceModal } from './CardForms';
import { ContributeModal, DebtDetailModal, DebtForm, GoalForm } from './DebtGoalForms';
import { AdjustBalanceModal, CategoryForm, SettleItemModal } from './MiscForms';

export type FormSpec =
  | { kind: 'expense'; expense?: Expense; defaults?: { dueDate?: string; categoryId?: number } }
  | { kind: 'income'; income?: Income; defaults?: { date?: string } }
  | { kind: 'recurrence'; recurrence?: Recurrence; recurrenceKind: 'income' | 'expense' }
  | { kind: 'plan'; card?: boolean; cardId?: number }
  | { kind: 'planDetail'; id: number }
  | { kind: 'card'; card?: CardSummary }
  | { kind: 'invoice'; id: number }
  | { kind: 'debt'; debt?: Debt }
  | { kind: 'debtDetail'; id: number }
  | { kind: 'goal'; goal?: Goal }
  | { kind: 'contribute'; goal: Goal }
  | { kind: 'category'; category?: Category; categoryKind: CategoryKind }
  | { kind: 'settle'; item: FlowItem }
  | { kind: 'adjustBalance' };

interface FormsApi {
  open(spec: FormSpec): void;
  /** Abre o que for adequado para pagar/ver um item de fluxo (conta, parcela, fatura…). */
  openFlowItem(item: FlowItem, intent: 'settle' | 'view'): void;
}

const FormsContext = createContext<FormsApi | null>(null);

export function FormHost({ children }: { children: ReactNode }) {
  // Pilha: um detalhe pode abrir outro formulário por cima (ex.: fatura → nova compra).
  const [stack, setStack] = useState<FormSpec[]>([]);
  const open = useCallback((spec: FormSpec) => setStack((s) => [...s, spec]), []);
  const closeTop = useCallback(() => setStack((s) => s.slice(0, -1)), []);

  const openFlowItem = useCallback(
    (item: FlowItem, intent: 'settle' | 'view') => {
      if (item.source === 'invoice') return open({ kind: 'invoice', id: item.sourceId });
      if (item.debtId && intent === 'view') return open({ kind: 'debtDetail', id: item.debtId });
      if (item.planId && intent === 'view') return open({ kind: 'planDetail', id: item.planId });
      if (intent === 'settle' && item.source !== 'debt_payment') return open({ kind: 'settle', item });
      if (item.planId) return open({ kind: 'planDetail', id: item.planId });
      if (item.debtId) return open({ kind: 'debtDetail', id: item.debtId });
      // Conta ou receita avulsa: o detalhe útil é registrar o pagamento/recebimento.
      if (item.status !== 'settled') return open({ kind: 'settle', item });
    },
    [open],
  );

  // Atalhos: Ctrl+D nova despesa, Ctrl+R nova receita, Ctrl+P compra parcelada.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'd') open({ kind: 'expense' });
      else if (k === 'r') open({ kind: 'income' });
      else if (k === 'p') open({ kind: 'plan' });
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const api = useMemo(() => ({ open, openFlowItem }), [open, openFlowItem]);
  return (
    <FormsContext.Provider value={api}>
      {children}
      {stack.map((spec, i) => (
        <Render key={i} spec={spec} onClose={closeTop} open={open} />
      ))}
    </FormsContext.Provider>
  );
}

function Render({ spec, onClose, open }: { spec: FormSpec; onClose: () => void; open: (s: FormSpec) => void }) {
  switch (spec.kind) {
    case 'expense':
      return <ExpenseForm onClose={onClose} expense={spec.expense} defaults={spec.defaults} />;
    case 'income':
      return <IncomeForm onClose={onClose} income={spec.income} defaults={spec.defaults} />;
    case 'recurrence':
      return <RecurrenceForm onClose={onClose} recurrence={spec.recurrence} kind={spec.recurrenceKind} />;
    case 'plan':
      return <PlanForm onClose={onClose} card={spec.card} cardId={spec.cardId} />;
    case 'planDetail':
      return <PlanDetailModal id={spec.id} onClose={onClose} />;
    case 'card':
      return <CardForm onClose={onClose} card={spec.card} />;
    case 'invoice':
      return <InvoiceModal id={spec.id} onClose={onClose} />;
    case 'debt':
      return <DebtForm onClose={onClose} debt={spec.debt} />;
    case 'debtDetail':
      return <DebtDetailModal id={spec.id} onClose={onClose} onEdit={(debt) => open({ kind: 'debt', debt })} />;
    case 'goal':
      return <GoalForm onClose={onClose} goal={spec.goal} />;
    case 'contribute':
      return <ContributeModal goal={spec.goal} onClose={onClose} />;
    case 'category':
      return <CategoryForm onClose={onClose} category={spec.category} kind={spec.categoryKind} />;
    case 'settle':
      return <SettleItemModal item={spec.item} onClose={onClose} />;
    case 'adjustBalance':
      return <AdjustBalanceModal onClose={onClose} />;
  }
}

export function useForms(): FormsApi {
  const ctx = useContext(FormsContext);
  if (!ctx) throw new Error('FormHost ausente');
  return ctx;
}
