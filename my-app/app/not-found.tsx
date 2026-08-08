import Link from 'next/link';
import { ASSETS } from '@/lib/market';
import { ghostBtn, MONO, primaryBtn } from '@/lib/ui';
import { Icon } from '@/components/Icon';

/**
 * Reached by an unknown URL, and by notFound() on the symbol page when
 * an id does not exist.
 *
 * A dead end is the one thing a user must never hit, so this page ends
 * with routes out rather than an apology — including a few real tickers,
 * because showing the shape of a valid answer beats describing it.
 */
export default function NotFound() {
  const examples = ASSETS.slice(0, 6);
  return (
    <main style={{ maxWidth: '560px', margin: '0 auto', padding: '72px 24px', textAlign: 'center' }}>
      <span style={{ color: 'var(--faint)', display: 'inline-flex' }}>
        <Icon name="compass" size={34} strokeWidth={1.5} />
      </span>
      <h1 style={{ margin: '12px 0 8px', fontSize: '21px', fontWeight: 700 }}>There is nothing at this address</h1>
      <p style={{ margin: '0 0 20px', fontSize: '14px', color: 'var(--muted)', lineHeight: 1.65 }}>
        The link may be old, or the instrument may not be one FNT tracks. FNT follows 28 instruments across crypto, shares, currencies
        and commodities.
      </p>
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '26px' }}>
        <Link href="/markets" style={{ ...primaryBtn, textDecoration: 'none' }}>
          <Icon name="search" size={16} /> Browse everything FNT tracks
        </Link>
        <Link href="/" style={{ ...ghostBtn, textDecoration: 'none' }}>
          Back to the overview
        </Link>
      </div>
      <div style={{ fontSize: '12.5px', color: 'var(--faint)', marginBottom: '10px' }}>Or jump straight to one of these:</div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
        {examples.map((a) => (
          <Link
            key={a.id}
            href={`/symbol/${a.id}`}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--card)',
              color: 'var(--muted)',
              fontFamily: MONO,
              fontSize: '12.5px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            {a.sym}
          </Link>
        ))}
      </div>
    </main>
  );
}
