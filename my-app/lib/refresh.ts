'use client';

import { useSyncExternalStore } from 'react';
import { pushToast } from './toast';

/* ------------------------------------------------------------------ *
 * Simulated data refresh.
 *
 * There is no feed to refresh — the point is the status, not the bytes.
 * "When was this last updated?" is the first question anyone asks of a
 * price screen, and an app that never answers it is asking to be
 * trusted blindly.
 *
 * The refresh is slow on purpose (~1.2s) so it has a visible progress
 * bar, and it is cancellable, because an operation long enough to need
 * a progress bar is long enough to need a veto.
 * ------------------------------------------------------------------ */

export type RefreshState = {
  lastUpdated: number | null;
  running: boolean;
  /** 0–1, determinate: an unknown-length bar tells the user nothing. */
  progress: number;
};

const DURATION = 1200;
const TICK = 60;

let state: RefreshState = { lastUpdated: null, running: false, progress: 0 };
const SERVER: RefreshState = { lastUpdated: null, running: false, progress: 0 };
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let startedAt = 0;

function set(next: Partial<RefreshState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

export function markLoaded() {
  if (state.lastUpdated === null) set({ lastUpdated: Date.now() });
}

export function startRefresh() {
  if (state.running) return;
  startedAt = Date.now();
  set({ running: true, progress: 0 });
  timer = setInterval(() => {
    const p = Math.min(1, (Date.now() - startedAt) / DURATION);
    if (p >= 1) {
      stopTimer();
      set({ running: false, progress: 1, lastUpdated: Date.now() });
      pushToast({ message: 'Prices refreshed.', tone: 'success', duration: 3500 });
    } else {
      set({ progress: p });
    }
  }, TICK);
}

export function cancelRefresh() {
  if (!state.running) return;
  stopTimer();
  set({ running: false, progress: 0 });
  pushToast({ message: 'Refresh cancelled. Prices are unchanged.', tone: 'info', duration: 4000 });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useRefresh(): RefreshState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER,
  );
}

export function formatClock(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}
