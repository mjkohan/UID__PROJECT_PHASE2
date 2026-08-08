'use client';

import { useSyncExternalStore } from 'react';

/* ------------------------------------------------------------------ *
 * Product tour.
 *
 * A wizard: the system drives the dialogue, one step per screen. That
 * is a deliberate restriction of user freedom, justified only because
 * this is a rare, one-off, complex-to-explain task — and it is bought
 * back with the two controls a wizard must have: a Back button to
 * recover from a wrong step, and a Cancel (Skip) that is visible on
 * every single step, never buried.
 *
 * The tour walks the *real* app rather than screenshots, so what the
 * user learns transfers directly. Each step names the element it points
 * at through a `data-tour` attribute; the element owns the attribute,
 * this table only references it.
 * ------------------------------------------------------------------ */

export type TourStep = {
  id: string;
  /** Value of the `data-tour` attribute on the element to highlight. */
  anchor: string | null;
  /** Route the app must be on for this step. */
  route: string;
  title: string;
  body: string;
};

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    anchor: null,
    route: '/',
    title: 'Welcome to FNT',
    body: 'A two-minute look around. Use Next and Back to move, or Skip tour to leave at any point — you can restart it later from Help.',
  },
  {
    id: 'nav',
    anchor: 'nav',
    route: '/',
    title: 'Four places, always here',
    body: 'Overview, Markets, Watchlist and Settings. The current page is marked, so you always know where you are.',
  },
  {
    id: 'tape',
    anchor: 'tape',
    route: '/',
    title: 'The live tape',
    body: 'Prices scroll along the top. Hover or focus it to pause the scroll, then click any symbol to open it.',
  },
  {
    id: 'refresh',
    anchor: 'refresh',
    route: '/',
    title: 'When was this updated?',
    body: 'The header shows the time of the last refresh and lets you fetch again. A refresh in progress can always be cancelled.',
  },
  {
    id: 'search',
    anchor: 'search',
    route: '/markets',
    title: 'Find an instrument',
    body: 'Search by name or ticker, or filter by category. Press / from anywhere to jump straight into the search box.',
  },
  {
    id: 'star',
    anchor: 'star',
    route: '/markets',
    title: 'Star what you follow',
    body: 'The star adds an instrument to your watchlist. Removed something by accident? Every change offers Undo.',
  },
  {
    id: 'watchlist',
    anchor: 'nav-watchlist',
    route: '/markets',
    title: 'Your watchlist',
    body: 'Everything you star lands here. You can reorder it, add a private note to any instrument, and remove several at once.',
  },
  {
    id: 'palette',
    anchor: 'palette',
    route: '/watchlist',
    title: 'Jump anywhere',
    body: 'The command bar searches instruments, news and actions. Ctrl+K opens it; press ? to see every keyboard shortcut.',
  },
  {
    id: 'settings',
    anchor: 'nav-settings',
    route: '/watchlist',
    title: 'Make it yours',
    body: 'Settings holds the theme, text size, high-contrast mode, whether red means up or down, and this tour if you want it again.',
  },
];

export const TOUR_LENGTH = TOUR_STEPS.length;

/* ---------------- controller ---------------- */

type TourRuntime = { open: boolean; index: number };

let runtime: TourRuntime = { open: false, index: 0 };
const SERVER: TourRuntime = { open: false, index: 0 };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function startTour(index = 0) {
  runtime = { open: true, index: Math.max(0, Math.min(index, TOUR_LENGTH - 1)) };
  emit();
}

export function closeTour() {
  if (!runtime.open) return;
  runtime = { ...runtime, open: false };
  emit();
}

export function goToStep(index: number) {
  if (index < 0 || index >= TOUR_LENGTH) return;
  runtime = { open: true, index };
  emit();
}

export function useTourRuntime(): TourRuntime {
  return useSyncExternalStore(
    subscribe,
    () => runtime,
    () => SERVER,
  );
}
