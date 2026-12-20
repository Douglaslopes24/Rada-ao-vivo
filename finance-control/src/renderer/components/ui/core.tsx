/**
 * Componentes visuais básicos: botões, cartões, selos, estados vazios.
 */
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  loading?: boolean;
}

const VARIANT: Record<Variant, string> = {
  primary: 'bg-brand text-brand-ink hover:bg-brand-strong shadow-[0_1px_0_rgb(255_255_255/0.15)_inset,0_1px_2px_rgb(0_0_0/0.12)]',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-hover',
  ghost: 'text-ink-2 hover:bg-hover hover:text-ink',
  danger: 'bg-danger text-white hover:brightness-95',
  soft: 'bg-brand-soft text-brand-strong hover:brightness-[0.97] dark:text-brand',
};
const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3 text-[12.5px] gap-1.5 rounded-lg [&_svg]:size-[15px]',
  md: 'h-9 px-3.5 text-[13.5px] gap-2 rounded-xl [&_svg]:size-4',
  lg: 'h-11 px-5 text-[14.5px] gap-2 rounded-xl [&_svg]:size-[18px]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, loading, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-[background,color,filter,box-shadow] duration-150 select-none disabled:opacity-50',
        VARIANT[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading ? <LoaderCircle className="animate-spin" /> : icon}
      {children}
    </button>
  );
});

export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: 'default' | 'danger' }>(
  function IconButton({ label, className, children, tone = 'default', type = 'button', ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={label}
        className={clsx(
          'inline-flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors disabled:opacity-40 [&_svg]:size-4',
          tone === 'danger' ? 'text-ink-3 hover:bg-danger-soft hover:text-danger' : 'text-ink-3 hover:bg-hover hover:text-ink',
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('card', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, actions, icon }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-start gap-3 px-5 pt-4 pb-3">
      {icon && <span className="bg-subtle text-ink-2 border-line flex size-8 items-center justify-center rounded-lg border [&_svg]:size-4">{icon}</span>}
      <div className="min-w-0 flex-1">
        <h3 className="text-ink text-[14.5px] leading-tight font-semibold">{title}</h3>
        {subtitle && <p className="text-ink-3 mt-0.5 text-[12.5px]">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
    </div>
  );
}

export type Tone = 'neutral' | 'brand' | 'ok' | 'warn' | 'danger' | 'info' | 'muted';
const TONE: Record<Tone, string> = {
  neutral: 'bg-hover text-ink-2',
  brand: 'bg-brand-soft text-brand-strong dark:text-brand',
  ok: 'bg-ok-soft text-pos',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  muted: 'bg-transparent text-ink-3 border border-line',
};

export function Badge({ tone = 'neutral', children, icon, className }: { tone?: Tone; children: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex h-[22px] items-center gap-1 rounded-full px-2 text-[11.5px] font-semibold whitespace-nowrap [&_svg]:size-3',
        TONE[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle className={clsx('text-ink-3 size-5 animate-spin', className)} aria-label="Carregando" />;
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="bg-brand-soft text-brand mb-4 flex size-12 items-center justify-center rounded-2xl [&_svg]:size-6">{icon}</div>
      <p className="text-ink text-[15px] font-semibold">{title}</p>
      {description && <p className="text-ink-3 mt-1 max-w-[420px] text-[13px] leading-relaxed">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Loading({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div className="text-ink-3 flex items-center justify-center gap-2 py-16 text-[13px]">
      <Spinner /> {label}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="bg-danger-soft text-danger flex items-center gap-3 rounded-xl px-4 py-3 text-[13px]">
      <span className="flex-1">{message}</span>
      {onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}

/** Nota explicativa discreta (regras, dicas). */
export function Note({ children, tone = 'info', icon }: { children: ReactNode; tone?: 'info' | 'warn' | 'ok'; icon?: ReactNode }) {
  return (
    <div
      className={clsx(
        'flex gap-2.5 rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0',
        tone === 'info' && 'bg-info-soft text-ink-2',
        tone === 'warn' && 'bg-warn-soft text-ink-2',
        tone === 'ok' && 'bg-ok-soft text-ink-2',
      )}
    >
      {icon}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
