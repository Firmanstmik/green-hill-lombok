import { describe, expect, it } from 'vitest';
import { pageNumbers, pageOf } from './usePages';

const list = Array.from({ length: 30 }, (_, i) => i + 1);

describe('pageOf', () => {
  it('cuts a list into pages and says what is shown', () => {
    expect(pageOf(list, 2, 12)).toMatchObject({ page: 2, pages: 3, from: 13, to: 24, total: 30 });
    expect(pageOf(list, 3, 12).items).toEqual([25, 26, 27, 28, 29, 30]);
  });
  it('keeps an address from outside within the list', () => {
    expect(pageOf(list, 99, 12).page).toBe(3);
    expect(pageOf(list, NaN, 12).page).toBe(1);
    expect(pageOf(list, -4, 12).page).toBe(1);
    expect(pageOf([], 2, 12)).toMatchObject({ page: 1, pages: 1, from: 0, to: 0 });
  });
  it('shows every item exactly once, also with a different first page', () => {
    for (const first of [3, 12]) {
      const { pages } = pageOf(list, 1, 12, first);
      expect(Array.from({ length: pages }, (_, i) => pageOf(list, i + 1, 12, first).items).flat()).toEqual(list);
    }
  });
});

describe('pageNumbers', () => {
  it('lists a few pages in full and shortens many around the current one', () => {
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
    expect(pageNumbers(1, 12)).toEqual([1, 2, 3, 4, 5, null, 12]);
    expect(pageNumbers(6, 12)).toEqual([1, null, 5, 6, 7, null, 12]);
    expect(pageNumbers(12, 12)).toEqual([1, null, 8, 9, 10, 11, 12]);
  });
});
