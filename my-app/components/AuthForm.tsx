'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/store';
import { input as inputStyle, MONO, primaryBtn } from '@/lib/ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Mode = 'login' | 'signup';
type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm', string>>;

/**
 * Mock authentication. Nothing is sent anywhere — any input that passes the
 * shape checks below creates a localStorage session.
 */
export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { user, hydrated, signIn } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  // Already signed in — skip the form.
  useEffect(() => {
    if (hydrated && user) router.replace('/');
  }, [hydrated, user, router]);

  const isSignup = mode === 'signup';

  function validate(): Errors {
    const e: Errors = {};
    if (isSignup && name.trim().length < 2) e.name = 'Enter your name.';
    if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address.';
    if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (isSignup && confirm !== password) e.confirm = 'Passwords do not match.';
    return e;
  }

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setPending(true);
    // Simulated round trip so the pending state is visible.
    setTimeout(() => {
      const cleanEmail = email.trim().toLowerCase();
      signIn({
        name: isSignup ? name.trim() : nameFromEmail(cleanEmail),
        email: cleanEmail,
      });
      router.replace('/');
    }, 600);
  }

  const field = (
    key: keyof Errors,
    label: string,
    value: string,
    onChange: (v: string) => void,
    type: string,
    placeholder: string,
    autoComplete: string,
  ) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '13px', fontWeight: 550, color: 'var(--muted)' }}>{label}</span>
      <input
        className="fnt-input"
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!errors[key]}
        style={{ ...inputStyle, border: `1px solid ${errors[key] ? 'var(--down)' : 'var(--border)'}` }}
      />
      {errors[key] && <span style={{ fontSize: '12px', color: 'var(--down)' }}>{errors[key]}</span>}
    </label>
  );

  return (
    <div style={{ width: '100%', maxWidth: '396px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '11px', justifyContent: 'center' }}>
        <div
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '10px',
            background: 'var(--brand)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--brand-text)',
            fontWeight: 800,
            fontSize: '18px',
            fontFamily: MONO,
          }}
        >
          F
        </div>
        <div style={{ fontWeight: 700, fontSize: '19px', letterSpacing: '-.01em' }}>
          FNT<span style={{ color: 'var(--faint)', fontWeight: 500, fontSize: '13px', marginLeft: '7px' }}>Tracker</span>
        </div>
      </div>

      <form
        onSubmit={submit}
        noValidate
        style={{
          border: '1px solid var(--border)',
          background: 'var(--card)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 700, letterSpacing: '-.02em' }}>
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p style={{ margin: '5px 0 0', fontSize: '13.5px', color: 'var(--faint)' }}>
            {isSignup ? 'Track markets and build a watchlist.' : 'Sign in to your FNT workspace.'}
          </p>
        </div>

        {isSignup && field('name', 'Name', name, setName, 'text', 'Jordan Diaz', 'name')}
        {field('email', 'Email', email, setEmail, 'email', 'you@example.com', 'email')}
        {field(
          'password',
          'Password',
          password,
          setPassword,
          'password',
          '••••••••',
          isSignup ? 'new-password' : 'current-password',
        )}
        {isSignup && field('confirm', 'Confirm password', confirm, setConfirm, 'password', '••••••••', 'new-password')}

        <button
          type="submit"
          // Before hydration a click would fall through to a native form GET.
          disabled={pending || !hydrated}
          style={{
            ...primaryBtn,
            justifyContent: 'center',
            padding: '11px 14px',
            fontSize: '14px',
            opacity: pending ? 0.7 : 1,
            cursor: pending ? 'default' : 'pointer',
          }}
        >
          {pending ? 'Just a moment…' : isSignup ? 'Create account' : 'Sign in'}
        </button>

        <div style={{ fontSize: '13px', color: 'var(--muted)', textAlign: 'center' }}>
          {isSignup ? 'Already have an account? ' : 'New to FNT? '}
          <Link href={isSignup ? '/login' : '/signup'} className="fnt-link" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>
            {isSignup ? 'Sign in' : 'Create one'}
          </Link>
        </div>
      </form>

      <p style={{ margin: 0, textAlign: 'center', fontSize: '12px', color: 'var(--faint)', lineHeight: 1.6 }}>
        Demo authentication — no account is created on any server. Any valid-looking
        email and a 6+ character password will work, and the session lives in this
        browser only.
      </p>
    </div>
  );
}

/** "jordan.diaz@x.com" → "Jordan Diaz" so the header avatar has real initials. */
function nameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'trader';
  return (
    local
      .split(/[._-]+/)
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(' ') || 'Trader'
  );
}
