/**
 * Estrutura da janela: barra lateral de navegação, barra superior (arrastável) e conteúdo.
 */
import { useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  ArrowDownLeft, ArrowUpRight, Bell, CalendarClock, CalendarDays, CalendarRange, ChartColumnBig, CreditCard, DatabaseBackup,
  Landmark, Layers, LayoutDashboard, Moon, Plus, Repeat, Settings, ShieldCheck, Sun, Target, CircleAlert, Clock, Info, CircleCheck,
  Wallet,
} from 'lucide-react';
import { useApi, useAction } from '@/lib/api';
import { useApp } from '@/lib/app';
import { Button } from '../ui/core';
import { Menu, Popover } from '../ui/overlay';
import { useForms } from '../forms/FormHost';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

const NAV: { title: string; items: NavItem[] }[] = [
  {
    title: 'Visão geral',
    items: [
      { to: '/', label: 'Painel', icon: <LayoutDashboard /> },
      { to: '/contas-a-pagar', label: 'Contas a pagar', icon: <CalendarClock /> },
      { to: '/calendario', label: 'Calendário', icon: <CalendarDays /> },
    ],
  },
  {
    title: 'Lançamentos',
    items: [
      { to: '/receitas', label: 'Receitas', icon: <ArrowDownLeft /> },
      { to: '/despesas', label: 'Despesas', icon: <ArrowUpRight /> },
      { to: '/despesas-fixas', label: 'Despesas fixas', icon: <Repeat /> },
      { to: '/parcelamentos', label: 'Parcelamentos', icon: <Layers /> },
      { to: '/cartoes', label: 'Cartões de crédito', icon: <CreditCard /> },
    ],
  },
  {
    title: 'Planejamento',
    items: [
      { to: '/planejamento', label: 'Planejamento', icon: <CalendarRange /> },
      { to: '/dividas', label: 'Dívidas', icon: <Landmark /> },
      { to: '/metas', label: 'Metas', icon: <Target /> },
      { to: '/relatorios', label: 'Relatórios', icon: <ChartColumnBig /> },
    ],
  },
];

const SYSTEM: NavItem[] = [
  { to: '/backup', label: 'Backup e restauração', icon: <DatabaseBackup /> },
  { to: '/configuracoes', label: 'Configurações', icon: <Settings /> },
];

function NavEntry({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      className={({ isActive }) =>
        clsx(
          'group relative flex h-9 items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium transition-colors [&_svg]:size-[17px]',
          isActive ? 'bg-side-2 text-white' : 'text-side-ink-2 hover:text-side-ink hover:bg-white/[0.04]',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="bg-brand absolute top-2 bottom-2 -left-3 w-[3px] rounded-r-full" />}
          <span className={clsx(isActive ? 'text-brand' : 'text-side-ink-2 group-hover:text-side-ink')}>{item.icon}</span>
          {item.label}
        </>
      )}
    </NavLink>
  );
}

