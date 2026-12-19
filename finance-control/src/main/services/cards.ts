/**
 * Cartões de crédito e faturas.
 *
 * Uma fatura é identificada por (cartão, mês de vencimento). Seu total é calculado a
 * partir das parcelas lançadas nela (valor − desconto) + ajustes (encargos/estornos).
 * Pagamentos da fatura ficam na tabela `payments`. Quando a fatura é quitada, suas
 * parcelas passam a "paid"; se um pagamento for excluído, voltam a "pending".
 */
import { describeCycle, invoiceDates, invoiceStatus, openInvoiceMonth, type CardCycle } from '../../core/creditCard';
import { formatBRL } from '../../shared/money';
import { AppError, notFound, rule } from '../../shared/errors';
import type { ApiParsed } from '../../shared/api';
import type { CardSummary, InvoiceDetail, InvoiceItem, InvoiceSummary, PaymentRecord } from '../../shared/types';
import { bool, nowStamp, type ServiceContext } from './context';

export interface CardRow {
  id: number;
  name: string;
  brand: string | null;
  lastDigits: string | null;
  limitCents: number;
  closingDay: number;
  dueDay: number;
  color: string;
  archived: number;
}

const CARD_SELECT = `SELECT id, name, brand, last_digits AS lastDigits, limit_cents AS limitCents, closing_day AS closingDay,
  due_day AS dueDay, color, archived FROM cards`;

export function getCardRow(ctx: ServiceContext, id: number): CardRow {
  const row = ctx.db.get<CardRow>(`${CARD_SELECT} WHERE id = ?`, [id]);
  if (!row) throw notFound('Cartão');
  return row;
}

const cycleOf = (c: Pick<CardRow, 'closingDay' | 'dueDay'>): CardCycle => ({ closingDay: c.closingDay, dueDay: c.dueDay });

/** Retorna o id da fatura (cartão, mês), criando-a se necessário. */
export function ensureInvoice(ctx: ServiceContext, card: CardRow, referenceMonth: string): number {
  const existing = ctx.db.scalar<number>('SELECT id FROM invoices WHERE card_id = ? AND reference_month = ?', [card.id, referenceMonth]);
  if (existing) return existing;
  const d = invoiceDates(referenceMonth, cycleOf(card));
  return ctx.db.run(
    'INSERT INTO invoices (card_id, reference_month, closing_date, due_date) VALUES ($card, $ref, $closing, $due)',
    { card: card.id, ref: referenceMonth, closing: d.closingDate, due: d.dueDate },
  ).lastId;
}

interface InvoiceRaw {
  id: number;
  cardId: number;
  cardName: string;
  cardColor: string;
  closingDay: number;
  dueDay: number;
  referenceMonth: string;
  closingDate: string;
  dueDate: string;
  adjustmentCents: number;
  itemsCents: number;
  itemsCount: number;
  paidCents: number;
}

const INVOICE_SELECT = `
SELECT inv.id, inv.card_id AS cardId, c.name AS cardName, c.color AS cardColor, c.closing_day AS closingDay, c.due_day AS dueDay,
  inv.reference_month AS referenceMonth, inv.closing_date AS closingDate, inv.due_date AS dueDate,
  inv.adjustment_cents AS adjustmentCents,
  COALESCE((SELECT SUM(i.amount_cents - i.discount_cents) FROM installments i WHERE i.invoice_id = inv.id AND i.status <> 'cancelled'), 0) AS itemsCents,
  (SELECT COUNT(*) FROM installments i WHERE i.invoice_id = inv.id AND i.status <> 'cancelled') AS itemsCount,
  COALESCE((SELECT SUM(p.amount_cents) FROM payments p WHERE p.invoice_id = inv.id), 0) AS paidCents
FROM invoices inv JOIN cards c ON c.id = inv.card_id`;

