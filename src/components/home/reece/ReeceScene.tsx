import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { SCENES, type SceneName } from './scenes';
import './reece.css';

type State = 'playing' | 'paused' | 'done';

/**
 * Reece at work, one small story per section. It is told when the visitor
 * reaches it, waits while it is out of sight, and can be paused or seen again.
 * With reduced motion the finished picture is shown.
 */
export function ReeceScene({ name, className = '', onSpeak, cue = false }: { name: SceneName; className?: string; onSpeak?: (speaking: boolean) => void; /** For a scene that waits: go on now. */ cue?: boolean }) {
  const { t } = useLanguage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef(SCENES[name].begin ?? 0);
  const go = useRef(cue);
  go.current = cue;
  const cued = useRef<number>();
  const photo = useRef<HTMLImageElement>();
  const speak = useRef(onSpeak);
  speak.current = onSpeak;
  const [state, setState] = useState<State>('playing');
  const playing = state === 'playing';

  useEffect(() => {
    const el = canvas.current;
    // Without a canvas (or without the wish for motion) there is nothing to run.
    const ctx = typeof ResizeObserver === 'undefined' ? null : el?.getContext('2d');
    if (!el || !ctx) return;
    const scene = SCENES[name];
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let last = 0;
    let speaking: boolean | undefined;

    const draw = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)];
      if (el.width !== pw || el.height !== ph) {
        el.width = pw;
        el.height = ph;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      scene.draw(ctx, w, h, quiet ? scene.still : clock.current, photo.current?.naturalWidth ? photo.current : undefined, quiet ? 0 : cued.current);
    };
    const tick = (now: number) => {
      // A slow frame or a hidden tab never makes him jump.
      clock.current += Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      if (scene.waits && go.current) cued.current ??= clock.current;
      const over = scene.waits ? Math.max(cued.current ?? Infinity, scene.arrives ?? 0) + scene.length : scene.length;
      if (!scene.loops && clock.current >= over) {
        clock.current = over;
        draw();
        setState('done');
        return;
      }
      draw();
      const talks = Boolean(photo.current?.naturalWidth && scene.speaks?.(clock.current));
      if (talks !== speaking) speak.current?.((speaking = talks));
      frame = requestAnimationFrame(tick);
    };

    const size = new ResizeObserver(draw);
    size.observe(el);
    const sight = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        last = 0;
        if (entry.isIntersecting && scene.photo && !photo.current && !quiet) {
          photo.current = new Image();
          photo.current.src = scene.photo;
        }
        if (entry.isIntersecting && playing && !quiet) frame = requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );
    sight.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      sight.disconnect();
    };
  }, [name, playing]);

  const press = () => {
    if (state === 'done') {
      clock.current = SCENES[name].begin ?? 0;
      cued.current = undefined;
    }
    setState(playing ? 'paused' : 'playing');
  };
  const action = t(`reeceScenes.${state === 'playing' ? 'pause' : state === 'done' ? 'replay' : 'play'}`);

  return (
    <div className={`gh-reece gh-reece--${name} ${className}`.trim()} data-state={state}>
      <canvas ref={canvas} role="img" aria-label={t(`reeceScenes.${name}`)} />
      <button type="button" onClick={press} aria-label={action} title={action}>
        <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden focusable="false">
          {state === 'playing' && <path d="M5.500 4h3v12h-3zM11.500 4h3v12h-3z" />}
          {state === 'paused' && <path d="M6.500 3.800v12.400L16 10z" />}
          {state === 'done' && <path d="M10 3.500a6.500 6.500 0 1 0 6.400 7.700h-2.100A4.500 4.500 0 1 1 10 5.500c1.200 0 2.200.4 3 1.200L10.800 9H17V2.800l-2.500 2.500A6.500 6.500 0 0 0 10 3.500Z" />}
        </svg>
      </button>
    </div>
  );
}
