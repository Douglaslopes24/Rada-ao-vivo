import { AppError, notFound, rule } from '../../shared/errors';
import type { ApiParsed } from '../../shared/api';
import type { Category, CategoryKind } from '../../shared/types';
import { bool, nowStamp, type ServiceContext } from './context';

interface CategoryRow {
  id: number;
  name: string;
  kind: CategoryKind;
  color: string;
  icon: string;
  archived: number;
  system: number;
  usageCount: number;
}

const USAGE_SQL = `(
  (SELECT COUNT(*) FROM incomes i WHERE i.category_id = c.id) +
  (SELECT COUNT(*) FROM expenses e WHERE e.category_id = c.id) +
  (SELECT COUNT(*) FROM installment_plans p WHERE p.category_id = c.id) +
  (SELECT COUNT(*) FROM recurrences r WHERE r.category_id = c.id)
)`;

export function listCategories(ctx: ServiceContext): Category[] {
  return ctx.db
    .all<CategoryRow>(
      `SELECT c.id, c.name, c.kind, c.color, c.icon, c.archived, c.system, ${USAGE_SQL} AS usageCount
       FROM categories c ORDER BY c.kind, c.archived, c.name COLLATE NOCASE`,
    )
    .map((r) => ({ ...r, archived: bool(r.archived), system: bool(r.system) }));
}

export function getCategory(ctx: ServiceContext, id: number): CategoryRow | undefined {
  return ctx.db.get<CategoryRow>(
    `SELECT c.id, c.name, c.kind, c.color, c.icon, c.archived, c.system, 0 AS usageCount FROM categories c WHERE c.id = ?`,
    [id],
  );
}

/** Garante que a categoria existe e é do tipo esperado (receita/despesa). */
export function assertCategory(ctx: ServiceContext, id: number | null | undefined, kind: CategoryKind): void {
  if (id == null) return;
  const cat = getCategory(ctx, id);
  if (!cat) throw notFound('Categoria');
  if (cat.kind !== kind) {
    throw rule(kind === 'income' ? 'Escolha uma categoria de receita.' : 'Escolha uma categoria de despesa.');
  }
}

function nameTaken(ctx: ServiceContext, kind: CategoryKind, name: string, exceptId?: number): boolean {
  return (
    (ctx.db.scalar<number>('SELECT COUNT(*) FROM categories WHERE kind = ? AND lower(name) = lower(?) AND id <> ?', [
      kind,
      name.trim(),
      exceptId ?? 0,
    ]) ?? 0) > 0
  );
}

export function createCategory(ctx: ServiceContext, input: ApiParsed<'categories.create'>): { id: number } {
  if (nameTaken(ctx, input.kind, input.name)) throw new AppError('DUPLICATE', `Já existe uma categoria chamada "${input.name}".`);
  return ctx.db.transaction(() => {
    const { lastId } = ctx.db.run('INSERT INTO categories (name, kind, color, icon) VALUES ($name, $kind, $color, $icon)', input);
    return { id: lastId };
  });
}

export function updateCategory(ctx: ServiceContext, input: ApiParsed<'categories.update'>): { ok: true } {
  const cat = getCategory(ctx, input.id);
  if (!cat) throw notFound('Categoria');
  if (nameTaken(ctx, cat.kind, input.name, input.id)) throw new AppError('DUPLICATE', `Já existe uma categoria chamada "${input.name}".`);
  ctx.db.transaction(() => {
    ctx.db.run('UPDATE categories SET name = $name, color = $color, icon = $icon, updated_at = $now WHERE id = $id', {
      ...input,
      now: nowStamp(),
    });
  });
  return { ok: true };
}

export function toggleArchiveCategory(ctx: ServiceContext, id: number): { ok: true } {
  const cat = getCategory(ctx, id);
  if (!cat) throw notFound('Categoria');
  ctx.db.transaction(() => {
    ctx.db.run('UPDATE categories SET archived = 1 - archived, updated_at = ? WHERE id = ?', [nowStamp(), id]);
  });
  return { ok: true };
}

export function deleteCategory(ctx: ServiceContext, id: number): { ok: true } {
  const row = ctx.db.get<{ usage: number; system: number }>(`SELECT ${USAGE_SQL} AS usage, c.system FROM categories c WHERE c.id = ?`, [id]);
  if (!row) throw notFound('Categoria');
  if (row.usage > 0) {
    throw rule('Esta categoria possui lançamentos e não pode ser excluída. Você pode arquivá-la para que não apareça mais nos formulários.');
  }
  ctx.db.transaction(() => {
    ctx.db.run('DELETE FROM categories WHERE id = ?', [id]);
  });
  return { ok: true };
}
