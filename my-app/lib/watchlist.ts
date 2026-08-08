'use client';

import { BY_ID } from './market';
import { readStore, storeActions } from './store';
import { performUndoable } from './undo';

function symOf(id: string): string {
  return BY_ID[id]?.sym ?? id.toUpperCase();
}

/**
 * Add or remove one instrument, reversibly.
 *
 * Removal restores to the *original index*, not the end of the list —
 * "how much of the previous state does undo restore?" is one of the
 * questions a user should never have to wonder about, and a watchlist
 * the user has ordered by hand is ruined by an undo that reorders it.
 */
export function toggleWatchUndoable(id: string) {
  const before = readStore().watchlist;
  const index = before.indexOf(id);
  const adding = index === -1;
  const after = adding ? [...before, id] : before.filter((x) => x !== id);

  performUndoable({
    label: adding ? `Added ${symOf(id)} to watchlist` : `Removed ${symOf(id)} from watchlist`,
    toast: adding ? `${symOf(id)} added to your watchlist.` : `${symOf(id)} removed from your watchlist.`,
    redo: () => storeActions.setWatchlist(after),
    undo: () => storeActions.setWatchlist(before),
  });
}

/**
 * Remove several instruments in one go.
 *
 * One undo entry, not one per instrument: the unit of undo has to match
 * the user's chunk of interaction. Pressing Undo six times to walk back
 * a single "remove selected" click would be its own usability problem.
 */
export function removeManyUndoable(ids: string[]) {
  if (ids.length === 0) return;
  const before = readStore().watchlist;
  const set = new Set(ids);
  const after = before.filter((x) => !set.has(x));
  const names = ids.map(symOf);
  const listed = names.length <= 3 ? names.join(', ') : `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`;

  performUndoable({
    label: `Removed ${names.length} instrument${names.length === 1 ? '' : 's'} from watchlist`,
    toast: `Removed ${listed} from your watchlist.`,
    redo: () => storeActions.setWatchlist(after),
    undo: () => storeActions.setWatchlist(before),
  });
}

/** Reorder is data, not view state, so it goes on the undo stack too. */
export function moveWatchUndoable(id: string, delta: -1 | 1) {
  const before = readStore().watchlist;
  const i = before.indexOf(id);
  const j = i + delta;
  if (i === -1 || j < 0 || j >= before.length) return;
  const after = [...before];
  [after[i], after[j]] = [after[j], after[i]];
  performUndoable({
    label: `Moved ${symOf(id)} ${delta === -1 ? 'up' : 'down'}`,
    toast: `${symOf(id)} moved ${delta === -1 ? 'up' : 'down'} to position ${j + 1}.`,
    redo: () => storeActions.setWatchlist(after),
    undo: () => storeActions.setWatchlist(before),
  });
}

/** Notes are user-authored text: created, edited and deleted, all reversible. */
export function setNoteUndoable(id: string, text: string) {
  const before = readStore().notes[id] ?? '';
  const after = text;
  if (before === after) return;
  const verb = !before ? 'Added' : !after.trim() ? 'Deleted' : 'Updated';
  performUndoable({
    label: `${verb} note on ${symOf(id)}`,
    toast: `${verb} your note on ${symOf(id)}.`,
    redo: () => storeActions.setNote(id, after),
    undo: () => storeActions.setNote(id, before),
  });
}
