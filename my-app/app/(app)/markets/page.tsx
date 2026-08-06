'use client';

import { useEffect, useRef, useState } from 'react';
import type { Category } from '@/lib/data';
import { ASSETS } from '@/lib/market';
import { input as inputStyle, MONO } from '@/lib/ui';
import { AssetCard } from '@/components/AssetCard';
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

export default function MarketsPage() {
  const [tab, setTab] = useState<Category>('crypto');
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  // `/` focuses search, as in the original app.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (e.key === '/' && el && !/input|textarea/i.test(el.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const inTab = ASSETS.filter((a) => a.cat === tab);
  const cards = q ? inTab.filter((a) => a.sym.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)) : inTab;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', borderBottom: '1px solid var(--border)' }}>
        {TABS.map(([k, label]) => {
          const active = tab === k;
          return (
            <button
              key={k}
              type="button"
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
            ref={searchRef}
            className="fnt-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol or name…  ( / )"
            aria-label="Search instruments"
            style={{ ...inputStyle, paddingLeft: '38px' }}
          />
        </div>
        <div style={{ fontSize: '12.5px', color: 'var(--faint)' }}>{cards.length} instruments</div>
      </div>

      {cards.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(232px,1fr))', gap: '14px' }}>
          {cards.map((a) => (
            <AssetCard key={a.id} a={a} />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--faint)' }}>
          <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--muted)' }}>No instruments found</div>
          <div style={{ fontSize: '13px', marginTop: '4px' }}>Nothing matches “{query}” in this market.</div>
        </div>
      )}
    </div>
  );
}
