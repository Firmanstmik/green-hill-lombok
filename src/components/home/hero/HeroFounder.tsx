import { Photo } from '@/components/media/Photo';
import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { GhIconConverse } from '@/components/brand/GhIcons';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackContact } from '@/lib/analytics';
import { buildWhatsAppUrl } from '@/lib/contact';
import portrait from '@/assets/greenhill/founder/green-hill-reece-green-520.webp';
import { useContentImage } from '@/content/hooks';
import { HERO_EASE } from './heroData';

/** Reece's own line, said once: a voice first, then the words as they are spoken. */
export function HeroFounder({ open }: { open: boolean }) {
  const { t } = useLanguage();
  const note = t('hero.founderNote');
  const face = useContentImage('site.reece.face', portrait);
  return (
    <motion.aside
      className={`gh-hero__founder${open ? ' is-speaking' : ''}`}
      aria-label={t('hero.founderName')}
      initial={{ opacity: 0 }}
      animate={open ? { opacity: 1 } : undefined}
      transition={{ duration: 0.9, delay: 0.7, ease: HERO_EASE }}
    >
      <span className="gh-hero__face">
        <Photo src={face.src} alt="" style={{ objectPosition: face.focus }} width={520} height={692} decoding="async" />
      </span>
      <div>
        <blockquote>
          <span className="gh-hero__said">{note}</span>
          <span aria-hidden key={note}>
            {note.split(/\s+/).map((word, i) => (
              <span key={i} className="gh-hero__word" style={{ '--i': i } as CSSProperties}>
                {word}{' '}
              </span>
            ))}
          </span>
          <span className="gh-hero__voice" aria-hidden>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <i key={i} />
            ))}
          </span>
        </blockquote>
        <a
          href={buildWhatsAppUrl(t('hero.whatsappMessage'))}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackContact({ channel: 'whatsapp', form: 'home-hero' })}
        >
          <GhIconConverse size={22} />
          {t('hero.speakWithUs')}
        </a>
      </div>
    </motion.aside>
  );
}
