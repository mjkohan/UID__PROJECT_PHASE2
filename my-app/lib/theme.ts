export type Theme = 'dark' | 'light';
/** `west` = green up / red down. `east` = red up / green down. */
export type Convention = 'west' | 'east';

export const STORAGE_KEYS = {
  theme: 'fnt_theme',
  convention: 'fnt_conv',
  watchlist: 'fnt_watch',
  prefs: 'fnt_prefs',
  user: 'fnt_user',
} as const;

export const ACCENT = '#22c55e';

const PALETTES = {
  dark: {
    bg: '#09090b',
    panel: '#0c0c0e',
    card: '#161618',
    card2: '#1c1c1f',
    border: '#27272a',
    borderSoft: '#1f1f22',
    text: '#fafafa',
    muted: '#a1a1aa',
    faint: '#71717a',
    brandText: '#04130a',
    hover: '#1f1f23',
    input: '#161618',
    green: '#22c55e',
    red: '#f87171',
  },
  light: {
    bg: '#f6f6f7',
    panel: '#ffffff',
    card: '#ffffff',
    card2: '#fafafa',
    border: '#e4e4e7',
    borderSoft: '#efeff1',
    text: '#09090b',
    muted: '#52525b',
    faint: '#a1a1aa',
    brandText: '#ffffff',
    hover: '#f4f4f5',
    input: '#ffffff',
    green: '#16a34a',
    red: '#dc2626',
  },
} as const;

export function applyTheme(theme: Theme, conv: Convention, accent: string = ACCENT) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const dark = theme !== 'light';
  const P = dark ? PALETTES.dark : PALETTES.light;
  const set = (k: string, v: string) => root.style.setProperty(k, v);
  set('--bg', P.bg);
  set('--panel', P.panel);
  set('--card', P.card);
  set('--card2', P.card2);
  set('--border', P.border);
  set('--border-soft', P.borderSoft);
  set('--text', P.text);
  set('--muted', P.muted);
  set('--faint', P.faint);
  set('--brand', accent || P.green);
  set('--brand-text', P.brandText);
  set('--hover', P.hover);
  set('--input', P.input);
  set('--up', conv === 'east' ? P.red : P.green);
  set('--down', conv === 'east' ? P.green : P.red);
  root.style.colorScheme = dark ? 'dark' : 'light';
}

/**
 * Inlined in <head> so persisted theme is applied before first paint.
 * Mirrors applyTheme; kept as a string because it must run synchronously.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{
var t=localStorage.getItem('${STORAGE_KEYS.theme}')||'dark';
var c=localStorage.getItem('${STORAGE_KEYS.convention}')||'west';
var d=t!=='light';
var P=d?${JSON.stringify(PALETTES.dark)}:${JSON.stringify(PALETTES.light)};
var r=document.documentElement,s=function(k,v){r.style.setProperty(k,v)};
s('--bg',P.bg);s('--panel',P.panel);s('--card',P.card);s('--card2',P.card2);
s('--border',P.border);s('--border-soft',P.borderSoft);s('--text',P.text);
s('--muted',P.muted);s('--faint',P.faint);s('--brand','${ACCENT}');s('--brand-text',P.brandText);
s('--hover',P.hover);s('--input',P.input);
s('--up',c==='east'?P.red:P.green);s('--down',c==='east'?P.green:P.red);
r.style.colorScheme=d?'dark':'light';
}catch(e){}})();`;
