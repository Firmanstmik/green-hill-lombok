/** The three hero chapters: what Green Hill offers, one photograph each. */

import gardenPhoto from '@/assets/greenhill/hero-masters/green-hill-hero-garden.webp';
import landPhoto from '@/assets/greenhill/hero-masters/green-hill-hero-section-1.webp';
import developmentPhoto from '@/assets/greenhill/hero-masters/green-hill-hero-development.webp';
import gardenPhone from '@/assets/greenhill/hero-masters/phone/green-hill-hero-garden-phone.webp';
import landPhone from '@/assets/greenhill/hero-masters/phone/green-hill-hero-section-1-phone.webp';
import developmentPhone from '@/assets/greenhill/hero-masters/phone/green-hill-hero-development-phone.webp';

export type HeroSlide = {
  id: string;
  src: string;
  /** The same view cropped upright for phones (scripts/build-hero-phone.mjs). */
  phone: string;
  width: number;
  height: number;
  /** Focal point for object-fit: cover, per breakpoint. */
  focus: { desktop: string; mobile: string };
  alt: string;
  /** Shipped English name; `titleKey` holds the translations. */
  title: string;
  titleKey: string;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'villas',
    src: gardenPhoto,
    phone: gardenPhone,
    width: 1536,
    height: 1024,
    focus: { desktop: '60% 58%', mobile: '46% 50%' },
    alt: 'Single-storey villa under a shingle roof, set in a palm garden with a stone path',
    title: 'Villas',
    titleKey: 'hero.chapters.villas',
  },
  {
    id: 'land',
    src: landPhoto,
    phone: landPhone,
    width: 1672,
    height: 940,
    focus: { desktop: '50% 45%', mobile: '62% 42%' },
    alt: 'South Lombok coastline: green hills meeting turquoise water under open sky',
    title: 'Land',
    titleKey: 'hero.chapters.land',
  },
  {
    id: 'development',
    src: developmentPhoto,
    phone: developmentPhone,
    width: 1536,
    height: 1024,
    focus: { desktop: '50% 42%', mobile: '30% 40%' },
    alt: 'Open grassland above a sheltered bay in warm evening light',
    title: 'Development',
    titleKey: 'hero.chapters.development',
  },
];

/** Quiet, slow-settling easing for everything that arrives. */
export const HERO_EASE = [0.22, 1, 0.36, 1] as const;

/** Each chapter stays this long (ms). */
export const HERO_AUTO_MS = 7000;
