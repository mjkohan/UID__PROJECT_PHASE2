'use client';

import Link from 'next/link';
import { useState } from 'react';
import { readStore, storeActions, useApp, type Prefs, type Settings } from '@/lib/store';
import type { FontScale } from '@/lib/theme';
import { pushToast } from '@/lib/toast';
import { startTour } from '@/lib/tour';
import { performUndoable } from '@/lib/undo';
import { card, ghostBtn, input as inputStyle, primaryBtn, segBtn, segBtnActive } from '@/lib/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Icon } from '@/components/Icon';

const NOTIFS: [keyof Prefs, string, string][] = [
  ['priceAlerts', 'Price alerts', 'Tell me when something on my watchlist moves more than 2% in a day'],
  ['breakingNews', 'Breaking news', 'Show headlines that name an instrument on my watchlist'],
  ['digest', 'Daily digest', 'A single summary covering the whole watchlist'],
];

const FONT_SIZES: [FontScale, string][] = [
  ['sm', 'Small'],
  ['md', 'Default'],
  ['lg', 'Large'],
  ['xl', 'Largest'],
];

const section: React.CSSProperties = { ...card, padding: '20px' };
const h2: React.CSSProperties = { margin: '0 0 4px', fontSize: '15px', fontWeight: 700 };
const sub: React.CSSProperties = { margin: '0 0 16px', fontSize: '13px', color: 'var(--faint)', lineHeight: 1.55 };
const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '14px',
  flexWrap: 'wrap',
};
const labelStyle: React.CSSProperties = { fontSize: '14px', fontWeight: 550 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      style={{
        width: '42px',
        height: '24px',
        borderRadius: '14px',
        background: on ? 'var(--brand)' : 'var(--hover)',
        border: '1px solid ' + (on ? 'var(--brand)' : 'var(--border)'),
        position: 'relative',
        cursor: 'pointer',
        padding: 0,
        flexShrink: 0,
        transition: 'background .15s',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: '2px',
          left: on ? '20px' : '2px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#fff',
          transition: 'left .15s',
          boxShadow: '0 1px 2px rgba(0,0,0,.35)',
        }}
      />
      {/* The switch position is a colour and a slide; the word is what
          survives for anyone who reads neither. */}
      <span className="fnt-sr-only">{on ? 'On' : 'Off'}</span>
    </button>
  );
}

