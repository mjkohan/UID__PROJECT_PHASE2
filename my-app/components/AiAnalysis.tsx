'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { analyze, type Sentiment } from '@/lib/analysis';
import type { Asset } from '@/lib/market';
import { card, MONO, sectionTitle } from '@/lib/ui';
import { Icon } from './Icon';

const SENTIMENT_COLOR: Record<Sentiment, string> = {
  bullish: 'var(--up)',
  bearish: 'var(--down)',
  neutral: 'var(--muted)',
};

const TONE_COLOR = { up: 'var(--up)', down: 'var(--down)', flat: 'var(--muted)' } as const;

function Skeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '4px' }}>
      <div className="fnt-skeleton" style={{ height: '10px', width: '100%' }} />
      <div className="fnt-skeleton" style={{ height: '10px', width: '92%' }} />
      <div className="fnt-skeleton" style={{ height: '10px', width: '74%' }} />
      <div className="fnt-skeleton" style={{ height: '48px', width: '100%', marginTop: '6px' }} />
      <div className="fnt-skeleton" style={{ height: '10px', width: '86%' }} />
      <div className="fnt-skeleton" style={{ height: '10px', width: '60%' }} />
    </div>
  );
}

function Bullets({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div style={{ flex: '1 1 260px', minWidth: 0 }}>
      <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color, marginBottom: '8px' }}>{title}</div>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {items.map((t, i) => (
          <li key={i} style={{ display: 'flex', gap: '9px', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.5 }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: color, flexShrink: 0, marginTop: '7px' }} />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AiAnalysis({ a }: { a: Asset }) {
  const [nonce, setNonce] = useState(0);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const analysis = useMemo(() => analyze(a, nonce), [a, nonce]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  /** Simulated generation delay so the panel reads as live work. */
  function regenerate() {
    setLoading(true);
    setNonce((n) => n + 1);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLoading(false), 900);
  }

  const col = SENTIMENT_COLOR[analysis.sentiment];

  return (
    <div style={card}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 9px',
            borderRadius: '8px',
            background: 'color-mix(in oklab, var(--brand) 16%, transparent)',
            color: 'var(--brand)',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '.04em',
            textTransform: 'uppercase',
          }}
        >
          <Icon name="sparkle" size={13} /> AI analysis
        </span>
        <div style={{ ...sectionTitle, flex: 1, minWidth: 0 }}>{a.sym} outlook</div>
        <button
          type="button"
          onClick={regenerate}
          disabled={loading}
          className="fnt-icon-btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            padding: '7px 12px',
            borderRadius: '9px',
            border: '1px solid var(--border)',
            background: 'var(--card2)',
            color: 'var(--muted)',
            font: 'inherit',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: loading ? 'default' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Icon name="refresh" size={14} /> {loading ? 'Analyzing…' : 'Regenerate'}
        </button>
      </div>

      {loading ? (
        <Skeleton />
      ) : (
        <div key={nonce} className="fnt-fade" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <span
              style={{
                padding: '5px 12px',
                borderRadius: '999px',
                background: `color-mix(in oklab, ${col} 16%, transparent)`,
                color: col,
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'capitalize',
              }}
            >
              {analysis.sentiment}
            </span>
            <div style={{ flex: '1 1 220px', minWidth: '160px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--faint)', marginBottom: '5px' }}>
                <span>Bearish</span>
                <span style={{ fontFamily: MONO, color: 'var(--muted)', fontWeight: 600 }}>{analysis.score}/100</span>
                <span>Bullish</span>
              </div>
              <div style={{ height: '6px', borderRadius: '4px', background: 'var(--hover)', overflow: 'hidden' }}>
                <div style={{ height: '6px', borderRadius: '4px', background: col, width: analysis.score + '%', transition: 'width .4s ease' }} />
              </div>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--faint)' }}>
              {analysis.confidence} confidence · {analysis.horizon}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {analysis.signals.map((s) => (
              <div
                key={s.label}
                style={{
                  border: '1px solid var(--border)',
                  background: 'var(--card2)',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  minWidth: '132px',
                  flex: '1 1 132px',
                }}
              >
                <div style={{ fontSize: '11px', color: 'var(--faint)', fontWeight: 500 }}>{s.label}</div>
                <div style={{ fontSize: '13px', fontWeight: 600, marginTop: '3px', color: TONE_COLOR[s.tone], fontFamily: MONO }}>{s.value}</div>
              </div>
            ))}
          </div>

          <p style={{ margin: 0, fontSize: '14px', color: 'var(--muted)', lineHeight: 1.65 }}>{analysis.summary}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
            <Bullets title="Bull case" items={analysis.bull} color="var(--up)" />
            <Bullets title="Bear case" items={analysis.bear} color="var(--down)" />
          </div>

          <div style={{ fontSize: '11.5px', color: 'var(--faint)', borderTop: '1px solid var(--border-soft)', paddingTop: '12px', lineHeight: 1.5 }}>
            Generated from simulated data. Not investment advice.
          </div>
        </div>
      )}
    </div>
  );
}
