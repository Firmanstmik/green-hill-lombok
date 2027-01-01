import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { Property } from '@/data/mockData';
import { useOpportunityPriceLines } from '@/lib/opportunityPrice';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  isPrivateOpportunity,
  isSampleOpportunity,
  landSizeLabel,
  opportunityImage,
  rawStatus,
  statusTranslationKey,
} from './opportunityMeta';

const EASE = [0.22, 1, 0.36, 1] as const;

type PublicProperty = Property & {
  summary?: string | null;
  slug?: string;
  area?: string;
  region?: string;
};

type Props = {
  property: Property;
  index: number;
  /** A Green Hill Private teaser: shown by name and linked to its teaser page. */
  teaserHref?: string;
  /**
   * The featured opportunity leading the collection: same plate, given more
   * room and its summary. Editorial prominence, never a sales label.
   */
  feature?: boolean;
};

function plainText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function placeLine(property: PublicProperty): string {
  const address = (property.address || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  const area = String(property.area || '').trim() || address[0] || '';
  const region = String(property.region || '').trim() || address[address.length - 1] || '';
  return [area, region].filter((part, i, all) => part && all.indexOf(part) === i).join(' · ');
}

/**
 * An opportunity as an editorial plate: photograph, place, title, the
 * facts that matter, and the price as Green Hill set it. The whole plate is
 * one link; sharing and briefing requests live on the opportunity itself.
 */
export function OpportunityCard({ property, index, teaserHref, feature = false }: Props) {
  const { language, t } = useLanguage();
  const reduce = useReducedMotion();
  const record = property as PublicProperty;
  const image = opportunityImage(property);
  const discreet = !teaserHref && isPrivateOpportunity(property);
  const key = record.slug || property.id;
  const destination = teaserHref
    ?? (discreet ? `/${language}/enquire?opportunity=${encodeURIComponent(key)}` : `/${language}/property/${key}`);
  const statusKey = statusTranslationKey(property);
  const status = statusKey ? t(statusKey) : rawStatus(property);
  const price = useOpportunityPriceLines(property);
  const summary = plainText(record.summary) || plainText(property.description);
  const place = placeLine(record);
  const ownership = String(property.ownership || '').trim();
  const facts = [landSizeLabel(property), ownership, status].filter(Boolean).join(' · ');
  const sample = isSampleOpportunity(property);
  const title = discreet ? t('properties.archive.privateLabel') : property.title;

  return (
    <motion.article
      className={['gh-plate', discreet ? 'is-private' : '', feature && !discreet ? 'is-featured' : ''].filter(Boolean).join(' ')}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: reduce ? 0.25 : 0.6, delay: Math.min(index, 4) * 0.06, ease: EASE }}
    >
      <Link to={destination} className="gh-plate__link">
        <div className="gh-plate__media">
          {image ? (
            <img
              src={image}
              alt=""
              className="gh-plate__img"
              width={960}
              height={1200}
              loading={index < 2 ? 'eager' : 'lazy'}
              decoding="async"
            />
          ) : (
            <div className="gh-plate__fallback" />
          )}
        </div>
        <div className="gh-plate__body">
          {place || sample ? (
            <p className="gh-plate__eyebrow">
              {place ? <span>{place}</span> : null}
              {sample ? <span className="gh-plate__sample">{t('properties.archive.sampleLabel')}</span> : null}
            </p>
          ) : null}
          <h3 className="gh-plate__title">{title}</h3>
          {feature && !discreet && summary ? <p className="gh-plate__summary">{summary}</p> : null}
          {!discreet && facts ? <p className="gh-plate__facts">{facts}</p> : null}
          <p className="gh-plate__price">
            {discreet ? (
              t('properties.archive.privateNote')
            ) : price ? (
              <>
                <span>{price.primary}</span>
                {price.secondary ? <span className="gh-plate__price-alt">{price.secondary}</span> : null}
              </>
            ) : (
              t('selected.priceOnRequest')
            )}
          </p>
        </div>
      </Link>
    </motion.article>
  );
}
