'use client';

import { useSyncExternalStore } from 'react';

/* ------------------------------------------------------------------ *
 * Toasts.
 *
 * The app's single feedback channel for "something just happened".
 * Deliberately *not* audio-only and never audio at all: the course
 * accessibility guideline is "don't rely on sound alone", and the
 * cheapest way to comply is to have no sound channel in the first
 * place. Every toast is visible text plus a live-region announcement.
 *
 * Same module-store shape as lib/store.tsx (useSyncExternalStore over a
 * module-level cache) because `eslint-plugin-react-hooks` errors on
 * set-state-in-effect in this repo. Timers are scheduled here, in event
 * handler time, never in an effect.
 * ------------------------------------------------------------------ */

export type ToastTone = 'info' | 'success' | 'error';

export type ToastAction = { label: string; onClick: () => void };

export type Toast = {
  id: number;
  message: string;
  tone: ToastTone;
  /** Optional single action, e.g. Undo. Runs then dismisses the toast. */
  action?: ToastAction;
  /** ms; 0 means "stays until dismissed" (errors never time out). */
  duration: number;
};

const MAX_VISIBLE = 3;

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const timers = new Map<number, ReturnType<typeof setTimeout>>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot() {
  return toasts;
}

const EMPTY: Toast[] = [];
function getServerSnapshot() {
  return EMPTY;
}

function clearTimer(id: number) {
  const t = timers.get(id);
  if (t) {
    clearTimeout(t);
    timers.delete(id);
  }
}

function startTimer(id: number, ms: number) {
  if (ms <= 0) return;
  clearTimer(id);
  timers.set(
    id,
    setTimeout(() => {
      timers.delete(id);
      dismissToast(id);
    }, ms),
  );
}

export function pushToast(input: {
  message: string;
  tone?: ToastTone;
  action?: ToastAction;
  duration?: number;
}): number {
  const tone = input.tone ?? 'info';
  // Errors persist: the user must read and act on them, and a message
  // that vanishes before it is read is the same as no message.
  const duration = input.duration ?? (tone === 'error' ? 0 : 6000);
  const id = nextId++;
  const toast: Toast = { id, message: input.message, tone, action: input.action, duration };
  toasts = [...toasts, toast].slice(-MAX_VISIBLE);
  emit();
  startTimer(id, duration);
  return id;
}

export function dismissToast(id: number) {
  clearTimer(id);
  if (!toasts.some((t) => t.id === id)) return;
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function dismissAllToasts() {
  toasts.forEach((t) => clearTimer(t.id));
  toasts = [];
  emit();
}

/** Hovering or focusing a toast freezes its countdown; leaving restarts it. */
export function pauseToast(id: number) {
  clearTimer(id);
}

export function resumeToast(id: number) {
  const t = toasts.find((x) => x.id === id);
  if (t) startTimer(id, t.duration);
}

export function useToasts(): Toast[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
