'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import { A11y, A11Y_DEFAULTS, applyTheme, Convention, STORAGE_KEYS, Theme } from './theme';

export type Prefs = { priceAlerts: boolean; breakingNews: boolean; digest: boolean };
export type User = { name: string; email: string };
export type Sentiment = 'bullish' | 'neutral' | 'bearish';
export type TourState = { seen: boolean; version: number };
/** Which first-run checklist items the user has already done or dismissed. */
export type Checklist = { dismissed: boolean; opened: boolean; analyzed: boolean; toured: boolean };

/** Bump when tour steps change materially, to re-offer the tour. */
export const TOUR_VERSION = 1;

export type Persisted = {
  theme: Theme;
  convention: Convention;
  watchlist: string[];
  prefs: Prefs;
  user: User | null;
  a11y: A11y;
  tour: TourState;
  /** Free-text note per instrument. Created, read, updated and deleted by the user. */
  notes: Record<string, string>;
  /** User's manual correction of the mock model's sentiment call. */
  aiOverride: Record<string, Sentiment>;
  /** Most recent search queries, newest first. */
  recent: string[];
  checklist: Checklist;
  /** Ids of alerts the user has marked read. */
  alertsRead: string[];
};

export const RECENT_LIMIT = 8;

const DEFAULTS: Persisted = {
  theme: 'dark',
  convention: 'west',
  watchlist: ['btc', 'aapl', 'nvda', 'xauusd', 'eurusd'],
  prefs: { priceAlerts: true, breakingNews: true, digest: false },
  user: null,
  a11y: A11Y_DEFAULTS,
  tour: { seen: false, version: 0 },
  notes: {},
  aiOverride: {},
  recent: [],
  checklist: { dismissed: false, opened: false, analyzed: false, toured: false },
  alertsRead: [],
};

/** What "Reset to defaults" restores. Account, watchlist and notes are the user's
    own data, so the reset deliberately leaves them alone. */
export type Settings = Pick<Persisted, 'theme' | 'convention' | 'prefs' | 'a11y'>;

const DEFAULT_SETTINGS: Settings = {
  theme: DEFAULTS.theme,
  convention: DEFAULTS.convention,
  prefs: DEFAULTS.prefs,
  a11y: DEFAULTS.a11y,
};

/* ------------------------------------------------------------------ *
 * External store over localStorage.
 *
 * useSyncExternalStore renders DEFAULTS during SSR and hydration, then
 * swaps to the persisted snapshot — no hydration mismatch, and no
 * setState-in-effect.
 * ------------------------------------------------------------------ */

let cache: Persisted | null = null;
const listeners = new Set<() => void>();

function readJson<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function readAll(): Persisted {
  try {
    return {
      theme: (localStorage.getItem(STORAGE_KEYS.theme) as Theme) || DEFAULTS.theme,
      convention: (localStorage.getItem(STORAGE_KEYS.convention) as Convention) || DEFAULTS.convention,
      watchlist: readJson(STORAGE_KEYS.watchlist, DEFAULTS.watchlist),
      prefs: { ...DEFAULTS.prefs, ...readJson(STORAGE_KEYS.prefs, DEFAULTS.prefs) },
      user: readJson<User | null>(STORAGE_KEYS.user, null),
      a11y: { ...DEFAULTS.a11y, ...readJson(STORAGE_KEYS.a11y, DEFAULTS.a11y) },
      tour: { ...DEFAULTS.tour, ...readJson(STORAGE_KEYS.tour, DEFAULTS.tour) },
      notes: readJson(STORAGE_KEYS.notes, DEFAULTS.notes),
      aiOverride: readJson(STORAGE_KEYS.aiOverride, DEFAULTS.aiOverride),
      recent: readJson(STORAGE_KEYS.recent, DEFAULTS.recent),
      checklist: { ...DEFAULTS.checklist, ...readJson(STORAGE_KEYS.checklist, DEFAULTS.checklist) },
      alertsRead: readJson(STORAGE_KEYS.alertsRead, DEFAULTS.alertsRead),
    };
  } catch {
    return DEFAULTS;
  }
}

const OWNED_KEYS: string[] = Object.values(STORAGE_KEYS);

