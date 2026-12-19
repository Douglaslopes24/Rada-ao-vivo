/**
 * Recorrências: despesas fixas, assinaturas e receitas recorrentes.
 *
 * Estratégia de geração:
 *  - As ocorrências são MATERIALIZADAS como lançamentos reais (receitas, despesas fixas
 *    ou compras no cartão) até 36 meses à frente, cobrindo a visão de planejamento.
 *    Assim, planejamento, calendário, contas a pagar e relatórios leem a mesma fonte.
 *  - Ocorrências de meses anteriores ao mês atual não são geradas automaticamente.
 *  - Idempotência: (recorrência, data da ocorrência) é UNIQUE no banco, e não se gera
 *    uma segunda ocorrência no mesmo período (mês/semana/ano) de uma já existente.
 *  - Alterar/pausar/encerrar afeta apenas ocorrências PENDENTES e não editadas
 *    individualmente, a partir da data escolhida. Pagas e editadas são preservadas.
 */
import {
  describeRule,
  frequencyToRule,
  monthlyEquivalent,
  nextOccurrence,
  occurrencesBetween,
  periodKey,
  type Frequency,
  type IntervalUnit,
  type RecurrenceRule,
} from '../../core/recurrence';
import { addDays, addMonthsToKey, maxISO, monthEnd, monthKey, monthStart } from '../../shared/dates';
import { RECURRENCE_HORIZON_MONTHS, type PaymentMethod } from '../../shared/constants';
import { AppError, notFound, rule } from '../../shared/errors';
import type { ApiParsed } from '../../shared/api';
import type { Recurrence } from '../../shared/types';
import { assertCategory } from './categories';
import { getCardRow, pruneEmptyInvoices } from './cards';
import { bool, nowStamp, type ServiceContext } from './context';
import { createPlan } from './plans';

interface RecRow {
  id: number;
  kind: 'income' | 'expense';
  description: string;
  amountCents: number;
  categoryId: number | null;
  paymentMethod: PaymentMethod | null;
  cardId: number | null;
  frequency: Frequency;
  intervalUnit: IntervalUnit;
  intervalCount: number;
  startDate: string;
  endDate: string | null;
  maxOccurrences: number | null;
  status: 'active' | 'paused' | 'ended';
  pausedAt: string | null;
  generatedUntil: string | null;
  notes: string | null;
}

const REC_SELECT = `SELECT id, kind, description, amount_cents AS amountCents, category_id AS categoryId,
  payment_method AS paymentMethod, card_id AS cardId, frequency, interval_unit AS intervalUnit,
  interval_count AS intervalCount, start_date AS startDate, end_date AS endDate, max_occurrences AS maxOccurrences,
  status, paused_at AS pausedAt, generated_until AS generatedUntil, notes FROM recurrences`;

export function horizonDate(today: string): string {
  return monthEnd(addMonthsToKey(monthKey(today), RECURRENCE_HORIZON_MONTHS));
}

function getRec(ctx: ServiceContext, id: number): RecRow {
  const row = ctx.db.get<RecRow>(`${REC_SELECT} WHERE id = ?`, [id]);
  if (!row) throw notFound('Recorrência');
  return row;
}

const ruleOf = (r: Pick<RecRow, 'startDate' | 'intervalUnit' | 'intervalCount' | 'endDate' | 'maxOccurrences'>): RecurrenceRule => ({
  startDate: r.startDate,
  unit: r.intervalUnit,
  interval: r.intervalCount,
  endDate: r.endDate,
  maxOccurrences: r.maxOccurrences,
});

/** Datas de todas as ocorrências já materializadas (qualquer situação). */
function existingOccurrenceDates(ctx: ServiceContext, rec: RecRow): string[] {
  const table = rec.kind === 'income' ? 'incomes' : rec.cardId ? 'installment_plans' : 'expenses';
  return ctx.db
    .all<{ d: string }>(`SELECT occurrence_date AS d FROM ${table} WHERE recurrence_id = ? AND occurrence_date IS NOT NULL`, [rec.id])
    .map((r) => r.d);
}

