'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useApp } from '@/lib/store';

/**
 * Mock session gate. The session lives in localStorage, so the check can only
 * run on the client — render a neutral placeholder until it has.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { hydrated, user } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !user) router.replace('/login');
  }, [hydrated, user, router]);

  if (!hydrated || !user) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'var(--bg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--faint)',
          fontSize: '13px',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--brand)', animation: 'fnt-pulse 1.2s infinite' }} />
          Loading FNT…
        </span>
      </div>
    );
  }

  return <>{children}</>;
}
