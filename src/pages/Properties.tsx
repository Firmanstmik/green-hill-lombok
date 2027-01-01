import { Photo } from '@/components/media/Photo';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PillButton } from '@/components/brand/PillButton';
import { HomeHeading } from '@/components/home/HomeHeading';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { OpportunityKinds, OpportunitySearch } from '@/components/properties/OpportunityFinder';
import { OpportunityShelf } from '@/components/properties/OpportunityShelf';
import { OpportunityTile } from '@/components/properties/OpportunityTile';
import { lensesPresent, opportunityLensOf, type OpportunityLens } from '@/components/properties/opportunityMeta';
import { SitePager } from '@/components/paging/SitePager';
import { usePages } from '@/lib/usePages';
import { placeShelves, shelvesOf } from '@/components/properties/shelves';
import { demoOpportunities as mockProperties, type Property } from '@/data/mockData';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFilters } from '@/hooks/useFilters';
import { isSupabaseConfigured } from '@/lib/supabase';
import { usePublicOpportunities } from '@/lib/usePublicOpportunities';
import heroRidge from '@/assets/greenhill/hero-masters/green-hill-hero-ridge.webp';
import founderPortrait from '@/assets/greenhill/founder/green-hill-reece-green.webp';
import { useCmsPageSeo, useContentImage } from '@/content/hooks';

const columnsNow = () => (window.innerWidth >= 1200 ? 4 : window.innerWidth >= 900 ? 3 : 2);
/** Full lines at two, three and four cards across. */
const PAGE = 12;
/** A phone shows one feed, two cards across, instead of shelves. */
const PHONE = '(max-width: 639px)';
const phoneNow = () => Boolean(window.matchMedia?.(PHONE).matches);

