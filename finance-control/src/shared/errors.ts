export type ErrorCode =
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'DUPLICATE'
  | 'BUSINESS_RULE'
  | 'CONFLICT'
  | 'IO'
  | 'CANCELLED'
  | 'INTERNAL';

/** Erro de negócio com mensagem pronta para o usuário (em português). */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export interface SerializedError {
  code: ErrorCode;
  message: string;
  details?: unknown;
}

export type IpcResult<T> = { ok: true; data: T } | { ok: false; error: SerializedError };

export const notFound = (what: string) => new AppError('NOT_FOUND', `${what} não encontrado(a). Ele pode ter sido excluído.`);
export const rule = (message: string, details?: unknown) => new AppError('BUSINESS_RULE', message, details);
