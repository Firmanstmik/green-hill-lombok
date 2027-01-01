import { Photo } from '@/components/media/Photo';
import { Fragment, useEffect, useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GhIconArrow, GhIconEstate, GhIconPartners, GhIconPlot, GhIconSeal } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { HomeHeading } from '@/components/home/HomeHeading';
import { ReeceScene } from '@/components/home/reece/ReeceScene';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import { buildWhatsAppUrl } from '@/lib/contact';
import { applyPageSeo } from '@/lib/seo';
import { wholeWords } from '@/lib/wholeWords';
import beachPhoto from '@/assets/greenhill/about/about-beach.webp';
import farmersPhoto from '@/assets/greenhill/about/about-farmers.webp';
import fieldsPhoto from '@/assets/greenhill/about/about-fields.webp';
import planPhoto from '@/assets/greenhill/about/about-plan.webp';
import reeceCutout from '@/assets/greenhill/about/about-reece.webp';
import ridePhoto from '@/assets/greenhill/about/about-ride.webp';
import hillsPhoto from '@/assets/greenhill/about/about-valley.webp';
import valleyPhoto from '@/assets/greenhill/about-place-premium.webp';
import reecePhoto from '@/assets/greenhill/about-story-premium.webp';
import founderPortrait from '@/assets/greenhill/founder/green-hill-reece-green.webp';

const CHAPTERS = [
  ['arrival', 'p1'],
  ['land', 'p2'],
  ['greenhill', 'p3'],
] as const;
const PRINCIPLES = ['ground', 'selective', 'relationship', 'longTerm'] as const;
const RELATIONS = [
  ['landowners', GhIconPlot],
  ['developers', GhIconEstate],
  ['notaries', GhIconSeal],
  ['professionals', GhIconPartners],
] as const;

/** Earlier headlines carried tone marks (~ . *) that this page no longer uses. */
const plain = (text: string) => text.replace(/[~*]/g, '').replace(/(^|\|)\./g, '$1');

/** A sentence as he says it: each word knows its place, so the page can bring them in one after another. */
function Spoken({ text, from = 0, total }: { text: string; from?: number; total: number }) {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      <span className="gh-ab-word" style={{ '--at': (from + i) / total, '--n': from + i } as CSSProperties}>
        {word}
      </span>{' '}
    </Fragment>
  ));
}

/** The lines of a statement; the last one in leaf green, like the other headlines. */
function Statement({ id, text, className }: { id: string; text: string; className: string }) {
  const lines = text.split('|');
  const total = text.split(/[ |]/).length;
  let said = 0;
  return (
    <h2 id={id} className={className}>
      {lines.map((line, i) => {
        const from = said;
        said += line.split(' ').length;
        return (
          <span key={i} className={i > 0 && i === lines.length - 1 ? 'gh-ab-line is-leaf' : 'gh-ab-line'}>
            <Spoken text={line} from={from} total={total} />
          </span>
        );
      })}
    </h2>
  );
}

/**
 * Something he says aloud: in quotation marks, word by word once it is in view, with a breath after each comma.
 * The words only wait while this runs, so they are simply there without it or with reduced motion.
 */
function Said({ text }: { text: string }) {
  const line = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const el = line.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    el.dataset.said = 'waiting';
    const heard = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        el.dataset.said = 'now';
        heard.disconnect();
      },
      { threshold: 0.6, rootMargin: '0px 0px -12% 0px' },
    );
    heard.observe(el);
    return () => heard.disconnect();
  }, []);

  let beat = 0;
  return (
    <p ref={line} className="gh-ab-voice">
      {`“${text}”`.split(' ').map((word, i) => {
        const at = beat;
        beat += /[,.;:]$/.test(word) ? 4 : 1;
        return (
          <Fragment key={i}>
            <span className="gh-ab-word" style={{ '--n': at } as CSSProperties}>
              {word}
            </span>{' '}
          </Fragment>
        );
      })}
    </p>
  );
}

