import { useState } from 'react';
import type { HeroSlide } from './heroData';

type Props = { slides: HeroSlide[]; activeIndex: number; reduceMotion: boolean };

/** The hero photographs. The one being left stays underneath while the next fades in over it. */
export function HeroStage({ slides, activeIndex, reduceMotion }: Props) {
  const [turn, setTurn] = useState<{ active: number; previous: number | null }>({ active: activeIndex, previous: null });
  if (turn.active !== activeIndex) setTurn({ active: activeIndex, previous: reduceMotion ? null : turn.active });

  return (
    <div className="gh-hero__stage">
      {slides.map((slide, index) => {
        const active = index === turn.active;
        if (!active && index !== turn.previous) return null;
        return (
          <div
            key={slide.id}
            className={`gh-hero__plate${active ? ' is-active' : ''}${active && turn.previous !== null ? ' is-arriving' : ''}`}
            aria-hidden={active ? undefined : true}
          >
            <img
              src={slide.src}
              alt={active ? slide.alt : ''}
              className="gh-hero-img"
              style={{ '--gh-focus-desktop': slide.focus.desktop, '--gh-focus-mobile': slide.focus.mobile } as React.CSSProperties}
              draggable={false}
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'low'}
              decoding={index === 0 ? 'sync' : 'async'}
              width={slide.width}
              height={slide.height}
            />
          </div>
        );
      })}
      <div className="gh-hero__shade" aria-hidden />
    </div>
  );
}
