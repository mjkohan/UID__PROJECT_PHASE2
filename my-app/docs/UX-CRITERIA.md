# FNT — usability and UX criteria, and where each one lives in the code

This is the map from the course material to the running app. It exists for two
reasons: so a future agent can change the UI without silently deleting a graded
criterion, and so the Phase 4 evaluation report can cite a file and a line
rather than a claim.

**Rule for anyone editing the app: if you change something listed here, update
the row.** A row whose `file:line` no longer matches is worse than no row.

Line numbers drift. Treat them as a starting point and search for the named
symbol if they miss.

---

## 1. Nielsen's ten heuristics (Session 24)

| # | Heuristic | What FNT does | Where |
|---|---|---|---|
| 1 | **Visibility of system status** | "Updated HH:MM" in the header; refresh runs a determinate progress bar with a live percentage; every action answers with a toast; route changes show a skeleton; the alert badge shows a real unread count; active nav item is marked; sort and filter state is stated in words | `components/AppShell.tsx` `RefreshStatus`, `lib/refresh.ts`, `components/Toaster.tsx`, `app/(app)/*/loading.tsx`, `components/AlertsMenu.tsx` |
| 2 | **Match between system and the real world** | Finance terms as users say them, defined in one place and surfaced inline; "instrument", "watchlist", "ticker" used consistently; the up/down colour convention can follow either the Western or East Asian one | `lib/glossary.ts`, `components/Term.tsx`, `app/(app)/settings/page.tsx` "Market preferences" |
| 3 | **User control and freedom** | Undo on every data change, with a Redo; Cancel on every dialog and editor; Escape closes every overlay; the refresh has a Cancel; the tour has Back and Skip on every step; the symbol page has a Back button | `lib/undo.ts`, `components/Dialog.tsx`, `lib/overlay.ts` `useOverlay`, `components/Tour.tsx` |
| 4 | **Consistency and standards** | One shared style vocabulary (`lib/ui.ts`) and one icon set; one word per concept; one overlay behaviour for tour, palette, dialog and popovers; the shortcut list is generated from the same table the handler uses | `lib/ui.ts`, `components/Icon.tsx`, `lib/overlay.ts`, `lib/shortcuts.ts` + `components/ShortcutTable.tsx` |
| 5 | **Error prevention** | Reorder buttons disable at the ends of the list; "Remove selected" disables with nothing selected; the submit button is disabled before hydration; validation runs on blur, before submit; no destructive action is on a single key; the destructive button is styled and placed apart from the primary one | `components/WatchlistRow.tsx`, `app/(app)/watchlist/page.tsx`, `components/AuthForm.tsx` `blurField`, `lib/shortcuts.ts`, `lib/ui.ts` `dangerBtn` |
| 6 | **Recognition rather than recall** | Command bar lists instruments, headlines and commands rather than expecting a remembered URL; recent searches are offered back; active filters are visible chips; jargon carries an inline definition; the getting-started checklist states the next action | `components/CommandPalette.tsx`, `app/(app)/markets/page.tsx`, `components/Term.tsx`, `components/GettingStarted.tsx` |
| 7 | **Flexibility and efficiency of use** | A full accelerator layer that a novice never has to meet: `Ctrl+K`, `/`, `g`-prefixed navigation, `t`, `Ctrl+Z`, `?`. Bulk selection turns N removals into one | `lib/shortcuts.ts`, `app/(app)/watchlist/page.tsx` |
| 8 | **Aesthetic and minimalist design** | Advanced material is behind progressive disclosure — "How is this worked out?", the note editor, the glossary popovers, bulk mode — so the dense list stays dense with data rather than chrome | `components/AiAnalysis.tsx` `showMethod`, `components/WatchlistRow.tsx` `editing`, `app/(app)/watchlist/page.tsx` `selecting` |
| 9 | **Help users recognise, diagnose and recover from errors** | Every message names the thing, quotes the input, says what is unaffected, and offers the next step. No codes, and none of "fatal", "illegal", "abort", "invalid" | `components/AuthForm.tsx` `validate`, `components/AiAnalysis.tsx` failure branch, `app/(app)/error.tsx`, `app/not-found.tsx` |
| 10 | **Help and documentation** | A searchable help page, task-shaped ("How do I…"), numbered steps, a glossary, the shortcut table, and a tour launcher — short enough to read in one sitting | `app/(app)/help/page.tsx` |