/** Gera as ocorrências entre `from` e `to` (inclusive). */
function generate(ctx: ServiceContext, rec: RecRow, from: string, to: string): number {
  if (rec.status !== 'active') return 0;
  const today = ctx.today();
  const start = maxISO(maxISO(from, rec.startDate), monthStart(monthKey(today)));
  let created = 0;
  if (start <= to) {
    const periods = new Set(existingOccurrenceDates(ctx, rec).map((d) => periodKey(d, rec.intervalUnit)));
    const card = rec.cardId ? getCardRow(ctx, rec.cardId) : null;
    for (const occ of occurrencesBetween(ruleOf(rec), start, to)) {
      const pk = periodKey(occ.date, rec.intervalUnit);
      if (periods.has(pk)) continue;
      periods.add(pk);
      if (rec.kind === 'income') {
        created += ctx.db.run(
          `INSERT OR IGNORE INTO incomes (description, amount_cents, date, category_id, recurrence_id, occurrence_date, notes)
           VALUES ($description, $amount, $date, $categoryId, $id, $date, $notes)`,
          { description: rec.description, amount: rec.amountCents, date: occ.date, categoryId: rec.categoryId, id: rec.id, notes: rec.notes },
        ).changes;
      } else if (card) {
        if (bool(card.archived)) continue;
        createPlan(
          ctx,
          {
            description: rec.description,
            mode: 'total',
            totalCents: rec.amountCents,
            installments: 1,
            purchaseDate: occ.date,
            categoryId: rec.categoryId,
            paymentMethod: 'credit_card',
            cardId: card.id,
            notes: rec.notes,
            force: true,
          },
          { recurrenceId: rec.id, occurrenceDate: occ.date },
        );
        created++;
      } else {
        created += ctx.db.run(
          `INSERT OR IGNORE INTO expenses (description, amount_cents, due_date, expense_type, category_id, payment_method,
             recurrence_id, occurrence_date, notes)
           VALUES ($description, $amount, $date, 'fixed', $categoryId, $method, $id, $date, $notes)`,
          {
            description: rec.description,
            amount: rec.amountCents,
            date: occ.date,
            categoryId: rec.categoryId,
            method: rec.paymentMethod ?? 'pix',
            id: rec.id,
            notes: rec.notes,
          },
        ).changes;
      }
    }
  }
  ctx.db.run('UPDATE recurrences SET generated_until = ? WHERE id = ?', [to, rec.id]);
  return created;
}

/** Remove ocorrências pendentes e não editadas a partir de `fromDate`. */
function deletePendingFrom(ctx: ServiceContext, rec: RecRow, fromDate: string, includeCustomized = false): void {
  const custom = includeCustomized ? '' : 'AND customized = 0';
  if (rec.kind === 'income') {
    ctx.db.run(`DELETE FROM incomes WHERE recurrence_id = ? AND status = 'pending' ${custom} AND date >= ?`, [rec.id, fromDate]);
    if (includeCustomized) ctx.db.run(`DELETE FROM incomes WHERE recurrence_id = ? AND status = 'cancelled' AND date >= ?`, [rec.id, fromDate]);
    return;
  }
  ctx.db.run(`DELETE FROM expenses WHERE recurrence_id = ? AND status = 'pending' ${custom} AND due_date >= ?`, [rec.id, fromDate]);
  if (includeCustomized) ctx.db.run(`DELETE FROM expenses WHERE recurrence_id = ? AND status = 'cancelled' AND due_date >= ?`, [rec.id, fromDate]);
  // Assinaturas no cartão: remove compras ainda não faturadas (fatura aberta/futura, sem pagamento).
  const today = ctx.today();
  const plans = ctx.db.all<{ id: number; cardId: number }>(
    `SELECT p.id, p.card_id AS cardId FROM installment_plans p
     WHERE p.recurrence_id = ? AND p.occurrence_date >= ?
       AND NOT EXISTS (
         SELECT 1 FROM installments i JOIN invoices inv ON inv.id = i.invoice_id
         WHERE i.plan_id = p.id AND (i.status = 'paid' OR inv.closing_date <= ?
           OR EXISTS (SELECT 1 FROM payments pay WHERE pay.invoice_id = inv.id)))`,
    [rec.id, fromDate, today],
  );
  const cards = new Set<number>();
  for (const p of plans) {
    ctx.db.run('DELETE FROM installments WHERE plan_id = ?', [p.id]);
    ctx.db.run('DELETE FROM installment_plans WHERE id = ?', [p.id]);
    cards.add(p.cardId);
  }
  for (const c of cards) pruneEmptyInvoices(ctx, c);
}

