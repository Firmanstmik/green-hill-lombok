import { Photo } from '@/components/media/Photo';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GhIconArrow, GhIconConverse, GhIconEstate, GhIconHills, GhIconLetter, GhIconParasol, GhIconPartners, GhIconPlot, GhIconSeal } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { InvestorProfileForm } from '@/components/enquiry/InvestorProfileForm';
import { HomeHeading } from '@/components/home/HomeHeading';
import { ReeceScene } from '@/components/home/reece/ReeceScene';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { SitePager } from '@/components/paging/SitePager';
import { usePages } from '@/lib/usePages';
import { OpportunityTile } from '@/components/properties/OpportunityTile';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import type { Property } from '@/data/mockData';
import { buildWhatsAppUrl } from '@/lib/contact';
import { fetchPrivateTeasers, type TeaserRow } from '@/lib/privateTeasers';
import { applyPageSeo } from '@/lib/seo';
import { wholeWords } from '@/lib/wholeWords';
import plotsPhoto from '@/assets/greenhill/buying/buying-plots.webp';
import groupsPhoto from '@/assets/greenhill/private/private-groups.webp';
import heroPhoto from '@/assets/greenhill/private/private-hero.webp';
import hospitalityPhoto from '@/assets/greenhill/private/private-hospitality.webp';
import investorsPhoto from '@/assets/greenhill/private/private-investors.webp';
import whyPhoto from '@/assets/greenhill/private/private-why.webp';

/** Who it is for; `interest` is what the form fills in when someone starts from there (brief §21). */
const AUDIENCE = [
  { key: 'investors', Icon: GhIconSeal, interest: null },
  { key: 'developers', Icon: GhIconEstate, interest: 'Development' },
  { key: 'hospitality', Icon: GhIconParasol, interest: 'Hospitality' },
  { key: 'groups', Icon: GhIconPartners, interest: null },
] as const;
const POINTS = [
  ['a', GhIconPlot],
  ['b', GhIconHills],
  ['c', GhIconConverse],
  ['d', GhIconLetter],
] as const;
const STEPS = ['understand', 'consider', 'explore', 'discuss'] as const;
const PROMPTS = [
  ['land', 'Land banking'],
  ['hospitality', 'Hospitality'],
  ['development', 'Development'],
  ['brief', null],
] as const;

function asProperty(row: TeaserRow): Property {
  return {
    ...(row as unknown as Property),
    id: String(row.id),
    title: String(row.title ?? ''),
    address: String(row.address ?? ''),
    image: String(row.image_url ?? ''),
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    features: (row.features as Record<string, string>) ?? {},
    surfaceArea: row.surface_area ? String(row.surface_area) : undefined,
    price: Number(row.price) || 0,
    priceType: 'sale',
    bedrooms: 0,
    bathrooms: 0,
    sqft: Number(row.m2) || 0,
    status: 'sale',
    featured: false,
    type: String(row.type ?? ''),
  };
}