/** How many cards stand side by side; the shelves are arranged for it. */
function useColumns() {
  const [layout, setLayout] = useState(() => ({ columns: columnsNow(), phone: phoneNow() }));
  useEffect(() => {
    const read = () =>
      setLayout((now) => {
        const next = { columns: columnsNow(), phone: phoneNow() };
        return next.columns === now.columns && next.phone === now.phone ? now : next;
      });
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  return layout;
}

const Properties = () => {
  const { language, t } = useLanguage();
  const heroImage = useContentImage('opportunities.hero', heroRidge, 'cms.opportunities.hero.alt');
  const portrait = useContentImage('site.reece.portrait', founderPortrait);
  useCmsPageSeo({
    titleKey: 'cms.opportunities.seo.title',
    descriptionKey: 'cms.opportunities.seo.description',
    imageSlot: 'opportunities.seo.image',
    path: '/properties',
  });
  const live = usePublicOpportunities();
  const [displayProperties, setDisplayProperties] = useState<Property[]>(isSupabaseConfigured ? [] : mockProperties);
  const loaded = isSupabaseConfigured ? live.loaded : true;
  // A failed read is a service problem, not an empty collection.
  const unavailable = isSupabaseConfigured && live.failed && live.rows.length === 0;

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setDisplayProperties(mockProperties);
      return;
    }
    if (!live.loaded && live.rows.length === 0) return;
    setDisplayProperties(
      live.rows.map((p) => ({
        ...p,
        image: p.image_url || p.image,
        sqft: p.m2 || p.sqft || 0,
        priceType: p.price_type || p.priceType,
        buildingArea: p.building_area || p.buildingArea,
        surfaceArea: p.surface_area || p.surfaceArea,
        yearBuilt: p.year_built || p.yearBuilt,
        listingCode: p.listing_code || p.listingCode,
        nearbyAmenities: p.nearby_amenities || p.nearbyAmenities,
      })) as Property[],
    );
  }, [live.loaded, live.rows]);

  const { filters, setFilter, resetFilters, filteredProperties, isFiltered } = useFilters(displayProperties);
  const kinds = useMemo(() => lensesPresent(displayProperties), [displayProperties]);
  const kind = filters.collection;
  const { columns, phone } = useColumns();
  const feed = isFiltered || phone;
  const collection = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  useSectionMotion(main, '0px');

  useEffect(() => {
    // While the collection loads there is nothing to compare with; keep the visitor's choice.
    if (kinds.length > 0 && kind !== 'all' && !kinds.includes(kind)) setFilter('collection', 'all');
  }, [kind, kinds, setFilter]);

  const chooseKind = (next: OpportunityLens) => {
    setFilter('collection', next);
    setFilter('propertyType', 'all');
    // The kinds stay in reach on a phone; the answer then starts at its first card.
    if (phone && (collection.current?.getBoundingClientRect().top ?? 0) < 0) collection.current?.scrollIntoView({ block: 'start' });
  };

  /** The whole of one kind, from the shelf that shows its first few. */
  const openShelf = (next: OpportunityLens) => {
    chooseKind(next);
    collection.current?.scrollIntoView({ block: 'start' });
  };

  const visible = useMemo(
    () => filteredProperties.filter((property) => kind === 'all' || opportunityLensOf(property) === kind),
    [filteredProperties, kind],
  );
  const { placed, rest } = useMemo(() => placeShelves(shelvesOf(visible), columns), [visible, columns]);
  const pages = usePages(visible, { size: PAGE });
  const spare = feed ? columns - (pages.items.length % columns) : rest;
  // Read, and laid out: between the two there is no list yet, which is not an empty list.
  const ready = visible.length > 0 || (loaded && (live.rows.length === 0 || displayProperties.length > 0));

  const message = unavailable
    ? { text: t('properties.archive.unavailable'), action: t('properties.archive.retry'), run: live.retry }
    : displayProperties.length === 0
      ? { text: t('properties.archive.emptyCollection'), action: t('properties.archive.emptyCollectionCta'), to: `/${language}/enquire` }
      : { text: t('properties.archive.empty'), action: t('properties.archive.clear'), run: resetFilters };

  return (
    <div className="gh-home gh-opps">
      <Navbar />
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          <section className="gh-opps-hero" aria-labelledby="gh-opps-title">
            <div className="gh-opps-hero__photo">
              <Photo
                src={heroImage.src}
                alt={heroImage.alt || 'Green ridges above the coast of South Lombok in low evening light'}
                style={heroImage.focus ? { objectPosition: heroImage.focus } : undefined}
                width={1536}
                height={1024}
                fetchPriority="high"
              />
            </div>
            <div className="gh-opps-hero__words">
              <HomeHeading as="h1" id="gh-opps-title" text={t('properties.archive.headline')} />
              <p>{t('properties.archive.lead')}</p>
            </div>
            <OpportunitySearch
              filters={filters}
              setFilter={setFilter}
              count={ready && !unavailable ? visible.length : null}
              onFind={() => collection.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })}
            />
          </section>

          <OpportunityKinds
            filters={filters}
            setFilter={setFilter}
            kinds={kinds}
            kind={kind}
            onKind={chooseKind}
          />

          <div id="collection" ref={collection} className="gh-shelves" data-filtered={isFiltered || undefined} data-kind={kind === 'all' ? undefined : kind} style={{ '--columns': columns } as CSSProperties}>
            {!ready ? (
              <div className="gh-shelves__wait" aria-hidden>
                {Array.from({ length: columns }, (_, i) => <span key={i} />)}
              </div>
            ) : visible.length === 0 ? (
              <div className="gh-shelves__none" role="status">
                <p>{message.text}</p>
                {message.to ? (
                  <Link className="gh-home__more" to={message.to}>{message.action}</Link>
                ) : (
                  <button type="button" className="gh-home__more" onClick={message.run}>{message.action}</button>
                )}
              </div>
            ) : feed ? (
              <>
                <div className="gh-shelves__bar">
                  <h2 className="gh-shelves__title">
                    {kind === 'all' ? `${visible.length} ${t(visible.length === 1 ? 'properties.archive.opportunity' : 'properties.archive.opportunities')}` : t(`properties.archive.shelves.${kind}`)}
                  </h2>
                  {isFiltered ? <button type="button" className="gh-shelves__clear" onClick={resetFilters}>{t('properties.archive.clearAll')}</button> : null}
                </div>
                {pages.items.map((property, i) => (
                  <OpportunityTile key={property.id} property={property} eager={i < 4} />
                ))}
              </>
            ) : (
              placed.map((shelf, i) => <OpportunityShelf key={shelf.id} shelf={shelf} first={i === 0} onAll={shelf.id === 'other' ? undefined : () => openShelf(shelf.id as OpportunityLens)} />)
            )}

            {/* The pager follows the last card; where Reece stands beside that card, it follows both. */}
            {feed && spare === columns ? <SitePager pages={pages} top={collection} /> : null}

            {/* Reece takes the room the last line leaves free. */}
            <section
              id="invitation"
              className={`gh-invite${feed || spare === columns ? '' : ' gh-invite--beside'}`}
              style={{ gridColumn: `span ${visible.length ? spare : columns}` }}
              aria-labelledby="gh-invite-title"
            >
              <div className="gh-invite__card">
                <div className="gh-invite__words">
                  <p>{t('properties.archive.closeEyebrow')}</p>
                  <h2 id="gh-invite-title">{t('properties.archive.closeHeadline')}</h2>
                  <p>{t('properties.archive.closeLead')}</p>
                  <div className="gh-invite__actions">
                    <PillButton to={`/${language}/enquire`}>{t('properties.archive.talkToReece')}</PillButton>
                    <Link className="gh-home__link" to={`/${language}/private`}>{t('properties.archive.closePrivate')}</Link>
                  </div>
                </div>
                <Photo className="gh-invite__photo" src={portrait.src} alt="" style={portrait.focus ? { objectPosition: portrait.focus } : undefined} width={1087} height={1447} loading="lazy" decoding="async" />
              </div>
            </section>
            {feed && spare < columns ? <SitePager pages={pages} top={collection} /> : null}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Properties;
