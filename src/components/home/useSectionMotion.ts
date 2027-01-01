import { useLayoutEffect, type RefObject } from 'react';
import { introState } from '@/components/brand/introState';

/** What moves, and how. The movements themselves live in gh-motion.css. */
const PARTS: [kind: string, selector: string][] = [
  ['line', ':is(.gh-home__section, .gh-opps-hero, .gh-lo-hero, .gh-by-hero, .gh-nt-hero, .gh-nt-close, .gh-pv-hero, .gh-en, .gh-ab-band, .gh-pr-head, .gh-pr-close) .gh-home__title > span'],
  ['text', ':is(.gh-home__head, .gh-welcome__words, .gh-quiet__words, .gh-why__words, .gh-buying header, .gh-talk__words) > :not(.gh-home__title, ul)'],
  ['text', ':is(.gh-nt-hero__words, .gh-nt-head, .gh-nt-view__words, .gh-nt-close__words) > :not(.gh-home__title), .gh-nt-view nav, .gh-nt-note header > *, .gh-nt-note__body > section'],
  ['text', '.gh-by-hero__words > :not(.gh-home__title), .gh-by-lead, .gh-by-end__words > :not(.gh-home__title), .gh-lo-hero__words > :not(.gh-home__title), .gh-lo-head > div, .gh-lo-south__words > :not(.gh-home__title), .gh-lo-reece__words > :not(.gh-home__title), .gh-lo-end__words > :not(.gh-home__title), .gh-opps-hero__words > p, .gh-find, .gh-kinds__end, .gh-shelf__head, .gh-shelves__bar, .gh-invite__words > *'],
  ['text', ':is(.gh-pv-hero__words, .gh-pv-head, .gh-pv-why__words, .gh-pv-talk__words, .gh-en__words, .gh-ab-ties__words, .gh-ab-end) > :not(.gh-home__title, ul, .gh-reece), .gh-pv-prompts > li'],
  ['text', '.gh-pr-where, .gh-pr-head > :is(.gh-pr-lead, .gh-pr-price, .gh-pr-key), .gh-pr-part, .gh-pr-others__head, .gh-pr-close__words > :not(.gh-home__title)'],
  ['photo', '.gh-pr-shot, .gh-pr-close__photo, .gh-en__view, .gh-home__section .gh-view:not(.gh-pv-tile .gh-view, .gh-lo-card .gh-view, .gh-by-step .gh-view, .gh-nt-card .gh-view), .gh-opps-hero__photo, .gh-lo-hero__photo, .gh-by-hero__photo, .gh-nt-hero__photo, .gh-nt-note__photo'],
  ['card', '.gh-pr-card, .gh-pr-why, .gh-ab-round, .gh-ab-card, .gh-ab-ties li, .gh-pv-tile, .gh-pv-steps > li, .gh-pv-points, .gh-pv-form, .gh-nt-lead, .gh-nt-card, .gh-place, .gh-tile, .gh-lo-card, .gh-by-step, .gh-kinds__list > li, :is(.gh-quiet__paths, .gh-why__place, .gh-buying ul, .gh-talk__steps) > li'],
  ['pop', '.gh-welcome__photo > :is(figcaption, .gh-welcome__seal)'],
];
const STEP_MS = 75;
const LAST_STEP = 7;
/** Longest movement plus longest delay; afterwards the element is left untouched. */
const DONE_MS = 2800;

/**
 * Brings each part of the homepage and the opportunities page in once, as it is reached. Parts that arrive
 * together follow each other in reading order. Nothing is hidden unless this
 * hook is running, so the page is complete without it or with reduced motion.
 * `edge` is how far above the bottom of the window a part has to come first.
 */
export function useSectionMotion(root: RefObject<HTMLElement>, edge = '10%') {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const timers = new Set<number>();
    const release = (node: HTMLElement) => {
      node.removeAttribute('data-motion');
      node.removeAttribute('data-seen');
      node.style.removeProperty('--wait');
    };
    const show = (node: HTMLElement, order: number) => {
      observer.unobserve(node);
      if (!node.dataset.motion || node.dataset.seen) return;
      node.style.setProperty('--wait', `${Math.min(order, LAST_STEP) * STEP_MS}ms`);
      node.dataset.seen = 'true';
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        release(node);
      }, DONE_MS);
      timers.add(timer);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry, order) => show(entry.target as HTMLElement, order));
      },
      // Open far above and to the side: a jump down the page shows what was passed, and a card row arrives whole.
      { rootMargin: `100000px 10000px -${edge} 10000px` },
    );

    const prepare = (scope: ParentNode) => {
      const found: HTMLElement[] = [];
      for (const [kind, selector] of PARTS) {
        const nodes = [...scope.querySelectorAll<HTMLElement>(selector)];
        if (scope instanceof HTMLElement && scope.matches(selector)) nodes.push(scope);
        for (const node of nodes) {
          if (node.dataset.motion) continue;
          node.dataset.motion = kind;
          found.push(node);
        }
      }
      found
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
        .forEach((node) => (waiting ? waiting.push(node) : observer.observe(node)));
    };

    // Under the opening logo nothing would be seen moving: the photograph is simply there when
    // the sun opens onto it, and the rest follows.
    let waiting: HTMLElement[] | null = introState.active ? [] : null;
    let frame = 0;
    const begin = () => {
      if (introState.active) {
        frame = requestAnimationFrame(begin);
        return;
      }
      const parts = waiting ?? [];
      waiting = null;
      parts.forEach((node) => observer.observe(node));
    };
    prepare(el);
    if (waiting) {
      el.querySelectorAll<HTMLElement>('.gh-opps-hero__photo, .gh-lo-hero__photo, .gh-by-hero__photo, .gh-nt-hero__photo').forEach(release);
      frame = requestAnimationFrame(begin);
    }

    // The property cards arrive with their data, after the page itself.
    const arrivals = new MutationObserver((changes) => {
      for (const change of changes) for (const node of change.addedNodes) if (node instanceof HTMLElement) prepare(node);
    });
    arrivals.observe(el, { childList: true, subtree: true });

    // A keyboard visitor never lands on something still hidden.
    const onFocus = (event: FocusEvent) => {
      const part = (event.target as HTMLElement).closest<HTMLElement>('[data-motion]');
      if (part) show(part, 0);
    };
    el.addEventListener('focusin', onFocus);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      arrivals.disconnect();
      el.removeEventListener('focusin', onFocus);
      timers.forEach((timer) => window.clearTimeout(timer));
      el.querySelectorAll<HTMLElement>('[data-motion]').forEach(release);
    };
  }, [root, edge]);
}
