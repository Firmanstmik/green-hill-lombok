import { Photo } from '@/components/media/Photo';
import { Link } from 'react-router-dom';
import { GhIconArrow, GhIconBed, GhIconPlot } from '@/components/brand/GhIcons';
import type { Property } from '@/data/mockData';
import { useLanguage } from '@/contexts/LanguageContext';
import { useOpportunityPrice } from '@/lib/opportunityPrice';
import { LandTrace } from './LandTrace';
import { isPrivateOpportunity, isSampleOpportunity, landSizeLabel, opportunityImage, opportunityLensOf, rawStatus, statusTranslationKey } from './opportunityMeta';

const KIND_KEY: Record<string, string> = {
  land: 'properties.archive.land',
  villa: 'properties.exampleVilla',
  development: 'properties.archive.development',
};

/** An opportunity in the collection: its photograph, its name, where it is, its size and its price. One link. */
export function OpportunityTile({ property, eager = false, teaserHref }: { property: Property; eager?: boolean; /** A Green Hill Private teaser: shown by name and linked to its own page. */ teaserHref?: string }) {
  const { language, t } = useLanguage();
  const image = opportunityImage(property);
  const discreet = !teaserHref && isPrivateOpportunity(property);
  const key = (property as Property & { slug?: string }).slug || property.id;
  const price = useOpportunityPrice(property) ?? t('selected.priceOnRequest');
  const statusKey = statusTranslationKey(property);
  // Available is the rule here; only the exceptions are worth a label.
  const exception = !discreet && statusKey !== 'properties.archive.statusAvailable' ? (statusKey ? t(statusKey) : rawStatus(property)) : '';
  const size = landSizeLabel(property);
  const labels = [exception, isSampleOpportunity(property) ? t('properties.archive.sampleLabel') : ''].filter(Boolean);

  // A phone mixes the kinds in one feed, so there each photograph says its own.
  const kindKey = labels.length ? undefined : KIND_KEY[opportunityLensOf(property)];

  return (
    <article className="gh-tile">
      <Link
        to={teaserHref ?? (discreet ? `/${language}/enquire?opportunity=${encodeURIComponent(key)}` : `/${language}/property/${key}`)}
        className="gh-tile__link"
      >
        <span className="gh-tile__photo">
          {image ? <Photo src={image} alt="" width={640} height={560} loading={eager ? 'eager' : 'lazy'} decoding="async" /> : null}
          {image && !discreet ? <LandTrace trace={property.trace} /> : null}
          {kindKey ? <span className="gh-tile__label gh-tile__kind">{t(kindKey)}</span> : null}
          {labels.map((label) => (
            <span key={label} className="gh-tile__label">{label}</span>
          ))}
        </span>
        <span className="gh-tile__words">
          <h3>{discreet ? t('properties.archive.privateLabel') : property.title}</h3>
          {!discreet && property.address ? <span className="gh-tile__where">{property.address}</span> : null}
          <span className="gh-tile__facts">
            {discreet ? (
              <span>{t('properties.archive.privateNote')}</span>
            ) : (
              <>
                {size || property.bedrooms > 0 ? (
                  <span className="gh-tile__measures">
                    {size ? <span><GhIconPlot size={22} />{size}</span> : null}
                    {property.bedrooms > 0 ? (
                      <span><GhIconBed size={22} />{property.bedrooms} <span className="gh-tile__unit">{t('properties.archive.bedroomsWord')}</span></span>
                    ) : null}
                  </span>
                ) : null}
                <span className="gh-tile__price">{price}</span>
              </>
            )}
          </span>
          <span className="gh-tile__arrow" aria-hidden>
            <GhIconArrow size={20} />
          </span>
        </span>
      </Link>
    </article>
  );
}
