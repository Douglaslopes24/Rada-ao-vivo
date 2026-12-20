/**
 * Sobreposições: avisos (toasts), confirmação, janelas modais e menus.
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import clsx from 'clsx';
import { Button } from './core';

// --- Toasts ----------------------------------------------------------------------------
type ToastKind = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}
interface ToastApi {
  success(message: string): void;
  error(message: string): void;
  info(message: string): void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const push = useCallback((kind: ToastKind, message: string) => {
    const id = ++seq.current;
    setItems((list) => [...list.slice(-3), { id, kind, message }]);
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), kind === 'error' ? 7000 : 3800);
  }, []);
  const value = useMemo<ToastApi>(
    () => ({ success: (m) => push('success', m), error: (m) => push('error', m), info: (m) => push('info', m) }),
    [push],
  );
  const icon = { success: CircleCheck, error: CircleAlert, info: Info };
  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed right-5 bottom-5 z-[100] flex w-[360px] flex-col gap-2" aria-live="polite">
          {items.map((t) => {
            const Icon = icon[t.kind];
            return (
              <div
                key={t.id}
                role={t.kind === 'error' ? 'alert' : 'status'}
                className="animate-pop bg-surface border-line shadow-pop pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3"
              >
                <Icon
                  className={clsx('mt-0.5 size-[18px] shrink-0', {
                    'text-brand': t.kind === 'success',
                    'text-danger': t.kind === 'error',
                    'text-info': t.kind === 'info',
                  })}
                />
                <p className="text-ink flex-1 text-[13.5px] leading-snug">{t.message}</p>
                <button
                  className="text-ink-3 hover:text-ink -mr-1 rounded p-0.5"
                  aria-label="Fechar aviso"
                  onClick={() => setItems((list) => list.filter((x) => x.id !== t.id))}
                >
                  <X className="size-4" />
                </button>
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('ToastProvider ausente');
  return ctx;
}

// --- Modal -----------------------------------------------------------------------------
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Ícone/elemento à esquerda do título. */
  leading?: ReactNode;
}

const SIZE = { sm: 'w-[440px]', md: 'w-[560px]', lg: 'w-[760px]', xl: 'w-[980px]' };

export function Modal({ open, onClose, title, description, children, footer, size = 'md', leading }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  if (!open) return null;
  return createPortal(
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={clsx(
        'animate-pop bg-surface text-ink border-line shadow-pop m-auto flex max-h-[88vh] max-w-[94vw] flex-col overflow-hidden rounded-2xl border p-0',
        SIZE[size],
      )}
    >
      <header className="flex items-start gap-3 px-6 pt-5 pb-3">
        {leading}
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] leading-tight font-semibold">{title}</h2>
          {description && <p className="text-ink-3 mt-1 text-[13px]">{description}</p>}
        </div>
        <button onClick={onClose} className="text-ink-3 hover:bg-hover hover:text-ink -mt-1 -mr-2 rounded-lg p-1.5" aria-label="Fechar">
          <X className="size-[18px]" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-5">{children}</div>
      {footer && <footer className="border-line bg-subtle flex items-center justify-end gap-2 border-t px-6 py-3.5">{footer}</footer>}
    </dialog>,
    document.body,
  );
}

// --- Confirmação ------------------------------------------------------------------------
interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
}

const ConfirmContext = createContext<((o: ConfirmOptions) => Promise<boolean>) | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const confirm = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setState({ ...o, resolve })), []);
  const close = (v: boolean) => {
    state?.resolve(v);
    setState(null);
  };
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={!!state}
        onClose={() => close(false)}
        size="sm"
        title={state?.title}
        leading={
          <span
            className={clsx(
              'flex size-9 shrink-0 items-center justify-center rounded-xl',
              state?.danger ? 'bg-danger-soft text-danger' : 'bg-info-soft text-info',
            )}
          >
            {state?.danger ? <TriangleAlert className="size-[18px]" /> : <Info className="size-[18px]" />}
          </span>
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => close(false)}>
              Cancelar
            </Button>
            <Button variant={state?.danger ? 'danger' : 'primary'} onClick={() => close(true)} autoFocus>
              {state?.confirmLabel ?? 'Confirmar'}
            </Button>
          </>
        }
      >
        {state?.message && <div className="text-ink-2 text-[13.5px] leading-relaxed">{state.message}</div>}
      </Modal>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('ConfirmProvider ausente');
  return ctx;
}

// --- Menu suspenso ----------------------------------------------------------------------
export interface MenuItem {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
  hint?: string;
}

interface MenuProps {
  trigger: (props: { onClick: () => void; 'aria-expanded': boolean; 'aria-haspopup': 'menu' }) => ReactNode;
  items: (MenuItem | 'separator' | null | false)[];
  align?: 'left' | 'right';
  width?: number;
}

export function Menu({ trigger, items, align = 'right', width = 220 }: MenuProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (!open || !anchor.current) return;
    const r = anchor.current.getBoundingClientRect();
    const estimated = items.filter(Boolean).length * 38 + 12;
    const top = r.bottom + 6 + estimated > window.innerHeight ? Math.max(8, r.top - estimated - 6) : r.bottom + 6;
    const left = align === 'right' ? Math.max(8, r.right - width) : Math.min(r.left, window.innerWidth - width - 8);
    setPos({ top, left });
  }, [open, align, width, items]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onScroll = () => setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onScroll);
    };
  }, [open]);

  return (
    <>
      <span ref={anchor} className="inline-flex">
        {trigger({ onClick: () => setOpen((v) => !v), 'aria-expanded': open, 'aria-haspopup': 'menu' })}
      </span>
      {open &&
        pos &&
        createPortal(
          <div className="fixed inset-0 z-[90]" onMouseDown={() => setOpen(false)}>
            <div
              role="menu"
              className="animate-pop bg-surface border-line shadow-pop absolute rounded-xl border p-1.5"
              style={{ top: pos.top, left: pos.left, width }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              {items.map((item, i) =>
                !item ? null : item === 'separator' ? (
                  <div key={i} className="bg-line my-1 h-px" />
                ) : (
                  <button
                    key={i}
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      setOpen(false);
                      item.onSelect();
                    }}
                    className={clsx(
                      'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] disabled:opacity-40',
                      item.danger ? 'text-danger hover:bg-danger-soft' : 'text-ink hover:bg-hover',
                    )}
                  >
                    {item.icon && <span className={clsx('shrink-0 [&>svg]:size-4', item.danger ? '' : 'text-ink-3')}>{item.icon}</span>}
                    <span className="flex-1">{item.label}</span>
                    {item.hint && <span className="text-ink-3 text-[11.5px]">{item.hint}</span>}
                  </button>
                ),
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

// --- Popover simples ----------------------------------------------------------------------
export function Popover({
  open,
  onClose,
  anchor,
  children,
  width = 380,
}: {
  open: boolean;
  onClose: () => void;
  anchor: HTMLElement | null;
  children: ReactNode;
  width?: number;
}) {
  if (!open || !anchor) return null;
  const r = anchor.getBoundingClientRect();
  return createPortal(
    <div className="fixed inset-0 z-[90]" onMouseDown={onClose}>
      <div
        className="animate-pop bg-surface border-line shadow-pop absolute overflow-hidden rounded-2xl border"
        style={{ top: r.bottom + 8, left: Math.max(8, Math.min(r.right - width, window.innerWidth - width - 8)), width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
