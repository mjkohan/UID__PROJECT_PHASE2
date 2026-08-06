'use client';

import { useRouter } from 'next/navigation';
import { BY_ID, arrow, catColor, catLabel, description, fmtChange, priceLabel, relatedNews, stats, tvUrl, volBars } from '@/lib/market';
import { useApp } from '@/lib/store';
import { badgeStyle, card, changeStyle, MONO, primaryBtn, sectionTitle } from '@/lib/ui';
import { AiAnalysis } from '@/components/AiAnalysis';
import { Icon } from '@/components/Icon';
import { NewsRowFull } from '@/components/NewsRow';

export function SymbolView({ id }: { id: string }) {
  const router = useRouter();
  const { theme, hydrated, isWatched, toggleWatch } = useApp();
  const a = BY_ID[id];
  const st = stats(a);
  const col = catColor(a.cat);
  const inW = hydrated && isWatched(a.id);
  const bars = volBars(a);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--faint)', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => router.back()}
          className="fnt-icon-btn"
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
        <span>Markets</span>
        <Icon name="chev" size={14} />
        <span>{catLabel(a.cat)}</span>
        <Icon name="chev" size={14} />
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{a.sym}</span>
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
            <div style={changeStyle(a.chg, 15)}>
              {arrow(a.chg)} {fmtChange(a.chg)} today
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleWatch(a.id)}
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
          <div style={{ ...sectionTitle, marginBottom: '12px' }}>Key statistics</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
            {st.rows.map(([k, v]) => (
              <div key={k} style={{ background: 'var(--card)', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <span style={{ color: 'var(--muted)', fontSize: '13px' }}>{k}</span>
                <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: '13px' }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--faint)', marginBottom: '6px' }}>
              <span>52W Low {st.lo}</span>
              <span>52W High {st.hi}</span>
            </div>
            <div style={{ height: '6px', borderRadius: '4px', background: 'var(--hover)', overflow: 'hidden' }}>
              <div style={{ height: '6px', borderRadius: '4px', background: 'var(--brand)', width: st.pos.toFixed(0) + '%' }} />
            </div>
          </div>
          <div style={{ marginTop: '20px' }}>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '8px' }}>Volume · last 32 sessions</div>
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
          <div style={{ ...sectionTitle, marginBottom: '4px' }}>About {a.sym}</div>
          <p style={{ color: 'var(--muted)', fontSize: '14px', lineHeight: 1.65, margin: '8px 0 0' }}>{description(a)}</p>
        </div>
      </div>

      <AiAnalysis a={a} />

      <div style={card}>
        <div style={{ ...sectionTitle, marginBottom: '6px' }}>Related news</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {relatedNews(a).map((n) => (
            <NewsRowFull key={n.id} n={n} />
          ))}
        </div>
      </div>
    </div>
  );
}
