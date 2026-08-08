'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { analyze, simulateFailure, type Sentiment } from '@/lib/analysis';
import type { Asset } from '@/lib/market';
import { useApp } from '@/lib/store';
import { pushToast } from '@/lib/toast';
import { card, ghostBtn, linkBtn, MONO, primaryBtn, sectionTitle, segBtn, segBtnActive } from '@/lib/ui';
import { Icon } from './Icon';

const SENTIMENT_COLOR: Record<Sentiment, string> = {
  bullish: 'var(--up)',
  bearish: 'var(--down)',
  neutral: 'var(--muted)',
};

const SENTIMENTS: Sentiment[] = ['bearish', 'neutral', 'bullish'];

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
  const { aiOverride, setAiOverride, setChecklist, hydrated } = useApp();
  const [nonce, setNonce] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showMethod, setShowMethod] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const analysis = useMemo(() => analyze(a, nonce), [a, nonce]);
  const failed = simulateFailure(a.id, nonce);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  /** Simulated generation delay so the panel reads as live work. */
  function regenerate() {
    setLoading(true);
    setNonce((n) => n + 1);
    setChecklist({ analyzed: true });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLoading(false), 900);
  }

  const override = hydrated ? aiOverride[a.id] : undefined;
  const shown = override ?? analysis.sentiment;
  const col = SENTIMENT_COLOR[shown];

  return (
    <div style={card} data-tour="analysis">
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
        <h2 style={{ ...sectionTitle, flex: 1, minWidth: 0, margin: 0 }}>{a.sym} outlook</h2>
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
          <Icon name="refresh" size={14} /> {loading ? 'Analysing…' : failed ? 'Try again' : 'Regenerate'}
        </button>
      </div>

      {loading ? (
        <>
          <Skeleton />
          <p aria-live="polite" className="fnt-sr-only">
            Working out the {a.sym} outlook.
          </p>
        </>
      ) : failed ? (
        /* Plain language, says which symbol, says what is and is not
           affected, and offers the way forward. No codes, and none of
           the words that read as accusations. */
        <div role="alert" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '6px 0 2px' }}>
          <span style={{ color: 'var(--down)', display: 'flex', marginTop: '2px' }}>
            <Icon name="alert" size={18} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>The {a.sym} outlook did not come back this time</div>
            <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6 }}>
              Nothing else on this page is affected — the price, the chart and the statistics above are all still current. Analysis is
              generated on demand, so a second attempt usually works.
            </p>
            <button type="button" style={primaryBtn} onClick={regenerate}>
              <Icon name="refresh" size={15} /> Try again
            </button>
          </div>
        </div>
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
              {shown}
            </span>
            {override && (
              <span style={{ fontSize: '11.5px', color: 'var(--faint)' }}>
                Your label. FNT read it as <strong style={{ color: 'var(--muted)' }}>{analysis.sentiment}</strong>.
              </span>
            )}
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

          {/* Automation the user cannot argue with is automation that has
              taken control away. The call is FNT's; the last word is not. */}
          <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: '14px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span id={`ovr-${a.id}`} style={{ fontSize: '12.5px', color: 'var(--muted)', fontWeight: 600 }}>
              Disagree? Set your own call:
            </span>
            <div role="group" aria-labelledby={`ovr-${a.id}`} style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {SENTIMENTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={shown === s}
                  onClick={() => {
                    setAiOverride(a.id, s);
                    pushToast({ message: `${a.sym} marked ${s} by you. FNT keeps its own reading alongside it.`, tone: 'info', duration: 4500 });
                  }}
                  style={{ ...(shown === s ? segBtnActive : segBtn), padding: '6px 12px', fontSize: '12.5px', textTransform: 'capitalize' }}
                >
                  {s}
                </button>
              ))}
            </div>
            {override && (
              <button type="button" style={linkBtn} onClick={() => setAiOverride(a.id, null)}>
                Use FNT&apos;s reading again
              </button>
            )}
          </div>

          <div style={{ fontSize: '11.5px', color: 'var(--faint)', borderTop: '1px solid var(--border-soft)', paddingTop: '12px', lineHeight: 1.5 }}>
            <button type="button" onClick={() => setShowMethod((v) => !v)} aria-expanded={showMethod} style={{ ...ghostBtn, padding: '5px 10px', fontSize: '12px', marginBottom: showMethod ? '10px' : 0 }}>
              <Icon name="help" size={13} /> How is this worked out?
            </button>
            {showMethod && (
              <p style={{ margin: '0 0 10px', lineHeight: 1.65 }}>
                No model is involved. The score is derived from figures already on this page — the day&apos;s change, where the price sits
                in its 52-week range, how much the series has moved about, the instrument&apos;s category, and how many headlines name it.
                The wording is picked from a fixed set of phrases, so the same symbol always reads the same way.
              </p>
            )}
            Generated from simulated data. Not investment advice.
          </div>
        </div>
      )}
    </div>
  );
}
