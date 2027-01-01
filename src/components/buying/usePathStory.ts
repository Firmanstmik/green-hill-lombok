import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

type Box = { left: number; right: number; top: number; height: number };
type Path = { w: number; h: number; line: string; track: string; arrows: string; until: string[]; tops: number[] };

/** How far down the window the sun keeps itself while someone reads. */
const READING_LINE = 0.66;
const TOP_SPEED = 1500;
const GAP = 7;

/** Where a stop is in the page's own layout, untouched by anything that is moving. */
function boxOf(el: HTMLElement, root: HTMLElement): Box {
  let [left, top] = [0, 0];
  for (let at: HTMLElement | null = el; at && at !== root; at = at.offsetParent as HTMLElement | null) {
    left += at.offsetLeft;
    top += at.offsetTop;
  }
  return { left, right: left + el.offsetWidth, top, height: el.offsetHeight };
}

/** From the edge of the text to the middle of a tab on a phone (half of --tab). */
const TAB_MIDDLE = 23;

/** On a phone the line comes out below the words, crosses the page and drops onto the next tab. */
function drawNarrow(stops: Box[], w: number, h: number): Path {
  const sides = [stops[0].left + TAB_MIDDLE, stops[0].right - TAB_MIDDLE];
  let line = `M${sides[0]} ${stops[0].top + 1}`;
  let track = '';
  let arrows = '';
  const until = [''];
  stops.slice(1).forEach((next, i) => {
    const x = sides[i % 2];
    const last = i === stops.length - 2;
    const to = last ? (next.left + next.right) / 2 : sides[(i + 1) % 2];
    const way = to > x ? 1 : -1;
    const start = stops[i].top + stops[i].height + 14;
    const end = next.top - (last ? 0 : GAP);
    const y = Math.min((start + end) / 2 - 4, start + 38);
    const r = Math.min(20, (end - start) / 3);
    const cross = `V${y - r}Q${x} ${y} ${x + way * r} ${y}H${to - way * r}Q${to} ${y} ${to} ${y + r}V${end}`;
    line += `L${x} ${start}${cross}`;
    track += `M${x} ${start}${cross}`;
    if (!last) arrows += `M${to - 5} ${end - 6}L${to} ${end}L${to + 5} ${end - 6}`;
    until.push(line);
  });
  return { w, h, line, track, arrows, until, tops: stops.map((stop) => stop.top) };
}

/** One line from stop to stop: out of the side of a card, around a soft corner, down into the next. */
function draw(stops: Box[], w: number, h: number): Path {
  const first = stops[0];
  const at = (n: number) => Math.round(n * 10) / 10;
  let line = `M${at((first.left + first.right) / 2)} ${at(first.top + first.height * 0.4)}`;
  let track = '';
  let arrows = '';
  const until = [''];
  stops.slice(1).forEach((next, i) => {
    const from = stops[i];
    const last = i === stops.length - 2;
    const middle = (from.left + from.right) / 2;
    const goal = (next.left + next.right) / 2;
    if (last && goal > from.left && goal < from.right) {
      // The end lies right below the last card: straight down.
      line += `L${at(goal)} ${at(from.top + from.height)}V${at(next.top)}`;
      track += `M${at(goal)} ${at(from.top + from.height + GAP)}V${at(next.top)}`;
      until.push(line);
      return;
    }
    const way = goal > middle ? 1 : -1;
    const edge = way > 0 ? from.right : from.left;
    const x = goal;
    const y = from.top + from.height * 0.4;
    const end = next.top - (last ? 0 : GAP);
    const r = Math.min(26, Math.abs(x - edge), (end - y) / 2);
    const bend = `H${at(x - way * r)}Q${at(x)} ${at(y)} ${at(x)} ${at(y + r)}V${at(end)}`;
    line += `L${at(edge)} ${at(y)}${bend}`;
    track += `M${at(edge)} ${at(y)}${bend}`;
    // At the last stop the sun itself is the end of the line.
    if (!last) arrows += `M${at(x - 5)} ${at(end - 6)}L${at(x)} ${at(end)}L${at(x + 5)} ${at(end - 6)}`;
    until.push(line);
  });
  return { w, h, line, track, arrows, until, tops: stops.map((stop) => stop.top) };
}

/**
 * The line that leads through the page. Each child marked `data-stop` is a stop.
 * As the visitor reads on, the sun follows the line; a stop it reaches gets
 * `data-reached`. It never runs back. Without motion the whole line is simply there.
 */
export function usePathStory(root: RefObject<HTMLElement>, count: number) {
  const ink = useRef<SVGPathElement>(null);
  const sun = useRef<SVGGElement>(null);
  const done = useRef(0);
  const [path, setPath] = useState<Path | null>(null);
  /** The sun has come to the end of the line. */
  const [ended, setEnded] = useState(false);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const stops = [...el.querySelectorAll<HTMLElement>('[data-stop]')].map((stop) => boxOf(stop, el));
      if (stops.length < 2) return;
      const shape = window.matchMedia('(max-width: 899px)').matches ? drawNarrow : draw;
      setPath(shape(stops, el.offsetWidth, el.offsetHeight));
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [root, count]);

  useLayoutEffect(() => {
    const el = root.current;
    const pen = ink.current;
    if (!el || !pen || !path || !pen.getTotalLength || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stops = [...el.querySelectorAll<HTMLElement>('[data-stop]')];
    const total = pen.getTotalLength();
    const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const arrive = path.until.map((d) => {
      if (!d) return 0;
      ruler.setAttribute('d', d);
      return ruler.getTotalLength();
    });
    pen.style.strokeDasharray = `${total} ${total}`;
    el.dataset.live = 'true';

    let now = done.current * total;
    let frame = 0;
    let before = 0;
    const show = () => {
      done.current = total ? now / total : 0;
      pen.style.strokeDashoffset = String(total - now);
      const point = pen.getPointAtLength(now);
      sun.current?.setAttribute('transform', `translate(${point.x} ${point.y})`);
    };
    const reading = () => window.innerHeight * READING_LINE - el.getBoundingClientRect().top;
    /** The furthest point of the line above the reading height; the line only ever runs down. */
    const goal = (y: number) => {
      let low = 0;
      let high = total;
      for (let i = 0; i < 14; i++) {
        const mid = (low + high) / 2;
        if (pen.getPointAtLength(mid).y <= y) low = mid;
        else high = mid;
      }
      return high >= total ? total : low;
    };
    const tick = (time: number) => {
      const dt = before ? Math.min(0.05, (time - before) / 1000) : 1 / 60;
      before = time;
      const y = reading();
      const left = goal(y) - now;
      if (left > 0.5) now += Math.min(left * (1 - Math.exp(-dt * 4.5)), TOP_SPEED * dt);
      stops.forEach((stop, i) => {
        if (!stop.dataset.reached && now >= arrive[i] - 3 && y >= path.tops[i]) stop.dataset.reached = 'true';
      });
      if (stops[stops.length - 1].dataset.reached) setEnded(true);
      show();
      if (left > 0.5) frame = requestAnimationFrame(tick);
      else frame = before = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    show();
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      delete el.dataset.live;
      pen.style.strokeDasharray = pen.style.strokeDashoffset = '';
    };
  }, [root, path]);

  return { path, ink, sun, ended };
}
