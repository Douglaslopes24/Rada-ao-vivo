import type { Settings } from '../../shared/types';
import type { ApiParsed } from '../../shared/api';
import type { ServiceContext } from './context';

export const DEFAULT_SETTINGS: Settings = {
  userName: '',
  theme: 'system',
  initialBalanceCents: 0,
  initialBalanceDate: '2000-01-01',
  alertDaysBefore: 3,
  systemNotifications: true,
  autoBackup: true,
  backupRetention: 30,
  backupDir: '',
  installmentRounding: 'first',
  openAtLogin: false,
  onboardingDone: false,
  lastAutoBackupAt: '',
};

type Key = keyof Settings;

export function getSettings(ctx: ServiceContext): Settings {
  const rows = ctx.db.all<{ key: string; value: string }>('SELECT key, value FROM settings');
  const result: Settings = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (!(row.key in DEFAULT_SETTINGS)) continue;
    try {
      const parsed = JSON.parse(row.value) as unknown;
      const expected = typeof DEFAULT_SETTINGS[row.key as Key];
      if (typeof parsed === expected) (result as unknown as Record<string, unknown>)[row.key] = parsed;
    } catch {
      // valor corrompido: mantém o padrão
    }
  }
  return result;
}

export function setSettings(ctx: ServiceContext, patch: Partial<Settings>): void {
  ctx.db.transaction(() => {
    for (const [key, value] of Object.entries(patch)) {
      if (!(key in DEFAULT_SETTINGS) || value === undefined) continue;
      ctx.db.run(
        'INSERT INTO settings (key, value) VALUES ($key, $value) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
        { key, value: JSON.stringify(value) },
      );
    }
  });
}

export function updateSettings(ctx: ServiceContext, patch: ApiParsed<'settings.update'>): Settings {
  setSettings(ctx, patch);
  return getSettings(ctx);
}
