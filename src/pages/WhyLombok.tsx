import { Photo } from '@/components/media/Photo';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GhIconPalm, GhIconParasol, GhIconPlace, GhIconPlot, GhIconRoad } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { HomeHeading } from '@/components/home/HomeHeading';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { LombokPanorama } from '@/components/lombok/LombokPanorama';
import { SouthLombok } from '@/components/lombok/SouthLombok';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import duskPhoto from '@/assets/greenhill/why/why-dusk.webp';
import hillsPhoto from '@/assets/greenhill/why/why-hills.webp';
import trackPhoto from '@/assets/greenhill/why/why-track.webp';
import coastlinePhoto from '@/assets/greenhill/why/why-coastline.webp';
import fieldPhoto from '@/assets/greenhill/why/why-field.webp';
import windowPhoto from '@/assets/greenhill/why/why-window.webp';
import ricePhoto from '@/assets/greenhill/why/why-rice.webp';
import landPhoto from '@/assets/greenhill/why/why-land.webp';
import beachPhoto from '@/assets/greenhill/why/why-beach.webp';
import poolPhoto from '@/assets/greenhill/why/why-pool.webp';
import roadPhoto from '@/assets/greenhill/why/why-road.webp';
import palmsPhoto from '@/assets/greenhill/why/why-palms.webp';
import founderPortrait from '@/assets/greenhill/founder/green-hill-reece-green.webp';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"][data-gh-why]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    el.setAttribute('data-gh-why', '');
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

type Picture = ReturnType<typeof useContentImage>;
const at = (picture: Picture, focus: string) => ({ objectPosition: picture.focus ?? (picture.custom ? undefined : focus) });

/** One part of the story: its photograph beside its words. */
function StoryCard({ id, picture, focus, alt, title, body, note }: { id: string; picture: Picture; focus: string; alt: string; title: string; body: string; note?: ReactNode }) {
  return (
    <article id={id} tabIndex={-1} className={`gh-lo-card gh-lo-card--${id}`} aria-labelledby={`gh-lo-${id}`}>
      <div className="gh-view gh-lo-card__photo">
        <Photo src={picture.src} alt={alt} style={at(picture, focus)} width={1400} height={933} loading="lazy" decoding="async" />
      </div>
      <div className="gh-lo-card__words">
        <h3 id={`gh-lo-${id}`}>{title}</h3>
        <i className="gh-lo-rule" aria-hidden />
        <p>{body}</p>
        {note ? <p className="gh-lo-card__note">{note}</p> : null}
      </div>
    </article>
  );
}

