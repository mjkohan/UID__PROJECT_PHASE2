import Link from 'next/link';
import { Asset, arrow, fmtChange, priceLabel } from '@/lib/market';
import { badgeStyle, changeStyle, MONO } from '@/lib/ui';
import { Sparkline } from './Sparkline';
import { WatchStar } from './WatchStar';

/** Grid card used on the Markets page. */
export function AssetCard({ a }: { a: Asset }) {
  return (
    <Link
      href={`/symbol/${a.id}`}
      className="fnt-card"
      style={{
        border: '1px solid var(--border)',
        background: 'var(--card)',
        borderRadius: '14px',
        padding: '15px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        color: 'inherit',
        textDecoration: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
        <span style={badgeStyle(a, 38)}>{a.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, fontFamily: MONO, letterSpacing: '-.01em' }}>{a.sym}</div>
          <div
            style={{
              fontSize: '12px',
              color: 'var(--faint)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {a.name}
          </div>
        </div>
        <WatchStar id={a.id} />
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ fontSize: '20px', fontWeight: 600, fontFamily: MONO, letterSpacing: '-.01em' }}>{priceLabel(a)}</div>
        <div style={changeStyle(a.chg)}>
          {arrow(a.chg)} {fmtChange(a.chg)}
        </div>
      </div>
      <Sparkline vals={a.vals} chg={a.chg} width="100%" height={38} />
    </Link>
  );
}
