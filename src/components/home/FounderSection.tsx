import { Photo } from '@/components/media/Photo';
import { useId, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { BrandCurveMark } from '@/components/brand/BrandCurveMark';
import { PillButton } from '@/components/brand/PillButton';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import hillPhoto from '@/assets/greenhill/about-story-premium.webp';
import { HomeHeading } from './HomeHeading';
import { ReeceScene } from './reece/ReeceScene';

/** A gold thread that leaves the seal, travels the frame and returns to it. Each length is one step of its fading tail. */
function FrameThread() {
  return (
    <svg className="gh-thread" aria-hidden focusable="false">
      <rect className="gh-thread__line" />
      {[24, 21.5, 19, 16.5, 14, 11.5, 9, 6.5, 4, 2].map((length) => (
        <rect key={length} className="gh-thread__light" pathLength={100} style={{ '--len': `${length}px` } as CSSProperties} />
      ))}
    </svg>
  );
}

/** Section 02: Reece's welcome. The middle of the story opens on request. */
export function FounderSection() {
  const portrait = useContentImage('home.founder.portrait', hillPhoto, 'cms.home.founder.portrait.alt');
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const more = useId();

  return (
    <section id="about" className="gh-home__section" aria-labelledby="gh-welcome-title">
      <div className="gh-welcome gh-home__panel">
        <figure className="gh-welcome__photo">
          <div className="gh-view">
            <ReeceScene name="walk" onSpeak={setSpeaking} />
          </div>
          <FrameThread />
          <figcaption data-speaking={speaking || undefined}>
            <p className="gh-welcome__invite">
              <span>
                {t('founder.invite').split(' ').map((word, i) => (
                  <i key={i} style={{ transitionDelay: speaking ? `${350 + i * 130}ms` : '0ms' }}>{word} </i>
                ))}
              </span>
            </p>
            <Photo className="gh-welcome__face" src={portrait.src} alt={portrait.alt ?? ''} style={{ objectPosition: portrait.focus }} width={64} height={64} loading="lazy" decoding="async" />
            <b>{t('founder.name')}</b>
            <span>{t('founder.role')}</span>
          </figcaption>
          <BrandCurveMark className="gh-welcome__seal" />
        </figure>

        <div className="gh-welcome__words">
          <p className="gh-home__from">{t('founder.eyebrow')}</p>
          <HomeHeading id="gh-welcome-title" text={t('founder.headline')} />
          <p>{t('founder.story1')}</p>
          <div className="gh-story" data-open={open || undefined}>
            <button type="button" aria-expanded={open} aria-controls={more} onClick={() => setOpen(!open)}>
              <span className="gh-story__label">
                <span aria-hidden={open}>{t('properties.archive.readMore')}</span>
                <span aria-hidden={!open}>{t('properties.archive.readLess')}</span>
              </span>
              <i aria-hidden />
            </button>
            <div id={more} className="gh-story__fold">
              <div>
                <p>{t('founder.story2')}</p>
                <p>{t('founder.story3')}</p>
              </div>
            </div>
          </div>
          <p>{t('founder.story4')}</p>
          <blockquote>
            {t('founder.quote').split('|').map((line, i) => (
              <span key={i}>{line} </span>
            ))}
          </blockquote>
          <div className="gh-home__actions">
            <PillButton to={`/${language}/enquire`}>{t('navigation.speakWithUs')}</PillButton>
            <Link to={`/${language}/about`} className="gh-home__link">
              {t('navigation.about')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