const WhyLombok = () => {
  const { t, language } = useLanguage();
  const hero = useContentImage('why.hero', duskPhoto);
  const place = useContentImage('why.place', hillsPhoto);
  const access = useContentImage('why.access', trackPhoto);
  const south = useContentImage('why.south', coastlinePhoto);
  const pace = useContentImage('why.pace', fieldPhoto);
  const longer = useContentImage('why.longer', windowPhoto);
  const second = useContentImage('why.longer.second', ricePhoto);
  const land = useContentImage('why.south.land', landPhoto);
  const coast = useContentImage('why.south.coast', beachPhoto);
  const lifestyle = useContentImage('why.south.lifestyle', poolPhoto);
  const road = useContentImage('why.south.access', roadPhoto);
  const closing = useContentImage('why.final', palmsPhoto);
  const portrait = useContentImage('site.reece.portrait', founderPortrait);
  const seoImage = useContentImage('why.seo.image', duskPhoto);
  const main = useRef<HTMLElement>(null);
  useSectionMotion(main);

  const page = (key: string) => t(`whyLombok.page.${key}`);
  const archiveHref = `/${language}/properties`;
  const enquireHref = `/${language}/enquire`;
  const southAlt = (key: string) => `${page(`south.labels.${key}`)}, ${page('place.location')}`;

  useEffect(() => {
    const previousTitle = document.title;
    const previousLang = document.documentElement.lang;
    const title = t('whyLombok.page.seoTitle');
    const description = t('whyLombok.page.seoDescription');
    const canonical = `${window.location.origin}/${language}/why-lombok`;
    const image = new URL(seoImage.src, window.location.origin).href;

    document.title = title;
    document.documentElement.lang = language;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:image', image);
    upsertMeta('property', 'og:url', canonical);

    let link = document.head.querySelector('link[rel="canonical"][data-gh-why]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('data-gh-why', '');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonical);

    return () => {
      document.title = previousTitle;
      document.documentElement.lang = previousLang;
      document.head.querySelectorAll('[data-gh-why]').forEach((node) => node.remove());
    };
  }, [language, t, seoImage.src]);

  return (
    <div className="gh-home gh-lo">
      <Navbar />
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          <section className="gh-lo-hero" aria-labelledby="gh-lo-title">
            <div className="gh-lo-hero__photo">
              <Photo src={hero.src} alt={page('heroAlt')} style={at(hero, '50% 60%')} width={1536} height={1024} fetchPriority="high" />
            </div>
            <div className="gh-lo-hero__words">
              <HomeHeading as="h1" id="gh-lo-title" text={page('headline')} />
              <p>{page('lead')}</p>
              <div className="gh-home__actions">
                <PillButton to={archiveHref}>{page('explore')}</PillButton>
                <Link className="gh-home__link" to={enquireHref}>{page('talk')}</Link>
              </div>
            </div>
            <LombokPanorama
              label={page('headline').replace('|', ' ')}
              panels={[
                { id: 'place', label: page('place.eyebrow'), src: place.src, focus: place.focus ?? '40% 50%' },
                { id: 'access', label: page('access.eyebrow'), src: access.src, focus: access.focus ?? '66% 50%' },
                { id: 'south', label: page('south.eyebrow'), src: south.src, focus: south.focus ?? '62% 50%' },
                { id: 'pace', label: page('pace.eyebrow'), src: pace.src, focus: pace.focus ?? '50% 60%' },
                { id: 'longer', label: page('longer.eyebrow'), src: longer.src, focus: longer.focus ?? '58% 50%' },
              ]}
            />
          </section>

          <section id="longer" tabIndex={-1} className="gh-home__section gh-lo-story" aria-labelledby="gh-lo-longer">
            <header className="gh-lo-head">
              <HomeHeading id="gh-lo-longer" text={page('longer.title')} />
              <div><p>{page('longer.body')}</p></div>
            </header>
            <div className="gh-lo-mosaic">
              <StoryCard
                id="place" picture={place} focus="40% 50%" alt={page('place.imageAlt')} title={page('place.title')} body={page('place.body')}
                note={<><GhIconPlace size={24} />{page('place.location')}</>}
              />
              <StoryCard
                id="access" picture={access} focus="70% 50%" alt={page('access.imageAlt')} title={page('access.title')} body={page('access.body')}
                note={<><GhIconRoad size={24} />{page('access.aside')}</>}
              />
              <StoryCard id="pace" picture={pace} focus="50% 62%" alt={page('pace.imageAlt')} title={page('pace.title')} body={page('pace.body')} />
              <div className="gh-view gh-lo-still">
                <Photo src={second.src} alt="" style={at(second, '50% 60%')} width={1000} height={1320} loading="lazy" decoding="async" />
              </div>
              <figure className="gh-view gh-lo-still gh-lo-still--said">
                <Photo src={longer.src} alt={page('longer.imageAlt')} style={at(longer, '58% 50%')} width={1200} height={800} loading="lazy" decoding="async" />
                <figcaption>{page('longer.aside')}</figcaption>
              </figure>
            </div>
          </section>

          <SouthLombok
            title={page('south.title')}
            body={page('south.body')}
            views={[
              { id: 'land', label: page('south.labels.land'), icon: <GhIconPlot size={34} />, src: land.src, focus: land.focus, alt: page('south.imageAlt') },
              { id: 'coast', label: page('south.labels.coast'), icon: <GhIconParasol size={34} />, src: coast.src, focus: coast.focus ?? '50% 55%', alt: southAlt('coast') },
              { id: 'lifestyle', label: page('south.labels.lifestyle'), icon: <GhIconPalm size={34} />, src: lifestyle.src, focus: lifestyle.focus ?? '50% 45%', alt: southAlt('lifestyle') },
              { id: 'access', label: page('south.labels.access'), icon: <GhIconRoad size={34} />, src: road.src, focus: road.focus, alt: southAlt('access') },
            ]}
          />

          <section id="ground" className="gh-home__section gh-lo-reece" aria-labelledby="gh-lo-ground">
            <div className="gh-view gh-lo-reece__photo">
              <Photo src={portrait.src} alt={page('ground.imageAlt')} style={at(portrait, '50% 20%')} width={1087} height={1447} loading="lazy" decoding="async" />
            </div>
            <div className="gh-lo-reece__words">
              <HomeHeading id="gh-lo-ground" text={page('ground.title')} />
              <p>{page('ground.body')}</p>
              <blockquote>
                <p>{page('ground.note')}</p>
                <footer>{page('ground.attr')}</footer>
              </blockquote>
              <PillButton to={enquireHref}>{page('talk')}</PillButton>
            </div>
          </section>

          <section id="explore" className="gh-home__section gh-lo-end" aria-labelledby="gh-lo-final">
            <div className="gh-view gh-lo-end__photo">
              <Photo src={closing.src} alt="" style={at(closing, '50% 60%')} width={1280} height={720} loading="lazy" decoding="async" />
            </div>
            <div className="gh-lo-end__words">
              <HomeHeading id="gh-lo-final" text={page('final.title')} />
              <p>{page('final.lead')}</p>
              <div className="gh-home__actions">
                <PillButton to={archiveHref} tone="paper">{page('explore')}</PillButton>
                <Link className="gh-home__link" to={`/${language}/buying-in-lombok`}>{page('buying')}</Link>
              </div>
            </div>
          </section>
          <p className="gh-lo-legal">{page('disclaimer')}</p>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default WhyLombok;
