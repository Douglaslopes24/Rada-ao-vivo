/**
 * Contexto do aplicativo: configurações, data de hoje, tema e eventos do processo principal.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { monthKey } from '@shared/dates';
import type { AppInfo, Settings } from '@shared/types';
import { onApiEvent, useApi } from './api';

interface AppState {
  settings: Settings;
  info: AppInfo;
  today: string;
  month: string;
  dark: boolean;
}

const AppContext = createContext<AppState | null>(null);

function usePrefersDark(): boolean {
  const query = '(prefers-color-scheme: dark)';
  const [dark, setDark] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setDark(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return dark;
}

export function AppProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const settings = useApi('settings.get', undefined, { staleTime: Infinity });
  const info = useApi('app.info', undefined, { staleTime: Infinity });
  const prefersDark = usePrefersDark();
  const theme = settings.data?.theme ?? 'system';
  // O processo principal ajusta nativeTheme.themeSource; aqui garantimos a resposta imediata.
  const dark = theme === 'dark' || (theme === 'system' && prefersDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    const offData = onApiEvent('data-changed', () => {
      void qc.invalidateQueries();
    });
    const offNav = onApiEvent('navigate', (link) => {
      if (typeof link === 'string' && link.startsWith('/')) navigate(link);
    });
    const offTheme = onApiEvent('theme-changed', () => {
      void qc.invalidateQueries({ queryKey: ['settings.get'] });
    });
    return () => {
      offData();
      offNav();
      offTheme();
    };
  }, [qc, navigate]);

  if (!settings.data || !info.data) return <>{fallback}</>;
  const today = info.data.today;
  return (
    <AppContext.Provider value={{ settings: settings.data, info: info.data, today, month: monthKey(today), dark }}>{children}</AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('AppProvider ausente');
  return ctx;
}