/** Garante que todas as recorrências ativas estejam geradas até o horizonte. Idempotente. */
export function ensureRecurrencesGenerated(ctx: ServiceContext): number {
  const today = ctx.today();
  const horizon = horizonDate(today);
  let created = 0;
  ctx.db.transaction(() => {
    for (const rec of ctx.db.all<RecRow>(`${REC_SELECT} WHERE status = 'active'`)) {
      if (rec.endDate && rec.endDate < today) {
        ctx.db.run("UPDATE recurrences SET status = 'ended' WHERE id = ?", [rec.id]);
        continue;
      }
      const from = rec.generatedUntil ? addDays(rec.generatedUntil, 1) : rec.startDate;
      if (from <= horizon) created += generate(ctx, rec, from, horizon);
    }
  });
  return created;
}

function validateLinks(ctx: ServiceContext, input: ApiParsed<'recurrences.create'>): void {
  assertCategory(ctx, input.categoryId, input.kind);
  if (input.paymentMethod === 'credit_card') {
    const card = getCardRow(ctx, input.cardId!);
    if (bool(card.archived)) throw rule('Este cartão está arquivado.');
  }
}

function ruleFields(input: ApiParsed<'recurrences.create'>) {
  const r = input.frequency === 'custom' ? { unit: input.intervalUnit, interval: input.intervalCount } : frequencyToRule(input.frequency);
  return { intervalUnit: r.unit, intervalCount: r.interval };
}

export function createRecurrence(ctx: ServiceContext, input: ApiParsed<'recurrences.create'>): { id: number } {
  validateLinks(ctx, input);
  const { intervalUnit, intervalCount } = ruleFields(input);
  return ctx.db.transaction(() => {
    const id = ctx.db.run(
      `INSERT INTO recurrences (kind, description, amount_cents, category_id, payment_method, card_id, frequency, interval_unit,
         interval_count, start_date, end_date, max_occurrences, notes)
       VALUES ($kind, $description, $amount, $categoryId, $method, $cardId, $frequency, $unit, $interval, $start, $end, $max, $notes)`,
      {
        kind: input.kind,
        description: input.description,
        amount: input.amountCents,
        categoryId: input.categoryId,
        method: input.kind === 'income' ? null : (input.paymentMethod ?? 'pix'),
        cardId: input.paymentMethod === 'credit_card' ? input.cardId : null,
        frequency: input.frequency,
        unit: intervalUnit,
        interval: intervalCount,
        start: input.startDate,
        end: input.endDate,
        max: input.maxOccurrences,
        notes: input.notes,
      },
    ).lastId;
    generate(ctx, getRec(ctx, id), input.startDate, horizonDate(ctx.today()));
    return { id };
  });
}

