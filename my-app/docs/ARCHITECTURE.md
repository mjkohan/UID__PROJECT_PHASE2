# FNT — architecture

Read this before touching the app. It covers what exists, why it is shaped this
way, and the traps that will cost you a debugging cycle if you rediscover them.

**Also read [`UX-CRITERIA.md`](./UX-CRITERIA.md) before changing any UI.** This
app is coursework for a usability module and is graded against a specific list
of criteria. Most of what looks like optional polish here — the undo stack, the
arrow glyph on every price change, the focus ring, the single aggregated bulk
dialog — is a graded requirement with a row in that table. Deleting one is
silent; nothing will fail to build.

Companion docs: [`UNDO.md`](./UNDO.md) for the undo model,
[`TOUR.md`](./TOUR.md) for the product tour.

## What this app is

FNT (Financial News Tracker) is a **demo** markets dashboard: watchlists,
per-symbol detail, news, and an AI analysis panel. **Everything is mock.** There
is no backend, no database, no market data feed, and no model API. All state
lives in `localStorage`. The only network call the app makes is the TradingView
chart `<iframe>` on the symbol page.

Do not add a real data source, auth provider, or model call unless explicitly
asked. "Make X real" is a product decision, not a cleanup.

## Origin

The app was migrated from a single-file prototype at the repo root:

- `../index.html` — the original UI, written for a bespoke template runtime
  ("DC"): `<x-dc>` markup with `sc-if` / `sc-for` tags, `{{ }}` bindings, and a
  `class Component extends DCLogic` block at the bottom of the file.
- `../support.js` — the **generated runtime for that framework** (loads React
  UMD, parses `<x-dc>`, renders bindings). Zero app logic. Not migrated.

Those two files are the design reference, not live code. If a visual detail
looks arbitrary here, it was probably copied verbatim from `index.html`.

## Stack

Next.js 16.3 (App Router, Turbopack), React 19, TypeScript, pnpm.

**Next 16 has breaking changes from older versions.** `node_modules/next/dist/docs/`
has the real docs — read them there rather than trusting memory. Specifically:
`params` is a Promise (`const { id } = await params`), and typed route helpers
`PageProps<'/symbol/[id]'>` / `LayoutProps<'/'>` are globals you do not import.

## Styling: inline styles + CSS variables, not Tailwind

Deliberate choice, to keep the port pixel-faithful to `index.html`. Tailwind is
still in `package.json` and `postcss.config.mjs`, but `globals.css` does **not**
`@import "tailwindcss"`, so **no utility classes are generated** — a `className="flex gap-2"`
you add will silently do nothing.

Styling rules:

- Colors come from CSS custom properties (`--bg`, `--card`, `--text`, `--muted`,
  `--faint`, `--border`, `--border-soft`, `--brand`, `--up`, `--down`, …). Never
  hardcode a hex in a component; the theme and the up/down convention both
  depend on the variables.
- Reusable style objects live in `lib/ui.ts` (`card`, `primaryBtn`, `pillBtn`,
  `segBtn`, `iconBtn`, `input`, `badgeStyle`, `changeStyle`, `tagStyle`, …).
  Check there before writing a new one.
- Hover, focus, motion and media rules can't be inline, so they are CSS in
  `globals.css`: `.fnt-hover`, `.fnt-card`, `.fnt-nav`, `.fnt-icon-btn`,
  `.fnt-input`, `.fnt-fade`, `.fnt-rise`, `.fnt-skeleton`, `.fnt-scrim`,
  `.fnt-spotlight`, `.fnt-skip-link`, `.fnt-sr-only`, `.fnt-tap`, plus the
  global `:focus-visible` ring and the `prefers-reduced-motion` block.
- **`.fnt-rise` animates `transform`.** Do not centre anything with
  `transform: translateX(-50%)` and then put `fnt-rise` on the same element —
  the animation's final frame sets `transform: none` and the centring vanishes.
  Centre on a wrapper (see `components/CommandPalette.tsx`).
- **Don't mix `border` and `borderColor`** in the same style object across
  renders — React warns. Build the full `border: '1px solid …'` string.

## Layout of the code

