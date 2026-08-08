'use client';

import { useId, useRef, useState } from 'react';
import { GLOSSARY } from '@/lib/glossary';
import { useDismissOnOutside } from '@/lib/overlay';
import { overlayPanel } from '@/lib/ui';

/**
 * An inline explanation of a piece of jargon.
 *
 * "52W High", "Prev Close" and the rest are only obvious to people who
 * already know them; asking a newcomer to hold a glossary in their head
 * while reading a table is the definition of relying on recall. The
 * definition is one keystroke away, in place, and it is the same text
 * the help page lists.
 */
export function Term({ term, children }: { term: keyof typeof GLOSSARY; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();
  useDismissOnOutside(open, ref, () => setOpen(false));

  const entry = GLOSSARY[term];

  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        aria-label={`${entry.term}. What does this mean?`}
        style={{
          border: 'none',
          background: 'transparent',
          font: 'inherit',
          color: 'inherit',
          cursor: 'help',
          padding: 0,
          textDecoration: 'underline dotted',
          textUnderlineOffset: '3px',
          textDecorationColor: 'var(--faint)',
        }}
      >
        {children ?? entry.term}
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="fnt-fade"
          style={{
            ...overlayPanel,
            position: 'absolute',
            top: 'calc(100% + 7px)',
            left: 0,
            zIndex: 35,
            width: 'max(220px, 18rem)',
            padding: '10px 12px',
            fontSize: '12.5px',
            lineHeight: 1.55,
            color: 'var(--muted)',
            fontWeight: 400,
            textTransform: 'none',
            letterSpacing: 0,
          }}
        >
          <strong style={{ color: 'var(--text)', display: 'block', marginBottom: '3px' }}>{entry.term}</strong>
          {entry.definition}
        </span>
      )}
    </span>
  );
}