/** A fine line around a photograph that draws itself, with a glint of gold running along it. */
function Frame() {
  return (
    <svg className="gh-ab-frame" aria-hidden focusable="false">
      <rect pathLength={1} />
      <rect pathLength={1} />
    </svg>
  );
}

/** About Reece: who he is, how Green Hill came about, and how he works. */
export default function About() {
  const { t, language } = useLanguage();
  const main = useRef<HTMLElement>(null);
  const cards = useRef<HTMLUListElement>(null);
  useSectionMotion(main);
  const view = useContentImage('about.hero.background', valleyPhoto);
  const portrait = useContentImage('about.hero.portrait', reeceCutout);
  const ride = useContentImage('about.story.ride', ridePhoto);
  const beach = useContentImage('about.place.photo', beachPhoto);
  const reece = useContentImage('about.story.photo', reecePhoto);
  const share = useContentImage('about.seo.image', founderPortrait);
  const principles = {
    ground: useContentImage('about.approach.feature', planPhoto),
    selective: useContentImage('about.approach.selective', hillsPhoto),
    relationship: useContentImage('about.approach.relationship', farmersPhoto),
    longTerm: useContentImage('about.approach.longTerm', fieldsPhoto),
  };
  const name = t('about.page.hero.captionName');
  const [first, ...rest] = name.split(' ');

  /** He stands a little nearer than the view behind him, which shows as the pointer moves. */
  const lookAround = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--look', String(((event.clientX - box.left) / box.width - 0.5) * 2));
  };

  /** A phone has no hover: the card that has been swiped to the front opens by itself. */
  useEffect(() => {
    const list = cards.current;
    if (!list || typeof IntersectionObserver === 'undefined') return;
    const inFront = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.toggleAttribute('data-on', entry.intersectionRatio >= 0.8)),
      { root: list, threshold: 0.8 },
    );
    [...list.children].forEach((card) => inFront.observe(card));
    list.dataset.swipe = '';
    return () => inFront.disconnect();
  }, []);

  useEffect(
    () =>
      applyPageSeo({
        title: t('about.page.seoTitle'),
        description: t('about.page.seoDescription'),
        canonicalPath: `/${language}/about`,
        lang: language,
        image: share.src,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: t('about.page.seoTitle'),
          inLanguage: language,
          mainEntity: {
            '@type': 'Person',
            name,
            jobTitle: t('about.page.hero.captionRole'),
            worksFor: { '@type': 'Organization', name: 'Green Hill Lombok' },
          },
        },
      }),
    [language, t, share.src, name],
  );

  return (
    <div className="gh-home gh-ab">
      <Navbar />
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          <section className="gh-ab-hero" aria-labelledby="gh-ab-name" onPointerMove={lookAround}>
            <h1 id="gh-ab-name" className="gh-ab-name" aria-label={name}>
              <span>{first}</span> <span>{rest.join(' ')}</span>
            </h1>
            <div className="gh-ab-arch">
              <Frame />
              <div className="gh-ab-arch__in">
                <div className="gh-ab-arch__view">
                  <Photo src={view.src} alt="" style={{ objectPosition: view.focus }} width={1280} height={720} />
                </div>
                <Photo className="gh-ab-arch__reece" src={portrait.src} alt={t('about.page.hero.imageAlt')} width={900} height={1734} fetchPriority="high" />
              </div>
            </div>
            <div className="gh-ab-hero__say">
              <p className="gh-home__from">{t('about.page.hero.hello')}</p>
              <Statement id="gh-ab-say" className="gh-ab-said" text={plain(t('about.page.hero.headline'))} />
            </div>
            <div className="gh-ab-hero__lead">
              <p>{wholeWords(t('about.page.hero.lead'))}</p>
              <div className="gh-home__actions">
                <PillButton to={`/${language}/enquire`}>{t('about.page.talk')}</PillButton>
                <PillButton to={`/${language}/properties`} tone="paper">{t('about.page.explore')}</PillButton>
              </div>
            </div>
          </section>

          <section className="gh-ab-band gh-ab-story" aria-labelledby="gh-ab-story">
            <div className="gh-ab-caps">
              <figure className="gh-ab-cap">
                <Frame />
                <div><Photo src={ride.src} alt={t('about.page.story.rideAlt')} style={{ objectPosition: ride.focus }} width={900} height={1668} loading="lazy" /></div>
              </figure>
              <figure className="gh-ab-cap">
                <Frame />
                <div><Photo src={beach.src} alt={t('about.page.place.imageAlt')} style={{ objectPosition: beach.focus }} width={900} height={1668} loading="lazy" /></div>
              </figure>
            </div>
            <div className="gh-ab-story__words">
              <HomeHeading id="gh-ab-story" text={t('about.page.story.title')} />
              <ol className="gh-ab-chapters">
                {CHAPTERS.map(([key, body]) => (
                  <li key={key}>
                    <h3>{t(`about.page.story.chapters.${key}`)}</h3>
                    <p>{wholeWords(t(`about.page.story.${body}`))}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="gh-home__section gh-ab-quote" aria-labelledby="gh-ab-quote">
            <blockquote>
              <Statement id="gh-ab-quote" className="gh-ab-said" text={t('about.page.story.pull')} />
              <footer>
                <b>{name}</b>
                <span>{t('about.page.hero.captionRole')}</span>
              </footer>
            </blockquote>
            <div className="gh-ab-round">
              <Frame />
              <div>
                <Photo src={reece.src} alt={t('about.page.story.imageAlt')} style={{ objectPosition: reece.focus }} width={1152} height={864} loading="lazy" />
              </div>
              <i aria-hidden>“</i>
            </div>
          </section>

          <section className="gh-ab-band gh-ab-way" aria-labelledby="gh-ab-way">
            <header className="gh-ab-head">
              <HomeHeading id="gh-ab-way" text={t('about.page.approach.title')} />
              <Said text={t('about.page.approach.lead')} />
            </header>
            <ul className="gh-ab-cards" ref={cards}>
              {PRINCIPLES.map((key) => (
                <li key={key} className="gh-ab-card" tabIndex={0}>
                  <Photo src={principles[key].src} alt="" style={{ objectPosition: principles[key].focus }} width={1100} height={1467} loading="lazy" />
                  <div>
                    <h3>{t(`about.page.approach.items.${key}.title`)}</h3>
                    <div className="gh-ab-card__say">
                      <p>{wholeWords(t(`about.page.approach.items.${key}.body`))}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <i className="gh-ab-swipe" aria-hidden><b /></i>
          </section>

          <section className="gh-home__section gh-ab-ties" aria-labelledby="gh-ab-ties">
            <div className="gh-ab-ties__words">
              <HomeHeading id="gh-ab-ties" text={t('about.page.relations.title')} />
              <p>{wholeWords(t('about.page.relations.body'))}</p>
              <p>{wholeWords(t('about.page.relations.doorNote'))}</p>
            </div>
            <ul>
              {RELATIONS.map(([key, Icon]) => (
                <li key={key}>
                  <a href={buildWhatsAppUrl(t(`about.page.relations.prefills.${key}`))} target="_blank" rel="noopener noreferrer">
                    <Icon aria-hidden />
                    <span>
                      <b>{t(`about.page.relations.labels.${key}`)}</b>
                      {wholeWords(t(`about.page.relations.cards.${key}`))}
                    </span>
                    <GhIconArrow size={18} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="gh-ab-band gh-ab-end" aria-labelledby="gh-ab-end">
            <ReeceScene name="plant" />
            <HomeHeading id="gh-ab-end" text={t('about.page.final.title')} />
            <p>{wholeWords(t('about.page.final.lead'))}</p>
            <div className="gh-home__actions">
              <PillButton to={`/${language}/enquire`} tone="paper">{t('about.page.talk')}</PillButton>
              <PillButton to={`/${language}/properties`}>{t('about.page.explore')}</PillButton>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
