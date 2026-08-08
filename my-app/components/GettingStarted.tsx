'use client';

import Link from 'next/link';
import { useApp } from '@/lib/store';
import { startTour } from '@/lib/tour';
import { card, ghostBtn, linkBtn } from '@/lib/ui';
import { Icon } from './Icon';

/**
 * A short, finishable list of first things to do.
 *
 * Four small goals that are obviously reachable, with the progress
 * visible — a new user gets somewhere in the first minute instead of
 * staring at a dashboard of numbers wondering what it is for. It
 * disappears on its own once the list is done, so it never becomes
 * furniture, and it can be dismissed at any point.
 */
export function GettingStarted() {
  const { hydrated, watchlist, checklist, setChecklist } = useApp();
  if (!hydrated || checklist.dismissed) return null;

  const items = [
    { done: watchlist.length > 0, label: 'Star an instrument to start a watchlist', href: '/markets', cta: 'Browse markets' },
    { done: checklist.opened, label: 'Open an instrument to see its chart and statistics', href: '/markets', cta: 'Pick one' },
    { done: checklist.analyzed, label: 'Read an AI outlook, and overrule it if you disagree', href: '/symbol/btc', cta: 'Try it on BTC' },
    { done: checklist.toured, label: 'Take the two-minute tour', href: null, cta: 'Start the tour' },
  ];

  const done = items.filter((i) => i.done).length;
  if (done === items.length) return null;

  return (
    <section aria-labelledby="gs-title" style={{ ...card, padding: '16px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
        <span style={{ color: 'var(--brand)', display: 'flex' }}>
          <Icon name="compass" size={16} />
        </span>
        <h2 id="gs-title" style={{ margin: 0, fontSize: '14px', fontWeight: 700 }}>
          Getting started
        </h2>
        <span style={{ fontSize: '12px', color: 'var(--faint)' }} aria-live="polite">
          {done} of {items.length} done
        </span>
        <div style={{ flex: 1 }} />
        <button type="button" style={linkBtn} onClick={() => setChecklist({ dismissed: true })}>
          Hide this
        </button>
      </div>

      <div
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-label="Getting started progress"
        style={{ height: '4px', borderRadius: '3px', background: 'var(--hover)', overflow: 'hidden', marginBottom: '12px' }}
      >
        <div style={{ width: `${(done / items.length) * 100}%`, height: '100%', background: 'var(--brand)', transition: 'width .3s ease' }} />
      </div>

      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {items.map((it) => (
          <li key={it.label} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', flexWrap: 'wrap' }}>
            <span
              aria-hidden="true"
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: '1.5px solid ' + (it.done ? 'var(--brand)' : 'var(--border)'),
                background: it.done ? 'var(--brand)' : 'transparent',
                color: 'var(--brand-text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {it.done && <Icon name="check" size={11} strokeWidth={3} />}
            </span>
            <span style={{ flex: 1, minWidth: '180px', color: it.done ? 'var(--faint)' : 'var(--text)', textDecoration: it.done ? 'line-through' : 'none' }}>
              {it.label}
              <span className="fnt-sr-only">{it.done ? ' — done' : ' — not done yet'}</span>
            </span>
            {!it.done &&
              (it.href ? (
                <Link href={it.href} style={{ ...ghostBtn, padding: '5px 11px', fontSize: '12.5px', textDecoration: 'none' }}>
                  {it.cta}
                </Link>
              ) : (
                <button type="button" onClick={() => startTour(0)} style={{ ...ghostBtn, padding: '5px 11px', fontSize: '12.5px' }}>
                  {it.cta}
                </button>
              ))}
          </li>
        ))}
      </ul>
    </section>
  );
}
