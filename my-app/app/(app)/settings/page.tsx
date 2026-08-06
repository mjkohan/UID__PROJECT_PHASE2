'use client';

import { useApp, type Prefs } from '@/lib/store';
import { card, segBtn, segBtnActive } from '@/lib/ui';
import { Icon } from '@/components/Icon';

const NOTIFS: [keyof Prefs, string, string][] = [
  ['priceAlerts', 'Price alerts', 'Notify me when a watched symbol moves sharply'],
  ['breakingNews', 'Breaking news', 'Push major headlines for my watchlist'],
  ['digest', 'Daily digest', 'A morning summary of overnight moves'],
];

const section: React.CSSProperties = { ...card, padding: '20px' };
const h3: React.CSSProperties = { margin: '0 0 4px', fontSize: '15px', fontWeight: 700 };
const sub: React.CSSProperties = { margin: '0 0 16px', fontSize: '13px', color: 'var(--faint)' };

export default function SettingsPage() {
  const { theme, setTheme, convention, setConvention, prefs, togglePref, user, hydrated } = useApp();
  const dark = theme !== 'light';

  return (
    <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <section style={section}>
        <h3 style={h3}>Account</h3>
        <p style={sub}>Signed in to this browser. Mock session — nothing leaves your device.</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 550 }}>{hydrated ? user?.name ?? 'Guest' : ' '}</div>
            <div style={{ fontSize: '12.5px', color: 'var(--faint)', marginTop: '2px' }}>{hydrated ? user?.email ?? '—' : ' '}</div>
          </div>
        </div>
      </section>

      <section style={section}>
        <h3 style={h3}>Appearance</h3>
        <p style={sub}>Choose how FNT looks on this device.</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '14px', fontWeight: 550 }}>Theme</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={() => setTheme('dark')} style={dark ? segBtnActive : segBtn}>
              <Icon name="moon" size={15} /> Dark
            </button>
            <button type="button" onClick={() => setTheme('light')} style={dark ? segBtn : segBtnActive}>
              <Icon name="sun" size={15} /> Light
            </button>
          </div>
        </div>
      </section>

      <section style={section}>
        <h3 style={h3}>Market preferences</h3>
        <p style={sub}>Conventions used across prices and charts.</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 550 }}>Up / down colors</div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--up)', fontWeight: 600 }}>▲ Up</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--down)', fontWeight: 600 }}>▼ Down</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={() => setConvention('west')} style={convention === 'west' ? segBtnActive : segBtn}>
              Green up
            </button>
            <button type="button" onClick={() => setConvention('east')} style={convention === 'east' ? segBtnActive : segBtn}>
              Red up
            </button>
          </div>
        </div>
      </section>

      <section style={{ ...card, padding: '20px 20px 8px' }}>
        <h3 style={h3}>Notifications</h3>
        <p style={{ ...sub, marginBottom: '6px' }}>Manage what FNT alerts you about.</p>
        {NOTIFS.map(([k, label, desc]) => {
          const on = !!prefs[k];
          return (
            <div
              key={k}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                padding: '14px 0',
                borderTop: '1px solid var(--border-soft)',
              }}
            >
              <div>
                <div style={{ fontSize: '14px', fontWeight: 550 }}>{label}</div>
                <div style={{ fontSize: '12.5px', color: 'var(--faint)', marginTop: '2px' }}>{desc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={label}
                onClick={() => togglePref(k)}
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
              </button>
            </div>
          );
        })}
      </section>

      <section style={section}>
        <h3 style={{ ...h3, marginBottom: '8px' }}>About</h3>
        <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--muted)', lineHeight: 1.6 }}>
          FNT (Financial News Tracker) is a demonstration app. Prices, charts, headlines and AI
          analysis are simulated for design purposes; the symbol price chart is powered by an
          embedded TradingView widget. Not investment advice.
        </p>
      </section>
    </div>
  );
}
