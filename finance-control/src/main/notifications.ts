/**
 * Notificações locais do Windows: vencimentos próximos, contas atrasadas, faturas
 * próximas do vencimento e orçamento ultrapassado. Cada aviso é exibido no máximo uma
 * vez por dia (registro em `notification_log`).
 */
import path from 'node:path';
import { Notification } from 'electron';
import { digestAlerts } from '../core/alerts';
import { addDays } from '../shared/dates';
import type { AppCore } from './appCore';
import type { Logger } from './logger';
import { getAlerts } from './services/overview';
import { getSettings } from './services/settings';

export interface NotifierOptions {
  core: AppCore;
  logger: Logger;
  iconPath: string;
  onClick(link: string): void;
}

export function checkNotifications({ core, logger, iconPath, onClick }: NotifierOptions): number {
  try {
    const ctx = core.ctx;
    if (!getSettings(ctx).systemNotifications || !Notification.isSupported()) return 0;
    const today = ctx.today();
    const digests = digestAlerts(getAlerts(ctx), today);
    const fresh = digests.filter((d) => !ctx.db.scalar<number>('SELECT COUNT(*) FROM notification_log WHERE key = ?', [d.key]));
    if (fresh.length === 0) return 0;
    ctx.db.transaction(() => {
      for (const d of fresh) ctx.db.run('INSERT OR IGNORE INTO notification_log (key, notified_at) VALUES (?, ?)', [d.key, new Date().toISOString()]);
      // Limpeza: registros com mais de 60 dias.
      ctx.db.run('DELETE FROM notification_log WHERE notified_at < ?', [`${addDays(today, -60)}T00:00:00`]);
    });
    for (const d of fresh.slice(0, 4)) {
      const n = new Notification({ title: d.title, body: d.body, icon: path.resolve(iconPath), silent: false });
      n.on('click', () => onClick(d.link));
      n.show();
    }
    return fresh.length;
  } catch (err) {
    logger.error('Falha ao verificar notificações', err);
    return 0;
  }
}
