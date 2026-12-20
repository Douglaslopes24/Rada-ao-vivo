/**
 * Peças compartilhadas pelos formulários: seletores de categoria/cartão/pagamento e envio
 * com confirmação de duplicidade.
 */
import { useCallback } from 'react';
import { DIRECT_PAYMENT_METHODS, PAYMENT_METHOD_LABEL, PAYMENT_METHODS, type PaymentMethod } from '@shared/constants';
import type { CategoryKind } from '@shared/types';
import type { ApiInput, ApiOutput } from '@shared/api';
import type { ApiMethod } from '@shared/api-methods';
import { api, ApiError } from '@/lib/api';
import { useConfirm, useToast } from '../ui/overlay';
import { Select } from '../ui/form';
import { useApi } from '@/lib/api';

export function CategorySelect({
  kind,
  value,
  onChange,
  invalid,
  id,
  allowEmpty = true,
}: {
  kind: CategoryKind;
  value: number | null | undefined;
  onChange: (id: number | null) => void;
  invalid?: boolean;
  id?: string;
  allowEmpty?: boolean;
}) {
  const { data = [] } = useApi('categories.list');
  const options = data.filter((c) => c.kind === kind && (!c.archived || c.id === value));
  return (
    <Select id={id} invalid={invalid} value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
      {allowEmpty && <option value="">Sem categoria</option>}
      {options.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </Select>
  );
}

export function CardSelect({
  value,
  onChange,
  invalid,
  id,
}: {
  value: number | null | undefined;
  onChange: (id: number | null) => void;
  invalid?: boolean;
  id?: string;
}) {
  const { data = [] } = useApi('cards.list');
  const options = data.filter((c) => !c.archived || c.id === value);
  return (
    <Select id={id} invalid={invalid} value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
      <option value="">{options.length ? 'Escolha o cartão' : 'Nenhum cartão cadastrado'}</option>
      {options.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
          {c.lastDigits ? ` •••• ${c.lastDigits}` : ''}
        </option>
      ))}
    </Select>
  );
}

export function PaymentSelect({
  value,
  onChange,
  includeCard = true,
  id,
  invalid,
}: {
  value: PaymentMethod;
  onChange: (m: PaymentMethod) => void;
  includeCard?: boolean;
  id?: string;
  invalid?: boolean;
}) {
  const methods = includeCard ? PAYMENT_METHODS : DIRECT_PAYMENT_METHODS;
  return (
    <Select id={id} invalid={invalid} value={value} onChange={(e) => onChange(e.target.value as PaymentMethod)}>
      {methods.map((m) => (
        <option key={m} value={m}>
          {PAYMENT_METHOD_LABEL[m]}
        </option>
      ))}
    </Select>
  );
}

/**
 * Envia um formulário: se o processo principal apontar duplicidade, pergunta ao usuário
 * e reenvia com `force: true`. Erros de campo voltam para `setErrors`.
 */
export function useSubmit() {
  const confirm = useConfirm();
  const toast = useToast();
  return useCallback(
    async <M extends ApiMethod>(
      method: M,
      input: ApiInput<M>,
      opts: { setErrors?: (e: Record<string, string>) => void; success?: string } = {},
    ): Promise<ApiOutput<M> | null> => {
      try {
        const out = await api(method, input);
        if (opts.success) toast.success(opts.success);
        return out;
      } catch (err) {
        if (err instanceof ApiError && err.code === 'DUPLICATE' && /mesmo assim/.test(err.message)) {
          const ok = await confirm({ title: 'Possível lançamento repetido', message: err.message, confirmLabel: 'Cadastrar mesmo assim' });
          if (!ok) return null;
          return await (async () => {
            try {
              const out = await api(method, { ...(input as object), force: true } as ApiInput<M>);
              if (opts.success) toast.success(opts.success);
              return out;
            } catch (e) {
              toast.error((e as Error).message);
              return null;
            }
          })();
        }
        if (err instanceof ApiError) {
          const fields = err.fieldErrors();
          if (opts.setErrors && Object.keys(fields).length) opts.setErrors(fields);
          else toast.error(err.message);
          return null;
        }
        toast.error('Não foi possível concluir a operação.');
        return null;
      }
    },
    [confirm, toast],
  );
}
