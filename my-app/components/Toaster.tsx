'use client';

import { dismissToast, pauseToast, resumeToast, Toast, useToasts } from '@/lib/toast';
import { Icon } from './Icon';

const TONE: Record<Toast['tone'], { color: string; icon: 'check' | 'info' | 'alert'; label: string }> = {
  success: { color: 'var(--up)', icon: 'check', label: 'Done' },
  info: { color: 'var(--muted)', icon: 'info', label: 'Note' },
  error: { color: 'var(--down)', icon: 'alert', label: 'Problem' },
};

function ToastCard({ t }: { t: Toast }) {
  const tone = TONE[t.tone];
  return (
    <div
      className="fnt-rise"
      onMouseEnter={() => pauseToast(t.id)}
      onMouseLeave={() => resumeToast(t.id)}
      onFocus={() => pauseToast(t.id)}
      onBlur={() => resumeToast(t.id)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
        minWidth: '280px',
        maxWidth: 'min(440px, calc(100vw - 32px))',
        padding: '12px 12px 12px 14px',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        background: 'var(--card)',
        boxShadow: '0 14px 38px rgba(0,0,0,.38)',
        pointerEvents: 'auto',
      }}
    >
      <span style={{ color: tone.color, display: 'flex', marginTop: '1px', flexShrink: 0 }}>
        <Icon name={tone.icon} size={17} />
      </span>
      <div style={{ flex: 1, minWidth: 0, fontSize: '13.5px', lineHeight: 1.45 }}>
        <span className="fnt-sr-only">{tone.label}: </span>
        {t.message}
      </div>
      {t.action && (
        <button
          type="button"
          onClick={() => {
            t.action?.onClick();
            dismissToast(t.id);
          }}
          style={{
            border: '1px solid var(--border)',
            background: 'var(--card2)',
            color: 'var(--text)',
            borderRadius: '8px',
            padding: '5px 10px',
            font: 'inherit',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {t.action.label}
        </button>
      )}
      <button
        type="button"
        onClick={() => dismissToast(t.id)}
        aria-label="Dismiss notification"
        style={{
          border: 'none',
          background: 'transparent',
          color: 'var(--faint)',
          cursor: 'pointer',
          display: 'flex',
          padding: '3px',
          flexShrink: 0,
        }}
      >
        <Icon name="x" size={15} />
      </button>
    </div>
  );
}

/**
 * One live region for the whole app.
 *
 * `aria-live="polite"` rather than `assertive`: feedback about an action
 * the user just took should not interrupt them mid-sentence. Errors get
 * `role="alert"` on their own card instead.
 */
export function Toaster() {
  const toasts = useToasts();
  return (
    <div
      aria-live="polite"
      aria-relevant="additions text"
      style={{
        position: 'fixed',
        left: '50%',
        transform: 'translateX(-50%)',
        bottom: '86px',
        zIndex: 80,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      {toasts.map((t) => (
        <div key={t.id} role={t.tone === 'error' ? 'alert' : undefined} style={{ pointerEvents: 'auto' }}>
          <ToastCard t={t} />
        </div>
      ))}
    </div>
  );
}
