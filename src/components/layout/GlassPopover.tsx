import type { ComponentPropsWithoutRef, KeyboardEvent, ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import * as Popover from '@radix-ui/react-popover';

/** One spring for everything that slides inside a panel. */
export const GLASS_SPRING = { type: 'spring', stiffness: 520, damping: 40, mass: 0.9 } as const;

type Props = Omit<ComponentPropsWithoutRef<typeof Popover.Content>, 'asChild' | 'forceMount'> & {
  open: boolean;
  children: ReactNode;
};

/** Arrow keys walk the panel's controls, as in a native menu. */
export function walkMenu(e: KeyboardEvent<HTMLElement>) {
  const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
  if (!step) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a[href], button'));
  if (!items.length) return;
  e.preventDefault();
  const at = items.indexOf(document.activeElement as HTMLElement);
  items[(at + step + items.length) % items.length].focus();
}

/**
 * The navbar's panel. It grows out of the control that opened it on a spring
 * and shrinks back into it on close, so it is always clear where it lives.
 * Radix owns position, focus and dismissal; this owns only the motion.
 */
export function GlassPopover({ open, children, className = '', ...content }: Props) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {open ? (
        <Popover.Portal forceMount>
          <Popover.Content asChild forceMount collisionPadding={16} onKeyDown={walkMenu} {...content}>
            <motion.div
              className={`gh-glass ${className}`}
              style={{ transformOrigin: 'var(--radix-popover-content-transform-origin)' }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.36 }}
              animate={{
                opacity: 1,
                scale: 1,
                transition: reduce
                  ? { duration: 0.15 }
                  : { scale: { type: 'spring', stiffness: 380, damping: 29, mass: 0.85 }, opacity: { duration: 0.16 } },
              }}
              exit={{
                opacity: 0,
                pointerEvents: 'none',
                ...(reduce ? {} : { scale: 0.36 }),
                transition: reduce
                  ? { duration: 0.12 }
                  : { scale: { duration: 0.3, ease: [0.36, 0, 0.2, 1] }, opacity: { duration: 0.2, delay: 0.07 } },
              }}
            >
              {children}
            </motion.div>
          </Popover.Content>
        </Popover.Portal>
      ) : null}
    </AnimatePresence>
  );
}
