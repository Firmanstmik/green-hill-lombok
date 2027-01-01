/**
 * The approved copy and images that ship with the site. The admin shows them
 * as the starting point and offers "Restore original" for every field.
 * Admin-only module (imported by the content editor).
 */
import en from '@/lib/i18n/translations/en.json';
import id from '@/lib/i18n/translations/id.json';
import nl from '@/lib/i18n/translations/nl.json';
import es from '@/lib/i18n/translations/es.json';
import { HERO_SLIDES } from '@/components/home/hero/heroData';
import { CONTACT_NAME, INSTAGRAM_URL, PUBLIC_EMAIL, WHATSAPP_NUMBER_DISPLAY, MAP_PLACE } from '@/lib/contact';
import { HOMEPAGE_CURATED_COUNT } from '@/components/home/opportunities/selectCuratedOpportunities';
import heroSection1 from '@/assets/greenhill/hero-masters/green-hill-hero-section-1.webp';
import founderHill from '@/assets/greenhill/about-story-premium.webp';
import founderPortrait from '@/assets/greenhill/founder/green-hill-reece-green.webp';
import privateCard from '@/assets/greenhill/hero-masters/green-hill-hero-section-3.webp';
import trustPhoto from '@/assets/greenhill/why-lombok-section-land-ocean.webp';
import finalPhoto from '@/assets/greenhill/sec-talk-to-reece1.webp';
import aboutBeach from '@/assets/greenhill/about/about-beach.webp';
import aboutFarmers from '@/assets/greenhill/about/about-farmers.webp';
import aboutFields from '@/assets/greenhill/about/about-fields.webp';
import aboutPlan from '@/assets/greenhill/about/about-plan.webp';
import aboutReece from '@/assets/greenhill/about/about-reece.webp';
import aboutRide from '@/assets/greenhill/about/about-ride.webp';
import aboutValley from '@/assets/greenhill/about/about-valley.webp';
import aboutStory from '@/assets/greenhill/about-story-premium.webp';
import aboutPlace from '@/assets/greenhill/about-place-premium.webp';
import enquiryPhoto from '@/assets/greenhill/enquire/enquire-hills.webp';
import privateHero from '@/assets/greenhill/private/private-hero.webp';
import privateWhy from '@/assets/greenhill/private/private-why.webp';
import privateInvestors from '@/assets/greenhill/private/private-investors.webp';
import privateHospitality from '@/assets/greenhill/private/private-hospitality.webp';
import privateGroups from '@/assets/greenhill/private/private-groups.webp';
import footerPhoto from '@/assets/greenhill/land-coastal.jpg';
import talkPhoto2 from '@/assets/greenhill/sec-talk-to-reece2.webp';
import talkPhoto3 from '@/assets/greenhill/sec-talk-to-reece3.webp';
import opportunitiesHero from '@/assets/greenhill/hero-masters/green-hill-hero-ridge.webp';
import notesHero from '@/assets/greenhill/notes/notes-hero.webp';
import notesOpening from '@/assets/greenhill/notes/note-hills.webp';
import notesClose from '@/assets/greenhill/notes/notes-close.webp';
import whyHeroPhoto from '@/assets/greenhill/why/why-dusk.webp';
import whyPlacePhoto from '@/assets/greenhill/why/why-hills.webp';
import whySouthPhoto from '@/assets/greenhill/why/why-coastline.webp';
import whyAccessPhoto from '@/assets/greenhill/why/why-track.webp';
import whyPacePhoto from '@/assets/greenhill/why/why-field.webp';
import whyLongerPhoto from '@/assets/greenhill/why/why-window.webp';
import whySecondPhoto from '@/assets/greenhill/why/why-rice.webp';
import whyLandPhoto from '@/assets/greenhill/why/why-land.webp';
import whyCoastPhoto from '@/assets/greenhill/why/why-beach.webp';
import whyLifestylePhoto from '@/assets/greenhill/why/why-pool.webp';
import whyRoadPhoto from '@/assets/greenhill/why/why-road.webp';
import whyFinalPhoto from '@/assets/greenhill/why/why-palms.webp';
import buyingHeroPhoto from '@/assets/greenhill/buying/buying-hero.webp';
import buyingOwnershipPhoto from '@/assets/greenhill/buying/buying-ownership.webp';
import buyingChecksPhoto from '@/assets/greenhill/buying/buying-checks.webp';
import buyingPlotsPhoto from '@/assets/greenhill/buying/buying-plots.webp';
import buyingProcessPhoto from '@/assets/greenhill/buying/buying-process.webp';
import buyingClosePhoto from '@/assets/greenhill/buying/buying-valley.webp';
import reeceFace from '@/assets/greenhill/founder/green-hill-reece-green-520.webp';
import navWhy from '@/assets/greenhill/nav/nav-why.webp';
import navBuying from '@/assets/greenhill/nav/nav-buying.webp';
import navNotes from '@/assets/greenhill/nav/nav-notes.webp';
import themeLand from '@/assets/greenhill/notes/note-plain.webp';
import themeLombok from '@/assets/greenhill/notes/note-evening.webp';
import themeBuying from '@/assets/greenhill/notes/note-beach.webp';
import themePerspective from '@/assets/greenhill/notes/note-fields.webp';
import opportunityClose from '@/assets/greenhill/why/why-palms.webp';
import type { ContentLocale } from './schema';

