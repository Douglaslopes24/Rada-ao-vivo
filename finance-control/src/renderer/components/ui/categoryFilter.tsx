import type { CategoryKind } from '@shared/types';
import { useApi } from '@/lib/api';
import { Select } from './form';

/** Filtro por categoria ("Todas as categorias" = sem filtro). */
export function CategoryFilter({ kind, value, onChange }: { kind: CategoryKind; value: number | null; onChange: (id: number | null) => void }) {
  const { data = [] } = useApi('categories.list');
  return (
    <Select className="w-[210px]" aria-label="Filtrar por categoria" value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
      <option value="">Todas as categorias</option>
      {data
        .filter((c) => c.kind === kind && (!c.archived || c.id === value))
        .map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
    </Select>
  );
}