```
app/
  layout.tsx              root: fonts, metadata, theme boot script, <AppProvider>
  globals.css             theme tokens, keyframes, hover classes, breakpoints
  (auth)/                 no shell — centered card
    layout.tsx
    login/page.tsx        -> <AuthForm mode="login" />
    signup/page.tsx       -> <AuthForm mode="signup" />
  (app)/                  gated + full shell
    layout.tsx            <AuthGate><AppShell>{children}</AppShell></AuthGate>
    page.tsx              overview / home
    markets/page.tsx      tabs + search + card grid
    watchlist/page.tsx    sorts + rows + empty state
    settings/page.tsx     account, theme, up/down convention, notification prefs
    symbol/[id]/
      page.tsx            server: generateStaticParams + generateMetadata, notFound()
      SymbolView.tsx      client: the whole detail UI
    help/page.tsx         searchable help, shortcut table, glossary
    loading.tsx           route skeletons (also markets/, watchlist/, symbol/[id]/)
    error.tsx             in-shell error boundary
  not-found.tsx           unknown URL + notFound() from the symbol page
  global-error.tsx        root layout failed; self-contained, no shell
components/
  AppShell.tsx            tape, sidebar, sticky header, refresh status, account menu,
                          mobile nav, and the mount point for every overlay
  AuthGate.tsx            client-side session gate
  AuthForm.tsx            shared login/signup form
  AssetCard.tsx           markets grid card
  AssetRow.tsx            compact row, variants: 'gainer' | 'mini' | 'row'
  WatchlistRow.tsx        watchlist row: reorder, note editor, select, remove
  NewsRow.tsx             NewsRowCompact (home) + NewsRowFull (symbol page)
  Sparkline.tsx           <polyline> wrapper
  WatchStar.tsx           star toggle
  Change.tsx              a price change: colour + arrow + sign + spoken form
  Breadcrumbs.tsx         trail with aria-current on the last crumb
  Icon.tsx                <Icon name size strokeWidth />, path table
  Dialog.tsx              the one modal primitive
  Toaster.tsx             the app's single live region
  Tour.tsx                product tour overlay (see TOUR.md)
  CommandPalette.tsx      Ctrl+K search over instruments, news and commands
  ShortcutsHelp.tsx       the ? sheet
  ShortcutTable.tsx       shared by the sheet and the help page
  AlertsMenu.tsx          the bell popover
  Term.tsx                inline glossary popover
  GettingStarted.tsx      first-run checklist on the overview
  PageSkeleton.tsx        shared loading placeholder
lib/
  data.ts                 RAW (28 assets), NEWS (16), DESC, INDICES, TAPE_IDS
  market.ts               ASSETS, BY_ID, formatting, stats, volBars, tvUrl, marketOverview
  analysis.ts             deterministic mock AI analysis + simulateFailure
  theme.ts                palettes (dark/light x normal/high), applyTheme,
                          FONT_SCALES, THEME_BOOT_SCRIPT, STORAGE_KEYS
  store.tsx               AppProvider / useApp — the only global state
  undo.ts                 the undo stack (see UNDO.md)
  toast.ts                toast store
  watchlist.ts            every reversible watchlist / note action
  overlay.ts              useOverlay (escape, focus trap, focus restore), useDismissOnOutside
  overlays.ts             which single overlay is open
  shortcuts.ts            SHORTCUTS table + useGlobalShortcuts + paletteActions
  refresh.ts              simulated, cancellable refresh with a determinate progress
  alerts.ts               alerts derived from the watchlist and notification prefs
  tour.ts                 tour steps + runtime
  glossary.ts             the finance terms, in one place
  ui.ts                   shared inline style objects
```

## Determinism is load-bearing

Every "random" value in this app is seeded, on purpose: the same input always
produces the same output on server and client, so nothing hydrates mismatched.

- `lib/market.ts` `lehmer()` — the `16807` generator, seeds the 30-point series
  on each asset (`ASSETS`, computed once at module load).
- `lib/market.ts` `sineRng()` — `Math.sin`-based, used by `volBars()` and
  `marketOverview()`.
- `lib/analysis.ts` `seedOf(id)` — hashes the symbol id so each symbol's
  analysis text is stable across renders and reloads.

**Never introduce `Math.random()`, `Date.now()`, or unguarded `new Date()` into
render.** Locale date formatting is also a mismatch source — the home page date
is gated behind `hydrated` for exactly that reason.

## State: `lib/store.tsx`

