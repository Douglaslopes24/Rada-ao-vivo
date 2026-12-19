/**
 * Migrations do banco de dados.
 *
 * A versão do esquema fica em `PRAGMA user_version`. Cada migration roda dentro de
 * uma transação: ou é aplicada por inteiro, ou nada muda. Antes de migrar um banco
 * existente, o aplicativo faz um backup automático (ver main/index.ts).
 *
 * NUNCA altere uma migration já publicada: crie uma nova no fim da lista.
 */
import type { AppDatabase } from './database';

export interface Migration {
  version: number;
  name: string;
  up: (db: AppDatabase) => void;
}

const TIMESTAMPS = `
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`;

const DATE = (col: string, nullable = false) =>
  `${col} TEXT ${nullable ? '' : 'NOT NULL'} CHECK (${nullable ? `${col} IS NULL OR ` : ''}(length(${col}) = 10 AND ${col} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'))`;

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'esquema inicial',
    up(db) {
      db.exec(`
        CREATE TABLE settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );

        CREATE TABLE categories (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 60),
          kind TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
          color TEXT NOT NULL DEFAULT '#64748b',
          icon TEXT NOT NULL DEFAULT 'tag',
          archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
          system INTEGER NOT NULL DEFAULT 0 CHECK (system IN (0, 1)),
          ${TIMESTAMPS}
        );
        CREATE UNIQUE INDEX ux_categories_name ON categories (kind, lower(name));

        CREATE TABLE cards (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 60),
          brand TEXT,
          last_digits TEXT CHECK (last_digits IS NULL OR (length(last_digits) = 4 AND last_digits GLOB '[0-9][0-9][0-9][0-9]')),
          limit_cents INTEGER NOT NULL CHECK (limit_cents >= 0),
          closing_day INTEGER NOT NULL CHECK (closing_day BETWEEN 1 AND 31),
          due_day INTEGER NOT NULL CHECK (due_day BETWEEN 1 AND 31),
          color TEXT NOT NULL DEFAULT '#6d28d9',
          archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
          ${TIMESTAMPS}
        );

        CREATE TABLE invoices (
          id INTEGER PRIMARY KEY,
          card_id INTEGER NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
          reference_month TEXT NOT NULL CHECK (length(reference_month) = 7),
          ${DATE('closing_date')},
          ${DATE('due_date')},
          adjustment_cents INTEGER NOT NULL DEFAULT 0,
          notes TEXT,
          ${TIMESTAMPS},
          UNIQUE (card_id, reference_month)
        );
        CREATE INDEX ix_invoices_due ON invoices (due_date);

        CREATE TABLE debts (
          id INTEGER PRIMARY KEY,
          creditor TEXT NOT NULL CHECK (length(trim(creditor)) BETWEEN 1 AND 80),
          description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 120),
          total_cents INTEGER NOT NULL CHECK (total_cents > 0),
          interest_rate_bp INTEGER CHECK (interest_rate_bp IS NULL OR interest_rate_bp >= 0),
          ${DATE('start_date')},
          mode TEXT NOT NULL CHECK (mode IN ('installments', 'free')),
          status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
          notes TEXT,
          ${TIMESTAMPS}
        );

        CREATE TABLE recurrences (
          id INTEGER PRIMARY KEY,
          kind TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
          description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 120),
          amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
          category_id INTEGER REFERENCES categories (id) ON DELETE SET NULL,
          payment_method TEXT,
          card_id INTEGER REFERENCES cards (id) ON DELETE RESTRICT,
          frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'yearly', 'custom')),
          interval_unit TEXT NOT NULL CHECK (interval_unit IN ('day', 'week', 'month', 'year')),
          interval_count INTEGER NOT NULL DEFAULT 1 CHECK (interval_count BETWEEN 1 AND 366),
          ${DATE('start_date')},
          ${DATE('end_date', true)},
          max_occurrences INTEGER CHECK (max_occurrences IS NULL OR max_occurrences > 0),
          status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'ended')),
          ${DATE('paused_at', true)},
          ${DATE('generated_until', true)},
          notes TEXT,
          ${TIMESTAMPS}
        );

        CREATE TABLE incomes (
          id INTEGER PRIMARY KEY,
          description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 120),
          amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
          ${DATE('date')},
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'received', 'cancelled')),
          ${DATE('received_date', true)},
          category_id INTEGER REFERENCES categories (id) ON DELETE SET NULL,
          recurrence_id INTEGER REFERENCES recurrences (id) ON DELETE SET NULL,
          ${DATE('occurrence_date', true)},
          customized INTEGER NOT NULL DEFAULT 0 CHECK (customized IN (0, 1)),
          notes TEXT,
          ${TIMESTAMPS},
          CHECK (status <> 'received' OR received_date IS NOT NULL)
        );
        CREATE INDEX ix_incomes_date ON incomes (date);
        CREATE UNIQUE INDEX ux_incomes_occurrence ON incomes (recurrence_id, occurrence_date) WHERE recurrence_id IS NOT NULL;

        CREATE TABLE expenses (
          id INTEGER PRIMARY KEY,
          description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 120),
          amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
          ${DATE('due_date')},
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
          ${DATE('paid_date', true)},
          paid_cents INTEGER CHECK (paid_cents IS NULL OR paid_cents >= 0),
          expense_type TEXT NOT NULL DEFAULT 'variable' CHECK (expense_type IN ('variable', 'fixed')),
          category_id INTEGER REFERENCES categories (id) ON DELETE SET NULL,
          payment_method TEXT NOT NULL DEFAULT 'pix',
          recurrence_id INTEGER REFERENCES recurrences (id) ON DELETE SET NULL,
          ${DATE('occurrence_date', true)},
          customized INTEGER NOT NULL DEFAULT 0 CHECK (customized IN (0, 1)),
          notes TEXT,
          ${TIMESTAMPS},
          CHECK (status <> 'paid' OR (paid_date IS NOT NULL AND paid_cents IS NOT NULL)),
          CHECK (payment_method <> 'credit_card')
        );
        CREATE INDEX ix_expenses_due ON expenses (due_date);
        CREATE UNIQUE INDEX ux_expenses_occurrence ON expenses (recurrence_id, occurrence_date) WHERE recurrence_id IS NOT NULL;

        CREATE TABLE installment_plans (
          id INTEGER PRIMARY KEY,
          description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 120),
          total_cents INTEGER NOT NULL CHECK (total_cents > 0),
          installments_count INTEGER NOT NULL CHECK (installments_count BETWEEN 1 AND 480),
          ${DATE('purchase_date')},
          ${DATE('first_due_date')},
          due_day INTEGER NOT NULL CHECK (due_day BETWEEN 1 AND 31),
          category_id INTEGER REFERENCES categories (id) ON DELETE SET NULL,
          payment_method TEXT NOT NULL,
          card_id INTEGER REFERENCES cards (id) ON DELETE RESTRICT,
          debt_id INTEGER REFERENCES debts (id) ON DELETE CASCADE,
          recurrence_id INTEGER REFERENCES recurrences (id) ON DELETE SET NULL,
          ${DATE('occurrence_date', true)},
          rounding TEXT NOT NULL DEFAULT 'first' CHECK (rounding IN ('first', 'last', 'spread')),
          status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'settled', 'cancelled')),
          notes TEXT,
          ${TIMESTAMPS},
          CHECK ((payment_method = 'credit_card') = (card_id IS NOT NULL))
        );
        CREATE INDEX ix_plans_card ON installment_plans (card_id);
        CREATE INDEX ix_plans_debt ON installment_plans (debt_id);
        CREATE UNIQUE INDEX ux_plans_occurrence ON installment_plans (recurrence_id, occurrence_date) WHERE recurrence_id IS NOT NULL;

        CREATE TABLE installments (
          id INTEGER PRIMARY KEY,
          plan_id INTEGER NOT NULL REFERENCES installment_plans (id) ON DELETE CASCADE,
          number INTEGER NOT NULL CHECK (number >= 1),
          amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
          discount_cents INTEGER NOT NULL DEFAULT 0 CHECK (discount_cents >= 0 AND discount_cents <= amount_cents),
          ${DATE('due_date')},
          invoice_id INTEGER REFERENCES invoices (id) ON DELETE RESTRICT,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
          ${DATE('paid_date', true)},
          paid_cents INTEGER CHECK (paid_cents IS NULL OR paid_cents >= 0),
          anticipated INTEGER NOT NULL DEFAULT 0 CHECK (anticipated IN (0, 1)),
          ${DATE('original_due_date', true)},
          original_invoice_id INTEGER REFERENCES invoices (id) ON DELETE SET NULL,
          ${TIMESTAMPS},
          UNIQUE (plan_id, number),
          CHECK (status <> 'paid' OR paid_date IS NOT NULL)
        );
        CREATE INDEX ix_installments_due ON installments (due_date);
        CREATE INDEX ix_installments_invoice ON installments (invoice_id);

        CREATE TABLE payments (
          id INTEGER PRIMARY KEY,
          kind TEXT NOT NULL CHECK (kind IN ('invoice', 'debt')),
          invoice_id INTEGER REFERENCES invoices (id) ON DELETE CASCADE,
          debt_id INTEGER REFERENCES debts (id) ON DELETE CASCADE,
          amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
          ${DATE('date')},
          notes TEXT,
          ${TIMESTAMPS},
          CHECK ((kind = 'invoice' AND invoice_id IS NOT NULL AND debt_id IS NULL)
              OR (kind = 'debt' AND debt_id IS NOT NULL AND invoice_id IS NULL))
        );
        CREATE INDEX ix_payments_invoice ON payments (invoice_id);
        CREATE INDEX ix_payments_debt ON payments (debt_id);
        CREATE INDEX ix_payments_date ON payments (date);

        CREATE TABLE goals (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 80),
          target_cents INTEGER NOT NULL CHECK (target_cents > 0),
          ${DATE('target_date', true)},
          color TEXT NOT NULL DEFAULT '#0ea371',
          icon TEXT NOT NULL DEFAULT 'target',
          archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
          notes TEXT,
          ${TIMESTAMPS}
        );

        CREATE TABLE goal_contributions (
          id INTEGER PRIMARY KEY,
          goal_id INTEGER NOT NULL REFERENCES goals (id) ON DELETE CASCADE,
          amount_cents INTEGER NOT NULL CHECK (amount_cents <> 0),
          ${DATE('date')},
          notes TEXT,
          ${TIMESTAMPS}
        );
        CREATE INDEX ix_contributions_goal ON goal_contributions (goal_id);

        CREATE TABLE budgets (
          id INTEGER PRIMARY KEY,
          category_id INTEGER NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
          month TEXT CHECK (month IS NULL OR length(month) = 7),
          amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
          ${TIMESTAMPS}
        );
        CREATE UNIQUE INDEX ux_budgets_default ON budgets (category_id) WHERE month IS NULL;
        CREATE UNIQUE INDEX ux_budgets_month ON budgets (category_id, month) WHERE month IS NOT NULL;

        CREATE TABLE notification_log (
          key TEXT PRIMARY KEY,
          notified_at TEXT NOT NULL
        );
      `);
    },
  },
];

export const LATEST_SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1]!.version;

export const REQUIRED_TABLES = [
  'settings',
  'categories',
  'cards',
  'invoices',
  'debts',
  'recurrences',
  'incomes',
  'expenses',
  'installment_plans',
  'installments',
  'payments',
  'goals',
  'goal_contributions',
  'budgets',
];

export class SchemaTooNewError extends Error {
  constructor(version: number) {
    super(
      `Os dados foram gravados por uma versão mais nova do Finance Control (esquema ${version}). ` +
        'Atualize o programa para abrir este banco de dados.',
    );
    this.name = 'SchemaTooNewError';
  }
}

export function pendingMigrations(db: AppDatabase): Migration[] {
  const current = db.userVersion;
  if (current > LATEST_SCHEMA_VERSION) throw new SchemaTooNewError(current);
  return MIGRATIONS.filter((m) => m.version > current);
}

/** Aplica as migrations pendentes, cada uma em sua própria transação. */
export function runMigrations(db: AppDatabase): number[] {
  const applied: number[] = [];
  for (const migration of pendingMigrations(db)) {
    db.transaction(() => {
      migration.up(db);
      db.exec(`PRAGMA user_version = ${migration.version};`);
    });
    applied.push(migration.version);
  }
  return applied;
}
