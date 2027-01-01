import { Photo } from '@/components/media/Photo';
import { Link } from 'react-router-dom';
import { GhIconArrow, GhIconHills, GhIconPalm, GhIconRoad, GhIconRose } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { BUYING_KEYS, PLACE_KEYS } from '@/components/home/trustEducationKeys';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import placePhoto from '@/assets/greenhill/why-lombok-section-land-ocean.webp';
import { HomeHeading } from './HomeHeading';
import { ReeceScene } from './reece/ReeceScene';

const ICON = { south: GhIconHills, access: GhIconRoad, lifestyle: GhIconPalm, perspective: GhIconRose } as const;

/**
 * Section 05: why Lombok, and what to know before buying there.
 * A gateway only: no legal advice, no figures.
 */
export function TrustEducation() {
  const photo = useContentImage('home.trust.photo', placePhoto, 'cms.home.trust.photo.alt');
  const { language, t } = useLanguage();

  return (
    <section id="why-lombok" className="gh-home__section" aria-labelledby="gh-why-title">
      <div className="gh-lombok">
        <div className="gh-view gh-why__photo">
          <Photo src={photo.src} alt={photo.alt ?? ''} style={{ objectPosition: photo.focus }} width={1094} height={1438} loading="lazy" decoding="async" />
          <ReeceScene name="ride" />
        </div>
        <div className="gh-why__words">
          <p className="gh-home__from">{t('trust.eyebrow')}</p>
          <HomeHeading id="gh-why-title" text={t('trust.headline')} />
          <p>{t('trust.lead')}</p>
          <ul className="gh-why__place" aria-label={t('trust.placeLabel')}>
            {PLACE_KEYS.map((key) => {
              const Icon = ICON[key];
              return (
                <li key={key}>
                  <Icon />
                  <h3>{t(`trust.place.${key}.title`)}</h3>
                  <p>{t(`trust.place.${key}.body`)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="gh-buying gh-home__panel">
        <header>
          <h3>{t('trust.buyingLabel')}</h3>
          <p>{t('trust.buyingLead')}</p>
          <PillButton to={`/${language}/buying-in-lombok`}>{t('trust.cta')}</PillButton>
        </header>
        <ul>
          {BUYING_KEYS.map((key) => (
            <li key={key}>
              <Link to={`/${language}/buying-in-lombok#${key}`}>
                <b>{t(`trust.buying.${key}.title`)}</b>
                <span>{t(`trust.buying.${key}.body`)}</span>
                <i aria-hidden><GhIconArrow size={22} /></i>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
