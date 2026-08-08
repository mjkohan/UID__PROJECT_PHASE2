'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TAPE_IDS } from '@/lib/data';
import { BY_ID, priceLabel } from '@/lib/market';
import { useDismissOnOutside, useOverlay } from '@/lib/overlay';
import { openOverlay } from '@/lib/overlays';
import { cancelRefresh, formatClock, markLoaded, startRefresh, useRefresh } from '@/lib/refresh';
import { useGlobalShortcuts } from '@/lib/shortcuts';
import { initials, useApp } from '@/lib/store';
import { startTour } from '@/lib/tour';
import { iconBtn, kbd, MONO, overlayPanel } from '@/lib/ui';
import { AlertsMenu } from './AlertsMenu';
import { Change } from './Change';
import { CommandPalette } from './CommandPalette';
import { Icon, IconName } from './Icon';
import { ShortcutsHelp } from './ShortcutsHelp';
import { Toaster } from './Toaster';
import { Tour } from './Tour';

const NAV: [href: string, label: string, icon: IconName][] = [
  ['/', 'Overview', 'home'],
  ['/markets', 'Markets', 'news'],
  ['/watchlist', 'Watchlist', 'star'],
  ['/settings', 'Settings', 'settings'],
  ['/help', 'Help', 'help'],
];

const TITLES: Record<string, string> = {
  '/': 'Overview',
  '/markets': 'Markets',
  '/watchlist': 'Watchlist',
  '/settings': 'Settings',
  '/help': 'Help',
};

function isActive(href: string, pathname: string) {
  if (href === '/markets') return pathname.startsWith('/markets') || pathname.startsWith('/symbol');
  if (href === '/') return pathname === '/';
  return pathname.startsWith(href);
}

function Brand() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 10px 18px' }}>
      <div
        style={{
          width: '30px',
          height: '30px',
          borderRadius: '9px',
          background: 'var(--brand)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--brand-text)',
          fontWeight: 800,
          fontSize: '16px',
          fontFamily: MONO,
        }}
      >
        F
      </div>
      <div style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '-.01em' }}>
        FNT<span style={{ color: 'var(--faint)', fontWeight: 500, fontSize: '12px', marginLeft: '6px' }}>Tracker</span>
      </div>
      {/* Naming what the product is, on every screen, is the cheapest
          orientation cue there is. */}
      <span className="fnt-sr-only">Financial News Tracker</span>
    </div>
  );
}

function Tape() {
  const items = TAPE_IDS.map((id) => BY_ID[id]).filter(Boolean);
  // Duplicated so the marquee can loop seamlessly at -50%.
  const loop = [...items, ...items];
  return (
    <div
      className="fnt-tape fnt-desktop-only"
      data-tour="tape"
      aria-label="Live price tape. Scrolling pauses on hover or keyboard focus."
      style={{
        borderBottom: '1px solid var(--border)',
        background: 'var(--panel)',
        overflow: 'hidden',
        height: '38px',
        alignItems: 'center',
      }}
    >
      <div
        className="fnt-track"
        style={{
          display: 'flex',
          gap: '28px',
          alignItems: 'center',
          width: 'max-content',
          animation: 'fnt-marquee 64s linear infinite',
          paddingLeft: '28px',
        }}
      >
        {loop.map((a, i) => (
          <Link
            key={`${a.id}-${i}`}
            href={`/symbol/${a.id}`}
            // The second copy exists only to make the loop seamless; it
            // is the same 12 links again, so keep it out of the tab order
            // and out of the accessibility tree.
            tabIndex={i >= items.length ? -1 : undefined}
            aria-hidden={i >= items.length}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              fontSize: '12.5px',
              whiteSpace: 'nowrap',
              color: 'inherit',
              textDecoration: 'none',
            }}
          >
            <span style={{ fontWeight: 600, fontFamily: MONO }}>{a.sym}</span>
            <span style={{ fontFamily: MONO, color: 'var(--muted)' }}>{priceLabel(a)}</span>
            <Change chg={a.chg} fontSize={12} />
          </Link>
        ))}
      </div>
    </div>
  );
}