## 2. Andy Budd's four web heuristics (Session 24)

| Heuristic | What FNT does | Where |
|---|---|---|
| **Clarity** | Plain copy, no internal jargon; every icon button carries a text label or an `aria-label`; the sidebar states what the product is and that the data is simulated | `components/AppShell.tsx`, `components/Icon.tsx` (all icons `aria-hidden`, labels on the control) |
| **Minimise complexity and cognitive load** | Four flat categories rather than a nested menu; progressive disclosure for advanced controls; size, colour, alignment and proximity used to rank the dense grid | `app/(app)/markets/page.tsx`, `components/AssetCard.tsx` |
| **Provide context** | Site name and purpose on every screen; the current section marked with `aria-current`; breadcrumbs on Markets, Watchlist, Settings, Help and symbol pages; "Step 3 of 9" in the tour; skeletons and progress bars to cut the *perception* of latency | `components/Breadcrumbs.tsx`, `components/AppShell.tsx` `navLink`, `components/Tour.tsx`, `components/PageSkeleton.tsx` |
| **Pleasurable and positive experience** | A finishable getting-started list with visible progress and easily attainable goals; friendly, non-blaming copy throughout | `components/GettingStarted.tsx` |

## 3. Shneiderman's eight golden rules (Session 24)

| Rule | Where |
|---|---|
| Strive for consistency | `lib/ui.ts`, `lib/overlay.ts` |
| Seek universal usability | `app/(app)/settings/page.tsx` "Reading and motion"; novice path (tour, checklist, help) and expert path (shortcuts, palette, bulk mode) in the same interface |
| Offer informative feedback | `lib/toast.ts`, `components/Toaster.tsx` |
| Design dialogs to yield closure | Every flow ends with an explicit statement: the tour's Finish, the bulk removal's summary toast, "Account details saved", "Prices refreshed" |
| Prevent errors | see Nielsen 5 above |
| Permit easy reversal of actions | `lib/undo.ts` |
| Keep users in control | Cancel on the refresh, manual override of the AI call, editable account, no forced modes |
| Reduce short-term memory load | Filter chips, recent searches, inline glossary, notes attached to the instrument rather than held in the user's head |

## 4. Efficiency (Sessions 12–14)

| Concept | What FNT does | Where |
|---|---|---|
| **Fitts's law — target size** | Icon buttons and nav items carry `.fnt-tap` (44px minimum); the watchlist star went from 30px to 36px; the whole-page zoom setting scales targets along with text | `app/globals.css` `.fnt-tap`, `lib/ui.ts` `starStyle`, `lib/theme.ts` `FONT_SCALES` |
| **Fitts's law — distance, screen edges** | Sidebar and header are sticky and flush to the edge; controls that are used together sit together (sort pills next to Select next to Add; the row's move/note/remove buttons in one cluster) | `components/AppShell.tsx`, `components/WatchlistRow.tsx` |
| **Steering law — avoid tunnels** | No cascading or hover-opened submenus anywhere. Categories are four flat tabs; the account and alerts menus open on click and are one level deep | `app/(app)/markets/page.tsx`, `components/AppShell.tsx` `AccountMenu`, `components/AlertsMenu.tsx` |
| **Hick–Hyman — cost of choice** | Choice points are kept small: four categories, four sorts, three sentiment options, four font sizes. The palette caps results at 12 | `app/(app)/markets/page.tsx`, `components/CommandPalette.tsx` `LIMIT` |
| **Keyboard shortcuts / accelerators** | Six memorable bindings, all documented; dangerous commands deliberately excluded | `lib/shortcuts.ts` `SHORTCUTS` |
| **Command aggregates** | One "Remove selected" replaces N removals, and lands as ONE undo entry | `lib/watchlist.ts` `removeManyUndoable` |
| **Aggregating questions** | The bulk dialog is a single dialog listing every affected instrument, with Select all / Deselect all — never one prompt per item | `app/(app)/watchlist/page.tsx`, `components/Dialog.tsx` header comment |
| **Defaults and history (pending delete)** | Account fields select their contents on focus so a heavy user replaces by typing; recent searches are stored and offered back | `app/(app)/settings/page.tsx` `onFocus={(e) => e.currentTarget.select()}`, `lib/store.tsx` `pushRecent`, `components/CommandPalette.tsx` |
| **Anticipation** | The command bar puts search, navigation and the common commands within reach from every screen, so no task begins with a journey | `components/CommandPalette.tsx`, `lib/shortcuts.ts` `paletteActions` |
| **Speed/accuracy trade-off** | Frequent, low-stakes actions are one click and reversible (star, sort, theme). The one bulk destructive action is deliberately slowed by a dialog | `components/WatchStar.tsx` vs `app/(app)/watchlist/page.tsx` |