function Sidebar() {
  const { info } = useApp();
  return (
    <aside className="bg-side flex w-[244px] shrink-0 flex-col">
      <div className="drag flex h-[60px] items-center gap-2.5 px-5">
        <img src="./logo.svg" alt="" className="size-8 rounded-[9px]" />
        <div className="leading-tight">
          <div className="text-[15px] font-bold tracking-[-0.01em] text-white">Finance Control</div>
          <div className="text-side-ink-2 text-[11px]">Finanças pessoais</div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pt-2 pb-4" aria-label="Navegação principal">
        {NAV.map((group) => (
          <div key={group.title} className="mb-4">
            <div className="text-side-ink-2/80 mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.1em] uppercase">{group.title}</div>
            <div className="flex flex-col gap-0.5">
              {group.items.map((i) => (
                <NavEntry key={i.to} item={i} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/[0.06] px-3 pt-3 pb-3">
        <div className="flex flex-col gap-0.5">
          {SYSTEM.map((i) => (
            <NavEntry key={i.to} item={i} />
          ))}
        </div>
        <div className="text-side-ink-2 mt-3 flex items-center gap-2 px-3 text-[11px]">
          <ShieldCheck className="text-brand size-3.5" />
          <span>Dados só neste computador · v{info.version}</span>
        </div>
      </div>
    </aside>
  );
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { data: alerts = [] } = useApi('notifications.list');
  const critical = alerts.filter((a) => a.severity === 'danger' || a.severity === 'warning').length;
  const icon = (sev: string) =>
    sev === 'danger' ? <CircleAlert className="text-danger" /> : sev === 'warning' ? <Clock className="text-warn" /> : <Info className="text-info" />;
  return (
    <>
      <button
        ref={btn}
        onClick={() => setOpen((v) => !v)}
        className="no-drag text-ink-2 hover:bg-hover hover:text-ink relative flex size-9 items-center justify-center rounded-xl"
        aria-label={`Avisos (${alerts.length})`}
        title="Avisos"
      >
        <Bell className="size-[18px]" />
        {alerts.length > 0 && (
          <span
            className={clsx(
              'absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white',
              critical ? 'bg-danger' : 'bg-info',
            )}
          >
            {alerts.length > 9 ? '9+' : alerts.length}
          </span>
        )}
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchor={btn.current} width={400}>
        <div className="border-line flex items-center justify-between border-b px-4 py-3">
          <span className="text-[14px] font-semibold">Avisos</span>
          <span className="text-ink-3 text-[12px]">{alerts.length === 0 ? 'Nada pendente' : alerts.length === 1 ? "1 aviso" : `${alerts.length} avisos`}</span>
        </div>
        <div className="max-h-[420px] overflow-y-auto p-1.5">
          {alerts.length === 0 && (
            <div className="text-ink-3 flex flex-col items-center gap-2 py-8 text-[13px]">
              <CircleCheck className="text-brand size-6" />
              Tudo em dia por aqui.
            </div>
          )}
          {alerts.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                setOpen(false);
                navigate(a.link);
              }}
              className="hover:bg-hover flex w-full gap-3 rounded-xl px-3 py-2.5 text-left [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0"
            >
              {icon(a.severity)}
              <span className="min-w-0">
                <span className="text-ink block text-[13px] font-semibold">{a.title}</span>
                <span className="text-ink-3 block text-[12.5px] leading-snug">{a.message}</span>
              </span>
            </button>
          ))}
        </div>
      </Popover>
    </>
  );
}

function ThemeToggle() {
  const { dark } = useApp();
  const save = useAction('settings.update');
  return (
    <button
      onClick={() => save.mutate({ theme: dark ? 'light' : 'dark' })}
      className="no-drag text-ink-2 hover:bg-hover hover:text-ink flex size-9 items-center justify-center rounded-xl"
      aria-label={dark ? 'Usar tema claro' : 'Usar tema escuro'}
      title={dark ? 'Tema claro' : 'Tema escuro'}
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}

function QuickAdd() {
  const forms = useForms();
  return (
    <Menu
      width={250}
      trigger={(p) => (
        <Button {...p} className="no-drag" icon={<Plus />}>
          Novo lançamento
        </Button>
      )}
      items={[
        { label: 'Despesa', icon: <ArrowUpRight />, onSelect: () => forms.open({ kind: 'expense' }), hint: 'Ctrl+D' },
        { label: 'Receita', icon: <ArrowDownLeft />, onSelect: () => forms.open({ kind: 'income' }), hint: 'Ctrl+R' },
        'separator',
        { label: 'Compra no cartão', icon: <CreditCard />, onSelect: () => forms.open({ kind: 'plan', card: true }) },
        { label: 'Compra parcelada (boleto, carnê…)', icon: <Layers />, onSelect: () => forms.open({ kind: 'plan' }) },
        { label: 'Conta fixa / assinatura', icon: <Repeat />, onSelect: () => forms.open({ kind: 'recurrence', recurrenceKind: 'expense' }) },
        { label: 'Receita recorrente (salário)', icon: <Wallet />, onSelect: () => forms.open({ kind: 'recurrence', recurrenceKind: 'income' }) },
        'separator',
        { label: 'Dívida ou empréstimo', icon: <Landmark />, onSelect: () => forms.open({ kind: 'debt' }) },
      ]}
    />
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const mac = window.financeControl.platform === 'darwin';
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className={clsx('drag flex h-12 shrink-0 items-center gap-1.5 pl-8', mac ? 'pr-5' : 'pr-[150px]')}>
          <div className="flex-1" />
          <Notifications />
          <ThemeToggle />
          <div className="ml-1.5">
            <QuickAdd />
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto" id="conteudo">
          <div key={location.pathname} className="animate-rise mx-auto w-full max-w-[1440px] px-8 pt-3 pb-12">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
