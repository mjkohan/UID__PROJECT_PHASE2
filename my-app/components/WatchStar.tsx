'use client';

import { useApp } from '@/lib/store';
import { starStyle } from '@/lib/ui';
import { Icon } from './Icon';

/** Star toggle. Renders inert until hydrated so SSR markup matches. */
export function WatchStar({ id, size = 16 }: { id: string; size?: number }) {
  const { hydrated, isWatched, toggleWatch } = useApp();
  const active = hydrated && isWatched(id);
  return (
    <button
      type="button"
      title={active ? 'Remove from watchlist' : 'Add to watchlist'}
      aria-label={active ? 'Remove from watchlist' : 'Add to watchlist'}
      aria-pressed={active}
      style={starStyle(active)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWatch(id);
      }}
    >
      <Icon name="star" size={size} />
    </button>
  );
}
