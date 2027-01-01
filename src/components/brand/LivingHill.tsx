import { useId } from 'react';
import './LivingHill.css';

/** One wave every 32 units, filled to the foot, so it can flow without a seam. */
const swell = (y: number, rise: number) => `M-32 ${y}${`q8-${rise} 16 0t16 0`.repeat(3)}V50H-32Z`;

/**
 * Green Hill as a small living emblem: an endless day over the hill. The gold
 * sun rises and sets behind it, the moon takes over, and the logo's swell keeps
 * flowing. Decorative; with reduced motion it rests in the morning.
 */
export function LivingHill({ className = '' }: { className?: string }) {
  const id = `gh-living-${useId().replace(/:/g, '')}`;
  return (
    <svg className={`gh-living ${className}`.trim()} viewBox="0 0 48 48" aria-hidden focusable="false">
      <defs>
        <clipPath id={id}><circle cx="24" cy="24" r="24" /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="48" height="48" fill="#f0c67f" />
        <rect className="gh-living__day" width="48" height="48" fill="#dfe8c9" />
        <g className="gh-living__night">
          <rect width="48" height="48" fill="#17382e" />
          <g className="gh-living__sky"><path d="M26.4 42.6a5 5 0 1 1-4.2 7.6 5.4 5.4 0 0 0 4.2-7.6Z" fill="#f6ecd0" /></g>
        </g>
        <g className="gh-living__sky">
          <circle className="gh-living__sun" cx="24" cy="13" r="5.4" />
        </g>
        <path d="M-2 40C8 38 13 21.5 23 21.5S36 34 50 37v13H-2Z" fill="#2f5d3a" />
        <path d="M23 21.5C32 21.5 36 34 50 37v4C36 40 33 25 23 21.5Z" fill="#6d9150" />
        <path className="gh-living__night" d="M-2 40C8 38 13 21.5 23 21.5S36 34 50 37v13H-2Z" fill="#17382e" fillOpacity=".4" />
        <path className="gh-living__swell gh-living__swell--gold" d={swell(37.4, 4.6)} fill="#e0b266" />
        <path className="gh-living__swell" d={swell(40, 3.8)} fill="#17382e" />
      </g>
    </svg>
  );
}
