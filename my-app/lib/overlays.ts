'use client';

import { useSyncExternalStore } from 'react';

/** The one overlay allowed on screen at a time. */
export type OverlayName = 'palette' | 'shortcuts' | null;

let active: OverlayName = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function openOverlay(name: Exclude<OverlayName, null>) {
  if (active === name) return;
  active = name;
  emit();
}

export function closeOverlay() {
  if (active === null) return;
  active = null;
  emit();
}

export function toggleOverlay(name: Exclude<OverlayName, null>) {
  active = active === name ? null : name;
  emit();
}

export function useOverlayName(): OverlayName {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => active,
    () => null,
  );
}
