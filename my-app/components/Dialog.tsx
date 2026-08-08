'use client';

import { ReactNode, useId, useRef } from 'react';
import { useOverlay } from '@/lib/overlay';
import { Icon } from './Icon';

/**
 * Modal dialog.
 *
 * Used sparingly, and never as an "Are you sure?" on a reversible
 * action — the course ordering is: eliminate the error condition, else
 * make it reversible, and only confirm what is genuinely hard to undo.
 * Where FNT does confirm, it confirms ONE aggregated question listing
 * every affected item, never one dialog per item.
 *
 * Cancel is always present, because every dialog needs a marked exit.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 460,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer: ReactNode;
  width?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  useOverlay(open, ref, onClose);

  if (!open) return null;

  return (
    <>
      <div className="fnt-scrim" onClick={onClose} />
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 70,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          pointerEvents: 'none',
        }}
      >
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          className="fnt-rise"
          style={{
            pointerEvents: 'auto',
            width: '100%',
            maxWidth: width + 'px',
            maxHeight: 'calc(100vh - 40px)',
            overflowY: 'auto',
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '20px',
            boxShadow: '0 24px 60px rgba(0,0,0,.45)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '10px' }}>
            <h2 id={titleId} style={{ margin: 0, fontSize: '16px', fontWeight: 700, flex: 1 }}>
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              style={{ border: 'none', background: 'transparent', color: 'var(--faint)', cursor: 'pointer', display: 'flex', padding: '2px' }}
            >
              <Icon name="x" size={17} />
            </button>
          </div>
          {description && (
            <p id={descId} style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.55 }}>
              {description}
            </p>
          )}
          {children}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '18px', flexWrap: 'wrap' }}>{footer}</div>
        </div>
      </div>
    </>
  );
}
