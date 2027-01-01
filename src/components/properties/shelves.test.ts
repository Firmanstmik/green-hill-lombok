import { describe, expect, it } from 'vitest';
import type { Property } from '@/data/mockData';
import { placeShelves, shelvesOf } from './shelves';

const make = (type: string, count: number, featured = false) =>
  Array.from({ length: count }, (_, i) => ({ id: `${type}-${i}`, title: type, type, featured, features: {} }) as unknown as Property);

describe('opportunity shelves', () => {
  it('puts every opportunity on exactly one shelf, unknown kinds included', () => {
    const all = [...make('Land', 5), ...make('Villa', 2), ...make('Boat', 1)];
    const ids = shelvesOf(all).flatMap((shelf) => shelf.items.map((p) => p.id));
    expect(ids.sort()).toEqual(all.map((p) => p.id).sort());
  });

  it('opens a shelf with the featured opportunity', () => {
    const [plain, star] = [make('Land', 1)[0], { ...make('Land', 1, true)[0], id: 'star' }];
    expect(shelvesOf([plain, star])[0].items[0].id).toBe('star');
  });

  it('stands short shelves side by side and reports the room left', () => {
    const { placed, rest } = placeShelves(shelvesOf([...make('Land', 3), ...make('Villa', 2), ...make('Development', 1)]), 4);
    expect(placed.map((s) => [s.id, s.span])).toEqual([['land', 3], ['development', 1], ['villa', 2]]);
    expect(rest).toBe(2);
  });

  it('offers a full line when the last one is full or there is nothing yet', () => {
    expect(placeShelves(shelvesOf(make('Land', 9)), 4)).toMatchObject({ placed: [{ span: 4 }], rest: 4 });
    expect(placeShelves([], 3).rest).toBe(3);
  });
});