One context, `useApp()`, exposing `theme`, `convention`, `watchlist`, `prefs`,
`user`, plus `hydrated` and the mutators.

It is built on **`useSyncExternalStore`**, not `useState` + `useEffect`:

- `getServerSnapshot()` returns `DEFAULTS` — used for SSR and during hydration.
- `getSnapshot()` reads `localStorage` once into a module-level `cache`.
- Mutations go through `update()`, which writes storage and notifies listeners.

Two reasons it is not an effect: it avoids a hydration mismatch (React renders
the server snapshot during hydration, then swaps), and `eslint-plugin-react-hooks`
in this repo **errors** on `set-state-in-effect`. If you "simplify" this into a
`useEffect` that calls `setState`, `pnpm lint` will fail.

`hydrated` is a second `useSyncExternalStore` returning `false` on the server and
`true` on the client. **Gate any UI that depends on persisted state behind it**
(`WatchStar`, watchlist lists, the account name, the home date) or you reintroduce
mismatches.

Storage keys (`lib/theme.ts` `STORAGE_KEYS`): `fnt_theme`, `fnt_conv`,
`fnt_watch`, `fnt_prefs`, `fnt_user`, `fnt_a11y`, `fnt_tour`, `fnt_notes`,
`fnt_ai`, `fnt_recent`, `fnt_checklist`, `fnt_alerts_read`.

A `window.addEventListener('storage')` handler re-reads the cache and re-applies
the theme when another tab writes one of those keys, so two tabs cannot quietly
disagree about the watchlist.

`readStore()` and `storeActions` expose the same state and mutators **outside**
React — undo callbacks need them, because they may run long after the component
that created them unmounted.

## Other module stores

`lib/toast.ts`, `lib/undo.ts`, `lib/overlays.ts`, `lib/refresh.ts` and
`lib/tour.ts` all follow the same shape as `store.tsx`: a module-level value, a
`Set` of listeners, and a `useSyncExternalStore` hook. That is not stylistic —
it is how this repo avoids `setState` in effects, which `pnpm lint` treats as an
error. `components/Tour.tsx` goes one further and writes layout positions
straight onto refs for the same reason.

## Theme

`applyTheme(theme, convention, a11y)` writes the CSS variables onto
`document.documentElement`. The `convention` setting swaps `--up` / `--down`
(`west` = green up, `east` = red up).

There are **four** palettes, not two: `{dark, light} x {normal, high}`. The
high-contrast pair exists because "let the user change the colour scheme" and
"let the user increase the font size" are both graded accessibility criteria and
a dark theme satisfies neither.

`applyTheme` also stamps three data attributes on `<html>` that drive CSS-only
concerns: `data-contrast`, `data-font-scale` and `data-reduce-motion`.

**Font size is `zoom`, not `font-size`.** Everything in this app is sized in px
(it was ported from a fixed-pixel prototype), so changing the root font size
would move nothing. `zoom` scales text *and* hit targets together, which is what
a user with low vision or a tremor actually wants. Browsers that ignore `zoom`
stay at 100% and nothing breaks. See `FONT_SCALES` in `lib/theme.ts` and
`html[data-font-scale]` in `globals.css`.

To avoid a light/dark flash, `THEME_BOOT_SCRIPT` (a **string** in `lib/theme.ts`,
because it must run synchronously) is inlined in `<head>` and applies the stored
theme before first paint. Because that script mutates `<html style>` before React
hydrates, the root element carries **`suppressHydrationWarning`** — do not remove
it, and keep the boot script and `applyTheme` in sync when you change a palette.

`globals.css` `:root` carries the dark palette as the SSR default.

## Responsive

No JavaScript width tracking. The original app kept `window.innerWidth` in state;
this port uses CSS at an **880px** breakpoint:

- `.fnt-desktop-only` — sidebar and ticker tape (`display: flex`, hidden below 880px)
- `.fnt-mobile-only` — bottom nav and compact header brand (hidden above 880px)
- `.fnt-row-spark` — watchlist sparkline, hidden below 520px

Both navs are always in the DOM. Don't reintroduce a width state hook.

## Auth (mock)

- `AuthGate` (in `app/(app)/layout.tsx`) renders a loading placeholder until
  `hydrated`, then `router.replace('/login')` if there is no `user`.
- `AuthForm` accepts any email matching a basic regex and a 6+ character
  password, waits ~600ms to simulate a round trip, then stores
  `{ name, email }` and replaces to `/`.
