import { Photo } from '@/components/media/Photo';
import { Link } from 'react-router-dom';
import { GhIconEstate, GhIconParasol, GhIconPartners, GhIconPlot } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import cardPhoto from '@/assets/greenhill/hero-masters/green-hill-hero-section-3.webp';
import { HomeHeading } from './HomeHeading';
import { ReeceScene } from './reece/ReeceScene';

const PATHWAYS = [
  ['land', GhIconPlot],
  ['hospitality', GhIconParasol],
  ['development', GhIconEstate],
  ['joint', GhIconPartners],
] as const;

/**
 * Section 04: Green Hill Private, the forest panel of the page.
 * Enquiry pathways only, not inventory claims.
 */
export function GreenHillPrivate() {
  const card = useContentImage('home.private.card', cardPhoto, 'cms.home.private.card.alt');
  const { t, language } = useLanguage();

  return (
    <section id="private" className="gh-home__section" aria-labelledby="gh-private-title">
      <div className="gh-quiet gh-home__panel">
        <div className="gh-quiet__words">
          <p className="gh-home__from">{t('private.eyebrow')}</p>
          <HomeHeading id="gh-private-title" text={t('private.headline')} />
          <p>{t('private.lead')}</p>
          <div className="gh-home__actions">
            <PillButton to={`/${language}/private`} tone="paper">{t('private.cta')}</PillButton>
            <Link to={`/${language}/private`} className="gh-home__link">{t('private.journey')}</Link>
          </div>
        </div>
        <div className="gh-view gh-quiet__photo">
          <Photo src={card.src} alt={card.alt ?? ''} style={{ objectPosition: card.focus }} width={1672} height={941} loading="lazy" decoding="async" />
          <ReeceScene name="talk" />
        </div>
        <ul className="gh-quiet__paths">
          {PATHWAYS.map(([key, Icon]) => (
            <li key={key}>
              <Icon />
              <h3>{t(`private.pathways.${key}.title`)}</h3>
              <p>{t(`private.pathways.${key}.body`)}</p>
            </li>
          ))}
        </ul>
        <p className="gh-quiet__note">{t('private.note')}</p>
      </div>
    </section>
  );
}