export function updateRecurrence(ctx: ServiceContext, input: ApiParsed<'recurrences.update'>): { ok: true } {
  const current = getRec(ctx, input.id);
  if (current.kind !== input.kind) throw rule('Não é possível transformar uma receita em despesa (ou vice-versa).');
  validateLinks(ctx, input);
  const { intervalUnit, intervalCount } = ruleFields(input);
  const applyFrom = input.applyFrom ?? ctx.today();
  ctx.db.transaction(() => {
    deletePendingFrom(ctx, current, applyFrom);
    ctx.db.run(
      `UPDATE recurrences SET description = $description, amount_cents = $amount, category_id = $categoryId,
         payment_method = $method, card_id = $cardId, frequency = $frequency, interval_unit = $unit, interval_count = $interval,
         start_date = $start, end_date = $end, max_occurrences = $max, notes = $notes, generated_until = $until,
         status = CASE WHEN status = 'ended' AND ($end IS NULL OR $end >= $today) THEN 'active' ELSE status END, updated_at = $now
       WHERE id = $id`,
      {
        id: input.id,
        description: input.description,
        amount: input.amountCents,
        categoryId: input.categoryId,
        method: input.kind === 'income' ? null : (input.paymentMethod ?? 'pix'),
        cardId: input.paymentMethod === 'credit_card' ? input.cardId : null,
        frequency: input.frequency,
        unit: intervalUnit,
        interval: intervalCount,
        start: input.startDate,
        end: input.endDate,
        max: input.maxOccurrences,
        notes: input.notes,
        until: addDays(applyFrom, -1),
        today: ctx.today(),
        now: nowStamp(),
      },
    );
    const updated = getRec(ctx, input.id);
    generate(ctx, updated, applyFrom, horizonDate(ctx.today()));
  });
  return { ok: true };
}

export function pauseRecurrence(ctx: ServiceContext, id: number, date?: string): { ok: true } {
  const rec = getRec(ctx, id);
  if (rec.status !== 'active') throw rule('Somente recorrências ativas podem ser pausadas.');
  const from = date ?? ctx.today();
  ctx.db.transaction(() => {
    deletePendingFrom(ctx, rec, from);
    ctx.db.run("UPDATE recurrences SET status = 'paused', paused_at = ?, generated_until = ?, updated_at = ? WHERE id = ?", [
      from,
      addDays(from, -1),
      nowStamp(),
      id,
    ]);
  });
  return { ok: true };
}

export function resumeRecurrence(ctx: ServiceContext, id: number, date?: string): { ok: true } {
  const rec = getRec(ctx, id);
  if (rec.status !== 'paused') throw rule('Esta recorrência não está pausada.');
  const from = date ?? ctx.today();
  ctx.db.transaction(() => {
    ctx.db.run("UPDATE recurrences SET status = 'active', paused_at = NULL, generated_until = ?, updated_at = ? WHERE id = ?", [
      addDays(from, -1),
      nowStamp(),
      id,
    ]);
    generate(ctx, getRec(ctx, id), from, horizonDate(ctx.today()));
  });
  return { ok: true };
}

/** Encerra a recorrência: a última ocorrência possível é a da data informada. */
export function endRecurrence(ctx: ServiceContext, id: number, date?: string): { ok: true } {
  const rec = getRec(ctx, id);
  const endDate = date ?? ctx.today();
  if (endDate < rec.startDate) throw new AppError('VALIDATION', 'A data de encerramento é anterior ao início da recorrência.');
  ctx.db.transaction(() => {
    deletePendingFrom(ctx, rec, addDays(endDate, 1));
    ctx.db.run(
      `UPDATE recurrences SET end_date = $end, status = CASE WHEN $end <= $today THEN 'ended' ELSE status END, updated_at = $now WHERE id = $id`,
      { id, end: endDate, today: ctx.today(), now: nowStamp() },
    );
  });
  return { ok: true };
}

export function deleteRecurrence(ctx: ServiceContext, id: number): { ok: true } {
  const rec = getRec(ctx, id);
  ctx.db.transaction(() => {
    // Remove o que ainda não aconteceu; o histórico pago permanece (sem vínculo).
    deletePendingFrom(ctx, rec, '1900-01-01', true);
    ctx.db.run('DELETE FROM recurrences WHERE id = ?', [id]);
  });
  return { ok: true };
}

