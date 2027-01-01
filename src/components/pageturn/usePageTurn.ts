import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType, type Location } from 'react-router-dom';
import { pageWait } from './pageWait';

/** closing: the curtain comes down over the old page. waiting: the new page gets ready under it. opening: it lifts. */
export type TurnPhase = 'idle' | 'closing' | 'waiting' | 'opening';
export type TurnTiming = { close: number; least: number; open: number };

/** A page never stays covered longer than this, whatever it is still loading. */
const MOST_MS = 6000;
/** Photographs get this long to arrive before the page is shown without them. */
const PHOTOS_MS = 1300;

/** The photographs in view have arrived (or nothing in view is a photograph). */
function photosReady(): boolean {
  return [...document.images].every((image) => {
    if (image.complete || image.loading === 'lazy') return true;
    const box = image.getBoundingClientRect();
    return box.width === 0 || box.bottom < 0 || box.top > window.innerHeight;
  });
}

/**
 * Moving to another page shows a short loading moment instead of an abrupt
 * swap: the old page stays until it is covered, the new one appears when its
 * code and first photographs are there. Returns the address to render now.
 *
 * `pageOf` names the page an address belongs to. Addresses of the same page
 * (another filter, tab or language) pass straight through, and so do
 * redirects and a new record receiving its own address.
 */
export function usePageTurn(pageOf: (pathname: string) => string, { close, least, open }: TurnTiming): { location: Location; phase: TurnPhase } {
  const location = useLocation();
  const action = useNavigationType();
  const [shown, setShown] = useState(location);
  const [phase, setPhase] = useState<TurnPhase>('idle');
  const started = useRef(0);

  const samePage = pageOf(location.pathname) === pageOf(shown.pathname);
  const covered = phase === 'waiting';
  const straight = samePage || covered || (action === 'REPLACE' && phase === 'idle');

  useLayoutEffect(() => {
    if (location === shown) return;
    if (straight) {
      setShown(location);
      if (samePage && phase === 'closing') setPhase('opening');
      return;
    }
    started.current = performance.now();
    setPhase('closing');
    const timer = window.setTimeout(() => {
      setShown(location);
      setPhase('waiting');
    }, close);
    return () => window.clearTimeout(timer);
    // Only a new address starts a turn; the phases it goes through do not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  useEffect(() => {
    if (phase === 'waiting') {
      const timer = window.setInterval(() => {
        const passed = performance.now() - started.current;
        const ready = !pageWait.active && (passed > PHOTOS_MS || photosReady());
        if (passed >= MOST_MS || (passed >= least && ready)) setPhase('opening');
      }, 40);
      return () => window.clearInterval(timer);
    }
    if (phase === 'opening') {
      const timer = window.setTimeout(() => setPhase('idle'), open);
      return () => window.clearTimeout(timer);
    }
  }, [phase, least, open]);

  return { location: straight ? location : shown, phase };
}
