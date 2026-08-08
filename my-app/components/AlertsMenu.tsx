'use client';

import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';
import { buildAlerts } from '@/lib/alerts';
import { useDismissOnOutside, useOverlay } from '@/lib/overlay';
import { useApp } from '@/lib/store';
import { pushToast } from '@/lib/toast';
import { iconBtn, linkBtn, overlayPanel } from '@/lib/ui';
import { Icon } from './Icon';

const KIND_ICON = { price: 'up', news: 'news', digest: 'sparkle' } as const;

/**
 * The bell used to be a dead button wearing a permanent unread dot —
 * a status indicator that reports the same thing forever reports
 * nothing. It now opens a real list built from the watchlist, and the
 * dot clears when the user marks the items read.
 *
 * "Mark all read" is one action over the whole list rather than a
 * control on each row: asking the same question once per item is the
 * classic way to make a simple job expensive.
 */
export function AlertsMenu() {
  const { hydrated, watchlist, prefs, alertsRead, markAlertsRead } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismissOnOutside(open, ref, close);
  useOverlay(open, panelRef, close, { trap: false });

  const alerts = hydrated ? buildAlerts(watchlist, prefs) : [];
  const unread = alerts.filter((a) => !alertsRead.includes(a.id));

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={unread.length ? `Alerts, ${unread.length} unread` : 'Alerts, none unread'}
        title="Alerts"
        className="fnt-icon-btn"
        style={{ ...iconBtn, position: 'relative' }}
      >
        <Icon name="bell" size={18} />
        {unread.length > 0 && (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '5px',
              right: '4px',
              minWidth: '15px',
              height: '15px',
              padding: '0 3px',
              borderRadius: '8px',
              background: 'var(--down)',
              color: '#fff',
              fontSize: '9.5px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {unread.length}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Alerts"
          className="fnt-fade"
          style={{
            ...overlayPanel,
            position: 'absolute',
            right: 0,
            top: '46px',
            width: 'min(340px, calc(100vw - 32px))',
            padding: '6px',
            zIndex: 40,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px 10px', borderBottom: '1px solid var(--border-soft)' }}>
            <strong style={{ fontSize: '13.5px', flex: 1 }}>Alerts</strong>
            {unread.length > 0 && (
              <button
                type="button"
                style={linkBtn}
                onClick={() => {
                  markAlertsRead(alerts.map((a) => a.id));
                  pushToast({ message: `Marked ${unread.length} alert${unread.length === 1 ? '' : 's'} as read.`, tone: 'info', duration: 3500 });
                }}
              >
                Mark all read
              </button>
            )}
          </div>

          <div style={{ maxHeight: '46vh', overflowY: 'auto', padding: '4px 0' }}>
            {alerts.length === 0 ? (
              <p style={{ margin: 0, padding: '16px 12px', fontSize: '12.5px', color: 'var(--muted)', lineHeight: 1.6 }}>
                No alerts. They appear when something on your watchlist moves sharply or turns up in the news — and only for the
                categories switched on in Settings.
              </p>
            ) : (
              alerts.map((a) => {
                const isUnread = !alertsRead.includes(a.id);
                return (
                  <Link
                    key={a.id}
                    href={a.href}
                    onClick={close}
                    className="fnt-hover"
                    style={{
                      display: 'flex',
                      gap: '9px',
                      alignItems: 'flex-start',
                      padding: '9px 10px',
                      borderRadius: '9px',
                      color: 'inherit',
                      textDecoration: 'none',
                    }}
                  >
                    <span style={{ color: isUnread ? 'var(--brand)' : 'var(--faint)', display: 'flex', marginTop: '1px' }}>
                      <Icon name={KIND_ICON[a.kind]} size={15} />
                    </span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: '12.5px', fontWeight: isUnread ? 600 : 500, lineHeight: 1.4 }}>{a.title}</span>
                      <span style={{ display: 'block', fontSize: '11.5px', color: 'var(--faint)', marginTop: '2px' }}>{a.detail}</span>
                    </span>
                    {isUnread && <span className="fnt-sr-only">Unread</span>}
                  </Link>
                );
              })
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-soft)', padding: '8px 10px 6px' }}>
            <Link href="/settings" onClick={close} style={{ fontSize: '12px', color: 'var(--muted)' }}>
              Choose which alerts you get
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