## 5. Accessibility (Session 15) and inclusiveness (Session 20)

| Guideline | What FNT does | Where |
|---|---|---|
| **Support keyboard access** | Every action is reachable and operable from the keyboard. Skip link, visible `:focus-visible` ring on everything, logical tab order, focus trapped in modals, focus returned to the trigger on close, Escape everywhere, arrow keys in the tour and palette | `app/globals.css` `:focus-visible` / `.fnt-skip-link`, `lib/overlay.ts`, `components/AppShell.tsx` |
| **Don't rely on sound alone** | FNT has no audio channel at all. Every alert and every confirmation is visible text plus a polite live-region announcement | `lib/toast.ts` header comment, `components/Toaster.tsx` |
| **User control over colours** | Dark/light plus a genuine high-contrast pair of palettes, tuned so muted/faint text clears 4.5:1 | `lib/theme.ts` `PALETTES` |
| **User control over font size** | Four whole-page scales that grow text *and* controls together | `lib/theme.ts` `FONT_SCALES`, `app/globals.css` `html[data-font-scale]` |
| **Never colour alone** | Every price change carries an arrow glyph, an explicit sign, and a spoken form. Applied through one shared component so it cannot be forgotten in one place | `components/Change.tsx`, `lib/market.ts` `changeText` / `changeAria` |
| **Equitable use (universal design)** | One interface for everyone, adjusted in Settings — not a separate "accessible mode" that would single anyone out, and nothing is removed for the ordinary user to achieve it | `app/(app)/settings/page.tsx` "Reading and motion" copy |
| **Situational impairment** | Reduced-motion support (system-following plus a user override), large-target mode, responsive layout down to 520px, no time limits on anything except a toast that pauses on hover and focus | `app/globals.css` `prefers-reduced-motion` and `html[data-reduce-motion]`, `lib/toast.ts` `pauseToast` |
| **Screen-reader support** | Landmarks (`nav` with labels, `main`, `aside`, `header`), `aria-current`, `role="switch"` with a spoken on/off, `aria-pressed` on toggles, `aria-live` on counts and status, `aria-invalid` + `aria-describedby` on fields, `role="alert"` on failures, decorative SVG hidden, the duplicated tape copy hidden | throughout; see `components/AppShell.tsx` `Tape` for the duplicate-link case |

**Not implemented, stated honestly:** no captions work (there is no video), no Braille-specific handling beyond standard screen-reader semantics, and no speech input. The app has not been tested with a real screen-reader user — only spot-checked.

## 6. Errors and human error (Session 16)

