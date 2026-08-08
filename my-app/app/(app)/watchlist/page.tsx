'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BY_ID } from '@/lib/market';
import { useApp } from '@/lib/store';
import { ghostBtn, dangerBtn, linkBtn, pillBtn, pillBtnActive, primaryBtn } from '@/lib/ui';
import { removeManyUndoable } from '@/lib/watchlist';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Dialog } from '@/components/Dialog';
import { Icon } from '@/components/Icon';
import { WatchlistRow } from '@/components/WatchlistRow';

type SortKey = 'manual' | 'change' | 'price' | 'name';

const SORTS: [SortKey, string][] = [
  ['manual', 'My order'],
  ['change', '% Change'],
  ['price', 'Price'],
  ['name', 'Name'],
];

export default function WatchlistPage() {
  const { watchlist, hydrated } = useApp();
  // Sort order is view state, not data: it is reversed by picking a
  // different pill, so it deliberately stays off the undo stack.
  const [sortBy, setSortBy] = useState<SortKey>('manual');
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);

  const assets = watchlist.map((id) => BY_ID[id]).filter(Boolean);
  const rows =
    sortBy === 'manual'
      ? assets
      : [...assets].sort((a, b) => {
          if (sortBy === 'change') return b.chg - a.chg;
          if (sortBy === 'price') return b.price - a.price;
          return a.name.localeCompare(b.name);
        });

  const toggleSelect = (id: string, next: boolean) =>
    setSelected((s) => (next ? [...s, id] : s.filter((x) => x !== id)));

  const leaveSelectMode = () => {
    setSelecting(false);
    setSelected([]);
  };

  if (!hydrated) return null;

  if (rows.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '72px 20px', gap: '14px' }}>
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '18px',
            background: 'var(--card)',
            border: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--faint)',
          }}
        >
          <Icon name="star" size={30} strokeWidth={1.6} />
        </div>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 700 }}>Your watchlist is empty</div>
          {/* An empty state that only says "empty" leaves the user to
              guess the next move. Say the exact action instead. */}
          <div style={{ fontSize: '14px', color: 'var(--muted)', marginTop: '4px', maxWidth: '360px', lineHeight: 1.6 }}>
            Open Markets and press the ☆ on any instrument to track it here. You can also press <strong>Ctrl+K</strong> and search for a
            ticker such as AAPL.
          </div>
        </div>
        <Link href="/markets" style={{ ...primaryBtn, textDecoration: 'none' }}>
          <Icon name="plus" size={16} /> Browse markets
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <Breadcrumbs trail={[{ label: 'Watchlist' }]} />

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <span id="fnt-sort-label" style={{ fontSize: '12.5px', color: 'var(--faint)', marginRight: '2px' }}>
          Sort by
        </span>
        <div role="group" aria-labelledby="fnt-sort-label" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {SORTS.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={sortBy === k} onClick={() => setSortBy(k)} style={sortBy === k ? pillBtnActive : pillBtn}>
              {label}
            </button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        {selecting ? (
          <button type="button" style={ghostBtn} onClick={leaveSelectMode}>
            Done selecting
          </button>
        ) : (
          <button type="button" style={ghostBtn} onClick={() => setSelecting(true)}>
            <Icon name="check" size={15} /> Select
          </button>
        )}
        <Link href="/markets" style={{ ...primaryBtn, textDecoration: 'none' }}>
          <Icon name="plus" size={16} /> Add instrument
        </Link>
      </div>

      {sortBy !== 'manual' && (
        <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--faint)' }}>
          Sorted by {SORTS.find(([k]) => k === sortBy)?.[1].toLowerCase()}. Choose <strong>My order</strong> to rearrange the list yourself.
        </p>
      )}

      {selecting && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            padding: '10px 14px',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            background: 'var(--card2)',
          }}
        >
          <span aria-live="polite" style={{ fontSize: '13px', fontWeight: 600 }}>
            {selected.length} of {rows.length} selected
          </span>
          <button type="button" style={linkBtn} onClick={() => setSelected(rows.map((a) => a.id))}>
            Select all
          </button>
          <button type="button" style={linkBtn} onClick={() => setSelected([])}>
            Deselect all
          </button>
          <div style={{ flex: 1 }} />
          <button type="button" style={{ ...dangerBtn, opacity: selected.length ? 1 : 0.5 }} disabled={selected.length === 0} onClick={() => setConfirming(true)}>
            <Icon name="trash" size={15} /> Remove selected
          </button>
        </div>
      )}

      <div style={{ border: '1px solid var(--border)', background: 'var(--card)', borderRadius: '14px', overflow: 'hidden' }}>
        {rows.map((a, i) => (
          <WatchlistRow
            key={a.id}
            a={a}
            position={sortBy === 'manual' ? i : watchlist.indexOf(a.id)}
            total={rows.length}
            reorderable={sortBy === 'manual'}
            selectable={selecting}
            selected={selected.includes(a.id)}
            onSelect={toggleSelect}
          />
        ))}
      </div>

      {/* One dialog for the whole batch, listing exactly what will go.
          Asking the same question once per instrument would turn a
          single decision into N decisions, and users learn to click
          through repeated prompts without reading them. */}
      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Remove ${selected.length} instrument${selected.length === 1 ? '' : 's'}?`}
        description="These come off your watchlist. Any notes you wrote are kept, in case you add them back. You can undo this straight afterwards."
        footer={
          <>
            <button type="button" style={ghostBtn} onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button
              type="button"
              style={dangerBtn}
              onClick={() => {
                removeManyUndoable(selected);
                setConfirming(false);
                leaveSelectMode();
              }}
            >
              Remove {selected.length}
            </button>
          </>
        }
      >
        <ul style={{ margin: 0, padding: '0 0 0 18px', maxHeight: '190px', overflowY: 'auto', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.8 }}>
          {selected.map((id) => (
            <li key={id}>
              <strong style={{ color: 'var(--text)' }}>{BY_ID[id]?.sym ?? id}</strong> — {BY_ID[id]?.name ?? 'Unknown instrument'}
            </li>
          ))}
        </ul>
      </Dialog>
    </div>
  );
}
