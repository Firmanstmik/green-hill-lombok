import { GhIconGlobe } from '@/components/brand/GhIcons';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import * as Popover from '@radix-ui/react-popover';
import { BrandCurveMark } from '@/components/brand/BrandCurveMark';
import { useLanguage, SupportedLanguage } from '@/contexts/LanguageContext';
import { GLASS_SPRING, GlassPopover } from './GlassPopover';

const languageLabels: Record<SupportedLanguage, string> = {
  en: 'English',
  id: 'Bahasa Indonesia',
  nl: 'Nederlands',
  es: 'Español',
};

type Props = {
  /** Which surface the trigger sits on: `dark` is the phone menu's forest sheet. */
  tone?: 'dark' | 'light';
  align?: 'start' | 'end';
};

/** Long enough to see the choice land before the panel leaves. */
const SETTLE_MS = 240;
/** The panel's exit; the page re-renders in the new language after it. */
const EXIT_MS = 300;

/** Language. */
export function LocaleDropdown({ tone = 'light', align = 'end' }: Props) {
  const { language, setLanguage, availableLanguages, t, isPending } = useLanguage();
  const [open, setOpen] = useState(false);
  /** The choice moves at once; the page follows when the panel has gone. */
  const [picked, setPicked] = useState<SupportedLanguage | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => setPicked(null), [language]);

  // The bar slides away on scroll, so its panel closes first.
  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) > 10) setOpen(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  const shown = picked ?? language;
  const row = hovered ?? availableLanguages.indexOf(shown);

  const choose = (lang: SupportedLanguage) => {
    if (picked) return;
    if (lang === language) {
      setOpen(false);
      return;
    }
    setPicked(lang);
    setHovered(null);
    window.setTimeout(() => setOpen(false), SETTLE_MS);
    window.setTimeout(() => setLanguage(lang), SETTLE_MS + EXIT_MS);
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setHovered(null);
        setOpen(next);
      }}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          className={`gh-locale-trigger gh-locale-trigger--${tone}${isPending ? ' is-busy' : ''}${open ? ' is-open' : ''}`}
          aria-label={t('common.language')}
        >
          <GhIconGlobe className="gh-locale-globe" />
          <span className="gh-locale-trigger__code" aria-hidden>
            {shown.toUpperCase()}
          </span>
          <svg className="gh-nav-chevron" viewBox="0 0 10 6" fill="none" aria-hidden focusable="false">
            <path d="m1 1 4 4 4-4" />
          </svg>
          <span className="sr-only">{languageLabels[language]}</span>
        </button>
      </Popover.Trigger>

      <GlassPopover
        open={open}
        side="bottom"
        align={align}
        sideOffset={10}
        className="gh-locale"
        aria-label={t('common.language')}
      >
        <ul className="gh-locale__list" aria-label={t('common.language')} onPointerLeave={() => setHovered(null)}>
          <motion.li
            className="gh-locale__thumb"
            aria-hidden
            initial={false}
            animate={{ y: `${row * 100}%` }}
            transition={GLASS_SPRING}
          />
          {availableLanguages.map((lang, i) => {
            const current = shown === lang;
            return (
              <li key={lang}>
                <button
                  type="button"
                  lang={lang}
                  onClick={() => choose(lang)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(i)}
                  className={`gh-locale__item${current ? ' is-current' : ''}`}
                  aria-current={current ? 'true' : undefined}
                >
                  <span>{languageLabels[lang]}</span>
                  {current ? <BrandCurveMark className="gh-locale__wave" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </GlassPopover>
    </Popover.Root>
  );
}
