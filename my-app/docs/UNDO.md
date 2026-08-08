# Undo in FNT

Undo is why FNT has almost no "Are you sure?" dialogs. The course ordering is
explicit — **eliminate the error condition, else make it reversible, and only
confirm what is genuinely hard to undo** — and a confirmation the user sees often
is a confirmation the user stops reading.

The lecture also makes the point that undo is mysterious unless the system's
model is stated, and gives five questions any design has to answer. Here are
FNT's answers. They are repeated at the top of `lib/undo.ts` so nobody has to
find this file to know them.

### 1. What stream of actions is undone?

One app-wide stream of **data** actions:

- watchlist membership (single and bulk)
- watchlist order
- instrument notes
- AI sentiment overrides
- account details
- resetting settings to defaults

Text typed inside an `<input>` or `<textarea>` keeps the **browser's own**
per-widget undo. That is a separate stream and FNT does not touch it —
`Ctrl+Z` while the caret is in a field is passed straight through
(`lib/shortcuts.ts`, the `isTyping` guard).

### 2. How is the stream divided into units?

Semantic level: **one entry per completed user action**. Removing six
instruments through bulk mode is **one** entry, not six. The unit has to match
the user's chunk of interaction, not the loop the code happens to run — pressing
Undo six times to walk back one click would be its own usability problem.

### 3. Which actions are skipped?

All view state: navigation, sort order, search text, filters, theme, contrast,
font size, scroll and focus.

Those are reversed by re-selecting them, or by the browser Back button — the
symbol page's own Back button (`SymbolView.tsx`) is exactly that reversal made
visible. Sweeping them into the stack would make `Ctrl+Z` unpredictable, which
is the failure mode the five questions exist to prevent.

### 4. How much state is restored?

Everything the action changed, **including position**. A restored watchlist item
returns to its original index, not to the end of the list — see
`toggleWatchUndoable` in `lib/watchlist.ts`, which captures the whole array
before and after rather than the id alone. Callers that can restore focus do so.

### 5. How far back can you go?

`DEPTH` (20) entries, **within the session**. Reloading clears the history: the
underlying data is persisted to `localStorage`, the history is not.

### And: undo is itself reversible

Every `UndoEntry` carries a `redo` — it is a required field, not an optional
one. `Ctrl+Shift+Z`.

---

## Adding an undoable action

Do not call the store mutator directly. Capture before and after, then hand both
to `performUndoable`:

```ts
import { readStore, storeActions } from '@/lib/store';
import { performUndoable } from '@/lib/undo';

export function renameThingUndoable(id: string, name: string) {
  const before = readStore().things[id];
  const after = name;

  performUndoable({
    label: `Renamed ${before} to ${after}`,   // past tense, keeps real casing
    toast: `Renamed to ${after}.`,            // optional; defaults to label
    redo: () => storeActions.setThing(id, after),
    undo: () => storeActions.setThing(id, before),
  });
}
```

`performUndoable` runs `redo()` once to perform the action, pushes the entry, and
raises a toast carrying the Undo button — so the escape hatch is visible at the
moment it is needed, rather than hidden behind a shortcut the user may not know.

Four things to get right:

- **`label` is past tense and keeps real casing.** It is shown verbatim in the
  "Undone: …" toast, and it carries tickers — `nvda` is not what the user is
  looking at on screen.
- **Capture whole collections, not deltas**, when order matters. `before` should
  be enough to reconstruct the exact prior state.
- **One entry per user action.** If your function loops, the loop belongs inside
  a single `redo`.
- **Use `readStore()` and `storeActions`**, not `useApp()`. Undo callbacks run
  outside React, potentially long after the component that created them
  unmounted.

## The toast's Undo button undoes *that* entry

Not "the last one". `performUndoable` closes over its own entry and calls
`undoEntry(entry)`, which finds it wherever it sits in the stack. If the user
does something else during the six seconds the toast is up, the button still
reverses what it says it reverses.

`undoLast()` / `redoLast()` — the keyboard path — do work from the top of the
stack, which is what a user pressing `Ctrl+Z` expects.

## Files

| File | Role |
|---|---|
| `lib/undo.ts` | The stack, `performUndoable`, `undoEntry`, `undoLast`, `redoLast`, `useUndo` |
| `lib/watchlist.ts` | Every watchlist and note action, written in the pattern above |
| `lib/toast.ts` + `components/Toaster.tsx` | The Undo button's home |
| `lib/shortcuts.ts` | `Ctrl+Z` / `Ctrl+Shift+Z`, and the text-field guard |
