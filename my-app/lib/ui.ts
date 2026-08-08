import type { CSSProperties } from 'react';
import type { Asset } from './market';

export const MONO = "'Geist Mono', ui-monospace, monospace";

export function changeStyle(chg: number, fontSize = 13): CSSProperties {
  return {
    color: chg >= 0 ? 'var(--up)' : 'var(--down)',
    fontWeight: 600,
    fontFamily: MONO,
    fontSize: fontSize + 'px',
  };
}

export function sparkStyle(chg: number): CSSProperties {
  return {
    stroke: chg >= 0 ? 'var(--up)' : 'var(--down)',
    fill: 'none',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
}

/** Square symbol badge; font size scales down for longer tickers. */
export function badgeStyle(a: Pick<Asset, 'bg' | 'fg' | 'icon'>, size: number): CSSProperties {
  const big = size > 34;
  const len = a.icon.length;
  const fontSize = len > 3 ? (big ? 14 : 8) : len > 2 ? (big ? 17 : 10) : big ? 24 : 14;
  return {
    width: size + 'px',
    height: size + 'px',
    borderRadius: size > 50 ? '15px' : big ? '12px' : '9px',
    background: a.bg,
    color: a.fg,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: (size > 50 ? fontSize : Math.min(fontSize, big ? 18 : 14)) + 'px',
    fontWeight: 700,
    fontFamily: MONO,
    flexShrink: 0,
    letterSpacing: '-.02em',
  };
}

export const card: CSSProperties = {
  border: '1px solid var(--border)',
  background: 'var(--card)',
  borderRadius: '14px',
  padding: '18px',
};

export const sectionTitle: CSSProperties = { fontSize: '14px', fontWeight: 600 };

export const primaryBtn: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '7px',
  padding: '9px 14px',
  borderRadius: '10px',
  border: 'none',
  background: 'var(--brand)',
  color: 'var(--brand-text)',
  font: 'inherit',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
};

export const pillBtn: CSSProperties = {
  padding: '6px 12px',
  borderRadius: '8px',
  border: '1px solid var(--border)',
  background: 'var(--card)',
  color: 'var(--muted)',
  font: 'inherit',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
};

// Active variants restate the `border` shorthand rather than overriding
// `borderColor` — mixing the two across renders triggers a React warning.
export const pillBtnActive: CSSProperties = {
  ...pillBtn,
  background: 'var(--brand)',
  color: 'var(--brand-text)',
  border: '1px solid var(--brand)',
};

export const segBtn: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '7px',
  padding: '9px 16px',
  borderRadius: '9px',
  border: '1px solid var(--border)',
  background: 'var(--card2)',
  color: 'var(--muted)',
  font: 'inherit',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
};

export const segBtnActive: CSSProperties = {
  ...segBtn,
  background: 'var(--hover)',
  color: 'var(--text)',
  border: '1px solid var(--faint)',
};

export const iconBtn: CSSProperties = {
  width: '38px',
  height: '38px',
  borderRadius: '10px',
  border: '1px solid var(--border)',
  background: 'var(--card)',
  color: 'var(--muted)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

export const input: CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '10px',
  border: '1px solid var(--border)',
  background: 'var(--input)',
  color: 'var(--text)',
  fontSize: '14px',
  outline: 'none',
};

export function tagStyle(color: string): CSSProperties {
  return {
    background: `color-mix(in oklab, ${color} 18%, transparent)`,
    color,
    padding: '2px 8px',
    borderRadius: '6px',
    fontSize: '10.5px',
    fontWeight: 700,
    letterSpacing: '.03em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  };
}

/** Low-emphasis button: cancel, dismiss, secondary actions. */
export const ghostBtn: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '7px',
  padding: '9px 14px',
  borderRadius: '10px',
  border: '1px solid var(--border)',
  background: 'var(--card2)',
  color: 'var(--text)',
  font: 'inherit',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
};

/**
 * Destructive button. Deliberately styled apart from the primary action
 * and never placed where a frequently-used control sits, so a slip on
 * the common path cannot land here.
 */
export const dangerBtn: CSSProperties = {
  ...ghostBtn,
  border: '1px solid var(--down)',
  color: 'var(--down)',
  background: 'transparent',
};

/** Small inline text button, e.g. "Clear all", "Edit". */
export const linkBtn: CSSProperties = {
  border: 'none',
  background: 'transparent',
  color: 'var(--muted)',
  font: 'inherit',
  fontSize: '12.5px',
  fontWeight: 600,
  cursor: 'pointer',
  padding: '4px 6px',
  borderRadius: '6px',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
};

/** Floating surface shared by popovers, the palette and the tour card. */
export const overlayPanel: CSSProperties = {
  background: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: '14px',
  boxShadow: '0 20px 52px rgba(0,0,0,.42)',
};

/** Monospace keycap, used in the shortcut sheet and help page. */
export const kbd: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: '22px',
  padding: '2px 6px',
  borderRadius: '6px',
  border: '1px solid var(--border)',
  borderBottomWidth: '2px',
  background: 'var(--card2)',
  color: 'var(--text)',
  fontFamily: MONO,
  fontSize: '11.5px',
  fontWeight: 600,
  lineHeight: 1.6,
};

export function starStyle(active: boolean): CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    // 36px, not the original 30: a star sitting inside a clickable card
    // is the one control a user must be able to hit without hitting the
    // card, and a bigger target is a faster and safer one.
    width: '36px',
    height: '36px',
    borderRadius: '9px',
    border: 'none',
    cursor: 'pointer',
    flexShrink: 0,
    background: active ? 'color-mix(in oklab, var(--brand) 18%, transparent)' : 'transparent',
    color: active ? 'var(--brand)' : 'var(--faint)',
  };
}
