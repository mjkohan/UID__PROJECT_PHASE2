# The product tour

A guided walk through the **real** app, not a slideshow of screenshots. Each
step routes the user to the page it talks about, highlights a live element, and
explains it in one sentence.

It is a wizard, which means the system is driving the dialogue. That is a real
cost in user freedom, and it is only justified because this is a rare, one-off
task. The price is paid back by the two controls a wizard must have and this one
always shows: **Back** on every step, and **Skip tour** on every step.

## Files

| File | Role |
|---|---|
| `lib/tour.ts` | The step table (`TOUR_STEPS`) and the runtime store (`startTour`, `goToStep`, `closeTour`, `useTourRuntime`) |
| `components/Tour.tsx` | Rendering: spotlight, step card, keyboard handling, first-run auto-start |
| `lib/store.tsx` | Persists `tour: { seen, version }` and exports `TOUR_VERSION` |

## Steps

| # | id | Route | Anchor (`data-tour`) |
|---|---|---|---|
| 1 | `welcome` | `/` | — (centred) |
| 2 | `nav` | `/` | `nav` |
| 3 | `tape` | `/` | `tape` |
| 4 | `refresh` | `/` | `refresh` |
| 5 | `search` | `/markets` | `search` |
| 6 | `star` | `/markets` | `star` |
| 7 | `watchlist` | `/markets` | `nav-watchlist` |
| 8 | `palette` | `/watchlist` | `palette` |
| 9 | `settings` | `/watchlist` | `nav-settings` |

## The anchor contract

An anchor is a `data-tour="<id>"` attribute on a real element. **The element owns
the attribute; the step table only references it.** `Tour.tsx` finds it with
`document.querySelector`, so:

- The id must be **unique in the DOM at that moment**. The sidebar nav carries
  `data-tour="nav-*"`; the mobile bottom bar deliberately does not, because it
  renders the same four links and would win the query on a narrow viewport
  (`AppShell.tsx`, `navLink`).
- The element must be **visible on that route**. If it is not found, the tour
  retries for about 40 frames (the route change is async) and then falls back to
  a centred card with no highlight.

Current anchors, all in `components/`:

`nav`, `nav-overview`, `nav-markets`, `nav-watchlist`, `nav-settings`, `nav-help`,
`tape`, `refresh`, `palette`, `theme`, `account` (`AppShell.tsx`) ·
`search` (`app/(app)/markets/page.tsx`) · `star` (`SymbolView.tsx`) ·
`analysis` (`AiAnalysis.tsx`).

## Adding or reordering a step

1. Put a `data-tour="…"` on the element if it has none.
2. Add an entry to `TOUR_STEPS` in `lib/tour.ts`, in the order the user should
   meet it. Keep steps for the same route adjacent — every route change is a
   navigation the user watches happen.
3. Keep `body` to one or two sentences. This is a wizard: the user cannot do
   anything else while reading it.
4. If the change is material — a step added, removed, or pointing somewhere
   new — bump `TOUR_VERSION` in `lib/store.tsx`. Anyone whose stored
   `tour.version` is lower is offered the tour again on their next visit.

No step count is hard-coded anywhere; the "Step N of M" counter and the progress
bar both read `TOUR_LENGTH`.

## Behaviour

- **First run.** `Tour.tsx` auto-starts once per page load for a signed-in user
  whose `tour.seen` is false or whose `tour.version` is below `TOUR_VERSION`. A
  module-level `autoStartChecked` flag makes sure a re-render can never restart
  it under the user.
- **Dismissal is recorded and reversible.** Skipping or finishing writes
  `{ seen: true, version: TOUR_VERSION }`. Because the system started this
  dialogue, the user is told where to get it back — step 1 says so, and there
  are three routes back: Settings → Help and guidance, the Help page, and the
  account menu.
- **Keyboard.** `←`/`→` move, `Esc` skips, Tab is trapped in the card, focus
  returns to whatever was focused before.
- **Positioning** is written straight onto refs (`place()` in `Tour.tsx`), not
  into React state — measuring in an effect and calling `setState` is both a
  double render and a lint error in this repo, and the card has to track scroll
  and resize.
- **Reduced motion** is handled globally by `app/globals.css`; the spotlight
  transition is switched off along with everything else.

## Resetting it while developing

```js
// devtools console
localStorage.removeItem('fnt_tour'); location.reload();
```

Or from the app: Settings → Help and guidance → **Restart the product tour**.

## Known limitation

The tour is not resumable. Skipping at step 6 and restarting begins at step 1
again — `startTour(index)` accepts an index, but nothing stores one.