/** Green Hill Private: who it is for, why it is quiet, how it goes, and the gate to Reece. */
export default function Private() {
  const { t, language } = useLanguage();
  const hero = useContentImage('private.hero', heroPhoto);
  const why = useContentImage('private.why', whyPhoto);
  const share = useContentImage('private.seo.image', heroPhoto);
  const photos = {
    investors: useContentImage('private.investors', investorsPhoto),
    developers: useContentImage('private.developers', plotsPhoto),
    hospitality: useContentImage('private.hospitality', hospitalityPhoto),
    groups: useContentImage('private.groups', groupsPhoto),
  };
  const main = useRef<HTMLElement>(null);
  const form = useRef<HTMLDivElement>(null);
  useSectionMotion(main);
  const [teasers, setTeasers] = useState<TeaserRow[]>([]);
  const teaserPages = usePages(teasers, { size: 8 });
  const teaserList = useRef<HTMLElement>(null);
  const [preset, setPreset] = useState<{ interest: string | null; n: number }>({ interest: null, n: 0 });
  const whatsapp = buildWhatsAppUrl(t('private.page.whatsappMessage'));

  useEffect(() => {
    // Only the teasers Reece chose to present reach the browser, with the fields that were disclosed.
    let active = true;
    void fetchPrivateTeasers().then((list) => {
      if (active) setTeasers(list);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(
    () =>
      applyPageSeo({
        title: t('private.page.seoTitle'),
        description: t('private.page.seoDescription'),
        canonicalPath: `/${language}/private`,
        lang: language,
        image: share.src,
      }),
    [language, t, share.src],
  );

  const start = (interest: string | null) => {
    setPreset((current) => ({ interest, n: current.n + 1 }));
    const el = form.current;
    if (!el) return;
    const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: quiet ? 'auto' : 'smooth' });
    el.focus({ preventScroll: true });
  };

  return (
    <div className="gh-home gh-pv">
      <Navbar />
      {/* The outline of the photographs: the swell of the logo, along the top and the foot. */}
      <svg className="gh-pv-shapes" width="0" height="0" aria-hidden focusable="false">
        <clipPath id="gh-pv-wave" clipPathUnits="objectBoundingBox">
          <path d="M0 .17C0 .055 .027 0 .075 0C.19 0 .25 .205 .4 .222C.47 .23 .53 .23 .6 .222C.75 .205 .81 .02 .925 .02C.973 .02 1 .075 1 .19V.79C1 .905 .972 .955 .925 .955C.8 .955 .74 .875 .6 .888C.44 .903 .34 1 .18 1C.07 1 0 .96 0 .84Z" />
        </clipPath>
        <clipPath id="gh-pv-wave-phone" clipPathUnits="objectBoundingBox">
          <path d="M0 0C.1 .01 .17 .125 .34 .136C.45 .142 .55 .142 .66 .136C.83 .125 .9 .02 1 .01V.93C.86 .93 .78 .9 .62 .925C.44 .955 .3 1 0 .985Z" />
        </clipPath>
        <clipPath id="gh-pv-foot" clipPathUnits="objectBoundingBox">
          <path d="M0 0H1V.95C.86 .9 .74 .91 .58 .955C.4 1.005 .2 1.01 0 .94Z" />
        </clipPath>
      </svg>
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          <section className="gh-pv-hero" aria-labelledby="gh-pv-title">
            <div className="gh-pv-hero__words">
              <p className="gh-home__from">{t('private.page.eyebrow')}</p>
              <HomeHeading as="h1" id="gh-pv-title" text={t('private.page.headline')} />
              <p className="gh-pv-hero__lead">{wholeWords(t('private.page.lead').replace(/\s*\|\s*/g, ' '))}</p>
            </div>
            <div className="gh-pv-hero__view">
              <PillButton href={whatsapp}>{t('private.page.talk')}</PillButton>
              <div className="gh-pv-hero__photo">
                <Photo src={hero.src} alt={t('private.page.heroAlt')} style={{ objectPosition: hero.focus }} width={2400} height={1406} fetchPriority="high" />
              </div>
            </div>
          </section>

          <section className="gh-home__section gh-pv-who" aria-labelledby="gh-pv-audience">
            <div className="gh-pv-head">
              <HomeHeading id="gh-pv-audience" text={t('private.page.audience.title')} />
              <p>{wholeWords(t('private.page.audience.lead'))}</p>
            </div>
            <ul className="gh-pv-board">
              {AUDIENCE.map(({ key, Icon, interest }) => (
                <li key={key} className="gh-pv-tile">
                  <div className="gh-pv-tile__words">
                    <Icon />
                    <h3>{t(`private.page.audience.items.${key}.title`)}</h3>
                    <p>{t(`private.page.audience.items.${key}.body`)}</p>
                    <button type="button" onClick={() => start(interest)} aria-label={`${t('private.page.audience.continue')}: ${t(`private.page.audience.items.${key}.title`)}`}>
                      <GhIconArrow size={20} />
                    </button>
                  </div>
                  <div className="gh-view gh-pv-tile__photo">
                    <Photo src={photos[key].src} alt="" style={{ objectPosition: photos[key].focus }} width={1200} height={1000} loading="lazy" decoding="async" />
                  </div>
                </li>
              ))}
            </ul>
            <i className="gh-pv-swipe" aria-hidden><b /></i>
          </section>

          <section className="gh-home__section gh-pv-why" aria-labelledby="gh-pv-why">
            <div className="gh-pv-why__words">
              <HomeHeading id="gh-pv-why" text={t('private.page.why.title')} />
              <p>{wholeWords(t('private.page.why.lead'))}</p>
            </div>
            <div className="gh-pv-why__scene">
              <div className="gh-pv-why__photo">
                <Photo src={why.src} alt={t('private.page.why.imageAlt')} style={{ objectPosition: why.focus ?? (why.custom ? undefined : '72% 30%') }} width={2400} height={1500} loading="lazy" decoding="async" />
              </div>
              <ul className="gh-pv-points">
                {POINTS.map(([key, Icon]) => (
                  <li key={key}>
                    <Icon />
                    <span>{t(`private.page.why.points.${key}`)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="gh-home__section" aria-labelledby="gh-pv-way">
            <div className="gh-home__panel gh-pv-way">
              <div className="gh-pv-way__words">
                <HomeHeading id="gh-pv-way" text={t('private.page.approach.title')} />
              </div>
              <div className="gh-pv-way__path">
                <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden focusable="false">
                  <path d="M0 168C90 168 160 140 250 124C340 108 410 112 500 92C590 72 660 52 750 44C840 36 920 22 1000 14" />
                </svg>
                <i className="gh-pv-way__sun" aria-hidden />
                <ol className="gh-pv-steps">
                  {STEPS.map((key) => (
                    <li key={key}>
                      <h3>{t(`private.page.approach.steps.${key}.title`)}</h3>
                      <p>{t(`private.page.approach.steps.${key}.body`)}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {teasers.length > 0 ? (
            <section ref={teaserList} className="gh-home__section gh-opps" aria-labelledby="gh-pv-teasers">
              <div className="gh-pv-head">
                <HomeHeading id="gh-pv-teasers" text={t('private.page.opps.teasersTitle')} />
                <p>{wholeWords(t('private.page.opps.withTeasers'))}</p>
              </div>
              <div className="gh-pv-teasers">
                {teaserPages.items.map((row) => (
                  <OpportunityTile
                    key={String(row.id)}
                    property={asProperty(row)}
                    teaserHref={`/${language}/private/${encodeURIComponent(String(row.listing_code || row.slug || row.id))}`}
                  />
                ))}
                <SitePager pages={teaserPages} top={teaserList} />
              </div>
            </section>
          ) : null}

          <section className="gh-home__section gh-pv-enquiry" aria-labelledby="gh-pv-talk">
            <div className="gh-home__panel gh-pv-talk">
              <ReeceScene name="gate" />
              <div className="gh-pv-talk__words">
                <HomeHeading id="gh-pv-talk" text={t('private.page.reece.title')} />
                <p>{wholeWords(t('private.page.reece.lead'))}</p>
                <ul className="gh-pv-prompts">
                  {PROMPTS.map(([key, interest]) => (
                    <li key={key}>
                      <button type="button" onClick={() => start(interest)}>
                        <span>{t(`private.page.reece.prompts.${key}`)}</span>
                        <GhIconArrow size={20} />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="gh-home__actions">
                  <PillButton href={whatsapp} tone="paper">{t('private.page.talk')}</PillButton>
                  <Link className="gh-home__link" to={`/${language}/properties`}>{t('private.page.final.explore')}</Link>
                </div>
              </div>
              <div ref={form} className="gh-pv-form gh-form" tabIndex={-1} role="group" aria-labelledby="gh-pv-form">
                <h2 id="gh-pv-form">{t('private.page.form.title')}</h2>
                <p>{t('private.page.form.lead')}</p>
                <InvestorProfileForm variant="private" preset={preset} />
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
