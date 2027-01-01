import { Photo } from '@/components/media/Photo';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import * as Popover from '@radix-ui/react-popover';
import { useContentState } from '@/content/ContentContext';
import { contentImage } from '@/content/hooks';
import { useLanguage } from '@/contexts/LanguageContext';
import { walkMenu } from './GlassPopover';
import { isActivePath, type NavChild } from './navLinks';

type Props = { label: string; items: readonly NavChild[]; className: string };

/** Pause before leaving, so the pointer can cross the bar to the far end of the sheet. */
const LEAVE_MS = 260;
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * A navbar entry that opens onto its pages: on hover, click, tap or keyboard.
 * The pages lie on a sheet the full width of the bar, as if the bar unrolled.
 */
export function NavGroup({ label, items: pages, className }: Props) {
  const content = useContentState();
  const items = useMemo(() => pages.map((item) => ({ ...item, picture: contentImage(content, item.slot, item.image) })), [pages, content]);
  const { language, t } = useLanguage();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const button = useRef<HTMLButtonElement | null>(null);
  /** The sheet hangs from the whole bar, not from the word that opens it. */
  const bar = useRef<HTMLElement | null>(null);
  const timer = useRef<number>();
  /** Opened by the pointer passing over: leave the visitor's focus alone. */
  const byHover = useRef(false);

  const activeIndex = items.findIndex((item) => isActivePath(item.path, pathname));

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => setOpen(false), [pathname]);
  // The photographs are ready before the sheet first opens, without delaying the page.
  useEffect(() => {
    if (!window.matchMedia?.('(min-width: 1024px)').matches) return;
    const idle = window.setTimeout(() => items.forEach((item) => (new Image().src = item.picture.src)), 2500);
    return () => window.clearTimeout(idle);
  }, [items]);
  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) > 10) setOpen(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  const enter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(timer.current);
    if (open) return;
    timer.current = window.setTimeout(() => {
      byHover.current = true;
      setOpen(true);
    }, 70);
  };
  const leave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), LEAVE_MS);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor virtualRef={bar} />
        <button
          ref={(node) => {
            button.current = node;
            bar.current = node?.closest('header') ?? node;
          }}
          type="button"
          className={`${className} gh-nav-group${activeIndex >= 0 ? ' is-active' : ''}${open ? ' is-open' : ''}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          onPointerEnter={enter}
          onPointerLeave={leave}
          onClick={() => {
            window.clearTimeout(timer.current);
            // A click on a panel the pointer has just opened keeps it open.
            if (open && byHover.current) {
              byHover.current = false;
              return;
            }
            byHover.current = false;
                  setOpen(!open);
          }}
        >
          <span>{label}</span>
          <svg className="gh-nav-chevron" viewBox="0 0 10 6" fill="none" aria-hidden focusable="false">
            <path d="m1 1 4 4 4-4" />
          </svg>
        </button>

      <AnimatePresence>
        {open ? (
          <Popover.Portal forceMount key="sheet">
            <Popover.Content
              asChild
              forceMount
              side="bottom"
              align="start"
              avoidCollisions={false}
              aria-label={label}
              onKeyDown={walkMenu}
              onPointerEnter={enter}
              onPointerLeave={leave}
              onOpenAutoFocus={(e) => byHover.current && e.preventDefault()}
              onCloseAutoFocus={(e) => {
                e.preventDefault();
                if (!byHover.current) button.current?.focus({ preventScroll: true });
              }}
              onInteractOutside={(e) => {
                if (button.current?.contains(e.target as Node)) e.preventDefault();
              }}
            >
              <motion.div
                className={`gh-mega${bar.current?.classList.contains('gh-nav--home') ? ' gh-mega--home' : ''}`}
                initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }}
                animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ ...(reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }), pointerEvents: 'none', transition: { duration: reduce ? 0.12 : 0.3, ease: [0.4, 0, 0.2, 1] } }}
                transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
              >
                <ul className="gh-mega__list">
                  {items.map((item, i) => (
                    <motion.li
                      key={item.key}
                      initial={reduce ? false : { opacity: 0, y: -14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.06 + i * 0.05, ease: EASE }}
                    >
                      <Link
                        to={`/${language}${item.path}`}
                        className="gh-mega__link"
                        aria-current={i === activeIndex ? 'page' : undefined}
                        onClick={() => setOpen(false)}
                      >
                        <span className="gh-mega__photo">
                          <Photo src={item.picture.src} alt="" style={{ objectPosition: item.picture.focus }} width={1120} height={672} decoding="async" />
                        </span>
                        <span className="gh-mega__label">
                          <span>{t(item.labelKey)}</span>
                        </span>
                        <span className="gh-mega__desc">{t(item.descKey)}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        ) : null}
      </AnimatePresence>
    </Popover.Root>
  );
}
