import { useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

export type Pages<T> = {
  /** What stands on this page. */
  items: T[];
  page: number;
  pages: number;
  total: number;
  /** Position of the first and last item shown, counted from 1. */
  from: number;
  to: number;
  setPage: (page: number) => void;
};

/** Cuts a list into pages. The first page may hold a different number, for lists with an opening. */
export function pageOf<T>(list: T[], wanted: number, size: number, first = size): Omit<Pages<T>, 'setPage'> {
  const total = list.length;
  const pages = total <= first ? 1 : 1 + Math.ceil((total - first) / size);
  const page = Math.min(Math.max(1, Number.isFinite(wanted) ? Math.trunc(wanted) : 1), pages);
  const start = page === 1 ? 0 : first + (page - 2) * size;
  const items = list.slice(start, page === 1 ? first : start + size);
  return { items, page, pages, total, from: total ? start + 1 : 0, to: start + items.length };
}

/** Which numbers a pager shows; `null` is a gap. First, last, and the neighbours of the current page. */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const near = page <= 4 ? [1, 2, 3, 4, 5] : page >= pages - 3 ? [pages - 4, pages - 3, pages - 2, pages - 1, pages] : [page - 1, page, page + 1];
  return [...(near[0] === 1 ? [] : [1, null]), ...near, ...(near[near.length - 1] === pages ? [] : [null, pages])];
}

/**
 * One page of a list. The page is part of the address (`?page=2`), so Back,
 * a reload and a shared link all return to the same place. When `resetKey`
 * changes (another search or filter) the list starts again at its first page.
 */
export function usePages<T>(list: T[], { size, first, param = 'page', resetKey }: { size: number; first?: number; param?: string; resetKey?: string }): Pages<T> {
  const [params, setParams] = useSearchParams();
  const result = pageOf(list, Number(params.get(param) ?? 1), size, first);

  const setPage = useCallback(
    (page: number, replace = false) => {
      const next = new URLSearchParams(params);
      if (page <= 1) next.delete(param);
      else next.set(param, String(page));
      setParams(next, { replace });
    },
    [params, param, setParams],
  );

  const lastKey = useRef(resetKey);
  useEffect(() => {
    if (lastKey.current === resetKey) return;
    lastKey.current = resetKey;
    if (params.has(param)) setPage(1, true);
  }, [resetKey, params, param, setPage]);

  return { ...result, setPage };
}
