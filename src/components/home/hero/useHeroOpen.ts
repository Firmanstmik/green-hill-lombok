import { useEffect, useState } from 'react';
import { introState } from '@/components/brand/introState';

/**
 * True once the branded intro has started to leave, so the hero's opening is
 * seen rather than played underneath it. Without an intro it is true at once.
 */
export function useHeroOpen(): boolean {
  const [open, setOpen] = useState(() => !introState.active);

  useEffect(() => {
    if (open) return;
    let frame = 0;
    const check = () => {
      if (introState.active) frame = requestAnimationFrame(check);
      else setOpen(true);
    };
    frame = requestAnimationFrame(check);
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return open;
}
