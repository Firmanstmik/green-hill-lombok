import { Photo } from '@/components/media/Photo';
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { useHeroOpen } from '@/components/home/hero/useHeroOpen';

export type Panel = { id: string; label: string; src: string; focus?: string };

const REDUCED = '(prefers-reduced-motion: reduce)';

/**
 * The parts of the page as photographs on the outside of a wide drum. They
 * fan out from one when the page opens, the drum follows the pointer a little,
 * and each photograph leads to its part. On a phone the row is swiped.
 */
export function LombokPanorama({ panels, label }: { panels: Panel[]; label: string }) {
  const open = useHeroOpen();
  const [fanned, setFanned] = useState(false);
  const row = useRef<HTMLUListElement>(null);
  const middle = (panels.length - 1) / 2;

  // The closed drum has to be painted once, or arriving from another page would skip the fan.
  useEffect(() => {
    if (!open) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setFanned(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  // A phone begins with the middle photograph, so the bend shows on both sides.
  useEffect(() => {
    const el = row.current;
    const centre = el?.children[Math.floor(middle)] as HTMLElement | undefined;
    if (el && centre && el.scrollWidth > el.clientWidth) el.scrollLeft = centre.offsetLeft - (el.clientWidth - centre.offsetWidth) / 2;
  }, [middle]);

  useEffect(() => {
    const el = row.current;
    const stage = el?.closest<HTMLElement>('.gh-lo-hero');
    if (!el || !stage || !window.matchMedia?.('(hover: hover) and (min-width: 768px)').matches || window.matchMedia(REDUCED).matches) return;
    let aim = 0;
    let now = 0;
    let frame = 0;
    const step = () => {
      now += (aim - now) * 0.07;
      el.style.setProperty('--look', `${now.toFixed(3)}deg`);
      frame = Math.abs(aim - now) > 0.01 ? requestAnimationFrame(step) : 0;
    };
    const follow = (next: number) => {
      aim = next;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onMove = (e: PointerEvent) => follow((0.5 - e.clientX / window.innerWidth) * 9);
    const onLeave = () => follow(0);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const go = (e: MouseEvent, id: string) => {
    const part = document.getElementById(id);
    if (!part || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    part.scrollIntoView({ block: part.offsetHeight > window.innerHeight * 0.8 ? 'start' : 'center', behavior: window.matchMedia?.(REDUCED).matches ? 'auto' : 'smooth' });
    part.focus({ preventScroll: true });
  };

  return (
    <nav className="gh-drum" data-open={fanned || undefined} aria-label={label}>
      <ul className="gh-drum__row" ref={row}>
        {panels.map((panel, i) => (
          <li key={panel.id} style={{ '--n': i - middle, '--far': Math.abs(i - middle) } as CSSProperties}>
            <a href={`#${panel.id}`} onClick={(e) => go(e, panel.id)}>
              <Photo src={panel.src} alt="" style={panel.focus ? { objectPosition: panel.focus } : undefined} width={520} height={680} decoding="async" />
              <span>{panel.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
