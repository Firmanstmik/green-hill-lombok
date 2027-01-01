import { motion, useReducedMotion } from 'framer-motion';
import { LivingHill } from '@/components/brand/LivingHill';
import { PillButton } from '@/components/brand/PillButton';
import { HomeHeading } from '@/components/home/HomeHeading';
import { useLanguage } from '@/contexts/LanguageContext';
import { HERO_EASE } from './heroData';
import { useHeroNarrow } from './useHeroRag';

/** Where, what and the one main action, set on the photograph. */
export function HeroContent({ open }: { open: boolean }) {
  const { language, t } = useLanguage();
  const reduce = useReducedMotion();
  const narrow = useHeroNarrow();
  const text = t(narrow ? 'hero.headlineMobile' : 'hero.headline');

  const rise = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 16 },
    animate: open ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: reduce ? 0.3 : 0.9, delay: reduce ? 0 : delay, ease: HERO_EASE },
  });

  return (
    <div className="gh-hero__copy" data-lines={text.split('|').length}>
      <motion.p {...rise(0.05)} className="gh-home__tag">
        <LivingHill />
        {t('hero.locationLabel')}
      </motion.p>
      <motion.div {...rise(0.15)}>
        <HomeHeading as="h1" id="gh-hero-title" text={text} />
      </motion.div>
      <motion.p {...rise(0.28)} className="gh-hero__lead">
        {t('hero.lead')}
      </motion.p>
      <motion.div {...rise(0.4)}>
        <PillButton to={`/${language}/properties`} className="gh-hero__cta">
          {t('hero.exploreOpportunities')}
        </PillButton>
      </motion.div>
    </div>
  );
}