- `/login` and `/signup` redirect to `/` when a session already exists.
- The submit button is disabled until `hydrated`, because a pre-hydration click
  falls through to a native form GET and reloads the page.
- The header avatar uses `initials(user.name)`; sign-out clears `fnt_user`.

There is no cookie and no middleware. The gate is client-side only — which is
fine here, because there is nothing to protect.

## AI analysis (mock)

`lib/analysis.ts` `analyze(asset, nonce)` returns `{ sentiment, score,
confidence, summary, bull, bear, signals, horizon }`. It is **not** a model call.
Everything is derived from data the app already has — day change, position in the
52-week range, series volatility, category, and how many `NEWS` items name the
symbol — then phrased by seeded picks from template pools.

`nonce` is bumped by the Regenerate button in `components/AiAnalysis.tsx` to
reword the same underlying read behind a ~900ms skeleton. The card always ends
with "Generated from simulated data. Not investment advice." — keep that.

Two deliberate additions:

- **`simulateFailure(id, attempt)`** makes roughly one symbol in six fail on the
  first attempt, seeded so the same symbol fails every time and the recovery
  path can actually be found again. Retrying always succeeds. AAPL is one of the
  failures — that is not a bug, it is the demo. An app that only ever shows the
  happy path has no error recovery to evaluate.
- **Manual override.** The user can overrule the sentiment call per instrument
  (`aiOverride` in the store). FNT's own reading stays visible beside theirs and
  the override is reversible. Automation the user cannot argue with is
  automation that has taken control away.

If asked to make this real, the seam is `analyze()`: swap it for a route handler
that calls a model and keep the `Analysis` shape.

## Commands

```bash
pnpm dev      # http://localhost:3000
pnpm build    # also runs TypeScript; 28 symbol pages prerender via generateStaticParams
pnpm lint     # eslint — react-hooks rules are errors here, not warnings
```

## Verifying in a browser

There is no `chromium-cli` and no Playwright browser download on this machine,
but Chrome and Edge are installed. Drive the app with `playwright-core` in the
scratchpad and launch the installed browser instead of downloading one:

```js
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true });
```

Two traps when scripting it:

- Wait for hydration (`waitUntil: 'load'` plus a short pause) before clicking the
  auth submit button, or the click precedes React and does a native form GET.
- After login the app navigates client-side, so no `load` event fires.
  `waitForURL(..., 'load')` times out — wait for content (`getByText('Market Overview')`)
  instead.

## The UX layer, in one paragraph each

**Undo** (`lib/undo.ts`, `lib/watchlist.ts`) — one app-wide stack of *data*
actions, semantic-level units, session-scoped, depth 20, every entry reversible.
View state is deliberately excluded. Full model in `UNDO.md`; do not add an
undoable action without reading it.

**Toasts** (`lib/toast.ts`, `components/Toaster.tsx`) — the app's only feedback
channel and its only live region. Errors never auto-dismiss; successes time out
in 6s and pause on hover or focus. There is no audio channel anywhere in FNT,
which is the cheapest possible way to satisfy "don't rely on sound alone".

**Overlays** (`lib/overlay.ts`, `lib/overlays.ts`) — `useOverlay` gives every
overlay the same contract: Escape closes it, Tab is trapped inside, focus moves
in on open and returns to the trigger on close. Tour, command palette, shortcut
sheet, dialog and the two header popovers all use it. If you add an overlay, use
it too.

**Keyboard** (`lib/shortcuts.ts`) — `useGlobalShortcuts()` is mounted once by
`AppShell`. The `SHORTCUTS` table is the single source of truth: the handler and
the two places that document it read the same array. Two rules to keep: `/` looks
for `[data-shortcut-search]` on the page before falling back to the palette, and
**no single keypress may be destructive**.

**Tour** (`lib/tour.ts`, `components/Tour.tsx`) — see `TOUR.md`. Bump
`TOUR_VERSION` when steps change materially.

## Known non-issues

- The TradingView iframe renders blank in headless Chrome. It works in a real
  browser; it's an external embed.
- The watchlist page appears to contain ~30 `a[href^="/symbol/"]` links. 24 of
  them are the duplicated ticker-tape items (duplicated so the marquee can loop
  seamlessly at `-50%`).
