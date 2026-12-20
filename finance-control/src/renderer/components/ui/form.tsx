/**
 * Campos de formulário com rótulo, ajuda e mensagem de erro; valor em R$ com máscara.
 */
import { createContext, useCallback, useContext, useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import clsx from 'clsx';
import type { ZodType } from 'zod';
import { ChevronDown } from 'lucide-react';

// --- Estado de formulário ------------------------------------------------------------------
export function useForm<T extends Record<string, unknown>>(initial: T | (() => T)) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key as string]) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  }, []);

  /** Valida com o mesmo schema do processo principal; devolve true se ok. */
  const validate = useCallback(
    (schema: ZodType, data: unknown = values) => {
      const r = schema.safeParse(data);
      if (r.success) {
        setErrors({});
        return true;
      }
      const map: Record<string, string> = {};
      for (const issue of r.error.issues) {
        const key = String(issue.path[0] ?? '_');
        if (!map[key]) map[key] = issue.message;
      }
      setErrors(map);
      return false;
    },
    [values],
  );

  return { values, set, setValues, errors, setErrors, validate };
}

// --- Campo ---------------------------------------------------------------------------------
export function Field({
  label,
  hint,
  error,
  children,
  className,
  htmlFor,
  optional,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
  htmlFor?: string;
  optional?: boolean;
}) {
  const auto = useId();
  const id = htmlFor ?? auto;
  const msgId = error || hint ? `${id}-msg` : undefined;
  return (
    <FieldContext.Provider value={{ id, describedBy: msgId, invalid: !!error }}>
      <div className={clsx('flex min-w-0 flex-col gap-1.5', className)}>
        {label && (
          <label htmlFor={id} className="text-ink-2 text-[12.5px] font-semibold">
            {label}
            {optional && <span className="text-ink-3 font-normal"> (opcional)</span>}
          </label>
        )}
        {children}
        {error ? (
          <p id={msgId} className="text-danger text-[12px] leading-snug" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={msgId} className="text-ink-3 text-[12px] leading-snug">
            {hint}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

/** Liga o campo ao rótulo, à ajuda e ao erro do <Field> que o envolve (acessibilidade). */
const FieldContext = createContext<{ id: string; describedBy?: string; invalid: boolean } | null>(null);
function useFieldProps(id?: string) {
  const ctx = useContext(FieldContext);
  return { id: id ?? ctx?.id, 'aria-describedby': ctx?.describedBy, 'aria-invalid': ctx?.invalid || undefined };
}

const inputBase =
  'bg-surface text-ink border-line-strong placeholder:text-ink-3/70 h-10 w-full rounded-xl border px-3 text-[14px] transition-[border,box-shadow] outline-none focus:border-brand focus:ring-4 focus:ring-[color-mix(in_srgb,var(--brand)_18%,transparent)] disabled:opacity-60';
const invalid = 'border-danger! focus:ring-[color-mix(in_srgb,var(--danger)_18%,transparent)]!';

export function TextInput({ invalid: bad, className, id, ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  const field = useFieldProps(id);
  return <input {...field} className={clsx(inputBase, bad && invalid, className)} {...rest} />;
}

export function Textarea({ invalid: bad, className, id, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  const field = useFieldProps(id);
  return <textarea {...field} className={clsx(inputBase, 'h-auto min-h-[72px] py-2.5 leading-snug', bad && invalid, className)} {...rest} />;
}

export function DateInput({
  value,
  onChange,
  invalid: bad,
  className,
  id,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & { value: string | null | undefined; onChange: (v: string) => void; invalid?: boolean }) {
  const field = useFieldProps(id);
  return (
    <input
      {...field}
      type="date"
      min="1900-01-01"
      max="2200-12-31"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      className={clsx(inputBase, 'num pr-2', bad && invalid, className)}
      {...rest}
    />
  );
}

export function MonthInput({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  const field = useFieldProps();
  return <input {...field} type="month" value={value} onChange={(e) => e.target.value && onChange(e.target.value)} className={clsx(inputBase, 'num', className)} />;
}

/** Campo em reais com máscara: digite só os números (ex.: 1234 → R$ 12,34). */
export function MoneyInput({
  value,
  onChange,
  invalid: bad,
  allowNegative,
  className,
  autoFocus,
  id,
  placeholder = '0,00',
  disabled,
  'aria-label': ariaLabel,
}: {
  value: number | null | undefined;
  onChange: (cents: number | null) => void;
  invalid?: boolean;
  allowNegative?: boolean;
  className?: string;
  autoFocus?: boolean;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  'aria-label'?: string;
}) {
  const field = useFieldProps(id);
  const negative = (value ?? 0) < 0;
  const text = value == null ? '' : (Math.abs(value) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <div className={clsx('relative', className)}>
      <span className="text-ink-3 pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[13px] font-semibold">
        {negative ? '−R$' : 'R$'}
      </span>
      <input
        {...field}
        inputMode="numeric"
        autoComplete="off"
        autoFocus={autoFocus}
        disabled={disabled}
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          const raw = e.target.value;
          const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 13);
          if (!digits) return onChange(null);
          const cents = Number.parseInt(digits, 10);
          const neg = allowNegative && (raw.includes('-') ? !negative : negative);
          onChange(neg ? -cents : cents);
        }}
        onKeyDown={(e) => {
          if (allowNegative && e.key === '-') {
            e.preventDefault();
            if (value) onChange(-value);
          }
        }}
        className={clsx(inputBase, 'num text-right font-semibold', negative ? 'pl-11' : 'pl-9', bad && invalid)}
      />
    </div>
  );
}

export function NumberInput({
  value,
  onChange,
  min,
  max,
  invalid: bad,
  className,
  suffix,
  id,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: number | null | undefined;
  onChange: (v: number | null) => void;
  min?: number;
  max?: number;
  invalid?: boolean;
  suffix?: string;
}) {
  const field = useFieldProps(id);
  return (
    <div className={clsx('relative', className)}>
      <input
        {...field}
        inputMode="numeric"
        value={value ?? ''}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
          if (!digits) return onChange(null);
          let n = Number.parseInt(digits, 10);
          if (max != null) n = Math.min(n, max);
          onChange(n);
        }}
        onBlur={() => {
          if (min != null && value != null && value < min) onChange(min);
        }}
        className={clsx(inputBase, 'num', suffix && 'pr-16', bad && invalid)}
        {...rest}
      />
      {suffix && <span className="text-ink-3 pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[12.5px]">{suffix}</span>}
    </div>
  );
}

export function Select({
  invalid: bad,
  className,
  children,
  id,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  const field = useFieldProps(id);
  return (
    <div className={clsx('relative', className)}>
      <select {...field} className={clsx(inputBase, 'appearance-none pr-9', bad && invalid)} {...rest}>
        {children}
      </select>
      <ChevronDown className="text-ink-3 pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className={clsx('flex cursor-pointer items-start gap-3', disabled && 'cursor-not-allowed opacity-60')}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative mt-0.5 h-[22px] w-[38px] shrink-0 rounded-full transition-colors',
          checked ? 'bg-brand' : 'bg-line-strong',
        )}
      >
        <span
          className={clsx(
            'absolute top-[3px] left-[3px] size-4 rounded-full bg-white shadow transition-transform',
            checked && 'translate-x-4',
          )}
        />
      </button>
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="text-ink block text-[13.5px] font-medium">{label}</span>}
          {description && <span className="text-ink-3 block text-[12.5px] leading-snug">{description}</span>}
        </span>
      )}
    </label>
  );
}

export function Checkbox({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; disabled?: boolean }) {
  return (
    <label className={clsx('inline-flex cursor-pointer items-center gap-2 text-[13.5px]', disabled && 'cursor-not-allowed opacity-50')}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-[var(--brand)] size-4 cursor-pointer rounded"
      />
      {label}
    </label>
  );
}

/** Seletor segmentado (abas compactas). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  size = 'md',
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode; icon?: ReactNode }[];
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div role="tablist" className={clsx('bg-hover inline-flex rounded-xl p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            'inline-flex items-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-all [&_svg]:size-[15px]',
            size === 'sm' ? 'h-7 px-2.5 text-[12px]' : 'h-8 px-3 text-[13px]',
            value === o.value ? 'bg-surface text-ink shadow-card' : 'text-ink-3 hover:text-ink',
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function FormGrid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  return <div className={clsx('grid gap-x-4 gap-y-4', cols === 2 && 'grid-cols-2', cols === 3 && 'grid-cols-3')}>{children}</div>;
}
