'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef } from 'react';
import { useOverlay } from '@/lib/overlay';
import { TOUR_VERSION, useApp } from '@/lib/store';
import { closeTour, goToStep, startTour, TOUR_LENGTH, TOUR_STEPS, useTourRuntime } from '@/lib/tour';
import { ghostBtn, linkBtn, overlayPanel, primaryBtn } from '@/lib/ui';
import { Icon } from './Icon';

const CARD_W = 340;
const GAP = 14;
const PAD = 8;

/**
 * Positions the spotlight and the step card by writing styles onto refs
 * rather than into React state.
 *
 * Two reasons. Layout measurement in an effect followed by setState is
 * a lint error in this repo (and a double render). And the position has
 * to track scroll and resize, which would otherwise mean a state update
 * per animation frame.
 */
function place(anchorEl: Element | null, spot: HTMLDivElement | null, card: HTMLDivElement | null) {
  if (!card) return;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (!anchorEl) {
    if (spot) spot.style.display = 'none';
    card.style.top = `${Math.max(20, vh / 2 - card.offsetHeight / 2)}px`;
    card.style.left = `${Math.max(16, vw / 2 - card.offsetWidth / 2)}px`;
    return;
  }

  const r = anchorEl.getBoundingClientRect();
  if (spot) {
    spot.style.display = 'block';
    spot.style.top = `${r.top - PAD}px`;
    spot.style.left = `${r.left - PAD}px`;
    spot.style.width = `${r.width + PAD * 2}px`;
    spot.style.height = `${r.height + PAD * 2}px`;
  }

  const h = card.offsetHeight;
  const below = r.bottom + GAP;
  const above = r.top - GAP - h;
  // Prefer under the target; flip above when there is no room; as a last
  // resort pin it to the viewport so the card is never off screen.
  const top = below + h < vh - 12 ? below : above > 12 ? above : Math.max(12, vh - h - 12);
  const left = Math.min(Math.max(12, r.left + r.width / 2 - CARD_W / 2), vw - CARD_W - 12);
  card.style.top = `${top}px`;
  card.style.left = `${left}px`;
}

/** Once per page load, so a re-render can never restart the tour under the user. */
let autoStartChecked = false;

export function Tour() {
  const { open, index } = useTourRuntime();
  const step = TOUR_STEPS[index];
  const router = useRouter();
  const pathname = usePathname();
  const { setTour, setChecklist, hydrated, user, tour } = useApp();

  // First run: offer the tour once, unprompted, to a signed-in user who
  // has not seen this version of it. Skipping or finishing records the
  // decision, and Settings gives the user a way back to it — a dialogue
  // the system started must always be findable again.
  useEffect(() => {
    if (autoStartChecked || !hydrated || !user) return;
    autoStartChecked = true;
    if (!tour.seen || tour.version < TOUR_VERSION) startTour(0);
  }, [hydrated, user, tour.seen, tour.version]);

  const cardRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const bodyId = useId();

  const finish = useCallback(
    (completed: boolean) => {
      closeTour();
      setTour({ seen: true, version: TOUR_VERSION });
      if (completed) setChecklist({ toured: true });
    },
    [setTour, setChecklist],
  );

  const onClose = useCallback(() => finish(false), [finish]);
  useOverlay(open, cardRef, onClose);

  // Walk the real app: each step declares the route it belongs on.
  useEffect(() => {
    if (!open || !step) return;
    if (pathname !== step.route) router.push(step.route);
  }, [open, step, pathname, router]);

  // Find the anchor and keep the highlight glued to it.
  useEffect(() => {
    if (!open || !step) return;
    let frame = 0;
    let tries = 0;
    let scrolled = false;

    const reposition = () => {
      const el = step.anchor ? document.querySelector(`[data-tour="${step.anchor}"]`) : null;
      // The route change is async; retry for ~40 frames instead of giving
      // up and dropping the user into an unhighlighted step.
      if (step.anchor && !el && tries < 40) {
        tries += 1;
        frame = requestAnimationFrame(reposition);
        return;
      }
      if (el && !scrolled) {
        scrolled = true;
        el.scrollIntoView({ block: 'center', behavior: 'auto' });
      }
      place(el, spotRef.current, cardRef.current);
    };

    reposition();
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [open, step, pathname]);

  // Arrow keys move between steps; Escape is handled by useOverlay.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (index < TOUR_LENGTH - 1) goToStep(index + 1);
        else finish(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (index > 0) goToStep(index - 1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, index, finish]);

  if (!open || !step) return null;

  const last = index === TOUR_LENGTH - 1;

  return (
    <>
      <div className="fnt-scrim" style={{ background: 'transparent' }} onClick={onClose} />
      <div ref={spotRef} className="fnt-spotlight" aria-hidden="true" />
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        style={{
          ...overlayPanel,
          position: 'fixed',
          zIndex: 72,
          width: CARD_W + 'px',
          maxWidth: 'calc(100vw - 24px)',
          padding: '16px 16px 14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ color: 'var(--brand)', display: 'flex' }}>
            <Icon name="compass" size={16} />
          </span>
          {/* Showing the number of steps in a process is what stops a
              wizard feeling open-ended. */}
          <span aria-live="polite" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--faint)', letterSpacing: '.03em' }}>
            STEP {index + 1} OF {TOUR_LENGTH}
          </span>
          <span style={{ flex: 1 }} />
          <button type="button" onClick={onClose} style={linkBtn}>
            Skip tour
          </button>
        </div>

        <h2 id={titleId} style={{ margin: '0 0 6px', fontSize: '15.5px', fontWeight: 700 }}>
          {step.title}
        </h2>
        <p id={bodyId} style={{ margin: 0, fontSize: '13px', lineHeight: 1.6, color: 'var(--muted)' }}>
          {step.body}
        </p>

        <div
          role="progressbar"
          aria-valuenow={index + 1}
          aria-valuemin={1}
          aria-valuemax={TOUR_LENGTH}
          aria-label="Tour progress"
          style={{ height: '3px', borderRadius: '3px', background: 'var(--hover)', margin: '14px 0 12px', overflow: 'hidden' }}
        >
          <div style={{ width: `${((index + 1) / TOUR_LENGTH) * 100}%`, height: '100%', background: 'var(--brand)' }} />
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button type="button" onClick={() => goToStep(index - 1)} disabled={index === 0} style={{ ...ghostBtn, opacity: index === 0 ? 0.45 : 1 }}>
            <Icon name="back" size={15} /> Back
          </button>
          <span style={{ flex: 1 }} />
          <button type="button" onClick={() => (last ? finish(true) : goToStep(index + 1))} style={primaryBtn}>
            {last ? 'Finish' : 'Next'}
            {!last && <Icon name="chev" size={15} />}
          </button>
        </div>
      </div>
    </>
  );
}
