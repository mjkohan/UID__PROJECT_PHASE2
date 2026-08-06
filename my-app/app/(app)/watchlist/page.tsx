'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BY_ID } from '@/lib/market';
import { useApp } from '@/lib/store';
import { pillBtn, pillBtnActive, primaryBtn } from '@/lib/ui';
import { AssetRow } from '@/components/AssetRow';
import { Icon } from '@/components/Icon';

type SortKey = 'change' | 'price' | 'name';

const SORTS: [SortKey, string][] = [
  ['change', '% Change'],
  ['price', 'Price'],
  ['name', 'Name'],
];

export default function WatchlistPage() {
  const { watchlist, hydrated } = useApp();
  const [sortBy, setSortBy] = useState<SortKey>('change');

  const assets = watchlist.map((id) => BY_ID[id]).filter(Boolean);
  const rows = [...assets].sort((a, b) => {
    if (sortBy === 'change') return b.chg - a.chg;
    if (sortBy === 'price') return b.price - a.price;
    return a.name.localeCompare(b.name);
  });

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
          <div style={{ fontSize: '14px', color: 'var(--muted)', marginTop: '4px', maxWidth: '340px' }}>
            Track the instruments you care about. Tap the star on any card to add it here.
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
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '12.5px', color: 'var(--faint)', marginRight: '2px' }}>Sort by</span>
        {SORTS.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setSortBy(k)} style={sortBy === k ? pillBtnActive : pillBtn}>
            {label}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <Link href="/markets" style={{ ...primaryBtn, textDecoration: 'none' }}>
          <Icon name="plus" size={16} /> Add instrument
        </Link>
      </div>
      <div style={{ border: '1px solid var(--border)', background: 'var(--card)', borderRadius: '14px', overflow: 'hidden' }}>
        {rows.map((a) => (
          <AssetRow key={a.id} a={a} variant="row" />
        ))}
      </div>
    </div>
  );
}
