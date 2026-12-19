/**
 * Dados iniciais criados na primeira execução (categorias padrão e configurações).
 * Idempotente: só insere o que ainda não existe.
 */
import type { ServiceContext } from '../services/context';
import { setSettings } from '../services/settings';

export const DEFAULT_CATEGORIES: { name: string; kind: 'income' | 'expense'; color: string; icon: string }[] = [
  { name: 'Moradia', kind: 'expense', color: '#3b82f6', icon: 'home' },
  { name: 'Contas da casa', kind: 'expense', color: '#0ea5e9', icon: 'zap' },
  { name: 'Mercado', kind: 'expense', color: '#0ea371', icon: 'shopping-cart' },
  { name: 'Alimentação', kind: 'expense', color: '#f97316', icon: 'utensils' },
  { name: 'Transporte', kind: 'expense', color: '#6366f1', icon: 'car' },
  { name: 'Saúde', kind: 'expense', color: '#f43f5e', icon: 'heart-pulse' },
  { name: 'Educação', kind: 'expense', color: '#8b5cf6', icon: 'graduation-cap' },
  { name: 'Lazer', kind: 'expense', color: '#d946ef', icon: 'party-popper' },
  { name: 'Assinaturas', kind: 'expense', color: '#14b8a6', icon: 'repeat' },
  { name: 'Compras', kind: 'expense', color: '#ec4899', icon: 'shopping-bag' },
  { name: 'Vestuário', kind: 'expense', color: '#a855f7', icon: 'shirt' },
  { name: 'Cuidados pessoais', kind: 'expense', color: '#eab308', icon: 'sparkles' },
  { name: 'Pets', kind: 'expense', color: '#84cc16', icon: 'paw-print' },
  { name: 'Viagens', kind: 'expense', color: '#06b6d4', icon: 'plane' },
  { name: 'Presentes', kind: 'expense', color: '#f59e0b', icon: 'gift' },
  { name: 'Impostos e taxas', kind: 'expense', color: '#78716c', icon: 'landmark' },
  { name: 'Dívidas e empréstimos', kind: 'expense', color: '#be123c', icon: 'hand-coins' },
  { name: 'Outras despesas', kind: 'expense', color: '#64748b', icon: 'circle-ellipsis' },
  { name: 'Salário', kind: 'income', color: '#0ea371', icon: 'briefcase' },
  { name: 'Freelance', kind: 'income', color: '#14b8a6', icon: 'laptop' },
  { name: 'Investimentos', kind: 'income', color: '#3b82f6', icon: 'trending-up' },
  { name: 'Vendas', kind: 'income', color: '#f59e0b', icon: 'store' },
  { name: 'Reembolsos', kind: 'income', color: '#8b5cf6', icon: 'rotate-ccw' },
  { name: 'Outras receitas', kind: 'income', color: '#64748b', icon: 'wallet' },
];

export function seedDatabase(ctx: ServiceContext): void {
  ctx.db.transaction(() => {
    const hasCategories = (ctx.db.scalar<number>('SELECT COUNT(*) FROM categories') ?? 0) > 0;
    if (!hasCategories) {
      for (const c of DEFAULT_CATEGORIES) {
        ctx.db.run('INSERT INTO categories (name, kind, color, icon, system) VALUES ($name, $kind, $color, $icon, 1)', c);
      }
    }
    const hasBalanceDate = (ctx.db.scalar<number>("SELECT COUNT(*) FROM settings WHERE key = 'initialBalanceDate'") ?? 0) > 0;
    if (!hasBalanceDate) {
      // O saldo inicial é o saldo no início do dia do primeiro uso: movimentos com data a
      // partir de hoje alteram o saldo; os anteriores já estão refletidos nele.
      setSettings(ctx, { initialBalanceDate: ctx.today() });
    }
  });
}
