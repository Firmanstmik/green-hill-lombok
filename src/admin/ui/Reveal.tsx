import { useEffect, useState, type ReactNode } from 'react';

/** How long a fold takes (admin-look.css, `.gha-reveal`), plus a frame. */
const FOLD_MS = 440;

/** Content that unfolds and folds away. Once folded, it leaves the page. */
export function Reveal({ open, id, children }: { open: boolean; id?: string; children: ReactNode }) {
  const [kept, setKept] = useState(open);
  if (open && !kept) setKept(true);
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setKept(false), FOLD_MS);
    return () => window.clearTimeout(timer);
  }, [open]);
  return (
    <div className="gha-reveal" id={id} data-open={open} {...(open ? {} : { inert: '' })}>
      <div>{open || kept ? children : null}</div>
    </div>
  );
}

/**
 * Brings an element to rest while the page around it is still folding: it is
 * moved a little every frame, so it never jumps. Any scroll by hand wins.
 */
export function glideTo(element: HTMLElement, block: 'start' | 'center' = 'start') {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const from = element.getBoundingClientRect().top;
  const began = performance.now();
  let stopped = false;
  const stop = () => {
    stopped = true;
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
  };
  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
  const step = (now: number) => {
    if (stopped || !element.isConnected) return stop();
    const progress = Math.min(1, Math.max(0, now - began) / FOLD_MS);
    const eased = calm ? 1 : 1 - (1 - progress) ** 3;
    const box = element.getBoundingClientRect();
    const rest = block === 'center' ? (window.innerHeight - box.height) / 2 : parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    window.scrollBy({ top: box.top - (from + (rest - from) * eased), behavior: 'instant' });
    if (progress < 1) requestAnimationFrame(step);
    else stop();
  };
  requestAnimationFrame(step);
}
