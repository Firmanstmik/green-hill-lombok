import { useEffect, useRef, useState, type CSSProperties } from 'react';
import crest from '@/assets/greenhill/opening/crest.webp';
import mark from '@/assets/greenhill/opening/mark.webp';
import name from '@/assets/greenhill/opening/name.webp';
import place from '@/assets/greenhill/opening/place.webp';
import sun from '@/assets/greenhill/opening/sun.webp';
import wave from '@/assets/greenhill/opening/wave.webp';
import { introState } from './introState';
import './BrandIntro.css';

/** The logo needs this long to draw itself and be read… */
const DRAW_MS = 2750;
/** …and the page is never held back longer than this. */
const MAX_MS = 5000;
/** The sun opens into the page (BrandIntro.css). */
const OPEN_MS = 1820;
/** A visitor who skips gets a short fade instead. */
const SKIP_MS = 350;
/** Extra wait for the first hero photograph, so the page opens on the picture. */
const HERO_IMAGE_MS = 1500;
/** On a fast load the page settles behind the white first, so the drawing never stutters. */
const SETTLE_MS = 600;
/** Longest wait for the parts of the logo before the drawing starts. */
const LOGO_MS = 1200;

const SEEN_KEY = 'gh-opening-seen';
const PARTS = { sun, crest, wave, mark, name, place };

/** Left and right edge of each letter of GREEN HILL, in % of the logo's width. */
const LETTERS = [
  [0, 11.2], [12, 23.5], [24, 33], [34, 43], [43.8, 56],
  [62, 74], [75, 81], [82, 91], [91.9, 100],
];

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function heroImageReady(): Promise<void> {
  const img = document.querySelector<HTMLImageElement>('.gh-hero-img');
  if (!img || img.complete) return Promise.resolve();
  return Promise.race([
    new Promise<void>((resolve) => {
      img.addEventListener('load', () => resolve(), { once: true });
      img.addEventListener('error', () => resolve(), { once: true });
    }),
    sleep(HERO_IMAGE_MS),
  ]);
}

function logoReady(): Promise<unknown> {
  const parts = Object.values(PARTS).map((src) => {
    const img = new Image();
    img.src = src;
    return img.decode?.().catch(() => undefined);
  });
  return Promise.race([Promise.all(parts), sleep(LOGO_MS)]);
}

/** Admin, auth and developer pages have their own loading states. */
const SKIP = /^\/(?:[a-z]{2}\/)?(?:admin|auth|invoice|email-preview|dashboard)(?:\/|$)/;

/** The logo in index.html has already been on screen this long: the page itself is the better welcome. */
const SLOW_MS = 2000;

/** A slow phone or connection goes straight to the page. */
function isSlow(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(connection?.saveData) || /2g|3g/.test(connection?.effectiveType ?? '') || (import.meta.env.PROD && performance.now() > SLOW_MS);
}

function shouldOpen(): boolean {
  if (typeof window === 'undefined' || SKIP.test(window.location.pathname)) return false;
  // Not inside the admin's live preview (an embedded frame or ?cms-preview): it would replay on every save.
  if (window.self !== window.top || /[?&]cms-preview=1/.test(window.location.search)) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (isSlow()) return false;
  try {
    return sessionStorage.getItem(SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

/**
 * The opening of the public site, once per visit. The hills of the logo are
 * drawn, its sun rises, the letters follow; then that sun grows into the way in
 * to the page. A click, a key or a scroll skips it. It waits for the page and
 * the hero photograph, but never longer than MAX_MS.
 */
export function BrandIntro() {
  const [phase, setPhase] = useState<'load' | 'draw' | 'open' | 'skip' | 'done'>(() => {
    const show = shouldOpen();
    // Set before the first route loader renders, so it stays blank under the opening.
    introState.active = show;
    return show ? 'load' : 'done';
  });
  const skipRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (phase === 'done') return;
    let cancelled = false;
    let skipped = false;
    const skip = new Promise<void>((resolve) => {
      skipRef.current = () => {
        skipped = true;
        resolve();
      };
    });
    const onSkip = () => skipRef.current();
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    events.forEach((type) => window.addEventListener(type, onSkip, { passive: true }));

    void (async () => {
      const page = Promise.race([introState.pageReady.then(heroImageReady), sleep(MAX_MS)]);
      const settled = Promise.race([introState.pageReady.then(() => sleep(80)), sleep(SETTLE_MS)]);
      await Promise.race([Promise.all([logoReady(), settled]), skip]);
      if (cancelled) return;
      setPhase('draw');
      await Promise.all([page, Promise.race([sleep(DRAW_MS), skip])]);
      if (cancelled) return;
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {
        // Private mode without storage: the opening simply plays again next time.
      }
      introState.active = false;
      setPhase(skipped ? 'skip' : 'open');
      await sleep(skipped ? SKIP_MS : OPEN_MS);
      if (!cancelled) setPhase('done');
    })();

    return () => {
      cancelled = true;
      events.forEach((type) => window.removeEventListener(type, onSkip));
    };
    // Runs once for the cold load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === 'done') return null;
  return (
    <div className="gh-open" data-phase={phase} role="status">
      <span className="sr-only">Opening Green Hill</span>
      {phase !== 'load' && (
        <div className="gh-open__logo" aria-hidden>
          <div className="gh-open__sky">
            <img className="gh-open__part gh-open__sun" src={sun} alt="" />
          </div>
          <img className="gh-open__part gh-open__mark" src={mark} alt="" />
          <img className="gh-open__part gh-open__crest" src={crest} alt="" />
          <img className="gh-open__part gh-open__wave" src={wave} alt="" />
          {LETTERS.map(([from, to], i) => (
            <span key={from} className="gh-open__letter" style={{ clipPath: `inset(72% ${100 - to}% 12% ${from}%)`, '--i': i } as CSSProperties}>
              <img className="gh-open__part" src={name} alt="" />
            </span>
          ))}
          <img className="gh-open__part gh-open__place" src={place} alt="" />
        </div>
      )}
    </div>
  );
}