/* Another tab writing our keys must be reflected here, or the two tabs
   quietly disagree about what is in the watchlist — a visibility-of-
   system-status failure that is very hard for a user to diagnose. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== null && !OWNED_KEYS.includes(e.key)) return;
    cache = readAll();
    applyTheme(cache.theme, cache.convention, cache.a11y);
    listeners.forEach((l) => l());
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): Persisted {
  if (!cache) cache = readAll();
  return cache;
}

function getServerSnapshot(): Persisted {
  return DEFAULTS;
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

function persist(next: Persisted, prev: Persisted) {
  try {
    if (next.theme !== prev.theme) localStorage.setItem(STORAGE_KEYS.theme, next.theme);
    if (next.convention !== prev.convention) localStorage.setItem(STORAGE_KEYS.convention, next.convention);
    if (next.watchlist !== prev.watchlist) writeJson(STORAGE_KEYS.watchlist, next.watchlist);
    if (next.prefs !== prev.prefs) writeJson(STORAGE_KEYS.prefs, next.prefs);
    if (next.a11y !== prev.a11y) writeJson(STORAGE_KEYS.a11y, next.a11y);
    if (next.tour !== prev.tour) writeJson(STORAGE_KEYS.tour, next.tour);
    if (next.notes !== prev.notes) writeJson(STORAGE_KEYS.notes, next.notes);
    if (next.aiOverride !== prev.aiOverride) writeJson(STORAGE_KEYS.aiOverride, next.aiOverride);
    if (next.recent !== prev.recent) writeJson(STORAGE_KEYS.recent, next.recent);
    if (next.checklist !== prev.checklist) writeJson(STORAGE_KEYS.checklist, next.checklist);
    if (next.alertsRead !== prev.alertsRead) writeJson(STORAGE_KEYS.alertsRead, next.alertsRead);
    if (next.user !== prev.user) {
      if (next.user) writeJson(STORAGE_KEYS.user, next.user);
      else localStorage.removeItem(STORAGE_KEYS.user);
    }
  } catch {
    /* storage unavailable — state stays in memory for this session */
  }
}

function update(patch: Partial<Persisted> | ((s: Persisted) => Partial<Persisted>)) {
  const prev = getSnapshot();
  const next = { ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) };
  cache = next;
  persist(next, prev);
  listeners.forEach((l) => l());
}

/** Read the current persisted state outside React (undo callbacks need this). */
export function readStore(): Persisted {
  return getSnapshot();
}

/** True once the client store is live; gate persisted-dependent UI on it. */
function subscribeNoop() {
  return () => {};
}

/* ------------------------------------------------------------------ */

