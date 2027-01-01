import type { ReactNode, SVGProps } from 'react';

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
  title?: string;
};

/*
 * The Green Hill icons. Every one is cut from the logo: solid strokes that swell
 * and taper like the G, the hill's wave as the ground, and one gold sun. The
 * drawing takes the text colour; the sun stays gold (`--gh-sun` changes it).
 */
export const SUN = 'var(--gh-sun, #cf9d4c)';

export function Mark({ size = 24, title, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      stroke="none"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}
