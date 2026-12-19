import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AppDatabase } from '../../src/main/db/database';
import { runMigrations } from '../../src/main/db/migrations';
import { seedDatabase } from '../../src/main/db/seed';
import type { ServiceContext } from '../../src/main/services/context';
import { createPlan } from '../../src/main/services/plans';
import { createCard } from '../../src/main/services/cards';
import type { ApiParsed } from '../../src/shared/api';

export const WASM = new Uint8Array(fs.readFileSync(path.resolve('node_modules/sql.js/dist/sql-wasm.wasm')));

export interface TestEnv {
  ctx: ServiceContext;
  db: AppDatabase;
  setToday(date: string): void;
  category(name: string): number;
}

export async function makeEnv(today = '2026-12-15', filePath: string | null = null): Promise<TestEnv> {
  const db = await AppDatabase.open({ filePath, wasmBinary: WASM });
  runMigrations(db);
  const clock = { today };
  const ctx: ServiceContext = { db, today: () => clock.today };
  seedDatabase(ctx);
  return {
    ctx,
    db,
    setToday: (d) => {
      clock.today = d;
    },
    category: (name) => {
      const id = db.scalar<number>('SELECT id FROM categories WHERE name = ?', [name]);
      if (!id) throw new Error(`categoria ${name} não existe`);
      return id;
    },
  };
}

export function tempDir(prefix = 'fc-test-'): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

export function plan(ctx: ServiceContext, overrides: Partial<ApiParsed<'plans.create'>> = {}) {
  return createPlan(ctx, {
    description: 'Compra',
    mode: 'total',
    totalCents: 100000,
    installments: 1,
    purchaseDate: ctx.today(),
    firstDueDate: ctx.today(),
    categoryId: null,
    paymentMethod: 'bank_slip',
    cardId: null,
    notes: null,
    force: false,
    ...overrides,
  });
}

export function card(ctx: ServiceContext, overrides: Partial<ApiParsed<'cards.create'>> = {}) {
  return createCard(ctx, {
    name: 'Cartão Teste',
    brand: 'Visa',
    lastDigits: '1234',
    limitCents: 500000,
    closingDay: 25,
    dueDay: 5,
    color: '#6d28d9',
    ...overrides,
  }).id;
}
