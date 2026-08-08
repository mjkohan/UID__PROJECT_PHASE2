'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { openOverlay, toggleOverlay } from './overlays';
import { useApp } from './store';
import { pushToast } from './toast';
import { startTour } from './tour';
import { redoLast, undoLast } from './undo';

/* ------------------------------------------------------------------ *
 * Keyboard layer.
 *
 * Accelerators are the standard answer to "flexible and efficient for
 * the expert without getting in the novice's way": invisible until you
 * look for them, and every one of them is listed in the ? sheet and on
 * the help page, so nothing here is folklore.
 *
 * Two rules the course is explicit about, and this table obeys:
 *  - Shortcuts must be easy to associate with their command in memory,
 *    hence g-then-h/m/w/s for "go to", / for search, ? for help.
 *  - Dangerous commands must NOT be easy to invoke. There is no
 *    single-key delete, sign-out or clear here, on purpose.
 *
 * Keyboard operation is also the access route for anyone who cannot
 * use a pointer at all, which is why every action reachable by mouse is
 * also reachable this way.
 * ------------------------------------------------------------------ */

export type ShortcutRow = { keys: string[]; description: string; join?: 'then' | 'plus' };
export type ShortcutGroup = { group: string; rows: ShortcutRow[] };

export const SHORTCUTS: ShortcutGroup[] = [
  {
    group: 'Getting around',
    rows: [
      { keys: ['G', 'H'], description: 'Go to Overview', join: 'then' },
      { keys: ['G', 'M'], description: 'Go to Markets', join: 'then' },
      { keys: ['G', 'W'], description: 'Go to Watchlist', join: 'then' },
      { keys: ['G', 'S'], description: 'Go to Settings', join: 'then' },
      { keys: ['G', '?'], description: 'Go to Help', join: 'then' },
    ],
  },
  {
    group: 'Finding things',
    rows: [
      { keys: ['/'], description: 'Jump into search' },
      { keys: ['Ctrl', 'K'], description: 'Open the command bar' },
    ],
  },
  {
    group: 'Changing things',
    rows: [
      { keys: ['Ctrl', 'Z'], description: 'Undo the last change' },
      { keys: ['Ctrl', 'Shift', 'Z'], description: 'Redo it' },
      { keys: ['T'], description: 'Switch between dark and light' },
    ],
  },
  {
    group: 'Help',
    rows: [
      { keys: ['?'], description: 'Show this list' },
      { keys: ['Esc'], description: 'Close whatever is open' },
    ],
  },
];

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/** Mounted once by AppShell. */
export function useGlobalShortcuts() {
  const router = useRouter();
  const { toggleTheme } = useApp();

  useEffect(() => {
    // "g" is a prefix, so remember it briefly and forget it if the user
    // wanders off — a stuck prefix would turn later keystrokes into
    // navigation the user never asked for.
    let pendingG = false;
    let gTimer: ReturnType<typeof setTimeout> | null = null;

    const clearG = () => {
      pendingG = false;
      if (gTimer) clearTimeout(gTimer);
      gTimer = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleOverlay('palette');
        return;
      }
      if (mod && e.key.toLowerCase() === 'z') {
        // Inside a text field the browser's own per-widget undo is the
        // right stream to reverse; do not hijack it.
        if (isTyping(e.target)) return;
        e.preventDefault();
        const entry = e.shiftKey ? redoLast() : undoLast();
        pushToast({
          message: entry
            ? `${e.shiftKey ? 'Redone' : 'Undone'}: ${entry.label}.`
            : `Nothing left to ${e.shiftKey ? 'redo' : 'undo'}.`,
          tone: 'info',
          duration: 3500,
        });
        return;
      }

      if (mod || e.altKey || isTyping(e.target)) return;

      if (pendingG) {
        const dest: Record<string, string> = { h: '/', m: '/markets', w: '/watchlist', s: '/settings', '?': '/help', '/': '/help' };
        const to = dest[e.key.toLowerCase()];
        clearG();
        if (to) {
          e.preventDefault();
          router.push(to);
        }
        return;
      }

      if (e.key === 'g') {
        pendingG = true;
        gTimer = setTimeout(clearG, 1400);
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        toggleOverlay('shortcuts');
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        const search = document.querySelector<HTMLInputElement>('[data-shortcut-search]');
        if (search) {
          search.focus();
          search.select();
        } else {
          openOverlay('palette');
        }
        return;
      }
      if (e.key === 't') {
        e.preventDefault();
        toggleTheme();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearG();
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [router, toggleTheme]);
}

/** Actions the command bar can run that are not simple navigation. */
export function paletteActions(opts: { toggleTheme: () => void; router: ReturnType<typeof useRouter> }) {
  return [
    { id: 'act-tour', label: 'Start the product tour', hint: 'Help', run: () => startTour(0) },
    { id: 'act-shortcuts', label: 'Show keyboard shortcuts', hint: 'Help', run: () => openOverlay('shortcuts') },
    { id: 'act-help', label: 'Open help and glossary', hint: 'Help', run: () => opts.router.push('/help') },
    { id: 'act-theme', label: 'Switch between dark and light', hint: 'Appearance', run: opts.toggleTheme },
    { id: 'act-settings', label: 'Open settings', hint: 'Settings', run: () => opts.router.push('/settings') },
    { id: 'act-watchlist', label: 'Open my watchlist', hint: 'Navigate', run: () => opts.router.push('/watchlist') },
    { id: 'act-markets', label: 'Browse all instruments', hint: 'Navigate', run: () => opts.router.push('/markets') },
  ];
}
