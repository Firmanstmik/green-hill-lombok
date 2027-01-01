import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';

/**
 * The name of an icon, in a bubble that grows out of it. It is drawn above the
 * whole page, so nothing beside the sidebar can cover it. Without a label the
 * child is left as it is.
 */
export const Tip = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Tooltip.Trigger> & { label?: string }>(
  function Tip({ label, children, ...rest }, ref) {
    return (
      <Tooltip.Root>
        <Tooltip.Trigger asChild ref={ref} {...rest}>
          {children}
        </Tooltip.Trigger>
        {label ? (
          <Tooltip.Portal>
            <Tooltip.Content className="gha-tip gha-portal" side="right" sideOffset={0} arrowPadding={8} collisionPadding={10}>
              {label}
              <Tooltip.Arrow asChild width={22} height={17}>
                <svg viewBox="0 0 22 17" className="gha-tip__tail" aria-hidden>
                  <path d="M0 0v2c4.500.6 7.200 4.800 9.100 11.700.7 2.700 3.100 2.700 3.800 0C14.800 6.800 17.500 2.600 22 2V0Z" />
                </svg>
              </Tooltip.Arrow>
            </Tooltip.Content>
          </Tooltip.Portal>
        ) : null}
      </Tooltip.Root>
    );
  },
);
