<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# FNT

Read `docs/ARCHITECTURE.md` before changing anything in this app. It covers the
mock-everything constraint, the inline-style/CSS-variable approach (Tailwind is
installed but generates nothing), the seeded-determinism rules that keep
hydration clean, and the `useSyncExternalStore` state layer that `pnpm lint`
enforces. It will save you a debugging cycle.

Then read `docs/UX-CRITERIA.md` before changing any UI. **This app is graded
against a fixed list of usability criteria, and that file maps every one of them
to the code that implements it.** Removing the undo on an action, the arrow glyph
on a price change, the focus ring, the `aria-current` on the active nav item, or
the single aggregated bulk dialog will build cleanly, pass lint, look fine — and
lose marks. If you change something the table names, update its row.

`docs/UNDO.md` and `docs/TOUR.md` cover the two subsystems most likely to be
broken by accident.
