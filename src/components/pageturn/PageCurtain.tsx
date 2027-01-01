import { useEffect, type CSSProperties } from 'react';
import logoSolid from '@/assets/greenhill/hero/green-hill-logo-solid-112.webp';
import logoSolid2x from '@/assets/greenhill/hero/green-hill-logo-solid-168.webp';
import type { TurnPhase, TurnTiming } from './usePageTurn';
import './page-curtain.css';

/** The loading moment between two pages: the Green Hill logo and a gold line that fills while the page gets ready. */
export function PageCurtain({ phase, timing, label, inside }: { phase: TurnPhase; timing: TurnTiming; label: string; inside?: boolean }) {
  const covering = phase === 'closing' || phase === 'waiting';
  // Entrances on the new page wait until the curtain lifts.
  useEffect(() => {
    if (!covering) return;
    document.documentElement.dataset.turning = '';
    return () => void delete document.documentElement.dataset.turning;
  }, [covering]);

  if (phase === 'idle') return null;
  return (
    <div
      className={`gh-curtain${inside ? ' gh-curtain--inside' : ''}`}
      data-open={phase === 'opening' || undefined}
      style={{ '--close': `${timing.close}ms`, '--least': `${timing.least}ms`, '--open': `${timing.open}ms` } as CSSProperties}
      role="status"
    >
      <div className="gh-curtain__mark">
        <img src={logoSolid} srcSet={`${logoSolid} 410w, ${logoSolid2x} 615w`} sizes="176px" alt="" width={176} height={48} />
        <span className="gh-curtain__line" aria-hidden />
        <span className="gh-curtain__label">{label}</span>
      </div>
    </div>
  );
}
