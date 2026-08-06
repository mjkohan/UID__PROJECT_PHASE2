'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import { applyTheme, Convention, STORAGE_KEYS, Theme } from './theme';

export type Prefs = { priceAlerts: boolean; breakingNews: boolean; digest: boolean };
export type User = { name: string; email: string };

export type Persisted = {
  theme: Theme;
  convention: Convention;
  watchlist: string[];
  prefs: Prefs;
  user: User | null;
};

const DEFAULTS: Persisted = {
  theme: 'dark',
  convention: 'west',
  watchlist: ['btc', 'aapl', 'nvda', 'xauusd', 'eurusd'],
  prefs: { priceAlerts: true, breakingNews: true, digest: false },
  user: null,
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
      prefs: readJson(STORAGE_KEYS.prefs, DEFAULTS.prefs),
      user: readJson<User | null>(STORAGE_KEYS.user, null),
    };
  } catch {
    return DEFAULTS;
  }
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

function persist(next: Persisted, prev: Persisted) {
  try {
    if (next.theme !== prev.theme) localStorage.setItem(STORAGE_KEYS.theme, next.theme);
    if (next.convention !== prev.convention) localStorage.setItem(STORAGE_KEYS.convention, next.convention);
    if (next.watchlist !== prev.watchlist) localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(next.watchlist));
    if (next.prefs !== prev.prefs) localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(next.prefs));
    if (next.user !== prev.user) {
      if (next.user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(next.user));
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
  toggleWatch: (id: string) => void;
  isWatched: (id: string) => boolean;
  togglePref: (k: keyof Prefs) => void;
  signIn: (u: User) => void;
  signOut: () => void;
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
      applyTheme(t, s.convention);
      return { theme: t };
    });
  }, []);

  const setConvention = useCallback((c: Convention) => {
    update((s) => {
      applyTheme(s.theme, c);
      return { convention: c };
    });
  }, []);

  const toggleWatch = useCallback((id: string) => {
    update((s) => ({
      watchlist: s.watchlist.includes(id) ? s.watchlist.filter((x) => x !== id) : [...s.watchlist, id],
    }));
  }, []);

  const togglePref = useCallback((k: keyof Prefs) => {
    update((s) => ({ prefs: { ...s.prefs, [k]: !s.prefs[k] } }));
  }, []);

  const signIn = useCallback((u: User) => update({ user: u }), []);
  const signOut = useCallback(() => update({ user: null }), []);

  const value = useMemo<Store>(
    () => ({
      ...state,
      hydrated,
      setTheme,
      toggleTheme: () => setTheme(state.theme === 'light' ? 'dark' : 'light'),
      setConvention,
      toggleWatch,
      isWatched: (id: string) => state.watchlist.includes(id),
      togglePref,
      signIn,
      signOut,
    }),
    [state, hydrated, setTheme, setConvention, toggleWatch, togglePref, signIn, signOut],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