const BUNDLES: Record<ContentLocale, Record<string, unknown>> = { en, id, nl, es };

function resolve(bundle: Record<string, unknown>, key: string): string | undefined {
  const value = key.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), bundle);
  return typeof value === 'string' ? value : undefined;
}

/** Built-in values for `cms.*` fields (they have no copy in the translation files). */
const CMS_DEFAULTS: Record<string, string> = {
  'cms.home.hero.slide1.alt': HERO_SLIDES[0].alt,
  'cms.home.hero.slide2.alt': HERO_SLIDES[1].alt,
  'cms.home.hero.slide3.alt': HERO_SLIDES[2].alt,
  'cms.home.founder.portrait.alt': 'Reece Green on a hill path above the sea at golden hour',
  'cms.home.private.card.alt': 'Bougainvillea above the hills and bays of South Lombok at sunset',
  'cms.home.trust.photo.alt': 'Dirt path through green hills overlooking the ocean in South Lombok',
  'cms.home.final.photo.alt': 'Reece on site in South Lombok: real ground, real landscape',
  'cms.home.final.photo2.alt': 'Elevated Lombok land and coastal light from the ground',
  'cms.home.final.photo3.alt': 'South Lombok hillside and ocean from a site visit',
  'cms.opportunities.hero.alt': 'Elevated South Lombok valley at golden hour, looking across the landscape toward the coast',
  'cms.home.selected.count': String(HOMEPAGE_CURATED_COUNT),
  'cms.site.map.place': MAP_PLACE,
  'cms.site.contact.name': CONTACT_NAME,
  'cms.site.contact.email': PUBLIC_EMAIL,
  'cms.site.contact.whatsapp': WHATSAPP_NUMBER_DISPLAY,
  'cms.site.contact.instagram': INSTAGRAM_URL,
};

/** Hero chapter names: `cms.*` fields whose shipped copy is translated. */
const CMS_TRANSLATED: Record<string, string> = {
  'cms.home.hero.slide1.title': HERO_SLIDES[0].titleKey,
  'cms.home.hero.slide2.title': HERO_SLIDES[1].titleKey,
  'cms.home.hero.slide3.title': HERO_SLIDES[2].titleKey,
};

