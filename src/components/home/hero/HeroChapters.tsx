import type { HeroSlide } from './heroData';

type Props = { slides: HeroSlide[]; activeIndex: number; onSelect: (index: number) => void };

/**
 * Three dots for the three photographs: plain buttons with `aria-current`, not
 * a tablist (there is no tab panel). The current one fills while it is on
 * screen; the section sets --gh-progress, so nothing re-renders per frame.
 */
export function HeroChapters({ slides, activeIndex, onSelect }: Props) {
  return (
    <nav className="gh-hero__chapters" aria-label="Hero chapters">
      {slides.map((slide, index) => (
        <button key={slide.id} type="button" onClick={() => onSelect(index)} aria-current={index === activeIndex ? 'true' : undefined}>
          <span>{slide.title}</span>
          <i aria-hidden />
        </button>
      ))}
    </nav>
  );
}
