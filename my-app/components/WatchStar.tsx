'use client';

import { BY_ID } from '@/lib/market';
import { useApp } from '@/lib/store';
import { starStyle } from '@/lib/ui';
import { toggleWatchUndoable } from '@/lib/watchlist';
import { Icon } from './Icon';

/**
 * Star toggle. Renders inert until hydrated so SSR markup matches.
 *
 * The label names the instrument rather than saying "Add to watchlist"
 * twenty times over: on the markets grid a screen-reader user hears
 * only the labels, and twenty identical ones tell them nothing.
 */
export function WatchStar({ id, size = 16 }: { id: string; size?: number }) {
  const { hydrated, isWatched } = useApp();
  const active = hydrated && isWatched(id);
  const sym = BY_ID[id]?.sym ?? id.toUpperCase();
  const label = active ? `Remove ${sym} from watchlist` : `Add ${sym} to watchlist`;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      style={starStyle(active)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWatchUndoable(id);
      }}
    >
      <Icon name="star" size={size} />
    </button>
  );
}