export function toInvoiceSummary(raw: InvoiceRaw, today: string): InvoiceSummary {
  const totalCents = raw.itemsCents + raw.adjustmentCents;
  const remainingCents = Math.max(0, totalCents - raw.paidCents);
  return {
    id: raw.id,
    cardId: raw.cardId,
    cardName: raw.cardName,
    cardColor: raw.cardColor,
    referenceMonth: raw.referenceMonth,
    closingDate: raw.closingDate,
    dueDate: raw.dueDate,
    itemsCents: raw.itemsCents,
    adjustmentCents: raw.adjustmentCents,
    totalCents,
    paidCents: raw.paidCents,
    remainingCents,
    itemsCount: raw.itemsCount,
    status: invoiceStatus({ ...raw, totalCents }, today, openInvoiceMonth(today, cycleOf(raw))),
  };
}

/** Faturas com algum conteúdo (itens, pagamentos ou ajustes). */
export function queryInvoices(ctx: ServiceContext, where = '1 = 1', params: (string | number)[] = []): InvoiceSummary[] {
  const today = ctx.today();
  return ctx.db
    .all<InvoiceRaw>(`${INVOICE_SELECT} WHERE ${where} ORDER BY inv.due_date, c.name`, params)
    .filter((r) => r.itemsCount > 0 || r.paidCents > 0 || r.adjustmentCents !== 0)
    .map((r) => toInvoiceSummary(r, today));
}

export function getInvoiceSummary(ctx: ServiceContext, invoiceId: number): InvoiceSummary {
  const raw = ctx.db.get<InvoiceRaw>(`${INVOICE_SELECT} WHERE inv.id = ?`, [invoiceId]);
  if (!raw) throw notFound('Fatura');
  return toInvoiceSummary(raw, ctx.today());
}

/**
 * Sincroniza o estado das parcelas com a situação de pagamento da fatura:
 * fatura quitada → parcelas pagas (na data do último pagamento); caso contrário → pendentes.
 */
export function syncInvoice(ctx: ServiceContext, invoiceId: number): void {
  const inv = getInvoiceSummary(ctx, invoiceId);
  if (inv.totalCents > 0 && inv.paidCents >= inv.totalCents) {
    const lastDate = ctx.db.scalar<string>('SELECT MAX(date) FROM payments WHERE invoice_id = ?', [invoiceId]) ?? ctx.today();
    ctx.db.run(
      `UPDATE installments SET status = 'paid', paid_date = $date, paid_cents = amount_cents - discount_cents, updated_at = $now
       WHERE invoice_id = $id AND status = 'pending'`,
      { id: invoiceId, date: lastDate, now: nowStamp() },
    );
  } else {
    ctx.db.run(
      `UPDATE installments SET status = 'pending', paid_date = NULL, paid_cents = NULL, updated_at = $now
       WHERE invoice_id = $id AND status = 'paid'`,
      { id: invoiceId, now: nowStamp() },
    );
  }
}

/** Remove faturas vazias (sem itens, pagamentos nem ajustes) de um cartão. */
export function pruneEmptyInvoices(ctx: ServiceContext, cardId: number): void {
  ctx.db.run(
    `DELETE FROM invoices WHERE card_id = ? AND adjustment_cents = 0
       AND NOT EXISTS (SELECT 1 FROM installments i WHERE i.invoice_id = invoices.id OR i.original_invoice_id = invoices.id)
       AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.invoice_id = invoices.id)`,
    [cardId],
  );
}

// ---------------------------------------------------------------------------
// Cartões
// ---------------------------------------------------------------------------

