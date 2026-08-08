'use client';

import Link from 'next/link';
import { ghostBtn, primaryBtn } from '@/lib/ui';
import { Icon } from '@/components/Icon';

/**
 * Something inside the app shell threw.
 *
 * The wording follows the rules for an error message: it says what
 * happened in ordinary words, says what is safe, offers a way forward,
 * and keeps the blame off the reader. No codes, no "fatal", no "illegal".
 * Two exits, because a single "Try again" is a dead end when trying
 * again does not work.
 */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div style={{ maxWidth: '520px', margin: '48px auto', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
      <span style={{ color: 'var(--down)', display: 'flex' }}>
        <Icon name="alert" size={34} strokeWidth={1.6} />
      </span>
      <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>This page stopped part way through</h1>
      <p style={{ margin: 0, fontSize: '14px', color: 'var(--muted)', lineHeight: 1.65 }}>
        Your watchlist, notes and settings are stored in this browser and are untouched. Loading the page again usually clears it.
      </p>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '4px' }}>
        <button type="button" onClick={reset} style={primaryBtn}>
          <Icon name="refresh" size={16} /> Load it again
        </button>
        <Link href="/" style={{ ...ghostBtn, textDecoration: 'none' }}>
          Back to the overview
        </Link>
      </div>
      {error.digest && (
        <p style={{ margin: '6px 0 0', fontSize: '11.5px', color: 'var(--faint)' }}>
          If you report this, the reference is {error.digest}.
        </p>
      )}
    </div>
  );
}
