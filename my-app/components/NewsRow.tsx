import Link from 'next/link';
import { NewsItem } from '@/lib/data';
import { catColor, catLabel } from '@/lib/market';
import { tagStyle } from '@/lib/ui';

/** Clicking a headline opens the first symbol it mentions, else the markets page. */
function target(n: NewsItem) {
  return n.syms[0] ? `/symbol/${n.syms[0]}` : '/markets';
}

/** Compact headline list used on the overview page. */
export function NewsRowCompact({ n }: { n: NewsItem }) {
  const col = catColor(n.cat);
  return (
    <Link
      href={target(n)}
      className="fnt-hover"
      style={{
        display: 'flex',
        gap: '10px',
        padding: '9px 6px',
        borderRadius: '9px',
        cursor: 'pointer',
        alignItems: 'flex-start',
        color: 'inherit',
        textDecoration: 'none',
      }}
    >
      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: col, marginTop: '5px', flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: 500, lineHeight: 1.35 }}>{n.headline}</div>
        <div style={{ fontSize: '11px', color: 'var(--faint)', marginTop: '3px' }}>
          {n.source} · {n.time}
        </div>
      </div>
    </Link>
  );
}

/** Full news item with tag and snippet, used on the symbol page. */
export function NewsRowFull({ n }: { n: NewsItem }) {
  const col = catColor(n.cat);
  return (
    <Link
      href={target(n)}
      className="fnt-hover"
      style={{
        display: 'flex',
        gap: '14px',
        padding: '14px 4px',
        borderTop: '1px solid var(--border-soft)',
        cursor: 'pointer',
        color: 'inherit',
        textDecoration: 'none',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
          <span style={tagStyle(col)}>{catLabel(n.cat)}</span>
          <span style={{ fontSize: '11px', color: 'var(--faint)' }}>
            {n.source} · {n.time}
          </span>
        </div>
        <div style={{ fontSize: '14.5px', fontWeight: 600, lineHeight: 1.35 }}>{n.headline}</div>
        <div style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.5, marginTop: '4px' }}>{n.snippet}</div>
      </div>
    </Link>
  );
}
