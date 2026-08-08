'use client';

import { RefObject, useEffect } from 'react';

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

function focusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

/**
 * Shared behaviour for every overlay in the app: tour, command palette,
 * shortcut sheet, confirmation dialog, popovers.
 *
 * - Escape always closes it. "Every dialog must have a clearly marked
 *   exit" is the user-control rule, and Escape is the keyboard half of
 *   that exit; the visible Cancel button is the other half.
 * - Tab is trapped inside, so keyboard users cannot fall out of a modal
 *   into a page they cannot see.
 * - Focus moves in on open and returns to the trigger on close, so the
 *   user does not lose their place — the same reason undo restores the
 *   position of what it restores.
 */
export function useOverlay(
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  onClose: () => void,
  opts: { trap?: boolean; initialFocus?: RefObject<HTMLElement | null> } = {},
) {
  const trap = opts.trap !== false;
  const initialFocus = opts.initialFocus;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;

    const target = initialFocus?.current ?? (ref.current ? focusable(ref.current)[0] ?? ref.current : null);
    target?.focus?.();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (!trap || e.key !== 'Tab' || !ref.current) return;
      const items = focusable(ref.current);
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !ref.current.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      previous?.focus?.();
    };
  }, [open, ref, onClose, trap, initialFocus]);
}

/** Close a popover when the pointer goes down outside of it. */
export function useDismissOnOutside(open: boolean, ref: RefObject<HTMLElement | null>, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open, ref, onClose]);
}
