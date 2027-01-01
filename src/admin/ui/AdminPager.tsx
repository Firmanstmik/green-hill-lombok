import type { RefObject } from 'react';
import { Pager } from '@/components/paging/Pager';
import type { Pages } from '@/lib/usePages';

const WORDS = {
  label: 'Pages',
  previous: 'Previous',
  next: 'Next',
  page: 'Page {n}',
  position: 'Page {page} of {pages}',
  range: 'Showing {from} to {to} of {total}',
};

/** Under every list in the admin; absent while everything fits on one page. */
export function AdminPager({ pages, top }: { pages: Pages<unknown>; top?: RefObject<HTMLElement> }) {
  return <Pager pages={pages} words={WORDS} top={top} className="gha-pager" />;
}
