import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { GhIconConverse } from '@/components/brand/GhIcons';
import { useLanguage } from '@/contexts/LanguageContext';
import { LocaleDropdown } from '@/components/layout/LocaleDropdown';
import { NavGroup } from '@/components/layout/NavGroup';
import { NAV_LINKS, isActivePath } from '@/components/layout/navLinks';
import { useFocusTrap } from '@/components/layout/useFocusTrap';
import { buildWhatsAppUrl, getContact } from '@/lib/contact';
import { useContentImage } from '@/content/hooks';
import { trackContact } from '@/lib/analytics';
/*
 * Trimmed, full-colour lockups built by `npm run build:hero`. The bar used to
 * import the raw 4224x2816 exports, in which the mark fills 30.8% of the
 * height, and the CSS corrected for that padding with a hand-tuned ratio.
 * These are trimmed, so the mark fills the box and the bar can request the
 * same height as the hero lockup and get the same mark.
 */
import ghLogoSolid from '@/assets/greenhill/hero/green-hill-logo-solid-112.webp';
import ghLogoSolid2x from '@/assets/greenhill/hero/green-hill-logo-solid-168.webp';
import founderAvatar from '@/assets/greenhill/founder/green-hill-reece-green-520.webp';

/** Shared with the hero — one easing curve across the whole chrome. */
const GH_EASE = [0.22, 1, 0.36, 1] as const;

/** Three unequal strokes. The short gold line is the Green Hill mark, not a stock hamburger. */
function MenuMark({ open }: { open: boolean }) {
  return (
    <span className={`gh-menu-mark${open ? ' is-open' : ''}`} aria-hidden>
      <span />
      <span />
      <span />
    </span>
  );
}

/**
 * Navbar — curved floating shell on hero; solid bar elsewhere.
 */
