import { NEWS } from './data';
import { BY_ID } from './market';
import type { Prefs } from './store';

/* ------------------------------------------------------------------ *
 * Alerts.
 *
 * Derived, not stored: an alert is just something already true about
 * the user's watchlist, phrased as a sentence. That keeps the badge
 * honest — it can never claim unread items that do not exist.
 *
 * Which kinds appear is governed by the notification settings. A
 * preference switch that changes nothing is worse than no switch: it
 * teaches the user that the controls in this app are decorative.
 * ------------------------------------------------------------------ */

export type Alert = {
  id: string;
  kind: 'price' | 'news' | 'digest';
  title: string;
  detail: string;
  href: string;
};

export function buildAlerts(watchlist: string[], prefs: Prefs): Alert[] {
  const out: Alert[] = [];

  if (prefs.priceAlerts) {
    for (const id of watchlist) {
      const a = BY_ID[id];
      // Only moves worth interrupting someone for.
      if (!a || Math.abs(a.chg) < 2) continue;
      out.push({
        id: `price-${a.id}`,
        kind: 'price',
        title: `${a.sym} ${a.chg >= 0 ? 'up' : 'down'} ${Math.abs(a.chg).toFixed(2)}%`,
        detail: `${a.name} moved more than 2% today.`,
        href: `/symbol/${a.id}`,
      });
    }
  }

  if (prefs.breakingNews) {
    for (const n of NEWS) {
      const hit = n.syms.find((s) => watchlist.includes(s));
      if (!hit) continue;
      out.push({
        id: `news-${n.id}`,
        kind: 'news',
        title: n.headline,
        detail: `${n.source} · ${n.time} · mentions ${BY_ID[hit]?.sym ?? hit.toUpperCase()}`,
        href: `/symbol/${hit}`,
      });
    }
  }

  if (prefs.digest && watchlist.length > 0) {
    out.push({
      id: 'digest-daily',
      kind: 'digest',
      title: 'Your daily digest is ready',
      detail: `A summary of all ${watchlist.length} instruments on your watchlist.`,
      href: '/watchlist',
    });
  }

  return out.slice(0, 8);
}