/** The shipped value of a field in a language ('' when there is none). */
export function originalValue(key: string, locale: ContentLocale | '*'): string {
  if (CMS_TRANSLATED[key]) return originalValue(CMS_TRANSLATED[key], locale);
  if (key.startsWith('cms.')) {
    // Photograph descriptions ship in English only.
    return CMS_DEFAULTS[key] ?? '';
  }
  const lang = locale === '*' ? 'en' : locale;
  return resolve(BUNDLES[lang], key) ?? resolve(BUNDLES.en, key) ?? '';
}

/** The shipped image for each slot. */
export const ORIGINAL_MEDIA: Record<string, string> = {
  'site.reece.face': reeceFace,
  'site.nav.whyLombok': navWhy,
  'site.nav.buying': navBuying,
  'site.nav.notes': navNotes,
  'notes.theme.land': themeLand,
  'notes.theme.lombok': themeLombok,
  'notes.theme.buying': themeBuying,
  'notes.theme.perspective': themePerspective,
  'opportunities.close.photo': opportunityClose,
  'buying.topic.freeholdLeasehold': whyLifestylePhoto,
  'buying.topic.ptPma': whyPlacePhoto,
  'buying.topic.notary': whySecondPhoto,
  'buying.topic.roadAccess': whyRoadPhoto,
  'buying.topic.costsTaxes': whyLandPhoto,
  'buying.topic.permits': buyingPlotsPhoto,
  'buying.topic.offPlan': buyingOwnershipPhoto,
  'enquiry.seo.image': heroSection1,
  'home.hero.slide1': HERO_SLIDES[0].src,
  'home.hero.slide2': HERO_SLIDES[1].src,
  'home.hero.slide3': HERO_SLIDES[2].src,
  'home.founder.portrait': founderHill,
  'home.private.card': privateCard,
  'home.trust.photo': trustPhoto,
  'home.final.photo': finalPhoto,
  'home.seo.image': heroSection1,
  'about.hero.background': aboutPlace,
  'about.hero.portrait': aboutReece,
  'about.story.ride': aboutRide,
  'about.story.photo': aboutStory,
  'about.place.photo': aboutBeach,
  'about.seo.image': founderPortrait,
  'why.hero': whyHeroPhoto,
  'why.place': whyPlacePhoto,
  'why.south': whySouthPhoto,
  'why.south.land': whyLandPhoto,
  'why.south.coast': whyCoastPhoto,
  'why.south.lifestyle': whyLifestylePhoto,
  'why.south.access': whyRoadPhoto,
  'why.access': whyAccessPhoto,
  'why.pace': whyPacePhoto,
  'why.longer': whyLongerPhoto,
  'why.longer.second': whySecondPhoto,
  'why.final': whyFinalPhoto,
  'why.seo.image': whyHeroPhoto,
  'buying.hero': buyingHeroPhoto,
  'buying.ownership': buyingOwnershipPhoto,
  'buying.dueDiligence': buyingChecksPhoto,
  'buying.zoning': buyingPlotsPhoto,
  'buying.process': buyingProcessPhoto,
  'buying.close': buyingClosePhoto,
  'buying.seo.image': heroSection1,
  'enquiry.photo': enquiryPhoto,
  'private.hero': privateHero,
  'private.why': privateWhy,
  'private.investors': privateInvestors,
  'private.developers': buyingPlotsPhoto,
  'private.hospitality': privateHospitality,
  'private.groups': privateGroups,
  'private.seo.image': privateHero,
  'site.footer.photo': footerPhoto,
  'site.reece.portrait': founderPortrait,
  'home.final.photo2': talkPhoto2,
  'home.final.photo3': talkPhoto3,
  'about.approach.feature': aboutPlan,
  'about.approach.selective': aboutValley,
  'about.approach.relationship': aboutFarmers,
  'about.approach.longTerm': aboutFields,
  'opportunities.hero': opportunitiesHero,
  'opportunities.seo.image': opportunitiesHero,
  'notes.hero.background': notesHero,
  'notes.journal.photo': notesOpening,
  'notes.close': notesClose,
  'notes.seo.image': notesHero,
  'seo.default.image': heroSection1,
};
