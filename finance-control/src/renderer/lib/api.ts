/**
 * Acesso à API do processo principal (via preload) + integração com TanStack Query.
 * Toda alteração de dados dispara o evento "data-changed", que invalida as consultas.
 */
import { keepPreviousData, useMutation, useQuery, type UseQueryOptions } from '@tanstack/react-query';
import type { ApiInput, ApiOutput } from '@shared/api';
import type { ApiEvent, ApiMethod } from '@shared/api-methods';
import type { IpcResult, SerializedError } from '@shared/errors';
import { useToast } from '@/components/ui/overlay';

interface Bridge {
  call(method: string, payload?: unknown): Promise<IpcResult<unknown>>;
  on(event: string, listener: (payload: unknown) => void): () => void;
  platform: string;
}

declare global {
  interface Window {
    financeControl: Bridge;
  }
}

export class ApiError extends Error {
  readonly code: string;
  readonly details: unknown;
  constructor(err: SerializedError) {
    super(err.message);
    this.code = err.code;
    this.details = err.details;
  }
  /** Mensagem de validação de um campo específico, se houver. */
  fieldErrors(): Record<string, string> {
    const issues = (this.details as { issues?: { path: string; message: string }[] } | undefined)?.issues ?? [];
    const out: Record<string, string> = {};
    for (const i of issues) {
      const key = i.path.split('.')[0] ?? '';
      if (key && !out[key]) out[key] = i.message;
    }
    return out;
  }
}

export async function api<M extends ApiMethod>(method: M, input?: ApiInput<M>): Promise<ApiOutput<M>> {
  const res = await window.financeControl.call(method, input);
  if (!res.ok) throw new ApiError(res.error);
  return res.data as ApiOutput<M>;
}

export function onApiEvent(event: ApiEvent, listener: (payload: unknown) => void): () => void {
  return window.financeControl.on(event, listener);
}

type QueryOpts<M extends ApiMethod> = Omit<UseQueryOptions<ApiOutput<M>, ApiError>, 'queryKey' | 'queryFn'>;

export function useApi<M extends ApiMethod>(method: M, input?: ApiInput<M>, opts?: QueryOpts<M>) {
  return useQuery<ApiOutput<M>, ApiError>({
    queryKey: [method, input ?? null],
    queryFn: () => api(method, input),
    placeholderData: keepPreviousData,
    ...opts,
  });
}

interface ActionOptions<M extends ApiMethod> {
  success?: string | ((data: ApiOutput<M>) => string | null);
  onSuccess?: (data: ApiOutput<M>, input: ApiInput<M>) => void;
  /** Se definido, o erro não vira toast (o formulário mostra no campo). */
  silentErrors?: boolean;
}

export function useAction<M extends ApiMethod>(method: M, opts: ActionOptions<M> = {}) {
  const toast = useToast();
  return useMutation<ApiOutput<M>, ApiError, ApiInput<M>>({
    mutationFn: (input) => api(method, input),
    onSuccess: (data, input) => {
      const msg = typeof opts.success === 'function' ? opts.success(data) : opts.success;
      if (msg) toast.success(msg);
      opts.onSuccess?.(data, input);
    },
    onError: (err) => {
      if (err.code === 'CANCELLED') return;
      if (!opts.silentErrors) toast.error(err.message);
    },
  });
}