export function listCards(ctx: ServiceContext): CardSummary[] {
  const today = ctx.today();
  const cards = ctx.db.all<CardRow>(`${CARD_SELECT} ORDER BY archived, name COLLATE NOCASE`);
  const invoices = queryInvoices(ctx);
  const activePlans = new Map(
    ctx.db
      .all<{ cardId: number; n: number }>(
        `SELECT p.card_id AS cardId, COUNT(DISTINCT p.id) AS n FROM installment_plans p
         JOIN installments i ON i.plan_id = p.id AND i.status = 'pending'
         WHERE p.card_id IS NOT NULL GROUP BY p.card_id`,
      )
      .map((r) => [r.cardId, r.n]),
  );
  return cards.map((card) => {
    const own = invoices.filter((i) => i.cardId === card.id);
    const usedCents = own.reduce((s, i) => s + i.remainingCents, 0);
    const openMonth = openInvoiceMonth(today, cycleOf(card));
    const openInvoice = own.find((i) => i.referenceMonth === openMonth) ?? null;
    const nextPayableInvoice = own.find((i) => i.remainingCents > 0) ?? null;
    return {
      id: card.id,
      name: card.name,
      brand: card.brand,
      lastDigits: card.lastDigits,
      limitCents: card.limitCents,
      closingDay: card.closingDay,
      dueDay: card.dueDay,
      color: card.color,
      archived: bool(card.archived),
      usedCents,
      availableCents: card.limitCents - usedCents,
      usagePercent: card.limitCents > 0 ? Math.round((usedCents / card.limitCents) * 1000) / 10 : 0,
      openInvoice,
      nextPayableInvoice,
      activePlans: activePlans.get(card.id) ?? 0,
      cycleText: describeCycle(cycleOf(card)),
    };
  });
}

export function createCard(ctx: ServiceContext, input: ApiParsed<'cards.create'>): { id: number } {
  return ctx.db.transaction(() => ({
    id: ctx.db.run(
      `INSERT INTO cards (name, brand, last_digits, limit_cents, closing_day, due_day, color)
       VALUES ($name, $brand, $lastDigits, $limitCents, $closingDay, $dueDay, $color)`,
      input,
    ).lastId,
  }));
}

export function updateCard(ctx: ServiceContext, input: ApiParsed<'cards.update'>): { ok: true } {
  const card = getCardRow(ctx, input.id);
  const today = ctx.today();
  ctx.db.transaction(() => {
    ctx.db.run(
      `UPDATE cards SET name = $name, brand = $brand, last_digits = $lastDigits, limit_cents = $limitCents,
         closing_day = $closingDay, due_day = $dueDay, color = $color, updated_at = $now WHERE id = $id`,
      { ...input, now: nowStamp() },
    );
    if (card.closingDay !== input.closingDay || card.dueDay !== input.dueDay) {
      // Faturas ainda não fechadas e sem pagamento passam a seguir o novo ciclo.
      const affected = ctx.db.all<{ id: number; referenceMonth: string }>(
        `SELECT id, reference_month AS referenceMonth FROM invoices
         WHERE card_id = ? AND closing_date > ? AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.invoice_id = invoices.id)`,
        [card.id, today],
      );
      for (const inv of affected) {
        const d = invoiceDates(inv.referenceMonth, { closingDay: input.closingDay, dueDay: input.dueDay });
        ctx.db.run('UPDATE invoices SET closing_date = ?, due_date = ?, updated_at = ? WHERE id = ?', [d.closingDate, d.dueDate, nowStamp(), inv.id]);
        ctx.db.run("UPDATE installments SET due_date = ? WHERE invoice_id = ? AND status <> 'paid'", [d.dueDate, inv.id]);
      }
    }
  });
  return { ok: true };
}

export function toggleArchiveCard(ctx: ServiceContext, id: number): { ok: true } {
  getCardRow(ctx, id);
  ctx.db.transaction(() => ctx.db.run('UPDATE cards SET archived = 1 - archived, updated_at = ? WHERE id = ?', [nowStamp(), id]));
  return { ok: true };
}

export function deleteCard(ctx: ServiceContext, id: number): { ok: true } {
  getCardRow(ctx, id);
  const plans = ctx.db.scalar<number>('SELECT COUNT(*) FROM installment_plans WHERE card_id = ?', [id]) ?? 0;
  const recs = ctx.db.scalar<number>('SELECT COUNT(*) FROM recurrences WHERE card_id = ?', [id]) ?? 0;
  if (plans > 0 || recs > 0) {
    throw rule('Este cartão possui compras ou assinaturas registradas. Para preservar o histórico, arquive o cartão em vez de excluí-lo.');
  }
  ctx.db.transaction(() => ctx.db.run('DELETE FROM cards WHERE id = ?', [id]));
  return { ok: true };
}

