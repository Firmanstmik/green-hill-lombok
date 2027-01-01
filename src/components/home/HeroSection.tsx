import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { HeroContent } from './hero/HeroContent';
import { HeroFounder } from './hero/HeroFounder';
import { HeroChapters } from './hero/HeroChapters';
import { HeroSearch } from './hero/HeroSearch';
import { HeroStage } from './hero/HeroStage';
import { useHeroOpen } from './hero/useHeroOpen';
import { HERO_AUTO_MS, HERO_SLIDES, type HeroSlide } from './hero/heroData';
import { useContentImage, useContentText } from '@/content/hooks';
import { useLanguage } from '@/contexts/LanguageContext';

/**
 * Knows which hero photographs are decoded and ready to show. Warms them in
 * order — the one on screen, then the next — so a crossfade never reveals an
 * empty plate. The next one waits until the page itself is open: a slow phone
 * spends its first seconds on what can be seen.
 */
function useHeroImages(slides: HeroSlide[], activeIndex: number, open: boolean) {
  const ready = useRef(new Map<string, Promise<void>>());
  const done = useRef(new Set<string>());

  const load = useCallback((src: string): Promise<void> => {
    const known = ready.current.get(src);
    if (known) return known;
    const promise = new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      const finish = () => {
        done.current.add(src);
        resolve();
      };
      img.onload = () => (typeof img.decode === 'function' ? img.decode().then(finish, finish) : finish());
      img.onerror = finish; // never hold the hero on a broken file
      img.src = src;
    });
    ready.current.set(src, promise);
    return promise;
  }, []);

  const here = slides[activeIndex].src;
  const next = slides[(activeIndex + 1) % slides.length].src;
  useEffect(() => {
    let timer = 0;
    let cancelled = false;
    void load(here).then(() => {
      if (!cancelled && open) timer = window.setTimeout(() => void load(next), NEXT_PHOTO_MS);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [here, next, load, open]);

  return { isReady: (src: string) => done.current.has(src), load };
}

/** After the page has opened, and well before the next photograph is due. */
const NEXT_PHOTO_MS = 2200;
/** The widths at which the hero stands upright (gh-home.css). */
const PHONE = '(max-width: 639px)';

/** The three hero chapters with Reece's published photographs, names and descriptions. */
function useEditableHeroSlides(): HeroSlide[] {
  const { t } = useLanguage();
  const i1 = useContentImage('home.hero.slide1', HERO_SLIDES[0].src, 'cms.home.hero.slide1.alt');
  const i2 = useContentImage('home.hero.slide2', HERO_SLIDES[1].src, 'cms.home.hero.slide2.alt');
  const i3 = useContentImage('home.hero.slide3', HERO_SLIDES[2].src, 'cms.home.hero.slide3.alt');
  const t1 = useContentText('cms.home.hero.slide1.title');
  const t2 = useContentText('cms.home.hero.slide2.title');
  const t3 = useContentText('cms.home.hero.slide3.title');
  const [phone] = useState(() => window.matchMedia(PHONE).matches);
  return [
    [i1, t1],
    [i2, t2],
    [i3, t3],
  ].map(([image, title], index) => {
    const base = HERO_SLIDES[index];
    const img = image as ReturnType<typeof useContentImage>;
    return {
      ...base,
      src: phone && !img.custom ? base.phone : img.src,
      alt: img.alt || base.alt,
      title: (title as string | undefined) || t(base.titleKey),
      focus: img.custom && img.focus ? { desktop: img.focus, mobile: img.focus } : base.focus,
    };
  });
}

/** Homepage hero: one photograph, one promise, and a way straight into the collection. */
export function HeroSection() {
  const reduceMotion = useReducedMotion();
  const [slide, setSlide] = useState(0);
  const open = useHeroOpen();
  /**
   * Autoplay halts for independent reasons — keyboard focus inside the hero,
   * the hero scrolled out of view, the tab hidden. Tracking them separately
   * stops one reason from clearing another's pause.
   */
  const [holds, setHolds] = useState({ focus: false, hover: false, offscreen: false, hidden: false });
  const paused = holds.focus || holds.hover || holds.offscreen || holds.hidden;
  const slides = useEditableHeroSlides();
  const total = slides.length;
  const pauseRef = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);
  /** Written straight to CSS: the chapter wave fills without re-rendering the hero. */
  const setProgress = useCallback((value: number) => {
    sectionRef.current?.style.setProperty('--gh-progress', value.toFixed(4));
  }, []);

  const hold = useCallback(
    (key: keyof typeof holds, value: boolean) =>
      setHolds((h) => (h[key] === value ? h : { ...h, [key]: value })),
    []
  );

  const images = useHeroImages(slides, slide, open);
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const slidesRef = useRef(slides);
  slidesRef.current = slides;

  /** A chosen chapter shows as soon as its photograph is ready (at most 1.2 s), and its timer starts afresh. */
  const goTo = useCallback(
    (index: number) => {
      const target = ((index % total) + total) % total;
      const show = () => {
        setSlide(target);
        setProgress(0);
      };
      const src = slidesRef.current[target].src;
      if (imagesRef.current.isReady(src)) {
        show();
        return;
      }
      void Promise.race([imagesRef.current.load(src), new Promise((r) => setTimeout(r, 1200))]).then(show);
    },
    [total, setProgress]
  );

  useEffect(() => {
    pauseRef.current = paused;
  }, [paused]);

  /** Don't burn frames advancing a hero nobody is looking at. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => hold('offscreen', !entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(el);

    const onVisibility = () => hold('hidden', document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hold]);

  useEffect(() => {
    if (reduceMotion) {
      setProgress(1);
      return;
    }

    if (!open) return;

    let frame = 0;
    let start = performance.now();
    let frozenElapsed = 0;
    let isFrozen = false;

    const tick = (now: number) => {
      if (pauseRef.current) {
        if (!isFrozen) {
          frozenElapsed = now - start;
          isFrozen = true;
        }
        frame = requestAnimationFrame(tick);
        return;
      }

      if (isFrozen) {
        start = now - frozenElapsed;
        isFrozen = false;
      }

      const ratio = Math.min(1, (now - start) / HERO_AUTO_MS);
      setProgress(ratio);

      // Turn the page only once the next photograph is decoded (no empty plate).
      const next = (slide + 1) % total;
      if (ratio >= 1 && imagesRef.current.isReady(slidesRef.current[next].src)) {
        setSlide(next);
        setProgress(0);
        return;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [slide, total, reduceMotion, open, setProgress]);

  return (
    <section
      ref={sectionRef}
      className="gh-hero"
      aria-roledescription="carousel"
      aria-label="Green Hill Lombok"
      onFocusCapture={(e) => {
        // Keyboard focus pauses the story; a mouse click on a chapter does not.
        if ((e.target as HTMLElement).matches?.(':focus-visible')) hold('focus', true);
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hold('focus', false);
      }}
    >
      <div
        className="gh-hero__frame"
        onPointerEnter={(e) => e.pointerType === 'mouse' && hold('hover', true)}
        onPointerLeave={() => hold('hover', false)}
      >
        <HeroStage slides={slides} activeIndex={slide} reduceMotion={!!reduceMotion} />
        <HeroContent open={open} />
        <HeroFounder open={open} />
        <HeroChapters slides={slides} activeIndex={slide} onSelect={goTo} />
      </div>
      <HeroSearch />

      <p className="sr-only" aria-live="polite">
        {slides[slide].title}
      </p>
    </section>
  );
}