type Store = Persisted & {
  hydrated: boolean;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setConvention: (c: Convention) => void;
  setA11y: (patch: Partial<A11y>) => void;
  toggleWatch: (id: string) => void;
  isWatched: (id: string) => boolean;
  setWatchlist: (ids: string[]) => void;
  /** Move an instrument one place up (-1) or down (+1) in the watchlist. */
  moveWatch: (id: string, delta: -1 | 1) => void;
  togglePref: (k: keyof Prefs) => void;
  signIn: (u: User) => void;
  signOut: () => void;
  updateUser: (patch: Partial<User>) => void;
  setNote: (id: string, text: string) => void;
  setAiOverride: (id: string, s: Sentiment | null) => void;
  pushRecent: (q: string) => void;
  clearRecent: () => void;
  setTour: (patch: Partial<TourState>) => void;
  setChecklist: (patch: Partial<Checklist>) => void;
  markAlertsRead: (ids: string[]) => void;
  resetSettings: () => void;
};

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const setTheme = useCallback((t: Theme) => {
    update((s) => {
      applyTheme(t, s.convention, s.a11y);
      return { theme: t };
    });
  }, []);

  const setConvention = useCallback((c: Convention) => {
    update((s) => {
      applyTheme(s.theme, c, s.a11y);
      return { convention: c };
    });
  }, []);

  const setA11y = useCallback((patch: Partial<A11y>) => {
    update((s) => {
      const a11y = { ...s.a11y, ...patch };
      applyTheme(s.theme, s.convention, a11y);
      return { a11y };
    });
  }, []);

  const toggleWatch = useCallback((id: string) => {
    update((s) => ({
      watchlist: s.watchlist.includes(id) ? s.watchlist.filter((x) => x !== id) : [...s.watchlist, id],
    }));
  }, []);

  const setWatchlist = useCallback((ids: string[]) => update({ watchlist: ids }), []);

  const moveWatch = useCallback((id: string, delta: -1 | 1) => {
    update((s) => {
      const i = s.watchlist.indexOf(id);
      const j = i + delta;
      if (i === -1 || j < 0 || j >= s.watchlist.length) return {};
      const next = [...s.watchlist];
      [next[i], next[j]] = [next[j], next[i]];
      return { watchlist: next };
    });
  }, []);

  const togglePref = useCallback((k: keyof Prefs) => {
    update((s) => ({ prefs: { ...s.prefs, [k]: !s.prefs[k] } }));
  }, []);

  const signIn = useCallback((u: User) => update({ user: u }), []);
  const signOut = useCallback(() => update({ user: null }), []);
  const updateUser = useCallback(
    (patch: Partial<User>) => update((s) => (s.user ? { user: { ...s.user, ...patch } } : {})),
    [],
  );

  // Empty note means "no note": storing "" would leave an invisible row
  // in storage the user has no way to delete.
  const setNote = useCallback((id: string, text: string) => {
    update((s) => {
      const notes = { ...s.notes };
      if (text.trim()) notes[id] = text;
      else delete notes[id];
      return { notes };
    });
  }, []);

  const setAiOverride = useCallback((id: string, sentiment: Sentiment | null) => {
    update((s) => {
      const aiOverride = { ...s.aiOverride };
      if (sentiment) aiOverride[id] = sentiment;
      else delete aiOverride[id];
      return { aiOverride };
    });
  }, []);

  const pushRecent = useCallback((q: string) => {
    const query = q.trim();
    if (!query) return;
    update((s) => ({ recent: [query, ...s.recent.filter((x) => x !== query)].slice(0, RECENT_LIMIT) }));
  }, []);

  const clearRecent = useCallback(() => update({ recent: [] }), []);

  const setTour = useCallback((patch: Partial<TourState>) => {
    update((s) => ({ tour: { ...s.tour, ...patch } }));
  }, []);

  const setChecklist = useCallback((patch: Partial<Checklist>) => {
    update((s) => ({ checklist: { ...s.checklist, ...patch } }));
  }, []);

  const markAlertsRead = useCallback((ids: string[]) => {
    update((s) => ({ alertsRead: Array.from(new Set([...s.alertsRead, ...ids])) }));
  }, []);

  const resetSettings = useCallback(() => {
    applyTheme(DEFAULT_SETTINGS.theme, DEFAULT_SETTINGS.convention, DEFAULT_SETTINGS.a11y);
    update(DEFAULT_SETTINGS);
  }, []);

  const value = useMemo<Store>(
    () => ({
      ...state,
      hydrated,
      setTheme,
      toggleTheme: () => setTheme(state.theme === 'light' ? 'dark' : 'light'),
      setConvention,
      setA11y,
      toggleWatch,
      isWatched: (id: string) => state.watchlist.includes(id),
      setWatchlist,
      moveWatch,
      togglePref,
      signIn,
      signOut,
      updateUser,
      setNote,
      setAiOverride,
      pushRecent,
      clearRecent,
      setTour,
      setChecklist,
      markAlertsRead,
      resetSettings,
    }),
    [
      state,
      hydrated,
      setTheme,
      setConvention,
      setA11y,
      toggleWatch,
      setWatchlist,
      moveWatch,
      togglePref,
      signIn,
      signOut,
      updateUser,
      setNote,
      setAiOverride,
      pushRecent,
      clearRecent,
      setTour,
      setChecklist,
      markAlertsRead,
      resetSettings,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

/* Mutators usable from undo callbacks and other non-React code. */
export const storeActions = {
  setWatchlist: (ids: string[]) => update({ watchlist: ids }),
  setNote: (id: string, text: string) =>
    update((s) => {
      const notes = { ...s.notes };
      if (text.trim()) notes[id] = text;
      else delete notes[id];
      return { notes };
    }),
  setUser: (u: User | null) => update({ user: u }),
  setAiOverride: (id: string, sentiment: Sentiment | null) =>
    update((s) => {
      const aiOverride = { ...s.aiOverride };
      if (sentiment) aiOverride[id] = sentiment;
      else delete aiOverride[id];
      return { aiOverride };
    }),
  restoreSettings: (snap: Settings) => {
    applyTheme(snap.theme, snap.convention, snap.a11y);
    update(snap);
  },
};

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
