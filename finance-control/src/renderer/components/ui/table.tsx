/**
 * Peças comuns das telas de listagem: barra de filtros, menu de ações da linha, busca.
 */
import type { ReactNode } from 'react';
import { MoreHorizontal, Search, X } from 'lucide-react';
import { IconButton } from './core';
import { Menu, type MenuItem } from './overlay';

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-center gap-2.5">{children}</div>;
}

export function SearchBox({ value, onChange, placeholder = 'Buscar…' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="bg-surface border-line-strong focus-within:border-brand focus-within:ring-brand/20 flex h-10 w-[240px] items-center gap-2 rounded-xl border px-3 focus-within:ring-4">
      <Search className="text-ink-3 size-4 shrink-0" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="placeholder:text-ink-3 min-w-0 flex-1 bg-transparent text-[13.5px] outline-none"
        aria-label={placeholder}
      />
      {value && (
        <button onClick={() => onChange('')} className="text-ink-3 hover:text-ink" aria-label="Limpar busca">
          <X className="size-3.5" />
        </button>
      )}
    </label>
  );
}

export function RowMenu({ items, label = 'Mais ações' }: { items: (MenuItem | 'separator' | null | false)[]; label?: string }) {
  return (
    <span onClick={(e) => e.stopPropagation()}>
      <Menu
        width={210}
        items={items}
        trigger={(p) => (
          <IconButton label={label} {...p}>
            <MoreHorizontal />
          </IconButton>
        )}
      />
    </span>
  );
}

/** Contêiner com rolagem horizontal para tabelas largas em janelas estreitas. */
export function TableCard({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">{children}</div>
      {footer && <div className="border-line text-ink-3 border-t px-5 py-3 text-[12.5px]">{footer}</div>}
    </div>
  );
}

export { CategoryFilter } from './categoryFilter';
