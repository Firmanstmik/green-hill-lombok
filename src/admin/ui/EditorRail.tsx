import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check } from './icons';

export type StepState = 'done' | 'todo' | 'optional' | 'none';
export type RailStep<Id extends string> = { id: Id; label: string; icon: ReactNode; state: StepState };

const SPOKEN: Record<StepState, string> = { done: ', complete', todo: ', needs attention', optional: ', optional', none: '' };

/**
 * The parts of one record on a single rail: a drawing and a word each, a green
 * tick where nothing is missing, and a white thumb that glides to the open part.
 */
export function EditorRail<Id extends string>({ steps, current, onPick }: { steps: RailStep<Id>[]; current: Id; onPick: (id: Id) => void }) {
  const rail = useRef<HTMLElement>(null);
  const index = Math.max(0, steps.findIndex((step) => step.id === current));

  // On a phone the rail is wider than the screen: keep the open part in view.
  useLayoutEffect(() => {
    const el = rail.current;
    const open = el?.querySelector<HTMLElement>('[aria-current]');
    if (!el || !open || el.scrollWidth <= el.clientWidth) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo?.({ left: open.offsetLeft - (el.clientWidth - open.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }, [index]);

  return (
    <nav className="gha-rail" aria-label="Editor steps" ref={rail}>
      <ol style={{ '--count': steps.length, '--at': index } as CSSProperties}>
        {steps.map((step) => (
          <li key={step.id}>
            <button type="button" className="gha-rail__step" data-state={step.state} aria-current={step.id === current ? 'step' : undefined} onClick={() => onPick(step.id)}>
              <span className="gha-rail__icon" aria-hidden>
                {step.icon}
                {step.state === 'done' ? <i><Check size={9} strokeWidth={3.4} /></i> : step.state === 'todo' ? <i /> : null}
              </span>
              <span>{step.label}</span>
              <span className="gha-sr-only">{SPOKEN[step.state]}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Back and Next, always within reach at the foot of the editor. `children` is what stands between them. */
export function StepBar<Id extends string>({ steps, current, onPick, children, last }: { steps: RailStep<Id>[]; current: Id; onPick: (id: Id) => void; children?: ReactNode; last?: ReactNode }) {
  const index = steps.findIndex((step) => step.id === current);
  const next = steps[index + 1];
  return (
    <div className="gha-stage__nav">
      <button type="button" className="gha-btn gha-btn--secondary" disabled={index <= 0} onClick={() => onPick(steps[index - 1].id)}>
        <ArrowLeft size={16} aria-hidden />
        Back
      </button>
      <div className="gha-stage__between">{children}</div>
      {next ? (
        <button type="button" className="gha-btn gha-btn--primary" onClick={() => onPick(next.id)}>
          Next: {next.label}
          <ArrowRight size={16} aria-hidden />
        </button>
      ) : (
        last
      )}
    </div>
  );
}
