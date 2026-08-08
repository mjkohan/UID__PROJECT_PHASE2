import { Fragment } from 'react';
import type { ShortcutGroup } from '@/lib/shortcuts';
import { kbd } from '@/lib/ui';

/** Shared by the ? sheet and the help page so the two can never drift apart. */
export function ShortcutTable({ groups }: { groups: ShortcutGroup[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {groups.map((g) => (
        <div key={g.group}>
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.05em', color: 'var(--faint)', marginBottom: '7px' }}>
            {g.group.toUpperCase()}
          </div>
          <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', rowGap: '7px', columnGap: '14px', alignItems: 'center' }}>
            {g.rows.map((r) => (
              <Fragment key={r.description}>
                <dt style={{ fontSize: '13px', color: 'var(--muted)' }}>{r.description}</dt>
                <dd style={{ margin: 0, display: 'flex', gap: '4px', alignItems: 'center' }}>
                  {r.keys.map((k, i) => (
                    <Fragment key={k + i}>
                      {i > 0 && <span style={{ fontSize: '11px', color: 'var(--faint)' }}>{r.join === 'then' ? 'then' : '+'}</span>}
                      <span style={kbd}>{k}</span>
                    </Fragment>
                  ))}
                </dd>
              </Fragment>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
