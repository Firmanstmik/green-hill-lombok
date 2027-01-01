import { Photo } from '@/components/media/Photo';
import { useId, useRef, type ReactNode } from 'react';
import { usePathStory } from './usePathStory';

export type BuyingStep = { id: string; label: string; title: string; detail?: string; icon: ReactNode; photo: string; focus?: string };

/** The questions as stops along one line; `children` is where the line ends, and hears when the sun gets there. */
export function BuyingPath({ label, steps, children }: { label: string; steps: BuyingStep[]; children: (ended: boolean) => ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const mask = useId();
  const { path, ink, sun, ended } = usePathStory(root, steps.length);

  return (
    <div ref={root} className="gh-by-path">
      {path ? (
        <svg className="gh-by-line" viewBox={`0 0 ${path.w} ${path.h}`} width={path.w} height={path.h} aria-hidden focusable="false">
          <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={path.w} height={path.h}>
            <path ref={ink} d={path.line} stroke="#fff" strokeWidth="18" />
          </mask>
          <path className="gh-by-line__track" d={path.track} />
          <path className="gh-by-line__track gh-by-line__arrows" d={path.arrows} />
          <g mask={`url(#${mask})`}>
            <path className="gh-by-line__ink" d={path.track} />
            <path className="gh-by-line__ink gh-by-line__arrows" d={path.arrows} />
          </g>
          <g ref={sun} className="gh-by-sun" data-up={ended || undefined}>
            <circle r="15" />
            <circle r="7" />
          </g>
        </svg>
      ) : null}
      <ol className="gh-by-steps" aria-label={label}>
        {steps.map((step) => (
          <li key={step.id} id={step.id} tabIndex={-1} data-stop className="gh-by-stop">
            <article className="gh-by-step" aria-labelledby={`gh-by-${step.id}`}>
              <span className="gh-by-step__tab"><span>{step.label}</span></span>
              <div className="gh-view gh-by-step__photo">
                <Photo src={step.photo} alt="" style={{ objectPosition: step.focus }} width={900} height={1200} loading="lazy" decoding="async" />
              </div>
              <div className="gh-by-step__words">
                {step.icon}
                <h2 id={`gh-by-${step.id}`}>{step.title}</h2>
                {step.detail ? <p>{step.detail}</p> : null}
              </div>
            </article>
          </li>
        ))}
      </ol>
      {children(ended)}
    </div>
  );
}
