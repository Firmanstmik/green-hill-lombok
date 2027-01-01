import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { GhIconCaretLeft, GhIconCaretRight } from '@/components/brand/GhIcons';
import { useLanguage } from '@/contexts/LanguageContext';
import { OpportunityTile } from './OpportunityTile';
import type { PlacedShelf } from './shelves';

/** More than this on one row is a list to page through, not a shelf. */
const SHELF_MOST = 8;

/** One kind of opportunity on a row that scrolls when it holds more than it shows. */
export function OpportunityShelf({ shelf, first, onAll }: { shelf: PlacedShelf; first: boolean; onAll?: () => void }) {
  const { t } = useLanguage();
  const row = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const read = useCallback(() => {
    const el = row.current;
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);
  useEffect(() => {
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [read, shelf.items.length, shelf.span]);

  const move = (way: 1 | -1) => {
    const el = row.current;
    el?.scrollBy({ left: way * el.clientWidth * 0.9, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // A long shelf shows its first few; the rest have a page of their own.
  const shown = onAll && shelf.items.length > SHELF_MOST ? shelf.items.slice(0, SHELF_MOST) : shelf.items;

  const headingId = `gh-shelf-${shelf.id}`;
  return (
    <section className="gh-shelf" style={{ gridColumn: `span ${shelf.span}` }} aria-labelledby={headingId}>
      <header className="gh-shelf__head">
        <h2 id={headingId}>{t(`properties.archive.shelves.${shelf.id}`)}</h2>
        {edge.start && edge.end ? null : (
          <div className="gh-shelf__steps">
            {onAll ? (
              <button type="button" className="gh-shelf__all" onClick={onAll}>
                {t('properties.archive.viewAll')} {shelf.items.length}
                <span className="sr-only">, {t(`properties.archive.shelves.${shelf.id}`)}</span>
              </button>
            ) : null}
            <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label={t('properties.archive.scrollBack')}>
              <GhIconCaretLeft size={16} />
            </button>
            <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label={t('properties.archive.scrollOn')}>
              <GhIconCaretRight size={16} />
            </button>
          </div>
        )}
      </header>
      <div className="gh-shelf__row" ref={row} onScroll={read} data-count={shelf.items.length} style={{ '--per': shelf.span } as CSSProperties}>
        {shown.map((property, i) => (
          <OpportunityTile key={property.id} property={property} eager={first && i < 4} />
        ))}
      </div>
    </section>
  );
}
