'use client';

import { useSyncExternalStore } from 'react';
import { pushToast } from './toast';

/* ------------------------------------------------------------------ *
 * Undo.
 *
 * The lecture on user control makes the point that undo is mysterious
 * unless the system's model is stated, and gives five questions any
 * design must answer. FNT's answers, so nobody has to guess:
 *
 * 1. What stream of actions is undone?
 *    One app-wide stream of *data* actions: watchlist membership and
 *    order, instrument notes, AI sentiment overrides, account details,
 *    settings resets. Text typed inside an <input> keeps the browser's
 *    own per-widget undo — that is a separate stream and we do not
 *    touch it.
 *
 * 2. How is the stream divided into units?
 *    Semantic level: one entry per completed user action. A bulk
 *    removal of six instruments is ONE entry, not six — the unit is the
 *    user's chunk of interaction, not the loop the code happens to run.
 *
 * 3. Which actions are skipped?
 *    All view state: navigation, sort order, search text, filters,
 *    theme, contrast, font size, scroll and focus. Those are reversed
 *    by re-selecting them, or by the browser Back button (the symbol
 *    page's own Back button, SymbolView.tsx, is that reversal). Putting
 *    them in the stack would make Ctrl+Z unpredictable.
 *
 * 4. How much state is restored?
 *    Everything the action changed, including position: a restored
 *    watchlist item returns to its original index, not the end of the
 *    list. Callers that can restore focus do so too.
 *
 * 5. How far back can you go?
 *    DEPTH entries, within the session. Reloading the page clears the
 *    stack; the underlying data is persisted, the history is not.
 *
 * Undo is itself reversible: every entry carries a redo.
 * ------------------------------------------------------------------ */

export type UndoEntry = {
  /** Past-tense description of what was done, e.g. "Removed NVDA". */
  label: string;
  /** Puts the world back the way it was. */
  undo: () => void;
  /** Re-applies the action. Required — undo must be undoable. */
  redo: () => void;
};

const DEPTH = 20;

let past: UndoEntry[] = [];
let future: UndoEntry[] = [];
const listeners = new Set<() => void>();

type Snapshot = { canUndo: boolean; canRedo: boolean; nextUndoLabel: string | null; nextRedoLabel: string | null };

let snapshot: Snapshot = { canUndo: false, canRedo: false, nextUndoLabel: null, nextRedoLabel: null };
const SERVER_SNAPSHOT: Snapshot = snapshot;

function recompute() {
  snapshot = {
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    nextUndoLabel: past.length ? past[past.length - 1].label : null,
    nextRedoLabel: future.length ? future[future.length - 1].label : null,
  };
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

/** Record an already-performed action so it can be reversed. */
export function pushUndo(entry: UndoEntry) {
  past = [...past, entry].slice(-DEPTH);
  future = [];
  recompute();
}

export function undoLast(): UndoEntry | null {
  const entry = past[past.length - 1];
  if (!entry) return null;
  past = past.slice(0, -1);
  future = [...future, entry].slice(-DEPTH);
  entry.undo();
  recompute();
  return entry;
}

export function redoLast(): UndoEntry | null {
  const entry = future[future.length - 1];
  if (!entry) return null;
  future = future.slice(0, -1);
  past = [...past, entry].slice(-DEPTH);
  entry.redo();
  recompute();
  return entry;
}

/**
 * Undo one specific entry wherever it sits in the stack.
 *
 * The Undo button on a toast must reverse *that* action even if the
 * user did something else in the six seconds the toast was up —
 * otherwise the button lies about what it does.
 */
export function undoEntry(entry: UndoEntry): boolean {
  const i = past.lastIndexOf(entry);
  if (i === -1) return false;
  past = [...past.slice(0, i), ...past.slice(i + 1)];
  future = [...future, entry].slice(-DEPTH);
  entry.undo();
  recompute();
  return true;
}

export function clearUndoHistory() {
  past = [];
  future = [];
  recompute();
}

export function useUndo(): Snapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * The normal way to perform a reversible action.
 *
 * Records the entry and shows a toast carrying the Undo button, so the
 * escape hatch is visible at the moment it is needed instead of hidden
 * behind a keyboard shortcut the user may not know. This is why FNT has
 * almost no "Are you sure?" dialogs: reversibility beats confirmation.
 */
export function performUndoable(input: UndoEntry & { toast?: string }) {
  const entry: UndoEntry = { label: input.label, undo: input.undo, redo: input.redo };
  entry.redo();
  pushUndo(entry);
  pushToast({
    message: input.toast ?? entry.label,
    tone: 'success',
    action: {
      label: 'Undo',
      onClick: () => {
        if (undoEntry(entry)) {
          // Never case-fold the label: it carries tickers, and "nvda"
          // is not what the user is looking for on screen.
          pushToast({ message: `Undone: ${entry.label}.`, tone: 'info', duration: 4000 });
        }
      },
    },
  });
}
