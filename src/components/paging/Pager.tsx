import type { RefObject } from 'react';
import { GhIconCaretLeft, GhIconCaretRight } from '@/components/brand/GhIcons';
import { pageNumbers, type Pages } from '@/lib/usePages';
import './pager.css';

export type PagerWords = {
  label: string;
  previous: string;
  next: string;
  /** "Page {n}" for the number buttons. */
  page: string;
  /** "Page {page} of {pages}" */
  position: string;
  /** "{from} to {to} of {total}" */
  range: string;
};

const fill = (text: string, values: Record<string, number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));

/**
 * Previous, the page numbers and Next, under any list that runs over more than
 * one page. Turning a page brings the start of the list (`top`) back into view.
 */
export function Pager({ pages: shown, words, top, className = '' }: { pages: Pages<unknown>; words: PagerWords; top?: RefObject<HTMLElement>; className?: string }) {
  const { page, pages, from, to, total, setPage } = shown;
  if (pages < 2) return null;

  const turn = (next: number) => {
    setPage(next);
    const start = top?.current;
    if (!start) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => start.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }));
  };

  return (
    <nav className={`gh-pager ${className}`.trim()} aria-label={words.label}>
      <p className="gh-pager__range" role="status">{fill(words.range, { from, to, total })}</p>
      <button type="button" className="gh-pager__turn gh-pager__turn--back" disabled={page === 1} onClick={() => turn(page - 1)}>
        <GhIconCaretLeft size={16} />
        <span>{words.previous}</span>
      </button>
      <ol className="gh-pager__numbers">
        {pageNumbers(page, pages).map((number, i) =>
          number === null ? (
            <li key={`gap-${i}`} className="gh-pager__gap" aria-hidden>…</li>
          ) : (
            <li key={number}>
              <button type="button" aria-label={fill(words.page, { n: number })} aria-current={number === page ? 'page' : undefined} onClick={() => number !== page && turn(number)}>
                {number}
              </button>
            </li>
          ),
        )}
      </ol>
      <span className="gh-pager__position" aria-hidden>{fill(words.position, { page, pages })}</span>
      <button type="button" className="gh-pager__turn gh-pager__turn--on" disabled={page === pages} onClick={() => turn(page + 1)}>
        <span>{words.next}</span>
        <GhIconCaretRight size={16} />
      </button>
    </nav>
  );
}
