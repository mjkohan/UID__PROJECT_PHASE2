'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Asset } from '@/lib/market';
import { priceLabel } from '@/lib/market';
import { useApp } from '@/lib/store';
import { badgeStyle, ghostBtn, input as inputStyle, linkBtn, MONO, primaryBtn } from '@/lib/ui';
import { moveWatchUndoable, setNoteUndoable, toggleWatchUndoable } from '@/lib/watchlist';
import { Change } from './Change';
import { Icon } from './Icon';
import { Sparkline } from './Sparkline';

const iconAction: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '30px',
  height: '30px',
  borderRadius: '8px',
  border: '1px solid var(--border)',
  background: 'var(--card2)',
  color: 'var(--muted)',
  cursor: 'pointer',
  flexShrink: 0,
};

/**
 * One watchlist row.
 *
 * Everything the user put here they can also change or take back:
 * order, note, membership. Data you can create but never edit or
 * delete is the classic user-control failure, so each of C, R, U and D
 * has a control on this row — and the note has no length limit and
 * accepts any characters, because arbitrary limits on names people
 * choose for their own things are exactly the kind of restriction the
 * course calls out.
 *
 * Reordering is buttons rather than drag: a drag is a steering task,
 * which is far slower and harder than pointing, and it is unusable
 * without a mouse.
 */
export function WatchlistRow({
  a,
  position,
  total,
  reorderable,
  selectable,
  selected,
  onSelect,
}: {
  a: Asset;
  position: number;
  total: number;
  /** Reorder only makes sense while the list is in its manual order. */
  reorderable: boolean;
  selectable: boolean;
  selected: boolean;
  onSelect: (id: string, next: boolean) => void;
}) {
  const { notes } = useApp();
  const note = notes[a.id] ?? '';
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note);

  const openEditor = () => {
    setDraft(note);
    setEditing(true);
  };

  return (
    <div style={{ borderTop: '1px solid var(--border-soft)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px' }}>
        {selectable && (
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => onSelect(a.id, e.target.checked)}
            aria-label={`Select ${a.sym}`}
            style={{ width: '17px', height: '17px', accentColor: 'var(--brand)', cursor: 'pointer', flexShrink: 0 }}
          />
        )}

        <Link
          href={`/symbol/${a.id}`}
          className="fnt-hover"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '13px',
            flex: 1,
            minWidth: 0,
            padding: '4px 6px',
            margin: '-4px -6px',
            borderRadius: '9px',
            color: 'inherit',
            textDecoration: 'none',
          }}
        >
          <span style={badgeStyle(a, 38)}>{a.icon}</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: '14px', fontWeight: 700, fontFamily: MONO }}>{a.sym}</span>
            <span style={{ display: 'block', fontSize: '12px', color: 'var(--faint)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {a.name}
            </span>
          </span>
          <span className="fnt-row-spark" style={{ display: 'flex', flexShrink: 0 }}>
            <Sparkline vals={a.vals} chg={a.chg} width={88} height={30} />
          </span>
          <span style={{ textAlign: 'right', minWidth: '96px' }}>
            <span style={{ display: 'block', fontSize: '14px', fontWeight: 600, fontFamily: MONO }}>{priceLabel(a)}</span>
            <Change chg={a.chg} />
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
          {reorderable && (
            <>
              <button
                type="button"
                style={{ ...iconAction, opacity: position === 0 ? 0.4 : 1 }}
                disabled={position === 0}
                aria-label={`Move ${a.sym} up to position ${position}`}
                title="Move up"
                onClick={() => moveWatchUndoable(a.id, -1)}
              >
                <Icon name="arrowUp" size={15} />
              </button>
              <button
                type="button"
                style={{ ...iconAction, opacity: position === total - 1 ? 0.4 : 1 }}
                disabled={position === total - 1}
                aria-label={`Move ${a.sym} down to position ${position + 2}`}
                title="Move down"
                onClick={() => moveWatchUndoable(a.id, 1)}
              >
                <Icon name="arrowDown" size={15} />
              </button>
            </>
          )}
          <button
            type="button"
            style={{ ...iconAction, color: note ? 'var(--brand)' : 'var(--muted)' }}
            aria-label={note ? `Edit your note on ${a.sym}` : `Add a note to ${a.sym}`}
            aria-expanded={editing}
            title={note ? 'Edit note' : 'Add note'}
            onClick={openEditor}
          >
            <Icon name="edit" size={15} />
          </button>
          <button
            type="button"
            style={iconAction}
            aria-label={`Remove ${a.sym} from watchlist`}
            title="Remove from watchlist"
            onClick={() => toggleWatchUndoable(a.id)}
          >
            <Icon name="trash" size={15} />
          </button>
        </div>
      </div>

      {note && !editing && (
        <p style={{ margin: '-4px 14px 11px', paddingLeft: selectable ? '29px' : 0, fontSize: '12.5px', color: 'var(--muted)', lineHeight: 1.5 }}>
          <span className="fnt-sr-only">Your note on {a.sym}: </span>
          {note}
        </p>
      )}

      {editing && (
        <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
          <label style={{ fontSize: '12px', color: 'var(--faint)', fontWeight: 600 }} htmlFor={`note-${a.id}`}>
            Your private note on {a.sym}
          </label>
          <textarea
            id={`note-${a.id}`}
            className="fnt-input"
            autoFocus
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Why are you watching this? Any length, any characters."
            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }}
          />
          <div style={{ display: 'flex', gap: '9px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              style={primaryBtn}
              onClick={() => {
                setNoteUndoable(a.id, draft);
                setEditing(false);
              }}
            >
              <Icon name="check" size={15} /> Save note
            </button>
            {/* Cancel on every editor, always. */}
            <button type="button" style={ghostBtn} onClick={() => setEditing(false)}>
              Cancel
            </button>
            {note && (
              <button
                type="button"
                style={linkBtn}
                onClick={() => {
                  setNoteUndoable(a.id, '');
                  setEditing(false);
                }}
              >
                Delete note
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
