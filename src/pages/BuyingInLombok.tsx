import { Photo } from '@/components/media/Photo';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GhIconEnquiry, GhIconEstate, GhIconLetter, GhIconPartners, GhIconPlot, GhIconRoad, GhIconSeal, GhIconVilla } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { BuyingPath, type BuyingStep } from '@/components/buying/BuyingPath';
import { HomeHeading } from '@/components/home/HomeHeading';
import { BUYING_KEYS, type BuyingKey } from '@/components/home/trustEducationKeys';
import { ReeceScene } from '@/components/home/reece/ReeceScene';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { useLanguage } from '@/contexts/LanguageContext';
import { contentImage, useCmsPageSeo, useContentImage } from '@/content/hooks';
import { contentValue, useContentState } from '@/content/ContentContext';
import { BUYING_EXTRA_TOPICS } from '@/content/schema';
import { wholeWords } from '@/lib/wholeWords';
import heroPhoto from '@/assets/greenhill/buying/buying-hero.webp';
import ownershipPhoto from '@/assets/greenhill/buying/buying-ownership.webp';
import checksPhoto from '@/assets/greenhill/buying/buying-checks.webp';
import plotsPhoto from '@/assets/greenhill/buying/buying-plots.webp';
import processPhoto from '@/assets/greenhill/buying/buying-process.webp';
import valleyPhoto from '@/assets/greenhill/buying/buying-valley.webp';
import hillsPhoto from '@/assets/greenhill/why/why-hills.webp';
import landPhoto from '@/assets/greenhill/why/why-land.webp';
import poolPhoto from '@/assets/greenhill/why/why-pool.webp';
import ricePhoto from '@/assets/greenhill/why/why-rice.webp';
import roadPhoto from '@/assets/greenhill/why/why-road.webp';

type ExtraTopic = (typeof BUYING_EXTRA_TOPICS)[number];

/** Topics Reece can add later, each with a picture of its own ready. */
const EXTRA: Record<ExtraTopic, { icon: ReactNode; photo: string }> = {
  freeholdLeasehold: { icon: <GhIconVilla />, photo: poolPhoto },
  ptPma: { icon: <GhIconPartners />, photo: hillsPhoto },
  notary: { icon: <GhIconLetter />, photo: ricePhoto },
  roadAccess: { icon: <GhIconRoad />, photo: roadPhoto },
  costsTaxes: { icon: <GhIconEnquiry />, photo: landPhoto },
  permits: { icon: <GhIconPlot />, photo: plotsPhoto },
  offPlan: { icon: <GhIconEstate />, photo: ownershipPhoto },
};

/**
 * Buying in Lombok: the questions to understand, as stops along one line that
 * ends with Reece. Educational, not legal advice.
 */
export default function BuyingInLombok() {
  const { language, t } = useLanguage();
  const location = useLocation();
  const content = useContentState();
  const hero = useContentImage('buying.hero', heroPhoto);
  const ownership = useContentImage('buying.ownership', ownershipPhoto);
  const dueDiligence = useContentImage('buying.dueDiligence', checksPhoto);
  const zoning = useContentImage('buying.zoning', plotsPhoto);
  const process = useContentImage('buying.process', processPhoto);
  const closing = useContentImage('buying.close', valleyPhoto);
  const main = useRef<HTMLElement>(null);
  useSectionMotion(main);
  useCmsPageSeo({ titleKey: 'cms.buying.seo.title', descriptionKey: 'cms.buying.seo.description', imageSlot: 'buying.seo.image', path: '/buying-in-lombok' });

  const core: Record<BuyingKey, { icon: ReactNode; picture: typeof hero; focus: string }> = {
    ownership: { icon: <GhIconVilla />, picture: ownership, focus: '62% 50%' },
    dueDiligence: { icon: <GhIconSeal />, picture: dueDiligence, focus: '16% 94%' },
    zoning: { icon: <GhIconPlot />, picture: zoning, focus: '55% 50%' },
    process: { icon: <GhIconRoad />, picture: process, focus: '62% 84%' },
  };
  const steps: BuyingStep[] = [
    ...BUYING_KEYS.map((id) => ({
      id: id as string,
      title: t(`trust.buying.${id}.title`),
      detail: t(`trust.buying.${id}.detail`),
      icon: core[id].icon,
      photo: core[id].picture.src,
      focus: core[id].picture.focus ?? (core[id].picture.custom ? undefined : core[id].focus),
    })),
    ...BUYING_EXTRA_TOPICS.map((id) => ({ id, picture: contentImage(content, `buying.topic.${id}`, EXTRA[id].photo) })).map(({ id, picture }) => ({
      id: id as string,
      title: contentValue(content, `cms.buying.topic.${id}.title`, language) ?? '',
      detail: contentValue(content, `cms.buying.topic.${id}.detail`, language),
      icon: EXTRA[id].icon,
      photo: picture.src,
      focus: picture.focus,
    })).filter((topic) => topic.title),
  ].map((step, i) => ({ ...step, label: `${t('trust.partLabel')} ${i + 1}` }));

  useEffect(() => {
    const el = document.getElementById(location.hash.slice(1));
    if (!el) return;
    const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: quiet ? 'auto' : 'smooth' });
  }, [location.hash]);

  return (
    <div className="gh-home gh-by">
      <Navbar />
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          <section className="gh-by-hero" aria-labelledby="gh-by-title">
            <div className="gh-by-hero__photo">
              <Photo src={hero.src} alt="" style={{ objectPosition: hero.focus }} width={1536} height={1024} fetchPriority="high" />
            </div>
            <div className="gh-by-hero__words">
              <HomeHeading as="h1" id="gh-by-title" text={t('trust.pageHeadline')} />
              <p>{wholeWords(t('trust.pageLead'))}</p>
            </div>
          </section>

          <section className="gh-home__section gh-by-guide" aria-label={t('trust.buyingLabel')}>
            <p className="gh-by-lead">{wholeWords(t('trust.buyingLead'))}</p>
            <BuyingPath label={t('trust.buyingLabel')} steps={steps}>
              {(ended) => (
                <div className="gh-home__panel gh-by-end">
                  <ReeceScene name="meet" cue={ended} />
                  <i data-stop className="gh-by-end__crest" aria-hidden />
                  <div className="gh-by-end__words">
                    <HomeHeading id="gh-by-end-title" text={t('trust.closeTitle')} />
                    <p>{t('trust.closeBody')}</p>
                    <div className="gh-home__actions">
                      <PillButton to={`/${language}/enquire`} tone="paper">{t('trust.talkCta')}</PillButton>
                      <Link className="gh-home__link" to={`/${language}/why-lombok`}>{t('trust.backToWhy')}</Link>
                    </div>
                  </div>
                  <div className="gh-view gh-by-end__photo">
                    <Photo src={closing.src} alt="" style={{ objectPosition: closing.focus ?? (closing.custom ? undefined : '50% 22%') }} width={1200} height={1600} loading="lazy" decoding="async" />
                  </div>
                </div>
              )}
            </BuyingPath>
            <p className="gh-by-legal">{t('trust.disclaimer')}</p>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
