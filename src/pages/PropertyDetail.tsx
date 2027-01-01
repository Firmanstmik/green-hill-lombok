import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { BrandCurveMark } from '@/components/brand/BrandCurveMark';
import { PillButton } from '@/components/brand/PillButton';
import {
  GhIconArrow,
  GhIconBed,
  GhIconCaretLeft,
  GhIconCaretRight,
  GhIconHills,
  GhIconPlace,
  GhIconPlot,
  GhIconSeal,
  GhIconVilla,
  GhIconViewfinder,
  GhIconWhatsApp,
} from '@/components/brand/GhIcons';
import { HomeHeading } from '@/components/home/HomeHeading';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { DescriptionRenderer } from '@/components/property/DescriptionRenderer';
import { OpportunityTile } from '@/components/properties/OpportunityTile';
import {
  isPrivateOpportunity,
  isSampleOpportunity,
  landSizeLabel,
  opportunityImage,
  opportunityLensOf,
  rawStatus,
  referenceLabel,
  statusTranslationKey,
} from '@/components/properties/opportunityMeta';
import { demoOpportunities as mockProperties, type Property } from '@/data/mockData';
import founderPortrait from '@/assets/greenhill/founder/green-hill-reece-green.webp';
import closePhoto from '@/assets/greenhill/why/why-palms.webp';
import { useLanguage } from '@/contexts/LanguageContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { publicOpportunities, publicOpportunityByKey } from '@/lib/publicOpportunities';
import { usePublicOpportunities } from '@/lib/usePublicOpportunities';
import { useOpportunityPriceDetail } from '@/lib/opportunityPrice';
import { shareLink } from '@/lib/shareLink';
import { fetchPrivateTeaser } from '@/lib/privateTeasers';
import { buildWhatsAppUrl, getPublicWhatsAppUrl } from '@/lib/contact';
import { useContactSettings, useContentImage } from '@/content/hooks';
import { trackContact } from '@/lib/analytics';
import { LIVE_OPPORTUNITY, isPreviewRequest, readOpportunityPreview } from '@/lib/opportunityPreview';
import { googleMapsView } from '@/lib/googleMaps';
import { getEmbedUrl } from '@/lib/video-utils';
import { wholeWords } from '@/lib/wholeWords';

const MAX_IMAGES = 8;
/** The large photograph and the four beside it; the rest open from the button. */
const MOSAIC = 5;

function orderedImages(values: string[], fallback = ''): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const src of values) {
    const clean = src.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    list.push(clean);
    if (list.length === MAX_IMAGES) break;
  }
  if (list.length === 0 && fallback.trim()) list.push(fallback.trim());
  return list;
}

const TYPE_KEY: Record<string, string> = {
  land: 'properties.archive.land',
  villa: 'properties.exampleVilla',
  development: 'properties.archive.development',
  private: 'properties.archive.private',
};

type OpportunityRecord = Property & {
  descriptionJson?: unknown;
  videoUrl?: string;
  latitude?: number;
  longitude?: number;
  landSize?: number;
  slug?: string;
  whyGreenHill?: string;
  summary?: string;
  imageAlt?: Record<string, string>;
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  priceAmount?: number;
  priceCurrency?: string;
  priceOnRequest?: boolean;
  priceDisplay?: string;
  priceAmountMax?: number;
  roadAccess?: string;
  utilities?: string;
  developmentPotential?: string;
  developerName?: string;
  brochureUrl?: string;
  masterplanUrl?: string;
};