export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  /** Hidden while the visitor scrolls down; revealed again on scroll-up. */
  const [concealed, setConcealed] = useState(false);
  const location = useLocation();
  const { language, t } = useLanguage();
  const face = useContentImage('site.reece.face', founderAvatar);
  const reduceMotion = useReducedMotion();
  /** Menu contents rise into place one after another once the sheet has opened. */
  const menuRise = (delay: number, y: number) =>
    reduceMotion
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.25 } }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: GH_EASE },
        };
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);
  /** Hero chrome entrance plays once per page load — not again on scroll-back. */
  const heroEntrancePlayed = useRef(false);

  useFocusTrap(menuRef, isMobileMenuOpen);

  const withLang = (path: string) => `/${language}${path}`;
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const basePath = pathSegments.slice(1).length > 0 ? `/${pathSegments.slice(1).join('/')}` : '/';
  const isHome = basePath === '/';
  /** Pages in the homepage's design share its slimmer bar and its gutter. */
  const newDesign = isHome || basePath === '/properties' || basePath === '/why-lombok';
  const onHero = isHome && !scrolled;

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (isHome) window.history.replaceState(null, '', withLang('/'));
  }, [isHome, language]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    setTimeout(() => closeButtonRef.current?.focus(), 80);
    const onEsc = (e: KeyboardEvent) => {
      // With the language panel open, Escape closes that first.
      if (e.key === 'Escape' && !document.querySelector('.gh-glass')) setIsMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onEsc);
    // Captured now: by cleanup time the ref may already point somewhere else.
    const trigger = menuButtonRef.current;
    return () => {
      document.removeEventListener('keydown', onEsc);
      // Send focus back where it came from; closing used to drop it on <body>.
      trigger?.focus();
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      /*
       * Hysteresis: leave the hero chrome only after a clear leave, return to
       * it only near the top — stops the logo swap flickering mid-scroll.
       */
      setScrolled((was) => {
        if (was) return y > 12;
        return y > 56;
      });

      if (y < 24) {
        setConcealed(false);
        lastScrollY.current = y;
        return;
      }

      const delta = y - lastScrollY.current;
      if (Math.abs(delta) < 6) return;

      if (delta > 0) {
        setConcealed(true);
      } else {
        setConcealed(false);
      }
      lastScrollY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Menu open must never leave the visitor without chrome.
  useEffect(() => {
    if (isMobileMenuOpen) setConcealed(false);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!onHero || heroEntrancePlayed.current) return;
    const t = window.setTimeout(() => {
      heroEntrancePlayed.current = true;
    }, 1600);
    return () => window.clearTimeout(t);
  }, [onHero]);

  /** Quiet editorial settle — logo, then links, then CTA. */
  const heroChrome = (delay: number, y = -6) => {
    if (heroEntrancePlayed.current) {
      return { initial: false as const };
    }
    if (reduceMotion) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.35, delay: Math.min(delay, 0.12), ease: GH_EASE },
      };
    }
    return {
      initial: { opacity: 0, y },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.82, delay, ease: GH_EASE },
    };
  };

  useEffect(() => setIsMobileMenuOpen(false), [location]);

  const renderNavLinks = (className: string) =>
    NAV_LINKS.map((link) => {
      if (link.children) {
        return <NavGroup key={link.key} label={t(link.labelKey)} items={link.children} className={className} />;
      }
      const active = isActivePath(link.path, location.pathname);
      return (
        <Link
          key={link.key}
          to={withLang(link.path)}
          className={`${className}${active ? ' is-active' : ''}`}
          aria-current={active ? 'page' : undefined}
        >
          <span>{t(link.labelKey)}</span>
        </Link>
      );
    });

  const menuLink = (page: { path: string; labelKey: string }, className: string) => {
    const active = isActivePath(page.path, location.pathname);
    return (
      <Link
        to={withLang(page.path)}
        onClick={() => setIsMobileMenuOpen(false)}
        className={`${className}${active ? ' is-active' : ''}`}
        aria-current={active ? 'page' : undefined}
      >
        <span>{t(page.labelKey)}</span>
      </Link>
    );
  };

  const logo = (
    <Link
      to={withLang('/')}
      onClick={(e) => {
        if (isHome) {
          e.preventDefault();
          scrollToTop();
        }
      }}
      className="gh-nav-logo"
    >
      <img
        src={ghLogoSolid}
        srcSet={`${ghLogoSolid} 1x, ${ghLogoSolid2x} 2x`}
        alt="Green Hill Lombok — Curated Property & Land Opportunities"
        width={410}
        height={112}
        className="gh-nav-logo__img"
        decoding="async"
        fetchPriority="high"
      />
    </Link>
  );

  return (
    <>
      <header
        className={`gh-nav ${newDesign ? 'gh-nav--home ' : ''}${onHero ? 'gh-nav--hero' : 'gh-nav--solid'}${
          scrolled && !onHero ? ' is-scrolled' : ''
        }${concealed && !isMobileMenuOpen ? ' is-concealed' : ''}`}
      >
        {onHero ? (
          <div className="gh-nav-hero">
            <motion.div className="gh-nav-hero__logo" {...heroChrome(0.28, -6)}>
              {logo}
            </motion.div>

            <motion.nav className="gh-nav-hero__links" aria-label="Primary" {...heroChrome(0.42, -4)}>
              {renderNavLinks('gh-nav-hero__link')}
            </motion.nav>

            <motion.div className="gh-nav-hero__end" {...heroChrome(0.56, -4)}>
              <LocaleDropdown />
              <Link to={withLang('/enquire')} className="gh-nav-cta gh-nav-cta--paper">
                <GhIconConverse size={22} />
                <span>{t('navigation.speakWithUs')}</span>
              </Link>
            </motion.div>

            <motion.div className="gh-nav-hero__mobile" {...heroChrome(0.28, -6)}>
              {logo}
              <div className="gh-nav-hero__mobile-actions">
                <button
                  ref={menuButtonRef}
                  type="button"
                  onClick={() => setIsMobileMenuOpen((v) => !v)}
                  className="gh-nav-menu-btn gh-nav-menu-btn--solid"
                  aria-expanded={isMobileMenuOpen}
                  aria-label="Toggle menu"
                >
                  <MenuMark open={isMobileMenuOpen} />
                </button>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="gh-nav-bar">
            {logo}

            <nav className="gh-nav-bar__links" aria-label="Primary">
              {renderNavLinks('gh-nav-bar__link')}
            </nav>

            <div className="gh-nav-bar__end">
              <LocaleDropdown />
              <Link to={withLang('/enquire')} className="gh-nav-cta gh-nav-cta--light">
                <GhIconConverse size={22} />
                <span>{t('navigation.speakWithUs')}</span>
              </Link>
            </div>

            <div className="gh-nav-bar__mobile">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setIsMobileMenuOpen((v) => !v)}
                className="gh-nav-menu-btn gh-nav-menu-btn--solid"
                aria-expanded={isMobileMenuOpen}
                aria-label="Toggle menu"
              >
                <MenuMark open={isMobileMenuOpen} />
              </button>
            </div>
          </div>
        )}
      </header>

      {!isHome && (
        <>
          <div className={`hidden lg:block ${newDesign ? 'h-[84px]' : 'h-[104px]'}`} />
          <div className={`lg:hidden ${newDesign ? 'h-[84px]' : 'h-[80px]'}`} />
        </>
      )}

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: GH_EASE }}
              className="fixed inset-0 z-[70] lg:hidden"
              style={{ backgroundColor: 'rgba(12, 26, 21, 0.4)' }}
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden
            />
            {/*
              z-[80], above the tab bar's z-60. The menu used to sit at z-50,
              which put its primary CTA underneath the bar and out of reach.
            */}
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className={`gh-menu${isHome ? ' gh-menu--home' : ''} fixed inset-0 z-[80] lg:hidden`}
              role="dialog"
              aria-modal="true"
              aria-label={t('navigation.menu')}
            >
              {/* The page's own bar: the logo stays where it was, the strokes become a cross. */}
              <div className="gh-menu__bar">
                <img
                  src={ghLogoSolid}
                  srcSet={`${ghLogoSolid} 1x, ${ghLogoSolid2x} 2x`}
                  alt="Green Hill Lombok"
                  width={410}
                  height={112}
                  className="gh-menu__logo"
                  decoding="async"
                />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="gh-menu__close"
                  aria-label={t('navigation.close')}
                >
                  <MenuMark open />
                </button>
              </div>

              <nav className="gh-menu__scroll" aria-label="Primary">
                <ul className="gh-menu__list">
                  {NAV_LINKS.map((link, i) => (
                    <motion.li key={link.key} {...menuRise(0.08 + i * 0.05, 10)}>
                      {menuLink(link, 'gh-menu__link')}
                      {link.children && (
                        <ul className="gh-menu__sub">
                          {link.children
                            .filter((child) => child.path !== link.path)
                            .map((child) => (
                              <li key={child.key}>{menuLink(child, 'gh-menu__sublink')}</li>
                            ))}
                        </ul>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </nav>

              {/* Reece is never hidden (brief section 3): the person who answers, and how to reach Reece. */}
              <motion.div className="gh-menu__foot" {...menuRise(0.32, 8)}>
                <div className="gh-menu__person">
                  <span className="gh-menu__face">
                    <img src={face.src} alt="" style={{ objectPosition: face.focus }} width={520} height={692} decoding="async" />
                  </span>
                  <div>
                    <p className="gh-menu__name">{t('hero.founderName')}</p>
                    <a
                      className="gh-menu__phone"
                      href={buildWhatsAppUrl(t('hero.whatsappMessage'))}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackContact({ channel: 'whatsapp', form: 'mobile-menu' })}
                    >
                      WhatsApp {getContact().whatsappDisplay}
                    </a>
                  </div>
                </div>
                <div className="gh-menu__actions">
                  <Link to={withLang('/enquire')} onClick={() => setIsMobileMenuOpen(false)} className="gh-menu__cta">
                    <GhIconConverse size={22} />
                    <span>{t('navigation.speakWithUs')}</span>
                  </Link>
                  {/* The globe lives in the top bar, which this panel covers. */}
                  <LocaleDropdown />
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
