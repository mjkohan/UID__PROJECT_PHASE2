'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/lib/store';
import { input as inputStyle, MONO, primaryBtn } from '@/lib/ui';
import { Icon } from './Icon';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 6;

type Mode = 'login' | 'signup';
type FieldKey = 'name' | 'email' | 'password' | 'confirm';
type Errors = Partial<Record<FieldKey, string>>;

/**
 * Mock authentication. Nothing is sent anywhere — any input that passes the
 * shape checks below creates a localStorage session.
 *
 * The messages here follow the rules for writing one: say precisely what
 * is wrong, quote back what the user actually typed, use plain language,
 * suggest the fix, and word it so the blame does not land on the person
 * reading it. No "invalid", no "illegal", no error codes.
 */
export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { user, hydrated, signIn } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [pending, setPending] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Already signed in — skip the form.
  useEffect(() => {
    if (hydrated && user) router.replace('/');
  }, [hydrated, user, router]);

  const isSignup = mode === 'signup';

  function validate(values = { name, email, password, confirm }): Errors {
    const e: Errors = {};
    const mail = values.email.trim();
    if (isSignup && values.name.trim().length < 2) {
      e.name = 'FNT needs a name to greet you by — anything you like, at least two characters.';
    }
    if (!mail) {
      e.email = 'An email address goes here, for example name@example.com.';
    } else if (!EMAIL_RE.test(mail)) {
      e.email = `FNT cannot read “${mail}” as an email address. They look like name@example.com.`;
    }
    if (values.password.length === 0) {
      e.password = `A password goes here — any ${MIN_PASSWORD} characters will do in this demo.`;
    } else if (values.password.length < MIN_PASSWORD) {
      e.password = `That is ${values.password.length} character${values.password.length === 1 ? '' : 's'}. ${MIN_PASSWORD} or more, please.`;
    }
    if (isSignup && values.confirm !== values.password) {
      e.confirm = 'The two passwords are different. Check for a stray space or a stuck Caps Lock.';
    }
    return e;
  }

  /** Re-check one field once the user has left it, never while they type. */
  function blurField(key: FieldKey) {
    setTouched((t) => ({ ...t, [key]: true }));
    const all = validate();
    setErrors((prev) => ({ ...prev, [key]: all[key] }));
  }

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setTouched({ name: true, email: true, password: true, confirm: true });
    const first = (['name', 'email', 'password', 'confirm'] as FieldKey[]).find((k) => e[k]);
    if (first) {
      // Put the cursor on the first thing that needs fixing rather than
      // leaving the user to hunt for the red text.
      formRef.current?.querySelector<HTMLInputElement>(`#auth-${first}`)?.focus();
      return;
    }
    setPending(true);
    // Simulated round trip so the pending state is visible.
    setTimeout(() => {
      const cleanEmail = email.trim().toLowerCase();
      signIn({ name: isSignup ? name.trim() : nameFromEmail(cleanEmail), email: cleanEmail });
      router.replace('/');
    }, 600);
  }

  const field = (
    key: FieldKey,
    label: string,
    value: string,
    onChange: (v: string) => void,
    type: string,
    placeholder: string,
    autoComplete: string,
    hint?: string,
  ) => {
    const err = touched[key] ? errors[key] : undefined;
    const isPassword = type === 'password';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label htmlFor={`auth-${key}`} style={{ fontSize: '13px', fontWeight: 550, color: 'var(--muted)' }}>
          {label}
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id={`auth-${key}`}
            className="fnt-input"
            type={isPassword && reveal ? 'text' : type}
            value={value}
            placeholder={placeholder}
            autoComplete={autoComplete}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => blurField(key)}
            onKeyUp={isPassword ? (e) => setCapsOn(e.getModifierState?.('CapsLock') ?? false) : undefined}
            aria-invalid={!!err}
            aria-describedby={err ? `auth-${key}-err` : hint ? `auth-${key}-hint` : undefined}
            style={{
              ...inputStyle,
              paddingRight: isPassword ? '44px' : inputStyle.padding,
              border: `1px solid ${err ? 'var(--down)' : 'var(--border)'}`,
            }}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setReveal((v) => !v)}
              aria-pressed={reveal}
              aria-label={reveal ? 'Hide password' : 'Show password'}
              title={reveal ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: '6px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: 'none',
                background: 'transparent',
                color: 'var(--faint)',
                cursor: 'pointer',
                borderRadius: '8px',
              }}
            >
              <Icon name={reveal ? 'eyeOff' : 'eye'} size={16} />
            </button>
          )}
        </div>
        {err ? (
          <span id={`auth-${key}-err`} style={{ fontSize: '12px', color: 'var(--down)', lineHeight: 1.5 }}>
            {err}
          </span>
        ) : (
          hint && (
            <span id={`auth-${key}-hint`} style={{ fontSize: '12px', color: 'var(--faint)' }}>
              {hint}
            </span>
          )
        )}
      </div>
    );
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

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
        ref={formRef}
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

        {/* Announced once, as a summary; the details sit next to the
            fields they belong to. */}
        <div role="alert" aria-live="assertive" className="fnt-sr-only">
          {errorCount > 0 ? `${errorCount} field${errorCount === 1 ? '' : 's'} need attention.` : ''}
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
          `At least ${MIN_PASSWORD} characters.`,
        )}
        {capsOn && (
          <p style={{ margin: '-8px 0 0', fontSize: '12px', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Icon name="info" size={14} /> Caps Lock is on.
          </p>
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
            opacity: pending || !hydrated ? 0.7 : 1,
            cursor: pending ? 'default' : 'pointer',
          }}
        >
          {pending ? 'Just a moment…' : isSignup ? 'Create account' : 'Sign in'}
        </button>

        <div style={{ fontSize: '13px', color: 'var(--muted)', textAlign: 'center' }}>
          {isSignup ? 'Already have an account? ' : 'New to FNT? '}
          <Link href={isSignup ? '/login' : '/signup'} style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>
            {isSignup ? 'Sign in' : 'Create one'}
          </Link>
        </div>
      </form>

      <p style={{ margin: 0, textAlign: 'center', fontSize: '12px', color: 'var(--faint)', lineHeight: 1.6 }}>
        Demo authentication — no account is created on any server. Any valid-looking email and a {MIN_PASSWORD}+ character password
        will work, and the session lives in this browser only.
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