type GlanceItem = { label: string; value: string };
type KeyFact = GlanceItem & { icon: ReactNode };
type NearbyLine = { name: string; distance: string };

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function positive(value: unknown): number | undefined {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function coordinate(value: unknown): number | undefined {
  if (value == null || value === '') return undefined;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function fill(template: string, vars: Record<string, string>) {
  return template
    .replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function offered(data: Record<string, unknown>, key: 'brochure' | 'masterplan', value: unknown): string | undefined {
  const url = str(value);
  if (!/^https?:\/\//.test(url)) return undefined;
  if (data.private_teaser === true) return url;
  const disclosure = data.disclosure as Record<string, unknown> | undefined;
  return disclosure && disclosure[key] === true ? url : undefined;
}

function fromRow(data: Record<string, unknown>): OpportunityRecord {
  const image = str(data.image_url) || str(data.image);
  const images = Array.isArray(data.images)
    ? data.images.map((item) => str(item)).filter(Boolean)
    : [];
  const features =
    data.features && typeof data.features === 'object' && !Array.isArray(data.features)
      ? Object.fromEntries(
          Object.entries(data.features as Record<string, unknown>).map(([key, value]) => [
            key,
            String(value ?? ''),
          ]),
        )
      : {};
  const status = str(data.status);

  return {
    id: str(data.id),
    title: str(data.title),
    address: str(data.address),
    price: positive(data.price) ?? 0,
    priceType: 'sale',
    bedrooms: positive(data.bedrooms) ?? 0,
    bathrooms: positive(data.bathrooms) ?? 0,
    sqft: positive(data.m2) ?? positive(data.sqft) ?? 0,
    status: (status || 'sale') as Property['status'],
    image,
    images: orderedImages(images, image),
    featured: Boolean(data.featured),
    type: str(data.type),
    listingCode: str(data.listing_code) || str(data.listingCode) || undefined,
    ownership: str(data.ownership) || undefined,
    yearBuilt: str(data.year_built) || str(data.yearBuilt) || undefined,
    surfaceArea: str(data.surface_area) || str(data.surfaceArea) || undefined,
    buildingArea: str(data.building_area) || str(data.buildingArea) || undefined,
    description: str(data.description) || undefined,
    features,
    nearbyAmenities: Array.isArray(data.nearbyAmenities)
      ? (data.nearbyAmenities as Property['nearbyAmenities'])
      : Array.isArray(data.nearby_amenities)
        ? (data.nearby_amenities as Property['nearbyAmenities'])
        : undefined,
    descriptionJson: data.description_json,
    videoUrl: str(data.video_url) || undefined,
    latitude: coordinate(data.latitude),
    longitude: coordinate(data.longitude),
    landSize: positive(data.land_size),
    slug: str(data.slug) || undefined,
    whyGreenHill: str(data.why_green_hill) || undefined,
    summary: str(data.summary) || undefined,
    imageAlt:
      data.image_alt && typeof data.image_alt === 'object' && !Array.isArray(data.image_alt)
        ? (data.image_alt as Record<string, string>)
        : undefined,
    seoTitle: str(data.seo_title) || undefined,
    seoDescription: str(data.seo_description) || undefined,
    ogImage: str(data.og_image) || undefined,
    canonicalUrl: str(data.canonical_url) || undefined,
    priceAmount: positive(data.price_amount),
    priceCurrency: str(data.price_currency) || undefined,
    priceOnRequest: data.price_on_request === true,
    priceDisplay: str(data.price_display) || undefined,
    priceAmountMax: positive(data.price_amount_max),
    roadAccess: str(data.road_access) || undefined,
    utilities: str(data.utilities) || undefined,
    developmentPotential: str(data.development_potential) || undefined,
    developerName: str(data.developer_name) || undefined,
    // Only real public links that Reece chose to offer; private references never render.
    // (Teaser rows arrive already filtered by the server.)
    brochureUrl: offered(data, 'brochure', data.brochure_url),
    masterplanUrl: offered(data, 'masterplan', data.masterplan_url),
  };
}

/**
 * Memo calls to action (brief §6, §11, §21). Standard: Talk to Reece on
 * WhatsApp (prefilled with the opportunity) and an investor enquiry.
 * Green Hill Private teaser: Request investment memorandum first.
 */
/** WhatsApp and the enquiry form. A private page leads with the memorandum, every other page with the conversation. */
function Actions({ teaser, whatsappHref, onWhatsApp, enquireHref }: { teaser: boolean; whatsappHref: string | null; onWhatsApp: () => void; enquireHref: string }) {
  const { t } = useLanguage();
  const talk = (
    <PillButton
      tone={teaser ? 'quiet' : 'leaf'}
      href={whatsappHref ?? undefined}
      to={whatsappHref ? undefined : enquireHref}
      onClick={whatsappHref ? onWhatsApp : undefined}
    >
      {whatsappHref ? <GhIconWhatsApp size={23} /> : null}
      {t('properties.archive.talkToReece')}
    </PillButton>
  );
  const enquire = (
    <PillButton tone={teaser ? 'leaf' : 'quiet'} to={enquireHref}>
      {t(teaser ? 'properties.memo.requestMemorandum' : 'properties.memo.sendEnquiry')}
    </PillButton>
  );
  return teaser ? <>{enquire}{talk}</> : <>{talk}{enquire}</>;
}

function fromMock(property: Property): OpportunityRecord {
  return {
    ...property,
    images: orderedImages(property.images || [], property.image),
  };
}

function sizeLabel(property: OpportunityRecord): string | null {
  const label = landSizeLabel(property);
  const m2 = property.landSize ?? (label ? Number(label.replace(/[^\d.]/g, '')) || null : null);
  // Large sites read in hectares first so their scale is clear (brief §19).
  if (m2 && m2 >= 10000) {
    const ha = (m2 / 10000).toLocaleString('en-US', { maximumFractionDigits: 2 });
    return `${ha} ha · ${Math.round(m2).toLocaleString('en-US')} m²`;
  }
  if (label) return label;
  if (property.landSize) return `${property.landSize.toLocaleString('en-US')} m²`;
  return null;
}

function placeLine(address: string): string {
  return address
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');
}

function nearbyLines(property: OpportunityRecord): NearbyLine[] {
  const raw = property.nearbyAmenities;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const record = item as { name?: string; distance?: string; distance_meters?: number };
    const name = str(record.name);
    if (!name) return [];
    const distance =
      str(record.distance) ||
      (typeof record.distance_meters === 'number' ? `${record.distance_meters} m` : '');
    return [{ name, distance }];
  });
}

function coordinates(property: OpportunityRecord): { lat: number; lng: number } | null {
  const lat = property.latitude;
  const lng = property.longitude;
  if (lat == null || lng == null) return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  if (lat === 0 && lng === 0) return null;
  return { lat, lng };
}

/**
 * Sets a memo meta tag. The site-wide default for the same key (index.html) is
 * taken out while the memo is open, so crawlers read one description, not two,
 * and put back by the effect's cleanup.
 */
function upsertMeta(attr: 'name' | 'property', key: string, content: string, stash: Element[]) {
  document.head.querySelectorAll(`meta[${attr}="${key}"]:not([data-gh-memo])`).forEach((node) => {
    stash.push(node);
    node.remove();
  });
  let el = document.head.querySelector(`meta[${attr}="${key}"][data-gh-memo]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    el.setAttribute('data-gh-memo', '');
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="gh-home gh-pr">
      <Navbar />
      <div className="gh-home__sheet">
        {children}
        <Footer />
      </div>
    </div>
  );
}

/** The opportunity once it is there: its parts come in as on every other page. */
function Page({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  useSectionMotion(main);
  return <main ref={main} className="gh-app-shell-main">{children}</main>;
}

/** In the hand: the price and the conversation stay within reach of the thumb while the story is read. */
function ReachBar({ price, title, children }: { price: string; title: string; children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const page = bar.current?.parentElement;
    const head = page?.querySelector('.gh-pr-head');
    const card = page?.querySelector('.gh-pr-rail');
    if (!head || !card) return;
    let pastHead = false;
    let atCard = false;
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const above = entry.boundingClientRect.top < 0;
        if (entry.target === head) pastHead = !entry.isIntersecting && above;
        else atCard = entry.isIntersecting || above;
      });
      setShown(pastHead && !atCard);
    });
    watch.observe(head);
    watch.observe(card);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={bar} className="gh-pr-bar" data-shown={shown || undefined}>
      <p>
        <b>{price}</b>
        <span>{title}</span>
      </p>
      {children}
    </div>
  );
}

function BackLink({ to }: { to: string }) {
  const { t } = useLanguage();
  return (
    <Link className="gh-pr-back" to={to}>
      <span aria-hidden><GhIconArrow size={19} /></span>
      <b>{t('properties.memo.backToCollection')}</b>
    </Link>
  );
}

/** `teaser`: a Green Hill Private teaser page (brief §17), fed only with what Reece disclosed. */
const PropertyDetail = ({ teaser = false }: { teaser?: boolean }) => {
  const { id } = useParams();
  const { search } = useLocation();
  const preview = isPreviewRequest(search);
  const { t, language } = useLanguage();
  const portrait = useContentImage('site.reece.portrait', founderPortrait);
  const closing = useContentImage('opportunities.close.photo', closePhoto);
  const contact = useContactSettings();
  const live = usePublicOpportunities();
  const liveRows = useRef(live.rows);
  liveRows.current = live.rows;
  const [property, setProperty] = useState<OpportunityRecord | null>(null);
  const [others, setOthers] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  // The record could not be read (network or service failure), as opposed to not existing.
  const [unavailable, setUnavailable] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const imagesRef = useRef<string[]>([]);

  useEffect(() => {
    let active = true;

    const pickOthers = (list: Property[], currentId: string | undefined) =>
      list.filter((item) => item.id !== currentId).slice(0, 3);

    const cachedRecord = () => {
      const row = liveRows.current.find(
        (item) => String(item.id ?? '') === (id ?? '') || String(item.slug ?? '') === (id ?? ''),
      );
      return row ? fromRow(row) : null;
    };

    const load = async () => {
      setPhotoIndex(null);
      setProperty((current) => {
        if (!current || !id) return null;
        if (current.id === id || current.slug === id) return current;
        return null;
      });
      setUnavailable(false);
      setLoading(true);

      const showMissing = () => {
        const cached = cachedRecord();
        if (cached) {
          setProperty(cached);
          return;
        }
        setProperty(null);
        setOthers([]);
      };

      try {
        if (preview && id) {
          const draft = readOpportunityPreview(id);
          if (draft) {
            if (active) setProperty(fromRow(draft));
            return;
          }
        }

        if (teaser) {
          const row = await fetchPrivateTeaser(id ?? '');
          if (active) {
            setProperty(row ? fromRow(row) : null);
            setOthers([]);
          }
          return;
        }

        if (!isSupabaseConfigured) {
          const mock = mockProperties.find((item) => item.id === id);
          if (active) {
            setProperty(mock ? fromMock(mock) : null);
            setOthers(pickOthers(mockProperties, id));
          }
          return;
        }

        const read = async () => {
          const { data, error } = await publicOpportunityByKey(id ?? '').maybeSingle();
          if (error) throw error;
          return data;
        };

        let data: unknown = null;
        try {
          data = await read();
        } catch (err) {
          console.error('Error fetching property:', err);
          await new Promise((resolve) => window.setTimeout(resolve, 450));
          if (!active) return;
          data = await read();
        }
        if (!active) return;
        if (!data) {
          await new Promise((resolve) => window.setTimeout(resolve, 450));
          if (!active) return;
          data = await read();
        }
        if (!active) return;

        if (data && typeof data === 'object') {
          const record = fromRow(data as Record<string, unknown>);
          setProperty(record);
          const { data: siblings } = await publicOpportunities()
            .neq('id', record.id)
            .limit(3);
          if (!active) return;
          setOthers((siblings ?? []).map((row) => fromRow(row as Record<string, unknown>)));
          return;
        }

        showMissing();
      } catch (err) {
        console.error('Error fetching property:', err);
        if (!active) return;
        showMissing();
        if (!cachedRecord()) setUnavailable(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id, preview, teaser, attempt]);

  // Beside the admin's editor: what is being typed, as it is typed.
  useEffect(() => {
    if (!preview) return;
    const show = (event: Event) => setProperty(fromRow((event as CustomEvent<Record<string, unknown>>).detail));
    window.addEventListener(LIVE_OPPORTUNITY, show);
    return () => window.removeEventListener(LIVE_OPPORTUNITY, show);
  }, [preview]);

  useEffect(() => {
    if (teaser || preview || !id || !isSupabaseConfigured) return;
    const row = live.rows.find(
      (item) => String(item.id ?? '') === id || String(item.slug ?? '') === id,
    );
    if (!row) return;
    setProperty(fromRow(row));
    setLoading(false);
  }, [live.rows, id, teaser, preview]);

  useEffect(() => {
    if (photoIndex == null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPhotoIndex(null);
      const total = imagesRef.current.length;
      if (!total) return;
      if (event.key === 'ArrowRight') {
        setPhotoIndex((current) => (current == null ? current : (current + 1) % total));
      }
      if (event.key === 'ArrowLeft') {
        setPhotoIndex((current) => (current == null ? current : (current - 1 + total) % total));
      }
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [photoIndex]);

  useEffect(() => {
    const previousTitle = document.title;
    if (loading) return;

    const title = property
      ? property.seoTitle || `${property.title} · Green Hill Lombok`
      : `${t('properties.notFound')} · Green Hill Lombok`;
    const description = property
      ? property.seoDescription ||
        property.summary ||
        property.description?.trim() ||
        (sizeLabel(property) && placeLine(property.address)
          ? fill(
              t(
                opportunityLensOf(property) === 'land'
                  ? 'properties.memo.factualLand'
                  : 'properties.memo.factualTyped',
              ),
              { size: sizeLabel(property) || '', place: placeLine(property.address) },
            )
          : property.title)
      : t('properties.memo.notFoundLead');
    const image = property ? property.ogImage || opportunityImage(property) : '';
    const imageUrl = image ? new URL(image, window.location.origin).href : '';
    const canonical =
      property?.canonicalUrl ||
      (teaser
        ? `${window.location.origin}/${language}/private/${property?.listingCode || id || ''}`
        : `${window.location.origin}/${language}/property/${property?.slug || id || ''}`);

    document.title = title;
    const defaults: Element[] = [];
    upsertMeta('name', 'description', description, defaults);
    upsertMeta('property', 'og:title', title, defaults);
    upsertMeta('property', 'og:description', description, defaults);
    upsertMeta('property', 'og:type', 'article', defaults);
    upsertMeta('property', 'og:url', canonical, defaults);
    upsertMeta('name', 'twitter:title', title, defaults);
    upsertMeta('name', 'twitter:description', description, defaults);
    if (imageUrl) {
      upsertMeta('property', 'og:image', imageUrl, defaults);
      upsertMeta('name', 'twitter:image', imageUrl, defaults);
      // The default image's dimensions do not describe this one.
      document.head.querySelectorAll('meta[property="og:image:width"], meta[property="og:image:height"]').forEach((node) => {
        defaults.push(node);
        node.remove();
      });
    }

    let link = document.head.querySelector('link[rel="canonical"][data-gh-memo]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('data-gh-memo', '');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonical);
    if (preview || (property && isSampleOpportunity(property))) upsertMeta('name', 'robots', 'noindex, nofollow', defaults);

    return () => {
      document.title = previousTitle;
      document.head.querySelectorAll('[data-gh-memo]').forEach((node) => node.remove());
      defaults.forEach((node) => document.head.appendChild(node));
    };
  }, [property, loading, language, id, t, preview, teaser]);

  const priceDetail = useOpportunityPriceDetail(property ?? {});
  // Sharing lives on the opportunity itself (the collection plates stay one link).
  const [linkCopied, setLinkCopied] = useState(false);
  const whatsappUrl = getPublicWhatsAppUrl();
  const archiveHref = `/${language}/properties`;
  const privateHref = `/${language}/private`;

  if (loading) {
    return (
      <Shell>
        <main className="gh-pr-state gh-pr-state--wait" aria-busy="true">
          <div className="gh-pr-wait" role="status" aria-live="polite">
            <BrandCurveMark className="gh-pr-wait__mark" isInView />
            <p className="gh-pr-wait__name">Green Hill</p>
            <span className="gh-pr-wait__line" aria-hidden>
              <span className="gh-pr-wait__line-fill" />
            </span>
            <p className="gh-pr-wait__label">{t('properties.memo.loading')}</p>
          </div>
        </main>
      </Shell>
    );
  }

  if (!property && unavailable) {
    return (
      <Shell>
        <main className="gh-pr-state" role="status">
          <BackLink to={archiveHref} />
          <h1>{t('properties.memo.unavailableTitle')}</h1>
          <p>{t('properties.archive.unavailable')}</p>
          <PillButton onClick={() => setAttempt((n) => n + 1)}>{t('properties.archive.retry')}</PillButton>
        </main>
      </Shell>
    );
  }

  if (!property) {
    return (
      <Shell>
        <main className="gh-pr-state">
          <BackLink to={archiveHref} />
          <h1>{t('properties.notFound')}</h1>
          <p>{t('properties.memo.notFoundLead')}</p>
          <PillButton to={archiveHref}>{t('properties.memo.exploreAll')}</PillButton>
        </main>
      </Shell>
    );
  }

  const discreet = teaser || isPrivateOpportunity(property);
  const reference = property.listingCode;
  // Brief §11: prepopulate WhatsApp with the opportunity so the lead's source is clear.
  const whatsappMessage = fill(t('properties.memo.whatsappMessage'), {
    title: property.title,
    reference: reference ? ` (${reference})` : '',
  });
  const whatsappHref = whatsappUrl
    ? buildWhatsAppUrl(`${whatsappMessage}\n${window.location.origin}${window.location.pathname}`)
    : null;
  const onWhatsApp = () => {
    trackContact({ channel: 'whatsapp', opportunity: reference || property.title, teaser: teaser ? 'yes' : 'no' });
  };
  const enquireHref = teaser
    ? `/${language}/enquire?private=${encodeURIComponent(reference || property.id)}`
    : `/${language}/enquire?opportunity=${encodeURIComponent(property.slug || property.id)}`;
  const documents = [
    property.brochureUrl ? { label: t('properties.memo.brochure'), url: property.brochureUrl } : null,
    property.masterplanUrl ? { label: t('properties.memo.masterplan'), url: property.masterplanUrl } : null,
  ].filter((item): item is { label: string; url: string } => Boolean(item));
  const lens = opportunityLensOf(property);
  const typeKey = TYPE_KEY[lens];
  const typeLabel = typeKey ? t(typeKey) : property.type;
  const statusKey = statusTranslationKey(property);
  const status = statusKey ? t(statusKey) : rawStatus(property);
  const size = sizeLabel(property);
  const place = placeLine(property.address);
  // The price exactly as Green Hill set it leads; a conversion is a quiet second line.
  const pricePrimary = priceDetail?.source ?? t('selected.priceOnRequest');
  const priceSecondary = priceDetail?.approximate ? priceDetail.display : null;
  const onShare = async () => {
    const outcome = await shareLink({
      url: window.location.href,
      title: property.title,
      text: property.summary || property.title,
    });
    if (outcome !== 'copied') return;
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 2200);
  };
  const altFor = (src: string, fallback: string) => property.imageAlt?.[src]?.trim() || fallback;
  const images = orderedImages(property.images || [], opportunityImage(property));
  imagesRef.current = images;
  const showBedrooms = lens === 'villa' && property.bedrooms > 0;
  const showBathrooms = lens === 'villa' && property.bathrooms > 0;
  const building =
    property.buildingArea && property.buildingArea !== size ? property.buildingArea : '';
  const written = property.description?.trim() || '';
  const factual =
    !written && !property.descriptionJson
      ? size && place
        ? fill(t(lens === 'land' ? 'properties.memo.factualLand' : 'properties.memo.factualTyped'), {
            size,
            place,
          })
        : place
          ? fill(t('properties.memo.factualPlace'), { place })
          : ''
      : '';
  const video = property.videoUrl ? getEmbedUrl(property.videoUrl) : null;
  const nearby = nearbyLines(property);
  const point = coordinates(property);
  const maps = googleMapsView({
    url: property.features?._maps,
    latitude: point?.lat,
    longitude: point?.lng,
    place,
  });
  // What an investor reads first stands under the title, each once; the rest follows the story.
  const keyFacts = ([
    size ? { icon: <GhIconPlot />, label: t('properties.memo.landSize'), value: size.replace(/ · (.+)$/, ' ($1)') } : null,
    showBedrooms ? { icon: <GhIconBed />, label: t('properties.memo.bedrooms'), value: String(property.bedrooms) } : null,
    typeLabel ? { icon: lens === 'land' ? <GhIconHills /> : <GhIconVilla />, label: t('properties.memo.type'), value: typeLabel } : null,
    property.ownership ? { icon: <GhIconSeal />, label: t('properties.memo.ownership'), value: property.ownership } : null,
    status ? { icon: <GhIconViewfinder />, label: t('properties.memo.status'), value: status } : null,
  ] as (KeyFact | null)[]).filter((item): item is KeyFact => Boolean(item));
  const facts = [
    showBathrooms ? { label: t('properties.memo.bathrooms'), value: String(property.bathrooms) } : null,
    building ? { label: t('properties.memo.building'), value: building } : null,
    property.yearBuilt ? { label: t('properties.memo.year'), value: property.yearBuilt } : null,
    property.roadAccess ? { label: t('properties.memo.roadAccess'), value: property.roadAccess } : null,
    property.utilities ? { label: t('properties.memo.utilities'), value: property.utilities } : null,
    property.developerName ? { label: t('properties.memo.developer'), value: property.developerName } : null,
    ...Object.entries(property.features || {}).flatMap(([key, value]) => {
      const normalized = key.toLowerCase();
      // Furnishing says nothing about a piece of land.
      if (lens === 'land' && normalized === 'furnishing') return [];
      if (normalized === 'type' || normalized === 'status' || normalized === 'private' || key.startsWith('_')) return [];
      const text = String(value ?? '').trim();
      return text ? [{ label: key, value: text }] : [];
    }),
  ].filter((item): item is GlanceItem => Boolean(item));

  const openPhoto = (index: number) => setPhotoIndex(index);
  const shiftPhoto = (delta: number) => {
    setPhotoIndex((current) => {
      if (current == null || images.length === 0) return current;
      return (current + delta + images.length) % images.length;
    });
  };

  const sample = isSampleOpportunity(property);
  // The summary introduces the story, unless the story already opens with it.
  const lead = property.summary && !written.startsWith(property.summary) ? property.summary : '';
  const actions = <Actions teaser={teaser} whatsappHref={whatsappHref} onWhatsApp={onWhatsApp} enquireHref={enquireHref} />;
  const price = (
    <div className="gh-pr-price">
      {priceDetail?.source ? <span>{t('properties.memo.price')}</span> : null}
      <strong>{pricePrimary}</strong>
      {priceSecondary ? <span>{fill(t('properties.memo.priceApprox'), { price: priceSecondary })}</span> : null}
    </div>
  );

  return (
    <Shell>
      <Page>
        <div className="gh-pr-top" data-bare={images.length === 0 || undefined}>
          <BackLink to={teaser ? privateHref : archiveHref} />
          {images.length > 0 ? (
            <>
              <div
                className="gh-pr-photos"
                data-count={Math.min(images.length, MOSAIC)}
                onScroll={(event) => setSlide(Math.round(event.currentTarget.scrollLeft / Math.max(1, event.currentTarget.clientWidth)))}
              >
                {images.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    className="gh-pr-shot"
                    onClick={() => openPhoto(index)}
                    aria-label={`${t('properties.memo.viewPhoto')} ${index + 1}: ${altFor(src, property.title)}`}
                  >
                    <img
                      src={src}
                      alt={altFor(src, property.title)}
                      width={1600}
                      height={1200}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : undefined}
                      decoding="async"
                    />
                  </button>
                ))}
              </div>
              {images.length > 1 ? (
                <button type="button" className="gh-pr-all" onClick={() => openPhoto(Math.min(slide, images.length - 1))}>
                  <GhIconViewfinder size={20} />
                  <b>{fill(t('properties.memo.viewAllPhotos'), { count: String(images.length) })}</b>
                  <span aria-hidden>{Math.min(slide, images.length - 1) + 1} / {images.length}</span>
                </button>
              ) : null}
            </>
          ) : null}
        </div>

        <div className="gh-pr-body">
          <div className="gh-pr-main">
            <header className="gh-pr-head">
              <p className="gh-pr-where">
                {place ? <span><GhIconPlace size={22} />{place}</span> : null}
                {reference ? <span className="gh-pr-ref">{t('properties.memo.reference')} {referenceLabel(reference)}</span> : null}
                {discreet ? <b>{t('properties.memo.privateOpportunity')}</b> : null}
                {sample ? <b>{t('properties.archive.sampleLabel')}</b> : null}
              </p>
              <h1 className="gh-home__title"><span>{wholeWords(property.title)}</span></h1>
              {lead ? <p className="gh-pr-lead">{wholeWords(lead)}</p> : null}
              {price}
              {keyFacts.length > 0 ? (
                <dl className="gh-pr-key">
                  {keyFacts.map((item) => (
                    <div key={item.label}>
                      <i aria-hidden>{item.icon}</i>
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </header>

            {written || property.descriptionJson || factual ? (
              <section className="gh-pr-part" aria-labelledby="gh-pr-about">
                <h2 id="gh-pr-about">{t('properties.memo.opportunityTitle')}</h2>
                {written || factual ? (
                  <p className="gh-pr-copy">{written || factual}</p>
                ) : (
                  <div className="gh-pr-story">
                    <DescriptionRenderer json={property.descriptionJson as never} />
                  </div>
                )}
              </section>
            ) : null}

            {property.whyGreenHill ? (
              <section className="gh-pr-why" aria-labelledby="gh-pr-why" data-long={property.whyGreenHill.length > 240 || undefined}>
                <BrandCurveMark className="gh-pr-why__mark" isInView />
                <h2 id="gh-pr-why">{t(teaser ? 'properties.memo.whyLookingAtThis' : 'properties.memo.whyGreenHill')}</h2>
                <p>{property.whyGreenHill}</p>
                <div className="gh-pr-why__by">
                  <img src={portrait.src} alt="" width={144} height={192} loading="lazy" decoding="async" />
                  <span>{contact.name}</span>
                </div>
              </section>
            ) : null}

            {property.developmentPotential ? (
              <section className="gh-pr-part" aria-labelledby="gh-pr-potential">
                <h2 id="gh-pr-potential">{t('properties.memo.developmentPotential')}</h2>
                <div className="gh-pr-part__in">
                  <p className="gh-pr-copy">{property.developmentPotential}</p>
                  <p className="gh-pr-note">{t('properties.memo.conceptsNote')}</p>
                </div>
              </section>
            ) : null}

            {facts.length > 0 ? (
              <section className="gh-pr-part" aria-labelledby="gh-pr-facts">
                <h2 id="gh-pr-facts">{t('properties.memo.factsTitle')}</h2>
                <dl className="gh-pr-facts">
                  {facts.map((item) => (
                    <div key={`${item.label}-${item.value}`}>
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            {place ? (
              <section className="gh-pr-part" aria-labelledby="gh-pr-place">
                <h2 id="gh-pr-place">{t('properties.memo.location')}</h2>
                <div className="gh-pr-part__in gh-pr-spot">
                  <p className="gh-pr-copy">{place}</p>
                  {maps ? (
                    <a className="gh-home__link" href={maps.href} target="_blank" rel="noopener noreferrer">
                      {t('properties.memo.openMap')}
                    </a>
                  ) : null}
                </div>
                {maps?.embed ? (
                  <div className="gh-pr-map">
                    <iframe
                      src={maps.embed}
                      title={`${property.title}, ${place}`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                ) : null}
                {nearby.length > 0 ? (
                  <div className="gh-pr-nearby">
                    <h3>{t('properties.memo.nearby')}</h3>
                    <ul>
                      {nearby.map((item) => (
                        <li key={`${item.name}-${item.distance}`}>
                          <span>{item.name}</span>
                          {item.distance ? <span>{item.distance}</span> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </section>
            ) : null}

            {video ? (
              <section className="gh-pr-part" aria-labelledby="gh-pr-film">
                <h2 id="gh-pr-film">{t('properties.memo.film')}</h2>
                <div className="gh-pr-map">
                  <iframe
                    src={video}
                    title={property.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </section>
            ) : null}
          </div>

          <aside className="gh-pr-rail" aria-label={`${t('properties.memo.speakWith')} ${contact.name}`}>
            <div className="gh-pr-card">
              {price}
              <div className="gh-pr-agent">
                <img src={portrait.src} alt="" width={144} height={192} loading="lazy" decoding="async" />
                <p>
                  <span>{t('properties.memo.speakWith')}</span>
                  <b>{contact.name}</b>
                  <span>{t('properties.memo.reeceRole')}</span>
                </p>
              </div>
              <div className="gh-pr-card__actions">{actions}</div>
              {documents.length > 0 ? (
                <div className="gh-pr-docs">
                  <h2>{t('properties.memo.documents')}</h2>
                  <ul>
                    {documents.map((doc) => (
                      <li key={doc.url}>
                        <a href={doc.url} target="_blank" rel="noopener noreferrer">
                          {doc.label}
                          <span className="sr-only"> {t('properties.memo.opensNewTab')}</span>
                          <GhIconArrow size={18} />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {teaser ? null : (
                <button type="button" className="gh-home__link gh-pr-share" onClick={onShare} aria-live="polite">
                  {linkCopied ? t('properties.archive.copied') : t('properties.memo.shareOpportunity')}
                </button>
              )}
            </div>
          </aside>
        </div>

        {others.length > 0 ? (
          <section className="gh-home__section gh-pr-others" aria-labelledby="gh-pr-others">
            <div className="gh-pr-others__head">
              <div>
                <HomeHeading id="gh-pr-others" text={t('properties.memo.otherOpportunities')} />
                <p>{wholeWords(t('properties.memo.otherLead'))}</p>
              </div>
              <Link className="gh-home__link" to={archiveHref}>{t('properties.memo.seeMore')}</Link>
            </div>
            <div className="gh-pr-others__row" data-count={others.length}>
              {others.map((item) => <OpportunityTile key={item.id} property={item} />)}
            </div>
          </section>
        ) : null}

        <section className="gh-pr-close" aria-labelledby="gh-pr-close">
          <div className="gh-pr-close__photo gh-view">
            <img src={closing.src} alt="" style={{ objectPosition: closing.focus }} width={1672} height={941} loading="lazy" decoding="async" />
          </div>
          <div className="gh-pr-close__words">
            <HomeHeading id="gh-pr-close" text={t('properties.memo.interested')} />
            <p>{wholeWords(t(teaser ? 'properties.memo.privateInformation' : 'properties.memo.interestedLead'))}</p>
            <div className="gh-home__actions">
              {teaser || !whatsappHref ? (
                <PillButton to={enquireHref} tone="paper">{t(teaser ? 'properties.memo.requestMemorandum' : 'properties.archive.talkToReece')}</PillButton>
              ) : (
                <PillButton href={whatsappHref} onClick={onWhatsApp} tone="paper">{t('properties.archive.talkToReece')}</PillButton>
              )}
              <Link className="gh-home__link" to={teaser ? privateHref : archiveHref}>
                {t(teaser ? 'properties.archive.closePrivate' : 'properties.memo.exploreOther')}
              </Link>
            </div>
          </div>
        </section>
        {/* A long price range does not fit beside the button: the name leads instead. */}
        <ReachBar {...(pricePrimary.length > 20 ? { price: property.title, title: place } : { price: pricePrimary, title: property.title })}>
          {teaser || !whatsappHref ? (
            <Link to={enquireHref}>{t(teaser ? 'properties.memo.sendEnquiry' : 'properties.archive.talkToReece')}</Link>
          ) : (
            <a href={whatsappHref} onClick={onWhatsApp} target="_blank" rel="noopener noreferrer">
              <GhIconWhatsApp size={21} />
              {t('properties.archive.talkToReece')}
            </a>
          )}
        </ReachBar>
      </Page>

      {photoIndex != null && images[photoIndex] ? (
        <div
          className="gh-pr-light"
          role="dialog"
          aria-modal="true"
          aria-label={property.title}
          onClick={() => setPhotoIndex(null)}
          onTouchStart={(event) => {
            swipeStart.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            if (swipeStart.current == null) return;
            const delta = (event.changedTouches[0]?.clientX ?? swipeStart.current) - swipeStart.current;
            swipeStart.current = null;
            if (Math.abs(delta) < 48) return;
            shiftPhoto(delta < 0 ? 1 : -1);
          }}
        >
          <div className="gh-pr-light__bar">
            <p aria-live="polite">{images.length > 1 ? `${photoIndex + 1} / ${images.length}` : ''}</p>
            <button type="button" onClick={() => setPhotoIndex(null)} autoFocus>{t('navigation.close')}</button>
          </div>
          <img
            key={images[photoIndex]}
            src={images[photoIndex]}
            alt={altFor(images[photoIndex], property.title)}
            onClick={(event) => event.stopPropagation()}
          />
          {images.length > 1
            ? ([-1, 1] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  className="gh-pr-light__step"
                  data-step={step}
                  aria-label={t(step < 0 ? 'properties.memo.previous' : 'properties.memo.next')}
                  onClick={(event) => {
                    event.stopPropagation();
                    shiftPhoto(step);
                  }}
                >
                  {step < 0 ? <GhIconCaretLeft size={24} /> : <GhIconCaretRight size={24} />}
                </button>
              ))
            : null}
        </div>
      ) : null}
    </Shell>
  );
};

export default PropertyDetail;
