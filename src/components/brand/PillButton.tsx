import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GhIconArrow } from './GhIcons';
import './PillButton.css';

type Props = {
  children: ReactNode;
  /** A page of the site; leave out for `href` or a submit button. */
  to?: string;
  /** An outside address, opened in a new tab. */
  href?: string;
  onClick?: () => void;
  /** `leaf` on paper, `paper` on photographs and forest, `quiet` for the second choice. */
  tone?: 'leaf' | 'paper' | 'quiet';
  className?: string;
};

/** The Green Hill button: a soft capsule that ends in its own round arrow. */
export function PillButton({ children, to, href, onClick, tone = 'leaf', className = '' }: Props) {
  const look = `gh-pill gh-pill--${tone} ${className}`;
  const inside = (
    <>
      <span className="gh-pill__label">{children}</span>
      <span className="gh-pill__arrow" aria-hidden>
        <GhIconArrow />
        <GhIconArrow />
      </span>
    </>
  );
  if (to) return <Link to={to} className={look} onClick={onClick}>{inside}</Link>;
  if (href) return <a href={href} className={look} onClick={onClick} target="_blank" rel="noopener noreferrer">{inside}</a>;
  return <button type="submit" className={look} onClick={onClick}>{inside}</button>;
}
