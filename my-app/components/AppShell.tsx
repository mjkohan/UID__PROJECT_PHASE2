'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { TAPE_IDS } from '@/lib/data';
import { BY_ID, arrow, fmtChange, priceLabel } from '@/lib/market';
import { initials, useApp } from '@/lib/store';
import { changeStyle, iconBtn, MONO } from '@/lib/ui';
import { Icon, IconName } from './Icon';

const NAV: [href: string, label: string, icon: IconName][] = [
  ['/', 'Home', 'home'],
  ['/markets', 'Markets', 'news'],
  ['/watchlist', 'Watchlist', 'star'],
  ['/settings', 'Settings', 'settings'],
];

const TITLES: Record<string, string> = {
  '/': 'Overview',
  '/markets': 'Markets',
  '/watchlist': 'Watchlist',
  '/settings': 'Settings',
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
            <span style={changeStyle(a.chg, 12)}>
              {arrow(a.chg)} {fmtChange(a.chg)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function AccountMenu() {
  const { user, signOut } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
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
          role="menu"
          className="fnt-fade"
          style={{
            position: 'absolute',
            right: 0,
            top: '46px',
            minWidth: '212px',
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '6px',
            boxShadow: '0 12px 32px rgba(0,0,0,.35)',
            zIndex: 40,
          }}
        >
          <div style={{ padding: '9px 10px 11px', borderBottom: '1px solid var(--border-soft)', marginBottom: '5px' }}>
            <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{user?.name ?? 'Guest'}</div>
            <div style={{ fontSize: '12px', color: 'var(--faint)', marginTop: '2px', wordBreak: 'break-all' }}>{user?.email ?? '—'}</div>
          </div>
          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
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
              setOpen(false);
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

  const symbolId = pathname.startsWith('/symbol/') ? pathname.split('/')[2] : null;
  const pageTitle = symbolId ? BY_ID[symbolId]?.sym ?? 'Symbol' : TITLES[pathname] ?? 'FNT';

  const navLink = (href: string, label: string, icon: IconName, mobile: boolean) => {
    const active = isActive(href, pathname);
    return mobile ? (
      <Link
        key={href}
        href={href}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '3px',
          flex: 1,
          padding: '7px 0',
          color: active ? 'var(--brand)' : 'var(--faint)',
          fontSize: '11px',
          fontWeight: 500,
          textDecoration: 'none',
        }}
      >
        <Icon name={icon} size={20} />
        <span>{label}</span>
      </Link>
    ) : (
      <Link
        key={href}
        href={href}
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
        }}
      >
        <Icon name={icon} size={18} />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <Tape />

      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <aside
          className="fnt-desktop-only"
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
          {NAV.map(([href, label, icon]) => navLink(href, label, icon, false))}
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

        <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <header
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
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
            <button type="button" onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme" className="fnt-icon-btn" style={iconBtn}>
              <Icon name={hydrated && theme === 'light' ? 'moon' : 'sun'} size={18} />
            </button>
            <button type="button" title="Alerts" aria-label="Alerts" className="fnt-icon-btn" style={{ ...iconBtn, position: 'relative' }}>
              <Icon name="bell" size={18} />
              <span style={{ position: 'absolute', top: '9px', right: '10px', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--down)' }} />
            </button>
            <AccountMenu />
          </header>

          <div style={{ flex: 1, padding: '22px', paddingBottom: '104px', maxWidth: '1340px', width: '100%', margin: '0 auto' }}>{children}</div>
        </main>
      </div>

      <nav
        className="fnt-mobile-only"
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
    </div>
  );
}
