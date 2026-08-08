import Link from 'next/link';
import { Asset, priceLabel } from '@/lib/market';
import { badgeStyle, MONO } from '@/lib/ui';
import { Change } from './Change';
import { Sparkline } from './Sparkline';
import { WatchStar } from './WatchStar';

/**
 * Compact asset row.
 * - `gainer` — Top gainers / losers panels: small spark, no name.
 * - `mini`   — Home watchlist preview: name, no spark.
 * - `row`    — Full width with spark and star.
 *
 * Every variant shows the direction arrow. It used to be optional, but
 * a "gainer" row that is red-and-negative only by colour says nothing
 * to a colour-blind reader — and the up/down colours are a user setting
 * here, so colour cannot be the carrier.
 */
export type RowVariant = 'gainer' | 'mini' | 'row';

const CONFIG: Record<RowVariant, { badge: number; name: boolean; spark: [number, number] | null; star: boolean; padding: string; border: boolean }> = {
  gainer: { badge: 30, name: false, spark: [60, 22], star: false, padding: '7px 6px', border: false },
  mini: { badge: 30, name: true, spark: null, star: false, padding: '8px 6px', border: false },
  row: { badge: 38, name: true, spark: [88, 30], star: true, padding: '13px 16px', border: true },
};

export function AssetRow({ a, variant }: { a: Asset; variant: RowVariant }) {
  const c = CONFIG[variant];
  return (
    <Link
      href={`/symbol/${a.id}`}
      className="fnt-hover"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: variant === 'row' ? '14px' : '10px',
        padding: c.padding,
        borderRadius: variant === 'row' ? 0 : '9px',
        borderTop: c.border ? '1px solid var(--border-soft)' : undefined,
        cursor: 'pointer',
        color: 'inherit',
        textDecoration: 'none',
      }}
    >
      <span style={badgeStyle(a, c.badge)}>{a.icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: variant === 'row' ? '14px' : '13px', fontWeight: variant === 'row' ? 700 : 600, fontFamily: MONO }}>{a.sym}</div>
        {c.name && (
          <div
            style={{
              fontSize: variant === 'row' ? '12px' : '11px',
              color: 'var(--faint)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {a.name}
          </div>
        )}
      </div>
      {c.spark && (
        <span className={variant === 'row' ? 'fnt-row-spark' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
          <Sparkline vals={a.vals} chg={a.chg} width={c.spark[0]} height={c.spark[1]} />
        </span>
      )}
      <div style={{ textAlign: 'right', minWidth: variant === 'row' ? '96px' : undefined }}>
        <div style={{ fontSize: variant === 'row' ? '14px' : '13px', fontWeight: 600, fontFamily: MONO }}>{priceLabel(a)}</div>
        <div>
          <Change chg={a.chg} />
        </div>
      </div>
      {c.star && <WatchStar id={a.id} />}
    </Link>
  );
}
