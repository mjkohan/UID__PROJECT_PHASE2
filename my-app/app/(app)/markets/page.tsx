'use client';

import { useState } from 'react';
import type { Category } from '@/lib/data';
import { ASSETS } from '@/lib/market';
import { useApp } from '@/lib/store';
import { ghostBtn, input as inputStyle, linkBtn, MONO } from '@/lib/ui';
import { AssetCard } from '@/components/AssetCard';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Icon } from '@/components/Icon';

const TABS: [Category, string][] = [
  ['crypto', 'Crypto'],
  ['stocks', 'Stocks'],
  ['forex', 'Forex'],
  ['commodities', 'Commodities'],
];

const baseTab: React.CSSProperties = {
  padding: '11px 14px',
  border: 'none',
  background: 'transparent',
  color: 'var(--muted)',
  font: 'inherit',
  fontSize: '14px',
  fontWeight: 600,
  cursor: 'pointer',
  borderBottom: '2px solid transparent',
  marginBottom: '-1px',
  display: 'flex',
  alignItems: 'center',
  gap: '7px',
};

const chip: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '5px 8px 5px 11px',
  borderRadius: '20px',
  border: '1px solid var(--border)',
  background: 'var(--card2)',
  color: 'var(--text)',
  font: 'inherit',
  fontSize: '12.5px',
  fontWeight: 600,
  cursor: 'pointer',
};

export default function MarketsPage() {
  const [tab, setTab] = useState<Category>('crypto');
  const [query, setQuery] = useState('');
  const { pushRecent } = useApp();

  const q = query.trim().toLowerCase();
  const inTab = ASSETS.filter((a) => a.cat === tab);
  const cards = q ? inTab.filter((a) => a.sym.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)) : inTab;
  const tabLabel = TABS.find(([k]) => k === tab)?.[1] ?? '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <Breadcrumbs trail={[{ label: 'Markets' }]} />

      {/* Four flat tabs, not a nested menu: reaching an item through a
          submenu corridor is a steering task and far slower than a
          direct hit. */}
      <div role="tablist" aria-label="Market category" style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', borderBottom: '1px solid var(--border)' }}>
        {TABS.map(([k, label]) => {
          const active = tab === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(k);
                setQuery('');
              }}
              style={active ? { ...baseTab, color: 'var(--text)', borderBottom: '2px solid var(--brand)' } : baseTab}
            >
              {label}
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: active ? 'var(--text)' : 'var(--faint)',
                  background: 'var(--hover)',
                  padding: '1px 7px',
                  borderRadius: '20px',
                  fontFamily: MONO,
                }}
              >
                {ASSETS.filter((a) => a.cat === k).length}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '400px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--faint)', display: 'flex' }}>
            <Icon name="search" size={17} />
          </span>
          <input
            // The global "/" shortcut looks for this attribute, so the
            // key lands in the page's own search when there is one.
            data-shortcut-search
            data-tour="search"
            className="fnt-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={() => pushRecent(query)}
            placeholder="Search symbol or name…  ( / )"
            aria-label={`Search ${tabLabel} instruments`}
            aria-describedby="fnt-market-count"
            style={{ ...inputStyle, paddingLeft: '38px' }}
          />
        </div>
        {/* Announced, not just drawn: a result count that only changes
            visually is invisible to anyone not looking at that corner. */}
        <div id="fnt-market-count" aria-live="polite" style={{ fontSize: '12.5px', color: 'var(--faint)' }}>
          {cards.length} of {inTab.length} {tabLabel.toLowerCase()} instruments
        </div>
      </div>

      {/* Active filters stay on screen and are removable where they sit,
          so nobody has to remember what they narrowed the list by. */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', minHeight: '28px' }}>
        <span style={{ fontSize: '12px', color: 'var(--faint)' }}>Showing</span>
        <span style={{ ...chip, cursor: 'default', paddingRight: '11px' }}>{tabLabel}</span>
        {q && (
          <button type="button" style={chip} onClick={() => setQuery('')} aria-label={`Clear the search for ${query}`}>
            “{query}”
            <Icon name="x" size={13} />
          </button>
        )}
        {q && (
          <button type="button" style={linkBtn} onClick={() => setQuery('')}>
            Clear all filters
          </button>
        )}
      </div>

      {cards.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(232px,1fr))', gap: '14px' }}>
          {cards.map((a) => (
            <AssetCard key={a.id} a={a} />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '56px 20px', color: 'var(--faint)' }}>
          <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--muted)' }}>Nothing in {tabLabel} matches “{query}”</div>
          <div style={{ fontSize: '13px', marginTop: '6px', lineHeight: 1.7 }}>
            It may be in another category — the search only looks inside {tabLabel}.
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
            <button type="button" style={ghostBtn} onClick={() => setQuery('')}>
              Clear the search
            </button>
            {TABS.filter(([k]) => k !== tab).map(([k, label]) => (
              <button key={k} type="button" style={ghostBtn} onClick={() => setTab(k)}>
                Try {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