export function listRecurrences(ctx: ServiceContext, kind?: 'income' | 'expense'): Recurrence[] {
  const today = ctx.today();
  const rows = ctx.db.all<RecRow & { categoryName: string | null; categoryColor: string | null; categoryIcon: string | null; cardName: string | null }>(
    `SELECT r.id, r.kind, r.description, r.amount_cents AS amountCents, r.category_id AS categoryId, r.payment_method AS paymentMethod,
       r.card_id AS cardId, r.frequency, r.interval_unit AS intervalUnit, r.interval_count AS intervalCount, r.start_date AS startDate,
       r.end_date AS endDate, r.max_occurrences AS maxOccurrences, r.status, r.paused_at AS pausedAt, r.generated_until AS generatedUntil,
       r.notes, c.name AS categoryName, c.color AS categoryColor, c.icon AS categoryIcon, cd.name AS cardName
     FROM recurrences r LEFT JOIN categories c ON c.id = r.category_id LEFT JOIN cards cd ON cd.id = r.card_id
     ${kind ? 'WHERE r.kind = $kind' : ''}
     ORDER BY CASE r.status WHEN 'active' THEN 0 WHEN 'paused' THEN 1 ELSE 2 END, r.description COLLATE NOCASE`,
    kind ? { kind } : undefined,
  );
  const counts = (rec: RecRow) => {
    if (rec.kind === 'income') {
      return ctx.db.get<{ pending: number; paid: number; next: string | null }>(
        `SELECT SUM(status = 'pending') AS pending, SUM(status = 'received') AS paid,
           MIN(CASE WHEN status = 'pending' AND date >= $today THEN date END) AS next
         FROM incomes WHERE recurrence_id = $id`,
        { id: rec.id, today },
      );
    }
    if (rec.cardId) {
      return ctx.db.get<{ pending: number; paid: number; next: string | null }>(
        `SELECT SUM(i.status = 'pending') AS pending, SUM(i.status = 'paid') AS paid,
           MIN(CASE WHEN i.status = 'pending' AND p.occurrence_date >= $today THEN p.occurrence_date END) AS next
         FROM installment_plans p JOIN installments i ON i.plan_id = p.id WHERE p.recurrence_id = $id`,
        { id: rec.id, today },
      );
    }
    return ctx.db.get<{ pending: number; paid: number; next: string | null }>(
      `SELECT SUM(status = 'pending') AS pending, SUM(status = 'paid') AS paid,
         MIN(CASE WHEN status = 'pending' AND due_date >= $today THEN due_date END) AS next
       FROM expenses WHERE recurrence_id = $id`,
      { id: rec.id, today },
    );
  };
  return rows.map((r) => {
    const c = counts(r);
    const rule = ruleOf(r);
    return {
      id: r.id,
      kind: r.kind,
      description: r.description,
      amountCents: r.amountCents,
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      categoryColor: r.categoryColor,
      categoryIcon: r.categoryIcon,
      paymentMethod: r.paymentMethod,
      cardId: r.cardId,
      cardName: r.cardName,
      frequency: r.frequency,
      intervalUnit: r.intervalUnit,
      intervalCount: r.intervalCount,
      startDate: r.startDate,
      endDate: r.endDate,
      maxOccurrences: r.maxOccurrences,
      status: r.status,
      pausedAt: r.pausedAt,
      notes: r.notes,
      ruleText: describeRule(rule),
      nextDate: r.status === 'active' ? (c?.next ?? nextOccurrence(rule, today)) : null,
      monthlyCents: monthlyEquivalent(r.amountCents, r.intervalUnit, r.intervalCount),
      pendingCount: c?.pending ?? 0,
      paidCount: c?.paid ?? 0,
    };
  });
}
