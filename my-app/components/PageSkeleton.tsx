/**
 * Placeholder shown while a route loads.
 *
 * It mirrors the shape of the page that is coming, which is what makes
 * a wait feel shorter than a spinner does: the layout is already there,
 * only the values are missing. The polite announcement is for anyone
 * who cannot see the shimmer.
 */
export function PageSkeleton({ rows = 4, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <p aria-live="polite" className="fnt-sr-only">
        {label}…
      </p>
      <div className="fnt-skeleton" style={{ height: '14px', width: '180px' }} />
      <div className="fnt-skeleton" style={{ height: '38px', width: '100%', maxWidth: '420px' }} />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="fnt-skeleton" style={{ height: '62px', width: '100%' }} />
      ))}
    </div>
  );
}
