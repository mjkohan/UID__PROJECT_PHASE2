export type Theme = 'dark' | 'light';
/** `west` = green up / red down. `east` = red up / green down. */
export type Convention = 'west' | 'east';

export type FontScale = 'sm' | 'md' | 'lg' | 'xl';
export type Contrast = 'normal' | 'high';
export type ReduceMotion = 'system' | 'on' | 'off';

/** User-controlled presentation settings (accessibility lecture, session 15). */
export type A11y = { fontScale: FontScale; contrast: Contrast; reduceMotion: ReduceMotion };

export const A11Y_DEFAULTS: A11y = { fontScale: 'md', contrast: 'normal', reduceMotion: 'system' };

export const STORAGE_KEYS = {
  theme: 'fnt_theme',
  convention: 'fnt_conv',
  watchlist: 'fnt_watch',
  prefs: 'fnt_prefs',
  user: 'fnt_user',
  a11y: 'fnt_a11y',
  tour: 'fnt_tour',
  notes: 'fnt_notes',
  aiOverride: 'fnt_ai',
  recent: 'fnt_recent',
  checklist: 'fnt_checklist',
  alertsRead: 'fnt_alerts_read',
} as const;

export const ACCENT = '#22c55e';

/* ------------------------------------------------------------------ *
 * Palettes.
 *
 * Four of them: {dark,light} x {normal,high}. The high-contrast pair
 * exists because "let the user change the color scheme" and "let the
 * user increase font size" are the two explicit accessibility
 * guidelines in the course notes; a dark theme alone does not satisfy
 * either. Muted/faint/border are lifted until they clear 4.5:1 against
 * their background.
 *
 * NOTE: these values are duplicated in THEME_BOOT_SCRIPT below (it is a
 * string, so it cannot import them) and the dark/normal set is
 * duplicated again as the SSR default in app/globals.css. Change one,
 * change all three.
 * ------------------------------------------------------------------ */

type Palette = {
  bg: string;
  panel: string;
  card: string;
  card2: string;
  border: string;
  borderSoft: string;
  text: string;
  muted: string;
  faint: string;
  brand: string;
  brandText: string;
  hover: string;
  input: string;
  green: string;
  red: string;
  focus: string;
};

const PALETTES: Record<Theme, Record<Contrast, Palette>> = {
  dark: {
    normal: {
      bg: '#09090b',
      panel: '#0c0c0e',
      card: '#161618',
      card2: '#1c1c1f',
      border: '#27272a',
      borderSoft: '#1f1f22',
      text: '#fafafa',
      muted: '#a1a1aa',
      faint: '#8b8b94',
      brand: '#22c55e',
      brandText: '#04130a',
      hover: '#1f1f23',
      input: '#161618',
      green: '#22c55e',
      red: '#f87171',
      focus: '#7dd3fc',
    },
    high: {
      bg: '#000000',
      panel: '#000000',
      card: '#0b0b0d',
      card2: '#151518',
      border: '#7a7a85',
      borderSoft: '#5a5a63',
      text: '#ffffff',
      muted: '#eaeaee',
      faint: '#c8c8d0',
      brand: '#4ade80',
      brandText: '#00160a',
      hover: '#26262c',
      input: '#0b0b0d',
      green: '#4ade80',
      red: '#fca5a5',
      focus: '#bae6fd',
    },
  },
  light: {
    normal: {
      bg: '#f6f6f7',
      panel: '#ffffff',
      card: '#ffffff',
      card2: '#fafafa',
      border: '#e4e4e7',
      borderSoft: '#efeff1',
      text: '#09090b',
      muted: '#52525b',
      faint: '#6b6b75',
      brand: '#16a34a',
      brandText: '#ffffff',
      hover: '#f4f4f5',
      input: '#ffffff',
      green: '#16a34a',
      red: '#dc2626',
      focus: '#1d4ed8',
    },
    high: {
      bg: '#ffffff',
      panel: '#ffffff',
      card: '#ffffff',
      card2: '#f2f2f3',
      border: '#4b4b53',
      borderSoft: '#6b6b75',
      text: '#000000',
      muted: '#1f1f23',
      faint: '#3b3b42',
      brand: '#166534',
      brandText: '#ffffff',
      hover: '#e6e6e8',
      input: '#ffffff',
      green: '#166534',
      red: '#a3121b',
      focus: '#0b3fae',
    },
  },
};

/**
 * Whole-page scale factor per font-size setting.
 *
 * The app sizes everything in px (it was ported from a fixed-pixel
 * prototype), so an `html { font-size }` change would move nothing.
 * `zoom` scales text *and* hit targets together, which is what a user
 * with low vision or a tremor actually wants. Browsers that ignore
 * `zoom` simply stay at 100% — no layout breakage.
 */
export const FONT_SCALES: Record<FontScale, number> = { sm: 0.9, md: 1, lg: 1.15, xl: 1.3 };

export function applyTheme(theme: Theme, conv: Convention, a11y: A11y = A11Y_DEFAULTS, accent?: string) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const dark = theme !== 'light';
  const contrast: Contrast = a11y.contrast === 'high' ? 'high' : 'normal';
  const P = PALETTES[dark ? 'dark' : 'light'][contrast];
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
  set('--brand', accent || P.brand);
  set('--brand-text', P.brandText);
  set('--hover', P.hover);
  set('--input', P.input);
  set('--focus', P.focus);
  set('--up', conv === 'east' ? P.red : P.green);
  set('--down', conv === 'east' ? P.green : P.red);
  root.style.colorScheme = dark ? 'dark' : 'light';
  // Data attributes drive the CSS-only concerns: page zoom and motion.
  root.setAttribute('data-contrast', contrast);
  root.setAttribute('data-font-scale', a11y.fontScale);
  root.setAttribute('data-reduce-motion', a11y.reduceMotion);
}

/**
 * Inlined in <head> so persisted theme, contrast and zoom are applied
 * before first paint. Mirrors applyTheme; kept as a string because it
 * must run synchronously.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{
var t=localStorage.getItem('${STORAGE_KEYS.theme}')||'dark';
var c=localStorage.getItem('${STORAGE_KEYS.convention}')||'west';
var a={};try{a=JSON.parse(localStorage.getItem('${STORAGE_KEYS.a11y}')||'{}')||{}}catch(e){}
var hc=a.contrast==='high'?'high':'normal';
var d=t!=='light';
var ALL=${JSON.stringify(PALETTES)};
var P=ALL[d?'dark':'light'][hc];
var r=document.documentElement,s=function(k,v){r.style.setProperty(k,v)};
s('--bg',P.bg);s('--panel',P.panel);s('--card',P.card);s('--card2',P.card2);
s('--border',P.border);s('--border-soft',P.borderSoft);s('--text',P.text);
s('--muted',P.muted);s('--faint',P.faint);s('--brand',P.brand);s('--brand-text',P.brandText);
s('--hover',P.hover);s('--input',P.input);s('--focus',P.focus);
s('--up',c==='east'?P.red:P.green);s('--down',c==='east'?P.green:P.red);
r.style.colorScheme=d?'dark':'light';
r.setAttribute('data-contrast',hc);
r.setAttribute('data-font-scale',a.fontScale||'md');
r.setAttribute('data-reduce-motion',a.reduceMotion||'system');
}catch(e){}})();`;
