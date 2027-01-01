import { Photo } from '@/components/media/Photo';
import { Link } from 'react-router-dom';
import { GhIconBed, GhIconPlace, GhIconPlot, GhIconSeal } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import type { Property } from '@/data/mockData';
import { useLanguage } from '@/contexts/LanguageContext';
import { useOpportunityPrice } from '@/lib/opportunityPrice';
import { LandTrace } from '@/components/properties/LandTrace';
import { isSampleOpportunity, landSizeLabel, opportunityLensOf, statusTranslationKey } from '@/components/properties/opportunityMeta';
import { opportunityImage } from './selectCuratedOpportunities';

const TYPE_KEY: Record<string, string> = {
  land: 'properties.archive.land',
  villa: 'properties.exampleVilla',
  development: 'properties.archive.development',
  private: 'properties.archive.private',
};

/** One place of the homepage selection. */
export function CuratedOpportunityCard({ property }: { property: Property }) {
  const { language, t } = useLanguage();
  const record = property as Property & { ownership?: string | null };

  const image = opportunityImage(property);
  const href = `/${language}/property/${property.id}`;
  // The price exactly as Green Hill set it; a conversion would only repeat it less precisely.
  const price = useOpportunityPrice(property) ?? t('selected.priceOnRequest');
  const typeKey = TYPE_KEY[opportunityLensOf(property)];
  // Available is the rule here; only the exceptions are worth a word.
  const status = statusTranslationKey(property);
  const statusKey = status === 'properties.archive.statusAvailable' ? '' : status;
  const size = landSizeLabel(property);
  const ownership = record.ownership?.trim();

  return (
    <article className="gh-place">
      <Link to={href} className="gh-place__photo" tabIndex={-1} aria-hidden={!image}>
        {image && <Photo src={image} alt={[property.title, property.address].filter(Boolean).join(', ')} loading="lazy" decoding="async" />}
        {image && <LandTrace trace={property.trace} />}
        {typeKey && <span className="gh-place__type">{t(typeKey)}</span>}
      </Link>
      <div className="gh-place__words">
        <h3>{property.title}</h3>
        {property.address && (
          <p className="gh-place__where">
            <GhIconPlace size={23} />
            {property.address}
          </p>
        )}
        <ul>
          {size && <li><GhIconPlot size={23} />{size}</li>}
          {property.bedrooms > 0 && <li><GhIconBed size={23} />{property.bedrooms} {t('properties.archive.bedroomsWord')}</li>}
          {ownership && <li><GhIconSeal size={23} />{ownership}</li>}
          {isSampleOpportunity(property) && <li className="gh-place__status">{t('properties.archive.sampleLabel')}</li>}
          {statusKey && <li className="gh-place__status">{t(statusKey)}</li>}
        </ul>
        <p className="gh-place__price">{price}</p>
        <PillButton to={href}>
          {t('selected.viewOpportunity')}
          <span className="sr-only">: {property.title}</span>
        </PillButton>
      </div>
    </article>
  );
}
