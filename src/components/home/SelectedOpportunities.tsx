import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { demoOpportunities as mockProperties, type Property } from '@/data/mockData';
import { PillButton } from '@/components/brand/PillButton';
import { useLanguage } from '@/contexts/LanguageContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { usePublicOpportunities } from '@/lib/usePublicOpportunities';
import { useContentText } from '@/content/hooks';
import { CuratedOpportunityCard } from './opportunities/CuratedOpportunityCard';
import { HomeHeading } from './HomeHeading';
import { ReeceScene } from './reece/ReeceScene';
import { selectCuratedOpportunities } from './opportunities/selectCuratedOpportunities';

/** Section 03: the selection, three cards at a time. */
export function SelectedOpportunities() {
  const { language, t } = useLanguage();
  const live = usePublicOpportunities();
  const [source, setSource] = useState<Property[]>(isSupabaseConfigured ? [] : mockProperties);
  const loaded = isSupabaseConfigured ? live.loaded : true;

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setSource(mockProperties);
      return;
    }
    if (!live.loaded && live.rows.length === 0) return;
    setSource(
      live.rows.map((p) => ({
        ...p,
        image: (p.image_url as string) || (p.image as string),
        sqft: (p.m2 as number) || (p.sqft as number) || 0,
        priceType: (p.price_type as string) || (p.priceType as string),
        featured: (p.is_featured as boolean) ?? (p.featured as boolean),
        surfaceArea: (p.surface_area as string) || (p.surfaceArea as string),
        type: (p.type as string) || (p.property_type as string) || '',
        address: (p.address as string) || (p.location as string) || '',
        title: (p.title as string) || '',
        price: Number(p.price) || 0,
        bedrooms: Number(p.bedrooms) || 0,
        bathrooms: Number(p.bathrooms) || 0,
        status: (p.status as Property['status']) || 'sale',
        images: (p.images as string[]) || [],
        features: (p.features as Record<string, string>) || {},
      })) as Property[],
    );
  }, [live.loaded, live.rows]);

  // Reece chooses 3–6 in the admin (brief §4); the shipped default otherwise.
  const countSetting = Number(useContentText('cms.home.selected.count'));
  const count = Number.isFinite(countSetting) && countSetting >= 3 && countSetting <= 6 ? countSetting : undefined;
  const curated = useMemo(() => selectCuratedOpportunities(source, count), [source, count]);

  const unavailable = isSupabaseConfigured && live.failed;

  /* The row scrolls by itself; the dots only report and steer it. */
  const row = useRef<HTMLDivElement>(null);
  const [stops, setStops] = useState(1);
  const [stop, setStop] = useState(0);
  const read = useCallback(() => {
    const el = row.current;
    const card = el?.children[0] as HTMLElement | undefined;
    if (!el || !card?.offsetWidth) return;
    const step = card.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
    const last = Math.round((el.scrollWidth - el.clientWidth) / step);
    setStops(last + 1);
    setStop(Math.min(last, Math.round(el.scrollLeft / step)));
  }, []);
  useEffect(() => {
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [read, curated.length]);
  const goTo = (index: number) => {
    const el = row.current;
    const card = el?.children[index] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: 'smooth' });
  };

  return (
    <section id="opportunities" className="gh-home__section gh-places" aria-labelledby="gh-places-title">
      <header className="gh-home__head">
        <p className="gh-home__from">{t('selected.eyebrow')}</p>
        <HomeHeading id="gh-places-title" text={t('selected.headline')} />
        <p>{t('selected.lead')}</p>
      </header>
      <ReeceScene name="mark" />

      {curated.length > 0 ? (
        <>
          <div className="gh-places__row" ref={row} onScroll={read} data-count={curated.length}>
            {curated.map((property) => (
              <CuratedOpportunityCard key={property.id} property={property} />
            ))}
          </div>
          {stops > 1 && (
            <div className="gh-places__dots">
              {Array.from({ length: stops }, (_, i) => (
                <button key={i} type="button" onClick={() => goTo(i)} aria-label={`${i + 1} / ${stops}`} aria-current={i === stop ? 'true' : undefined} />
              ))}
            </div>
          )}
          <div className="gh-places__all">
            <PillButton to={`/${language}/properties`} tone="quiet">{t('selected.viewAll')}</PillButton>
          </div>
        </>
      ) : (
        <div className="gh-places__none" role="status">
          {loaded && (
            <>
              <p>{unavailable ? t('properties.archive.unavailable') : t('selected.empty')}</p>
              <PillButton to={`/${language}/enquire`}>{t('navigation.speakWithUs')}</PillButton>
              {unavailable && (
                <button type="button" className="gh-home__more" onClick={live.retry}>
                  {t('properties.archive.retry')}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