| Concept | What FNT does | Where |
|---|---|---|
| **Capture slips** (shared prefixes) | The two removal paths are deliberately different shapes: single removal is a row button that is instantly undoable; bulk removal requires entering Select mode first. Neither is a prefix of the other | `components/WatchlistRow.tsx`, `app/(app)/watchlist/page.tsx` |
| **Description slips** (similar controls) | The destructive control is visually distinct (`dangerBtn`) and physically separated from the primary action | `lib/ui.ts` `dangerBtn`, dialog footer ordering |
| **Lapses** (forgetting where you are) | Procedures are short; every one ends with an explicit closure message; the tour shows step N of M so nobody loses the thread | `components/Tour.tsx`, toast confirmations |
| **Mode errors** | Modes are few, visible and reversible: Select mode changes the row layout and shows a labelled bar with "Done selecting"; the sort mode states itself in a sentence; the current theme, contrast and convention are all stated in words | `app/(app)/watchlist/page.tsx`, `app/(app)/settings/page.tsx` |
| **Disable illegal commands** | Reorder ends, empty selection, pre-hydration submit | see Nielsen 5 |
| **Select rather than type** | Categories, sorts, sentiment, font size, motion and theme are all pickers; free text is only used where the user is authoring (search, notes, account) | throughout |
| **Protect the user's work** | Everything persists to `localStorage` on change, and a second tab is kept in step | `lib/store.tsx` `persist`, `storage` listener |
| **Confirmation is a last resort** | Exactly one confirmation dialog exists in the whole app, for bulk removal, and even that path is still undoable afterwards. Everything else relies on reversibility | `app/(app)/watchlist/page.tsx`, `components/Dialog.tsx` header comment |
| **Error message rules** | Precise · restates the input · plain language · suggests a fix · polite | `components/AuthForm.tsx` `validate` |

## 7. User control, freedom and undo (Session 17)

| Concept | What FNT does | Where |
|---|---|---|
| **Clearly marked exit** | Cancel on every dialog and editor, Escape on every overlay, Cancel on the refresh, Skip on every tour step | `lib/overlay.ts`, `components/Dialog.tsx`, `components/AppShell.tsx` `RefreshStatus` |
| **Wizard done properly** | The tour is a wizard and has both of the required controls, Back and Cancel, on every step | `components/Tour.tsx` |
| **Centre stage** | The main workspaces (Markets grid, Watchlist) put the objects on screen and hand the user tools, rather than driving them through steps | `app/(app)/markets/page.tsx`, `app/(app)/watchlist/page.tsx` |
| **Manual override of automation** | The AI sentiment call can be overruled per instrument, FNT's own reading stays visible beside it, and the override is reversible | `components/AiAnalysis.tsx`, `lib/store.tsx` `aiOverride` |
| **"Never ask me again" must be findable again** | Skipping the tour records the decision and the copy says where to get it back; Settings and Help both restart it; the account menu offers it too | `lib/tour.ts` step 1 body, `app/(app)/settings/page.tsx` "Help and guidance" |
| **CRUD on user data** | Watchlist (create/read/update order/delete), notes (all four), account details (read/update), AI overrides (create/read/update/delete), recent searches (read/delete) | `lib/watchlist.ts`, `app/(app)/settings/page.tsx` `AccountSection` |
| **No arbitrary limits on user-authored text** | Notes have no length cap and no character restriction | `components/WatchlistRow.tsx` textarea, `lib/store.tsx` `setNote` |
| **The five undo questions** | Answered explicitly in the code and in `UNDO.md` | `lib/undo.ts` header comment, `docs/UNDO.md` |
| **Undo is itself reversible** | Every entry carries a `redo`; `Ctrl+Shift+Z` | `lib/undo.ts` `UndoEntry` |
| **Reversal for view state is separate** | Navigation is reversed by the browser Back button and the symbol page's own Back; sort and filter by re-selecting. Deliberately not on the undo stack | `app/(app)/symbol/[id]/SymbolView.tsx`, `lib/undo.ts` question 3 |

## 8. Conceptual and concrete design (Sessions 19–20)

