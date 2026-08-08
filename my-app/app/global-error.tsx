'use client';

/**
 * Last-resort boundary: the root layout itself failed, so there is no
 * shell, no theme variables and no components to lean on. Everything
 * here is self-contained on purpose.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#09090b', color: '#fafafa', fontFamily: 'system-ui, sans-serif' }}>
        <main style={{ maxWidth: '460px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 10px' }}>FNT could not start</h1>
          <p style={{ fontSize: '14px', color: '#a1a1aa', lineHeight: 1.65, margin: '0 0 20px' }}>
            Nothing you saved has been lost — it is all still in this browser. Reloading almost always fixes this.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              padding: '11px 18px',
              borderRadius: '10px',
              border: 'none',
              background: '#22c55e',
              color: '#04130a',
              font: 'inherit',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload FNT
          </button>
          {error.digest && <p style={{ fontSize: '11.5px', color: '#71717a', marginTop: '18px' }}>Reference {error.digest}.</p>}
        </main>
      </body>
    </html>
  );
}
