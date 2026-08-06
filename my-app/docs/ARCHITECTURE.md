# FNT — architecture

Read this before touching the app. It covers what exists, why it is shaped this
way, and the traps that will cost you a debugging cycle if you rediscover them.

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
- Hover states can't be inline, so they are CSS classes in `globals.css`:
  `.fnt-hover`, `.fnt-card`, `.fnt-nav`, `.fnt-icon-btn`, `.fnt-input`,
  `.fnt-fade`, `.fnt-skeleton`.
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
components/
  AppShell.tsx            ticker tape, sidebar, sticky header, account menu, mobile nav
  AuthGate.tsx            client-side session gate
  AuthForm.tsx            shared login/signup form
  AssetCard.tsx           markets grid card
  AssetRow.tsx            compact row, variants: 'gainer' | 'mini' | 'row'
  NewsRow.tsx             NewsRowCompact (home) + NewsRowFull (symbol page)
  Sparkline.tsx           <polyline> wrapper
  WatchStar.tsx           star toggle
  Icon.tsx                <Icon name size strokeWidth />, 18-path table
lib/
  data.ts                 RAW (28 assets), NEWS (16), DESC, INDICES, TAPE_IDS
  market.ts               ASSETS, BY_ID, formatting, stats, volBars, tvUrl, marketOverview
  analysis.ts             deterministic mock AI analysis
  theme.ts                palettes, applyTheme, THEME_BOOT_SCRIPT, STORAGE_KEYS
  store.tsx               AppProvider / useApp — the only global state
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
`fnt_watch`, `fnt_prefs`, `fnt_user`.

## Theme

`applyTheme(theme, convention)` writes the CSS variables onto
`document.documentElement`. The `convention` setting swaps `--up` / `--down`
(`west` = green up, `east` = red up).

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

## Known non-issues

- The TradingView iframe renders blank in headless Chrome. It works in a real
  browser; it's an external embed.
- The watchlist page appears to contain ~30 `a[href^="/symbol/"]` links. 24 of
  them are the duplicated ticker-tape items (duplicated so the marquee can loop
  seamlessly at `-50%`).
