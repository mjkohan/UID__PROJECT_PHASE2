'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { STAT_TERMS } from '@/lib/glossary';
import { BY_ID, catColor, catLabel, description, priceLabel, relatedNews, stats, tvUrl, volBars } from '@/lib/market';
import { useApp } from '@/lib/store';
import { badgeStyle, card, MONO, primaryBtn, sectionTitle } from '@/lib/ui';
import { toggleWatchUndoable } from '@/lib/watchlist';
import { AiAnalysis } from '@/components/AiAnalysis';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Change } from '@/components/Change';
import { Icon } from '@/components/Icon';
import { NewsRowFull } from '@/components/NewsRow';
import { Term } from '@/components/Term';

export function SymbolView({ id }: { id: string }) {
  const router = useRouter();
  const { theme, hydrated, isWatched, notes, setChecklist } = useApp();
  const a = BY_ID[id];
  const st = stats(a);
  const col = catColor(a.cat);
  const inW = hydrated && isWatched(a.id);
  const bars = volBars(a);
  const note = notes[a.id];

  useEffect(() => {
    setChecklist({ opened: true });
  }, [setChecklist]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        {/* Reversing a move through the app is the browser's job, and
            this button is that same reversal made visible. It is
            deliberately not part of the undo stack — undo is for data. */}
        <button
          type="button"
          onClick={() => router.back()}
          className="fnt-icon-btn"
          aria-label="Go back to the previous page"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 11px 6px 8px',
            borderRadius: '9px',
            border: '1px solid var(--border)',
            background: 'var(--card)',
            color: 'var(--muted)',
            font: 'inherit',
            fontSize: '13px',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          <Icon name="back" size={16} /> Back
        </button>
        <Breadcrumbs trail={[{ label: 'Markets', href: '/markets' }, { label: catLabel(a.cat), href: '/markets' }, { label: a.sym }]} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <span style={badgeStyle(a, 56)}>{a.icon}</span>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700, fontFamily: MONO }}>{a.sym}</h2>
              <span
                style={{
                  background: `color-mix(in oklab, ${col} 18%, transparent)`,
                  color: col,
                  padding: '3px 9px',
                  borderRadius: '7px',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '.03em',
                  textTransform: 'uppercase',
                }}
              >
                {catLabel(a.cat)}
              </span>
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '3px' }}>{a.name}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '30px', fontWeight: 700, fontFamily: MONO, letterSpacing: '-.02em' }}>{priceLabel(a)}</div>
            <div>
              <Change chg={a.chg} fontSize={15} /> <span style={{ fontSize: '13px', color: 'var(--faint)' }}>today</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleWatchUndoable(a.id)}
            data-tour="star"
            aria-pressed={inW}
            style={
              inW
                ? { ...primaryBtn, padding: '10px 16px', fontSize: '13.5px', border: '1px solid var(--brand)', background: 'transparent', color: 'var(--brand)' }
                : { ...primaryBtn, padding: '10px 16px', fontSize: '13.5px' }
            }
          >
            <Icon name={inW ? 'check' : 'plus'} size={17} /> {inW ? 'Watching' : 'Add to watchlist'}
          </button>
        </div>
      </div>

      <div style={{ border: '1px solid var(--border)', background: 'var(--card)', borderRadius: '14px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '13px', fontWeight: 600 }}>Price chart</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--faint)' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--up)', animation: 'fnt-pulse 2s infinite' }} />
            Live · TradingView
          </div>
        </div>
        <iframe
          key={theme}
          src={tvUrl(a.tv, theme)}
          style={{ width: '100%', height: 'clamp(360px,56vh,520px)', border: 0, display: 'block', background: 'var(--card2)' }}
          loading="lazy"
          title={`${a.sym} price chart`}
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px' }}>
        <div style={{ ...card, flex: '1 1 340px', minWidth: 0 }}>
          <h2 style={{ ...sectionTitle, marginBottom: '12px' }}>Key statistics</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
            {st.rows.map(([k, v]) => (
              <div key={k} style={{ background: 'var(--card)', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <span style={{ color: 'var(--muted)', fontSize: '13px' }}>
                  {STAT_TERMS[k] ? <Term term={STAT_TERMS[k]}>{k}</Term> : k}
                </span>
                <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: '13px' }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--faint)', marginBottom: '6px' }}>
              <span>
                <Term term="range52">52W Low</Term> {st.lo}
              </span>
              <span>52W High {st.hi}</span>
            </div>
            <div style={{ height: '6px', borderRadius: '4px', background: 'var(--hover)', overflow: 'hidden' }}>
              <div style={{ height: '6px', borderRadius: '4px', background: 'var(--brand)', width: st.pos.toFixed(0) + '%' }} />
            </div>
          </div>
          <div style={{ marginTop: '20px' }}>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '8px' }}>
              <Term term="volume">Volume</Term> · last 32 sessions
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '70px' }}>
              {bars.map((b, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: b.height,
                    background: b.up ? 'var(--up)' : 'var(--down)',
                    opacity: 0.5,
                    borderRadius: '2px 2px 0 0',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <div style={{ ...card, flex: '1 1 320px', minWidth: 0 }}>
          <h2 style={{ ...sectionTitle, marginBottom: '4px' }}>About {a.sym}</h2>
          <p style={{ color: 'var(--muted)', fontSize: '14px', lineHeight: 1.65, margin: '8px 0 0' }}>{description(a)}</p>
          {hydrated && note && (
            <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-soft)' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '.04em', color: 'var(--faint)', marginBottom: '5px' }}>YOUR NOTE</div>
              <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--muted)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{note}</p>
              <p style={{ margin: '8px 0 0', fontSize: '11.5px', color: 'var(--faint)' }}>Edit or delete it from the Watchlist page.</p>
            </div>
          )}
        </div>
      </div>

      <AiAnalysis a={a} />

      <div style={card}>
        <h2 style={{ ...sectionTitle, marginBottom: '6px' }}>Related news</h2>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {relatedNews(a).map((n) => (
            <NewsRowFull key={n.id} n={n} />
          ))}
        </div>
      </div>
    </div>
  );
}
