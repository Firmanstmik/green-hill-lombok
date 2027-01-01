import { Photo } from '@/components/media/Photo';
import { Link } from 'react-router-dom';
import { PillButton } from '@/components/brand/PillButton';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import { trackContact } from '@/lib/analytics';
import { buildWhatsAppUrl, getPublicWhatsAppUrl } from '@/lib/contact';
import talkPhoto1 from '@/assets/greenhill/sec-talk-to-reece1.webp';
import talkPhoto2 from '@/assets/greenhill/sec-talk-to-reece2.webp';
import talkPhoto3 from '@/assets/greenhill/sec-talk-to-reece3.webp';
import { HomeHeading } from './HomeHeading';
import { ReeceScene } from './reece/ReeceScene';

const STEP_KEYS = ['start', 'discuss', 'explore'] as const;

/**
 * Section 06: the invitation. "Speak with Reece" opens WhatsApp; the
 * investor-profile link goes to enquire. The section keeps id="contact" so an
 * old bookmark still lands here.
 */
export function FinalCTA() {
  const photos = [
    useContentImage('home.final.photo', talkPhoto1, 'cms.home.final.photo.alt'),
    useContentImage('home.final.photo2', talkPhoto2, 'cms.home.final.photo2.alt'),
    useContentImage('home.final.photo3', talkPhoto3, 'cms.home.final.photo3.alt'),
  ];
  const { language, t } = useLanguage();
  const whatsapp = getPublicWhatsAppUrl() ? buildWhatsAppUrl(t('hero.whatsappMessage')) : null;

  return (
    <section id="contact" className="gh-home__section" aria-labelledby="gh-talk-title">
      <div className="gh-talk gh-home__panel">
        <div className="gh-talk__words">
          <p className="gh-home__from">{t('final.eyebrow')}</p>
          <HomeHeading id="gh-talk-title" text={t('final.headline')} />
          <p>{t('final.lead')}</p>
          <div className="gh-home__actions">
            {whatsapp ? (
              <PillButton href={whatsapp} onClick={() => trackContact({ channel: 'whatsapp', form: 'home-final' })}>{t('final.primaryCta')}</PillButton>
            ) : (
              <PillButton to={`/${language}/enquire`}>{t('final.primaryCta')}</PillButton>
            )}
            <PillButton to={`/${language}/properties`} tone="quiet">{t('final.secondaryCta')}</PillButton>
          </div>
          <Link to={`/${language}/enquire`} className="gh-home__link">{t('final.profileCta')}</Link>
        </div>
        <div className="gh-talk__photos">
          {photos.map((photo, i) => (
            <div key={i} className="gh-view">
              <Photo src={photo.src} alt={photo.alt ?? ''} style={{ objectPosition: photo.focus }} width={1086} height={1448} loading="lazy" decoding="async" />
              {i === photos.length - 1 && <ReeceScene name="greet" />}
            </div>
          ))}
        </div>
        <ol className="gh-talk__steps">
          {STEP_KEYS.map((key, i) => (
            <li key={key}>
              <i aria-hidden>{i + 1}</i>
              <h3>{t(`final.steps.${key}.title`)}</h3>
              <p>{t(`final.steps.${key}.body`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
