'use client';

import Link from 'next/link';
import { closeOverlay, useOverlayName } from '@/lib/overlays';
import { SHORTCUTS } from '@/lib/shortcuts';
import { ghostBtn } from '@/lib/ui';
import { Dialog } from './Dialog';
import { ShortcutTable } from './ShortcutTable';

export function ShortcutsHelp() {
  const active = useOverlayName();
  return (
    <Dialog
      open={active === 'shortcuts'}
      onClose={closeOverlay}
      title="Keyboard shortcuts"
      description="Everything here can also be done with the mouse. Nothing destructive is bound to a single key."
      width={520}
      footer={
        <>
          <Link href="/help" onClick={closeOverlay} style={{ ...ghostBtn, textDecoration: 'none' }}>
            Open full help
          </Link>
          <button type="button" onClick={closeOverlay} style={ghostBtn}>
            Close
          </button>
        </>
      }
    >
      <ShortcutTable groups={SHORTCUTS} />
    </Dialog>
  );
}
