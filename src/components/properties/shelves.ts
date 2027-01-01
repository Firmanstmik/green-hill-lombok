import type { Property } from '@/data/mockData';
import { opportunityLensOf } from './opportunityMeta';

export type ShelfId = ReturnType<typeof opportunityLensOf>;
export type Shelf = { id: ShelfId; items: Property[] };
/** A shelf with the number of columns it takes. */
export type PlacedShelf = Shelf & { span: number };

const ORDER: ShelfId[] = ['land', 'villa', 'development', 'private', 'other'];

/** The collection by kind, featured opportunities first. Every opportunity stands on exactly one shelf. */
export function shelvesOf(properties: Property[]): Shelf[] {
  return ORDER.map((id) => ({
    id,
    items: properties
      .filter((property) => opportunityLensOf(property) === id)
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))),
  })).filter((shelf) => shelf.items.length > 0);
}

/**
 * Short shelves share a line, so a small collection never looks half empty.
 * `rest` is what the last line leaves free (a full line when it leaves nothing).
 */
export function placeShelves(shelves: Shelf[], columns: number): { placed: PlacedShelf[]; rest: number } {
  const lines: { free: number; shelves: PlacedShelf[] }[] = [];
  for (const shelf of shelves) {
    const span = Math.min(shelf.items.length, columns);
    let line = lines.find(({ free }) => free >= span);
    if (!line) lines.push((line = { free: columns, shelves: [] }));
    line.shelves.push({ ...shelf, span });
    line.free -= span;
  }
  // The line with room for the invitation closes the page.
  lines.sort((a, b) => a.free - b.free);
  return { placed: lines.flatMap((line) => line.shelves), rest: lines[lines.length - 1]?.free || columns };
}