/** Account details the user typed are the user's to change. */
function AccountSection() {
  const { user, hydrated } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<{ name?: string; email?: string }>({});

  const start = () => {
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setError({});
    setEditing(true);
  };

  const save = () => {
    const next: { name?: string; email?: string } = {};
    if (!name.trim()) next.name = 'Please put something here — it is only used for the avatar and the greeting.';
    if (!EMAIL_RE.test(email.trim())) next.email = `“${email.trim() || 'This'}” is not an address FNT can read. Addresses look like name@example.com.`;
    setError(next);
    if (Object.keys(next).length > 0) return;

    const before = user;
    const after = { name: name.trim(), email: email.trim() };
    performUndoable({
      label: 'Updated your account details',
      toast: 'Account details saved.',
      redo: () => storeActions.setUser(after),
      undo: () => storeActions.setUser(before),
    });
    setEditing(false);
  };

  return (
    <section style={section} aria-labelledby="s-account">
      <h2 id="s-account" style={h2}>
        Account
      </h2>
      <p style={sub}>Signed in to this browser only. This is a mock session — nothing leaves your device.</p>

      {!editing ? (
        <div style={rowStyle}>
          <div>
            <div style={labelStyle}>{hydrated ? user?.name ?? 'Guest' : ' '}</div>
            <div style={{ fontSize: '12.5px', color: 'var(--faint)', marginTop: '2px' }}>{hydrated ? user?.email ?? '—' : ' '}</div>
          </div>
          <button type="button" style={ghostBtn} onClick={start} disabled={!hydrated || !user}>
            <Icon name="edit" size={15} /> Edit
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label htmlFor="acc-name" style={{ display: 'block', fontSize: '12.5px', color: 'var(--muted)', marginBottom: '5px' }}>
              Display name
            </label>
            <input
              id="acc-name"
              className="fnt-input"
              value={name}
              // Selecting the existing value on focus means a heavy user
              // replaces it by typing instead of clearing it first.
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!error.name}
              aria-describedby={error.name ? 'acc-name-err' : undefined}
              style={{ ...inputStyle, border: error.name ? '1px solid var(--down)' : inputStyle.border }}
            />
            {error.name && (
              <p id="acc-name-err" style={{ margin: '6px 0 0', fontSize: '12px', color: 'var(--down)' }}>
                {error.name}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="acc-email" style={{ display: 'block', fontSize: '12.5px', color: 'var(--muted)', marginBottom: '5px' }}>
              Email
            </label>
            <input
              id="acc-email"
              className="fnt-input"
              type="email"
              value={email}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error.email}
              aria-describedby={error.email ? 'acc-email-err' : undefined}
              style={{ ...inputStyle, border: error.email ? '1px solid var(--down)' : inputStyle.border }}
            />
            {error.email && (
              <p id="acc-email-err" role="alert" style={{ margin: '6px 0 0', fontSize: '12px', color: 'var(--down)' }}>
                {error.email}
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" style={primaryBtn} onClick={save}>
              <Icon name="check" size={15} /> Save changes
            </button>
            <button type="button" style={ghostBtn} onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default function SettingsPage() {
  const { theme, setTheme, convention, setConvention, prefs, togglePref, a11y, setA11y, resetSettings } = useApp();
  const dark = theme !== 'light';

  const resetAll = () => {
    const before = readStore();
    const snapshot: Settings = { theme: before.theme, convention: before.convention, prefs: before.prefs, a11y: before.a11y };
    // Reversible, so it needs no "are you sure?" in front of it.
    performUndoable({
      label: 'Reset settings to defaults',
      toast: 'Settings are back to their defaults.',
      redo: resetSettings,
      undo: () => storeActions.restoreSettings(snapshot),
    });
  };

  return (
    <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <Breadcrumbs trail={[{ label: 'Settings' }]} />

      <AccountSection />

      <section style={section} aria-labelledby="s-appearance">
        <h2 id="s-appearance" style={h2}>
          Appearance
        </h2>
        <p style={sub}>How FNT looks on this device.</p>
        <div style={rowStyle}>
          <div style={labelStyle}>Theme</div>
          <div role="group" aria-label="Theme" style={{ display: 'flex', gap: '8px' }}>
            <button type="button" aria-pressed={dark} onClick={() => setTheme('dark')} style={dark ? segBtnActive : segBtn}>
              <Icon name="moon" size={15} /> Dark
            </button>
            <button type="button" aria-pressed={!dark} onClick={() => setTheme('light')} style={dark ? segBtn : segBtnActive}>
              <Icon name="sun" size={15} /> Light
            </button>
          </div>
        </div>
      </section>

      {/* Accessibility is a setting, not a mode: the same interface for
          everyone, adjusted to suit, rather than a separate stripped-down
          one that singles anybody out. */}
      <section style={section} aria-labelledby="s-a11y">
        <h2 id="s-a11y" style={h2}>
          Reading and motion
        </h2>
        <p style={sub}>
          These change the whole app, including the size of every button. Nothing here is hidden behind a different, simpler version of
          FNT — it is the same app either way.
        </p>

        <div style={{ ...rowStyle, marginBottom: '18px' }}>
          <div>
            <div style={labelStyle}>Text and control size</div>
            <div style={{ fontSize: '12.5px', color: 'var(--faint)', marginTop: '2px' }}>Currently {FONT_SIZES.find(([k]) => k === a11y.fontScale)?.[1]}</div>
          </div>
          <div role="group" aria-label="Text and control size" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {FONT_SIZES.map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={a11y.fontScale === k}
                onClick={() => setA11y({ fontScale: k })}
                style={a11y.fontScale === k ? segBtnActive : segBtn}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ ...rowStyle, marginBottom: '18px' }}>
          <div>
            <div style={labelStyle}>High contrast</div>
            <div style={{ fontSize: '12.5px', color: 'var(--faint)', marginTop: '2px' }}>Stronger borders and brighter text on a plain background</div>
          </div>
          <Toggle on={a11y.contrast === 'high'} label="High contrast" onChange={() => setA11y({ contrast: a11y.contrast === 'high' ? 'normal' : 'high' })} />
        </div>

        <div style={rowStyle}>
          <div>
            <div style={labelStyle}>Motion</div>
            <div style={{ fontSize: '12.5px', color: 'var(--faint)', marginTop: '2px' }}>Stops the price tape and other animation</div>
          </div>
          <div role="group" aria-label="Motion" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {(
              [
                ['system', 'Follow system'],
                ['on', 'Reduce'],
                ['off', 'Allow'],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" aria-pressed={a11y.reduceMotion === k} onClick={() => setA11y({ reduceMotion: k })} style={a11y.reduceMotion === k ? segBtnActive : segBtn}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section style={section} aria-labelledby="s-market">
        <h2 id="s-market" style={h2}>
          Market preferences
        </h2>
        <p style={sub}>Which colour means a rise. Green-up is usual in Europe and the Americas; red-up is usual in much of East Asia.</p>
        <div style={rowStyle}>
          <div>
            <div style={labelStyle}>Up and down colours</div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--up)', fontWeight: 600 }}>▲ Up</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--down)', fontWeight: 600 }}>▼ Down</span>
              <span style={{ fontSize: '12px', color: 'var(--faint)' }}>
                Currently {convention === 'west' ? 'green means up' : 'red means up'}
              </span>
            </div>
          </div>
          <div role="group" aria-label="Up and down colours" style={{ display: 'flex', gap: '8px' }}>
            <button type="button" aria-pressed={convention === 'west'} onClick={() => setConvention('west')} style={convention === 'west' ? segBtnActive : segBtn}>
              Green up
            </button>
            <button type="button" aria-pressed={convention === 'east'} onClick={() => setConvention('east')} style={convention === 'east' ? segBtnActive : segBtn}>
              Red up
            </button>
          </div>
        </div>
      </section>

      <section style={{ ...card, padding: '20px 20px 8px' }} aria-labelledby="s-notif">
        <h2 id="s-notif" style={h2}>
          Notifications
        </h2>
        <p style={{ ...sub, marginBottom: '6px' }}>These control what appears under the bell in the header.</p>
        {NOTIFS.map(([k, label, desc]) => (
          <div key={k} style={{ ...rowStyle, padding: '14px 0', borderTop: '1px solid var(--border-soft)' }}>
            <div>
              <div style={labelStyle}>{label}</div>
              <div style={{ fontSize: '12.5px', color: 'var(--faint)', marginTop: '2px' }}>{desc}</div>
            </div>
            <Toggle on={!!prefs[k]} label={label} onChange={() => togglePref(k)} />
          </div>
        ))}
      </section>

      {/* Where a dismissed prompt can be brought back. A dialogue the
          system started is one the user has no other route back to. */}
      <section style={section} aria-labelledby="s-help">
        <h2 id="s-help" style={h2}>
          Help and guidance
        </h2>
        <p style={sub}>Skipped the tour, or want it again? It starts from here whenever you like.</p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" style={primaryBtn} onClick={() => startTour(0)}>
            <Icon name="compass" size={15} /> Restart the product tour
          </button>
          <Link href="/help" style={{ ...ghostBtn, textDecoration: 'none' }}>
            <Icon name="help" size={15} /> Help and glossary
          </Link>
        </div>
      </section>

      <section style={section} aria-labelledby="s-reset">
        <h2 id="s-reset" style={h2}>
          Reset
        </h2>
        <p style={sub}>
          Puts the theme, contrast, text size, motion, colour convention and notifications back to their defaults. Your account,
          watchlist and notes are left alone.
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" style={ghostBtn} onClick={resetAll}>
            <Icon name="undo" size={15} /> Reset settings to defaults
          </button>
          <button
            type="button"
            style={ghostBtn}
            onClick={() => pushToast({ message: 'Nothing here is sent anywhere — every setting is stored in this browser only.', tone: 'info' })}
          >
            <Icon name="info" size={15} /> Where is this stored?
          </button>
        </div>
      </section>

      <section style={section} aria-labelledby="s-about">
        <h2 id="s-about" style={{ ...h2, marginBottom: '8px' }}>
          About
        </h2>
        <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--muted)', lineHeight: 1.6 }}>
          FNT (Financial News Tracker) is a demonstration app. Prices, charts, headlines and AI analysis are simulated for design
          purposes; the symbol price chart is powered by an embedded TradingView widget. Not investment advice.
        </p>
      </section>
    </div>
  );
}
