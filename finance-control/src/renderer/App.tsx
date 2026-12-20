import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './lib/app';
import { Shell } from './components/layout/Shell';
import { FormHost } from './components/forms/FormHost';
import { Loading } from './components/ui/core';
import { Onboarding } from './pages/Onboarding';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Incomes = lazy(() => import('./pages/Incomes'));
const Expenses = lazy(() => import('./pages/Expenses'));
const Recurrences = lazy(() => import('./pages/Recurrences'));
const Plans = lazy(() => import('./pages/Plans'));
const Cards = lazy(() => import('./pages/Cards'));
const Bills = lazy(() => import('./pages/Bills'));
const Calendar = lazy(() => import('./pages/Calendar'));
const Planning = lazy(() => import('./pages/Planning'));
const Debts = lazy(() => import('./pages/Debts'));
const Goals = lazy(() => import('./pages/Goals'));
const Reports = lazy(() => import('./pages/Reports'));
const Backup = lazy(() => import('./pages/Backup'));
const SettingsPage = lazy(() => import('./pages/Settings'));

function Splash() {
  return (
    <div className="bg-canvas flex h-full flex-col items-center justify-center gap-4">
      <img src="./logo.svg" alt="" className="size-14 rounded-2xl" />
      <Loading label="Abrindo seus dados…" />
    </div>
  );
}

function Routed() {
  const { settings } = useApp();
  return (
    <FormHost>
      <Shell>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/receitas" element={<Incomes />} />
            <Route path="/despesas" element={<Expenses />} />
            <Route path="/despesas-fixas" element={<Recurrences />} />
            <Route path="/parcelamentos" element={<Plans />} />
            <Route path="/cartoes" element={<Cards />} />
            <Route path="/contas-a-pagar" element={<Bills />} />
            <Route path="/calendario" element={<Calendar />} />
            <Route path="/planejamento" element={<Planning />} />
            <Route path="/dividas" element={<Debts />} />
            <Route path="/metas" element={<Goals />} />
            <Route path="/relatorios" element={<Reports />} />
            <Route path="/backup" element={<Backup />} />
            <Route path="/configuracoes" element={<SettingsPage />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </Suspense>
      </Shell>
      {!settings.onboardingDone && <Onboarding />}
    </FormHost>
  );
}

export function App() {
  return (
    <AppProvider fallback={<Splash />}>
      <Routed />
    </AppProvider>
  );
}
