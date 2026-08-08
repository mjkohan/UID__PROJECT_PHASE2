'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import { NEWS } from '@/lib/data';
import { ASSETS, catLabel, priceLabel } from '@/lib/market';
import { closeOverlay, useOverlayName } from '@/lib/overlays';
import { useOverlay } from '@/lib/overlay';
import { paletteActions } from '@/lib/shortcuts';
import { useApp } from '@/lib/store';
import { badgeStyle, kbd, linkBtn, MONO, overlayPanel } from '@/lib/ui';
import { Change } from './Change';
import { Icon } from './Icon';

type Row = {
  id: string;
  label: string;
  hint: string;
  kind: 'instrument' | 'news' | 'action';
  run: () => void;
  render?: () => React.ReactNode;
};

const LIMIT = 8;

function match(haystack: string, q: string) {
  return haystack.toLowerCase().includes(q);
}

/**
 * One box that reaches everything: instruments, headlines and commands.
 *
 * This is the app's "anticipation" surface — the tools you are likely
 * to need, gathered within reach, so a frequent user never has to
 * navigate to a page in order to act. Empty, it shows your recent
 * searches, because the value you used last is usually the value you
 * want next.
 */
function PaletteBody() {
  const router = useRouter();
  const { recent, pushRecent, clearRecent, toggleTheme } = useApp();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useOverlay(true, panelRef, closeOverlay, { initialFocus: inputRef });

  const q = query.trim().toLowerCase();

  const rows = useMemo<Row[]>(() => {
    const actions = paletteActions({ toggleTheme, router }).map<Row>((a) => ({
      id: a.id,
      label: a.label,
      hint: a.hint,
      kind: 'action',
      run: a.run,
    }));

    if (!q) return actions.slice(0, LIMIT);

    const instruments = ASSETS.filter((a) => match(a.sym, q) || match(a.name, q) || match(a.id, q))
      .slice(0, LIMIT)
      .map<Row>((a) => ({
        id: `sym-${a.id}`,
        label: `${a.sym} · ${a.name}`,
        hint: catLabel(a.cat),
        kind: 'instrument',
        run: () => router.push(`/symbol/${a.id}`),
        render: () => (
          <>
            <span style={badgeStyle(a, 26)}>{a.icon}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontFamily: MONO, fontWeight: 600 }}>{a.sym}</span>
              <span style={{ color: 'var(--faint)' }}> · {a.name}</span>
            </span>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--muted)' }}>{priceLabel(a)}</span>
            <Change chg={a.chg} fontSize={12} />
          </>
        ),
      }));

    const news = NEWS.filter((n) => match(n.headline, q) || match(n.source, q))
      .slice(0, 4)
      .map<Row>((n) => ({
        id: `news-${n.id}`,
        label: n.headline,
        hint: n.source,
        kind: 'news',
        run: () => router.push(n.syms[0] ? `/symbol/${n.syms[0]}` : '/markets'),
      }));

    return [...instruments, ...news, ...actions.filter((a) => match(a.label, q))].slice(0, 12);
  }, [q, router, toggleTheme]);

  const showRecent = !q && recent.length > 0;
  const safeCursor = Math.min(cursor, Math.max(0, rows.length - 1));

  const choose = (row: Row | undefined) => {
    if (!row) return;
    if (q) pushRecent(query.trim());
    closeOverlay();
    row.run();
  };

  return (
    // Centring lives on this wrapper, not on the panel: `fnt-rise`
    // animates `transform`, and a transform-based centring would be
    // wiped out by the animation's final frame.
    <div style={{ position: 'fixed', inset: '12vh 12px auto', zIndex: 71, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command bar"
        className="fnt-rise"
        style={{
          ...overlayPanel,
          width: 'min(620px, 100%)',
          overflow: 'hidden',
          pointerEvents: 'auto',
        }}
      >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 15px', borderBottom: '1px solid var(--border-soft)' }}>
        <span style={{ color: 'var(--faint)', display: 'flex' }}>
          <Icon name="search" size={17} />
        </span>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCursor(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setCursor((c) => (rows.length ? (c + 1) % rows.length : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setCursor((c) => (rows.length ? (c - 1 + rows.length) % rows.length : 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              choose(rows[safeCursor]);
            }
          }}
          placeholder="Search instruments, news and commands…"
          aria-label="Search instruments, news and commands"
          aria-describedby="fnt-palette-count"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: 'var(--text)',
            fontSize: '15px',
          }}
        />
        <span style={kbd}>Esc</span>
      </div>

      {showRecent && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', padding: '10px 15px 4px' }}>
          <span style={{ fontSize: '11px', color: 'var(--faint)', fontWeight: 600, letterSpacing: '.04em' }}>RECENT</span>
          {recent.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setQuery(r);
                setCursor(0);
                inputRef.current?.focus();
              }}
              style={{
                border: '1px solid var(--border)',
                background: 'var(--card2)',
                color: 'var(--muted)',
                borderRadius: '7px',
                padding: '3px 9px',
                font: 'inherit',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {r}
            </button>
          ))}
          <button type="button" onClick={clearRecent} style={linkBtn}>
            Clear
          </button>
        </div>
      )}

      <div id="fnt-palette-count" aria-live="polite" className="fnt-sr-only">
        {rows.length} result{rows.length === 1 ? '' : 's'}
      </div>

      <ul style={{ listStyle: 'none', margin: 0, padding: '6px', maxHeight: '48vh', overflowY: 'auto' }}>
        {rows.map((row, i) => (
          <li key={row.id}>
            <button
              type="button"
              onMouseEnter={() => setCursor(i)}
              onClick={() => choose(row)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                textAlign: 'left',
                border: 'none',
                borderRadius: '9px',
                padding: '9px 10px',
                background: i === safeCursor ? 'var(--hover)' : 'transparent',
                color: 'var(--text)',
                font: 'inherit',
                fontSize: '13.5px',
                cursor: 'pointer',
              }}
            >
              {row.render ? (
                row.render()
              ) : (
                <>
                  <span style={{ color: 'var(--faint)', display: 'flex' }}>
                    <Icon name={row.kind === 'news' ? 'news' : 'command'} size={16} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.label}</span>
                  <span style={{ fontSize: '11.5px', color: 'var(--faint)' }}>{row.hint}</span>
                </>
              )}
            </button>
          </li>
        ))}
        {rows.length === 0 && (
          <li style={{ padding: '18px 12px', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6 }}>
            Nothing matches “{query}”. Try a ticker such as <strong>AAPL</strong>, a name such as <strong>Bitcoin</strong>, or a word from a headline.
          </li>
        )}
      </ul>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '9px 15px',
          borderTop: '1px solid var(--border-soft)',
          fontSize: '11.5px',
          color: 'var(--faint)',
          flexWrap: 'wrap',
        }}
      >
        <span>
          <span style={kbd}>↑</span> <span style={kbd}>↓</span> move
        </span>
        <span>
          <span style={kbd}>Enter</span> open
        </span>
        <span>
          <span style={kbd}>?</span> all shortcuts
        </span>
        </div>
      </div>
    </div>
  );
}

export function CommandPalette() {
  const active = useOverlayName();
  if (active !== 'palette') return null;
  return (
    <>
      <div className="fnt-scrim" onClick={closeOverlay} />
      <PaletteBody />
    </>
  );
}
