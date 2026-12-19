import type { AppDatabase } from '../db/database';
import type { ISODate } from '../../shared/dates';

/**
 * Dependências dos serviços. `today` é injetável para que os testes possam
 * simular qualquer data ("hoje" = 15/03/2027, por exemplo).
 */
export interface ServiceContext {
  db: AppDatabase;
  today: () => ISODate;
}

export const bool = (v: unknown): boolean => v === 1 || v === true;

/** Data/hora ISO atual (UTC) para colunas updated_at. */
export const nowStamp = (): string => new Date().toISOString();

/** Escapa curingas para uso em LIKE ... ESCAPE '\\'. */
export function likePattern(search: string): string {
  return `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}
