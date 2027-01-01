import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

/** Leaf and stem are drawn for a column this wide; a phone gets the same drawing, smaller. */
const COLUMN = 104;
const LEAF = 'M0 0C-3-5-11-5-14-12C-10-13-8-14-8-17C-7-23-3-27 0-33C3-27 7-23 8-17C8-14 10-13 14-12C11-5 3-5 0 0Z';
const VEINS = 'M0-2V-27M0-9L-8-12M0-9L8-12M0-16L-4-20M0-16L4-20';

const wander = (y: number) => COLUMN / 2 + 13 * Math.sin(y / 104) + 5 * Math.sin(y / 43 + 1);
/** The same small irregularities on every visit. */
const vary = (i: number) => Math.abs((Math.sin(i * 91.7) * 4375.5) % 1);

function grow(height: number) {
  let stem = `M${wander(0).toFixed(1)} 0`;
  for (let y = 12; y <= height; y += 12) stem += `L${wander(y).toFixed(1)} ${y}`;
  const leaves = [];
  for (let y = 26, i = 0; y < height - 14; y += 31 + vary(i) * 21, i++) {
    const side = i % 2 ? 1 : -1;
    leaves.push({ y, x: wander(y), turn: side * (102 + vary(i + 7) * 40), size: 0.78 + vary(i + 3) * 0.56, tone: Math.floor(vary(i + 11) * 3) });
  }
  return { stem, leaves };
}

/** A climbing vine beside the notes. It grows as the page is read and never shrinks back. */
export function NotesVine() {
  const box = useRef<HTMLDivElement>(null);
  const stem = useRef<SVGPathElement>(null);
  const grown = useRef(0);
  const [size, setSize] = useState({ width: COLUMN, height: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize((was) => (was.width === el.offsetWidth && was.height === el.offsetHeight ? was : { width: el.offsetWidth, height: el.offsetHeight }));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const scale = size.width / COLUMN || 1;
  const length = Math.round(size.height / scale);
  const plant = useMemo(() => grow(length), [length]);

  useEffect(() => {
    const el = box.current;
    const line = stem.current;
    if (!el || !line || !length || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const leaves = [...el.querySelectorAll<SVGGElement>('[data-at]')];
    el.dataset.live = 'true';
    let frame = 0;
    const draw = () => {
      line.style.strokeDashoffset = String(1 - grown.current);
      for (const leaf of leaves) if (Number(leaf.dataset.at) < grown.current * length) leaf.dataset.open = 'true';
    };
    const step = () => {
      const place = el.getBoundingClientRect();
      const reached = Math.min(1, Math.max(0, (window.innerHeight * 0.74 - place.top) / place.height));
      const left = reached - grown.current;
      if (left <= 0.0005) {
        frame = 0;
        return;
      }
      grown.current = left < 0.002 ? reached : grown.current + left * 0.07;
      draw();
      frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    draw();
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [length]);

  return (
    <div ref={box} className="gh-nt-vine" aria-hidden>
      <svg width={size.width} height={size.height} viewBox={`0 0 ${COLUMN} ${length || 1}`}>
        <path ref={stem} className="gh-nt-vine__stem" d={plant.stem} pathLength={1} />
        {plant.leaves.map((leaf) => (
          <g key={leaf.y} transform={`translate(${leaf.x.toFixed(1)} ${leaf.y.toFixed(1)}) rotate(${leaf.turn.toFixed(1)}) scale(${leaf.size.toFixed(2)})`}>
            <g className="gh-nt-vine__leaf" data-at={Math.round(leaf.y)} data-tone={leaf.tone}>
              <path className="gh-nt-vine__stalk" d="M0 0Q2-6 0-11" />
              <g transform="translate(0 -10)">
                <path d={LEAF} />
                <path className="gh-nt-vine__veins" d={VEINS} />
              </g>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