/** "Updated 14:32" plus a refresh the user can call off mid-flight. */
function RefreshStatus() {
  const { hydrated } = useApp();
  const { lastUpdated, running, progress } = useRefresh();

  useEffect(() => {
    markLoaded();
  }, []);

  return (
    <div data-tour="refresh" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span className="fnt-desktop-only" style={{ fontSize: '11.5px', color: 'var(--faint)', whiteSpace: 'nowrap', alignItems: 'center' }}>
        {running ? (
          <span aria-live="polite">Refreshing… {Math.round(progress * 100)}%</span>
        ) : (
          <span>Updated {hydrated && lastUpdated ? formatClock(lastUpdated) : '—'}</span>
        )}
      </span>
      {running ? (
        <>
          <span
            role="progressbar"
            aria-label="Refreshing prices"
            aria-valuenow={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{ width: '54px', height: '4px', borderRadius: '3px', background: 'var(--hover)', overflow: 'hidden', display: 'block' }}
          >
            <span style={{ display: 'block', width: `${progress * 100}%`, height: '100%', background: 'var(--brand)' }} />
          </span>
          {/* An operation with a progress bar needs a veto, not just a wait. */}
          <button
            type="button"
            onClick={cancelRefresh}
            style={{
              border: '1px solid var(--border)',
              background: 'var(--card2)',
              color: 'var(--text)',
              borderRadius: '8px',
              padding: '6px 10px',
              font: 'inherit',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </>
      ) : (
        <button type="button" onClick={startRefresh} className="fnt-icon-btn" style={iconBtn} title="Refresh prices" aria-label="Refresh prices">
          <Icon name="refresh" size={17} />
        </button>
      )}
    </div>
  );
}

function AccountMenu() {
  const { user, signOut } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const close = useCallback(() => setOpen(false), []);
  useDismissOnOutside(open, ref, close);
  useOverlay(open, menuRef, close, { trap: false });

  return (
    <div ref={ref} style={{ position: 'relative' }} data-tour="account">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={user ? `Account menu for ${user.name}` : 'Account menu'}
        title={user ? user.name : 'Account'}
        style={{
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg,#3f3f46,#18181b)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '13px',
          fontWeight: 600,
          color: '#e4e4e7',
          fontFamily: MONO,
          cursor: 'pointer',
        }}
      >
        {user ? initials(user.name) : '··'}
      </button>
      {open && (
        <div
          ref={menuRef}
          role="menu"
          className="fnt-fade"
          style={{ ...overlayPanel, position: 'absolute', right: 0, top: '46px', minWidth: '212px', padding: '6px', zIndex: 40 }}
        >
          <div style={{ padding: '9px 10px 11px', borderBottom: '1px solid var(--border-soft)', marginBottom: '5px' }}>
            <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{user?.name ?? 'Guest'}</div>
            <div style={{ fontSize: '12px', color: 'var(--faint)', marginTop: '2px', wordBreak: 'break-all' }}>{user?.email ?? '—'}</div>
          </div>
          <Link
            href="/settings"
            role="menuitem"
            onClick={close}
            className="fnt-hover"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '9px 10px',
              borderRadius: '8px',
              color: 'var(--muted)',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            <Icon name="settings" size={16} /> Settings
          </Link>
          <button
            type="button"
            role="menuitem"
            className="fnt-hover"
            onClick={() => {
              close();
              startTour(0);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              width: '100%',
              padding: '9px 10px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              color: 'var(--muted)',
              font: 'inherit',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Icon name="compass" size={16} /> Take the tour
          </button>
          <button
            type="button"
            role="menuitem"
            className="fnt-hover"
            onClick={() => {
              close();
              signOut();
              router.replace('/login');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              width: '100%',
              padding: '9px 10px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              color: 'var(--muted)',
              font: 'inherit',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Icon name="logout" size={16} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme, hydrated } = useApp();
  useGlobalShortcuts();

  const symbolId = pathname.startsWith('/symbol/') ? pathname.split('/')[2] : null;
  const pageTitle = symbolId ? BY_ID[symbolId]?.sym ?? 'Symbol' : TITLES[pathname] ?? 'FNT';

  const navLink = (href: string, label: string, icon: IconName, mobile: boolean) => {
    const active = isActive(href, pathname);
    // aria-current, not colour: the active tab was previously signalled
    // by a green tint alone, which is invisible to a screen reader and
    // unreliable for a colour-blind user.
    const shared = {
      href,
      'aria-current': active ? ('page' as const) : undefined,
      // Only the sidebar carries tour anchors; the mobile bar is the same
      // four links again and a duplicate id would confuse the highlight.
      'data-tour': mobile ? undefined : `nav-${label.toLowerCase()}`,
    };
    return mobile ? (
      <Link
        key={href}
        {...shared}
        className="fnt-tap"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '3px',
          flex: 1,
          padding: '7px 0',
          color: active ? 'var(--brand)' : 'var(--faint)',
          fontSize: '11px',
          fontWeight: active ? 700 : 500,
          textDecoration: 'none',
        }}
      >
        <Icon name={icon} size={20} />
        <span>{label}</span>
      </Link>
    ) : (
      <Link
        key={href}
        {...shared}
        className={active ? undefined : 'fnt-nav'}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          width: '100%',
          padding: '10px 12px',
          borderRadius: '10px',
          background: active ? 'var(--hover)' : 'transparent',
          color: active ? 'var(--text)' : 'var(--muted)',
          fontSize: '14px',
          fontWeight: active ? 600 : 500,
          textDecoration: 'none',
          borderLeft: active ? '3px solid var(--brand)' : '3px solid transparent',
        }}
      >
        <Icon name={icon} size={18} />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      {/* First stop in the tab order: skip the tape and the sidebar. */}
      <a href="#fnt-main" className="fnt-skip-link">
        Skip to main content
      </a>
      <Tape />

      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <aside
          className="fnt-desktop-only"
          aria-label="Primary"
          style={{
            width: '248px',
            flexShrink: 0,
            borderRight: '1px solid var(--border)',
            background: 'var(--panel)',
            padding: '20px 14px',
            position: 'sticky',
            top: 0,
            height: '100vh',
            flexDirection: 'column',
            gap: '5px',
          }}
        >
          <Brand />
          <nav data-tour="nav" aria-label="Sections" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {NAV.map(([href, label, icon]) => navLink(href, label, icon, false))}
          </nav>
          <div
            style={{
              marginTop: 'auto',
              padding: '14px 10px 4px',
              borderTop: '1px solid var(--border)',
              fontSize: '11.5px',
              color: 'var(--faint)',
              lineHeight: 1.5,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--up)', display: 'inline-block', animation: 'fnt-pulse 2s infinite' }} />
              <span style={{ color: 'var(--muted)', fontWeight: 500 }}>Markets live</span>
            </div>
            Simulated data · demo only
          </div>
        </aside>

        <main id="fnt-main" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <header
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '13px 18px',
              borderBottom: '1px solid var(--border)',
              background: 'color-mix(in oklab, var(--bg) 80%, transparent)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link href="/" className="fnt-mobile-only" style={{ alignItems: 'center', gap: '9px', color: 'inherit', textDecoration: 'none' }}>
                <span
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '8px',
                    background: 'var(--brand)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--brand-text)',
                    fontWeight: 800,
                    fontSize: '14px',
                    fontFamily: MONO,
                  }}
                >
                  F
                </span>
                <span style={{ fontWeight: 700, fontSize: '15px' }}>FNT</span>
              </Link>
              <h1 className="fnt-desktop-only" style={{ margin: 0, fontSize: '19px', fontWeight: 700, letterSpacing: '-.02em' }}>
                {pageTitle}
              </h1>
            </div>

            <RefreshStatus />

            <button
              type="button"
              data-tour="palette"
              onClick={() => openOverlay('palette')}
              className="fnt-icon-btn"
              style={iconBtn}
              title="Search everything (Ctrl+K)"
              aria-label="Open the command bar to search instruments, news and commands"
            >
              <Icon name="search" size={18} />
            </button>
            <button
              type="button"
              onClick={() => openOverlay('shortcuts')}
              className="fnt-icon-btn fnt-desktop-only"
              style={{ ...iconBtn, alignItems: 'center' }}
              title="Keyboard shortcuts (?)"
              aria-label="Show keyboard shortcuts"
            >
              <span style={{ ...kbd, border: 'none', background: 'transparent', minWidth: 0, fontSize: '14px' }}>?</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              title="Switch between dark and light"
              aria-label={`Switch to ${hydrated && theme === 'light' ? 'dark' : 'light'} theme`}
              className="fnt-icon-btn"
              style={iconBtn}
              data-tour="theme"
            >
              <Icon name={hydrated && theme === 'light' ? 'moon' : 'sun'} size={18} />
            </button>
            <AlertsMenu />
            <AccountMenu />
          </header>

          <div style={{ flex: 1, padding: '22px', paddingBottom: '104px', maxWidth: '1340px', width: '100%', margin: '0 auto' }}>{children}</div>
        </main>
      </div>

      <nav
        className="fnt-mobile-only"
        aria-label="Sections"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 30,
          borderTop: '1px solid var(--border)',
          background: 'color-mix(in oklab, var(--panel) 92%, transparent)',
          backdropFilter: 'blur(12px)',
          padding: '5px 6px 9px',
        }}
      >
        {NAV.map(([href, label, icon]) => navLink(href, label, icon, true))}
      </nav>

      <Toaster />
      <CommandPalette />
      <ShortcutsHelp />
      <Tour />
    </div>
  );
}