| Item | FNT's answer |
|---|---|
| **Interface metaphor** | The **watchlist** — a personal list of things you are keeping an eye on — supported by the **tape**, the **feed** and the **alert**. All four are borrowed from the finance domain itself, so the structure is already familiar to the intended user and extends naturally (a watched item can gain a note, an alert, an outlook). |
| **Interaction types present** | *Instructing* — search, filters, refresh, add. *Manipulating* — reordering the watchlist, expanding a note, zooming the chart. *Exploring* — browsing categories, drilling from a headline into a symbol. *Responding* — the alert bell surfacing watchlist movements unprompted. *Conversing* — only weakly, in the guided tour dialogue; FNT has no chatbot. |
| **Interface type** | Responsive web GUI, pointer and keyboard, one layout that reflows at 880px and 520px. Candidate alternative considered and not built: a notification-first mobile app. |
| **Task allocation** | FNT computes: ranking, sentiment, statistics, alert selection. The user decides: what to follow, in what order, what it means (override), what to be told about. Neither extreme — it is not a passive table, and it does not act on its own. |
| **Cross-cultural design** | The up/down colour convention is a first-class setting rather than a hard-coded assumption. The interface is English and LTR only — a real limitation, recorded rather than hidden. |

## 9. The criteria the assignment names

### Usability

| Criterion | What supports it in FNT | Suggested measure |
|---|---|---|
| **Learnability** | Tour on first run, getting-started checklist, task-shaped help, empty states that name the next action, inline glossary | Tasks completed unaided, first attempt, with no explanation given |
| **Memorability** | Stable control positions, one word per concept, `aria-current` and breadcrumbs for orientation, shortcuts that map to their command | Repeat the same tasks after 2–3 days with no reminder |
| **Efficiency** | Command bar, keyboard layer, bulk actions, defaults and recent searches, large targets, flat menus | Seconds and clicks per task, start to finish |
| **Error control** | Undo everywhere, one confirmation only, disabled illegal commands, blur validation, constructive messages, a reproducible failure path to recover from | Errors per task, and whether the user recovered without help |
| **Visibility** | Last-updated time, progress with percentage, toasts, live regions, visible filter and sort state, honest alert count | Can the user say what the system just did, and what state it is in? |
| **Accessibility** | Section 5 above | Keyboard-only run; high contrast + largest text run |

### User experience

| Criterion | What is meant to move it |
|---|---|
| **Satisfaction** | Undo removes the fear of clicking; every action answers; nothing is a dead end |
| **Boredom** | Live tape, discovery through the command bar and category browsing, a finishable checklist |
| **Fatigue** | Short procedures, no repeated prompts, one aggregated dialog instead of N, reduced-motion and text-size controls, no time pressure |
| **Adventurousness** | The interface is safe to poke at: everything is reversible, Escape always gets out, and the tour explicitly invites exploration |

### A reproducible task set for the study

Five tasks that exercise the criteria above and can be timed and click-counted:

1. Sign in and find **NVIDIA**.
2. Add **three** instruments to the watchlist, then put **Gold** at the top of it.
3. Remove **two** instruments in a single action, then undo it.
4. Write a note on one instrument, then change it.
5. Make the text as large as it goes and turn on high contrast, then set it back.

Task 3 is the error-control probe, task 5 the accessibility probe, tasks 1–2 the
efficiency probes. Task 4 tests whether the user can find an editing affordance
unaided, which is the learnability probe.

---

## Known gaps

Recorded here so the report can be accurate rather than flattering.

- **No usage instrumentation.** Task times and click counts must be collected by
  hand or by screen recording; the app logs nothing.
- **English, LTR only.** No `dir="rtl"`, no localisation.
- **No real screen-reader testing.** Semantics were built to spec and spot-checked.
- **Contrast ratios were reasoned, not instrument-measured.** Worth verifying with a
  contrast checker before claiming WCAG conformance in the report.
- **The tour is not resumable.** Skipping mid-way and restarting begins at step 1.
- **Undo is session-scoped.** Reloading the page clears the history; the data
  survives, the ability to walk it back does not.