export function listCardInvoices(ctx: ServiceContext, cardId: number): InvoiceSummary[] {
  getCardRow(ctx, cardId);
  return queryInvoices(ctx, 'inv.card_id = ?', [cardId]);
}

export function getInvoiceDetail(ctx: ServiceContext, invoiceId: number): InvoiceDetail {
  const summary = getInvoiceSummary(ctx, invoiceId);
  const items = ctx.db
    .all<Omit<InvoiceItem, 'anticipated'> & { anticipated: number }>(
      `SELECT i.id AS installmentId, p.id AS planId, p.description, i.number, p.installments_count AS count,
         i.amount_cents AS amountCents, i.discount_cents AS discountCents, i.amount_cents - i.discount_cents AS effectiveCents,
         p.purchase_date AS purchaseDate, i.anticipated, i.status,
         p.category_id AS categoryId, cat.name AS categoryName, cat.color AS categoryColor, cat.icon AS categoryIcon
       FROM installments i JOIN installment_plans p ON p.id = i.plan_id
       LEFT JOIN categories cat ON cat.id = p.category_id
       WHERE i.invoice_id = ? AND i.status <> 'cancelled'
       ORDER BY p.purchase_date, p.id, i.number`,
      [invoiceId],
    )
    .map((r) => ({ ...r, anticipated: bool(r.anticipated) }));
  const payments = ctx.db.all<PaymentRecord>(
    'SELECT id, amount_cents AS amountCents, date, notes FROM payments WHERE invoice_id = ? ORDER BY date, id',
    [invoiceId],
  );
  return { ...summary, items, payments };
}

export function payInvoice(ctx: ServiceContext, input: ApiParsed<'invoices.pay'>): { ok: true } {
  const inv = getInvoiceSummary(ctx, input.invoiceId);
  if (inv.remainingCents <= 0) throw rule('Esta fatura já está quitada.');
  if (input.amountCents > inv.remainingCents) {
    throw new AppError('VALIDATION', `O valor informado é maior que o saldo da fatura (${formatBRL(inv.remainingCents)}).`);
  }
  ctx.db.transaction(() => {
    ctx.db.run("INSERT INTO payments (kind, invoice_id, amount_cents, date, notes) VALUES ('invoice', $id, $amount, $date, $notes)", {
      id: input.invoiceId,
      amount: input.amountCents,
      date: input.date,
      notes: input.notes,
    });
    syncInvoice(ctx, input.invoiceId);
  });
  return { ok: true };
}

export function deleteInvoicePayment(ctx: ServiceContext, paymentId: number): { ok: true } {
  const p = ctx.db.get<{ invoiceId: number | null }>("SELECT invoice_id AS invoiceId FROM payments WHERE id = ? AND kind = 'invoice'", [paymentId]);
  if (!p?.invoiceId) throw notFound('Pagamento');
  ctx.db.transaction(() => {
    ctx.db.run('DELETE FROM payments WHERE id = ?', [paymentId]);
    syncInvoice(ctx, p.invoiceId!);
  });
  return { ok: true };
}

export function adjustInvoice(ctx: ServiceContext, input: ApiParsed<'invoices.adjust'>): { ok: true } {
  const inv = getInvoiceSummary(ctx, input.invoiceId);
  if (inv.itemsCents + input.adjustmentCents < 0) throw rule('O ajuste deixaria a fatura com valor negativo.');
  if (inv.itemsCents + input.adjustmentCents < inv.paidCents) {
    throw rule('O ajuste deixaria a fatura com valor menor que o já pago. Exclua o pagamento antes.');
  }
  ctx.db.transaction(() => {
    ctx.db.run('UPDATE invoices SET adjustment_cents = ?, notes = ?, updated_at = ? WHERE id = ?', [
      input.adjustmentCents,
      input.notes,
      nowStamp(),
      input.invoiceId,
    ]);
    syncInvoice(ctx, input.invoiceId);
  });
  return { ok: true };
}
