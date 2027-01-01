import { Photo } from '@/components/media/Photo';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HomeHeading } from '@/components/home/HomeHeading';
import { ReeceScene } from '@/components/home/reece/ReeceScene';

export type SouthView = { id: string; label: string; icon: ReactNode; src: string; alt: string; focus?: string };

const STAY_MS = 5200;

/** South Lombok in four words; each word shows its own photograph. They take turns until someone chooses. */
export function SouthLombok({ title, body, views }: { title: string; body: string; views: SouthView[] }) {
  const root = useRef<HTMLElement>(null);
  const [now, setNow] = useState(0);
  const [turns, setTurns] = useState(false);
  const [chosen, setChosen] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver(([entry]) => setTurns(entry.isIntersecting), { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const running = turns && !chosen && !held;
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setNow((i) => (i + 1) % views.length), STAY_MS);
    return () => window.clearTimeout(timer);
  }, [running, now, views.length]);

  return (
    <section
      id="south"
      ref={root}
      tabIndex={-1}
      className="gh-home__section"
      aria-labelledby="gh-lo-south-title"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="gh-home__panel gh-lo-south">
        <ReeceScene name="look" />
        <div className="gh-lo-south__words">
          <HomeHeading id="gh-lo-south-title" text={title} />
          <i className="gh-lo-rule" aria-hidden />
          <p>{body}</p>
          <ul className="gh-lo-south__views" data-running={running || undefined}>
            {views.map((view, i) => (
              <li key={view.id}>
                <button
                  type="button"
                  aria-pressed={i === now}
                  onClick={() => {
                    setChosen(true);
                    setNow(i);
                  }}
                >
                  {view.icon}
                  <span>{view.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="gh-lo-south__stage">
          {views.map((view, i) => (
            <Photo
              key={view.id}
              src={view.src}
              alt={i === now ? view.alt : ''}
              aria-hidden={i !== now}
              data-on={i === now || undefined}
              style={view.focus ? { objectPosition: view.focus } : undefined}
              width={1400}
              height={933}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
