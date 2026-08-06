'use client';

import Link from 'next/link';
import { NEWS, INDICES } from '@/lib/data';
import { ASSETS, BY_ID, arrow, fmtChange, marketOverview } from '@/lib/market';
import { useApp } from '@/lib/store';
import { card, changeStyle, MONO, sectionTitle } from '@/lib/ui';
import { AssetRow } from '@/components/AssetRow';
import { Icon } from '@/components/Icon';
import { NewsRowCompact } from '@/components/NewsRow';

const sorted = [...ASSETS].sort((a, b) => b.chg - a.chg);
const gainers = sorted.slice(0, 4);
const losers = sorted.slice(-4).reverse();
const mc = marketOverview();
const latest = NEWS.slice(0, 6);

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomePage() {
  const { user, watchlist, hydrated } = useApp();
  const watchMini = hydrated ? watchlist.map((id) => BY_ID[id]).filter(Boolean).sort((a, b) => b.chg - a.chg).slice(0, 5) : [];

  // Rendered client-side only: the server has no timezone context for the user.
  const today = hydrated ? new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ' ';
  const firstName = user?.name.split(' ')[0] ?? 'there';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div>
        <div style={{ color: 'var(--faint)', fontSize: '13px', fontWeight: 500 }}>{today}</div>
        <h2 style={{ margin: '3px 0 0', fontSize: '24px', fontWeight: 700, letterSpacing: '-.02em' }}>
          {greeting()}, {firstName}
        </h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(148px,1fr))', gap: '10px' }}>
        {INDICES.map(([label, val, chg]) => (
          <div key={label} style={{ ...card, borderRadius: '12px', padding: '12px 14px' }}>
            <div style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 500, marginBottom: '5px' }}>{label}</div>
            <div style={{ fontSize: '17px', fontWeight: 600, fontFamily: MONO, letterSpacing: '-.01em' }}>
              {val >= 100 ? val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : val.toFixed(2)}
            </div>
            <div style={{ ...changeStyle(chg, 12), marginTop: '2px' }}>
              {arrow(chg)} {fmtChange(chg)}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px' }}>
        <div style={{ flex: '2 1 460px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
              <div>
                <div style={sectionTitle}>Market Overview</div>
                <div style={{ fontSize: '12px', color: 'var(--faint)', marginTop: '2px' }}>FNT Composite · 30 days</div>
              </div>
              <div style={changeStyle(mc.chg, 15)}>
                {arrow(mc.chg)} {fmtChange(mc.chg)}
              </div>
            </div>
            <svg viewBox="0 0 1000 240" preserveAspectRatio="none" style={{ width: '100%', height: '196px', marginTop: '12px', display: 'block' }}>
              <defs>
                <linearGradient id="mcg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" style={{ stopColor: 'var(--brand)', stopOpacity: 0.26 }} />
                  <stop offset="100%" style={{ stopColor: 'var(--brand)', stopOpacity: 0 }} />
                </linearGradient>
              </defs>
              <path d={mc.area} fill="url(#mcg)" stroke="none" />
              <path d={mc.line} fill="none" style={{ stroke: 'var(--brand)', strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }} />
            </svg>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px' }}>
            <div style={{ ...card, flex: '1 1 240px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', fontWeight: 600, marginBottom: '10px', color: 'var(--up)' }}>
                <Icon name="up" size={15} /> Top Gainers
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {gainers.map((a) => (
                  <AssetRow key={a.id} a={a} variant="gainer" />
                ))}
              </div>
            </div>
            <div style={{ ...card, flex: '1 1 240px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', fontWeight: 600, marginBottom: '10px', color: 'var(--down)' }}>
                <Icon name="down" size={15} /> Top Losers
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {losers.map((a) => (
                  <AssetRow key={a.id} a={a} variant="gainer" />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ ...card, padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={sectionTitle}>Watchlist</span>
              <Link href="/watchlist" style={{ color: 'var(--brand)', fontSize: '12.5px', fontWeight: 600, textDecoration: 'none' }}>
                View all
              </Link>
            </div>
            {watchMini.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {watchMini.map((a) => (
                  <AssetRow key={a.id} a={a} variant="mini" />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '18px 8px', color: 'var(--faint)', fontSize: '13px' }}>
                {hydrated ? 'No symbols yet — browse Markets to add some.' : ' '}
              </div>
            )}
          </div>

          <div style={{ ...card, padding: '16px' }}>
            <div style={{ ...sectionTitle, marginBottom: '8px' }}>Latest News</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {latest.map((n) => (
                <NewsRowCompact key={n.id} n={n} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
