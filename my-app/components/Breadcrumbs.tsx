import Link from 'next/link';
import { Fragment } from 'react';
import { Icon } from './Icon';

export type Crumb = { label: string; href?: string };

/**
 * Where am I, and how do I get back one level?
 *
 * The last crumb is the current page and carries aria-current, so the
 * trail reads as a position rather than as four more links.
 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          listStyle: 'none',
          margin: 0,
          padding: 0,
          fontSize: '12.5px',
          color: 'var(--faint)',
          flexWrap: 'wrap',
        }}
      >
        <li>
          <Link href="/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>
            FNT
          </Link>
        </li>
        {trail.map((c, i) => (
          <Fragment key={c.label + i}>
            <li aria-hidden="true" style={{ display: 'flex', opacity: 0.7 }}>
              <Icon name="chev" size={13} />
            </li>
            <li>
              {c.href ? (
                <Link href={c.href} style={{ color: 'var(--muted)', textDecoration: 'none' }}>
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" style={{ color: 'var(--text)', fontWeight: 600 }}>
                  {c.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
