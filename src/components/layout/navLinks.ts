import whyImage from '@/assets/greenhill/nav/nav-why.webp';
import buyingImage from '@/assets/greenhill/nav/nav-buying.webp';
import notesImage from '@/assets/greenhill/nav/nav-notes.webp';

type NavPage = { key: string; path: string; labelKey: string; descKey: string };
export type NavChild = NavPage & { image: string; slot: string };
export type NavEntry = NavPage & { children?: readonly NavChild[] };

const page = (key: string, path: string, name: string): NavPage => ({
  key,
  path,
  labelKey: `navigation.${name}`,
  descKey: `navigation.descriptions.${name}`,
});

const whyLombok = page('why-lombok', '/why-lombok', 'whyLombok');

/** The main menu. Only the reading pages are grouped; the rest are one click. */
export const NAV_LINKS: readonly NavEntry[] = [
  page('opportunities', '/properties', 'opportunities'),
  {
    ...whyLombok,
    children: [
      { ...whyLombok, image: whyImage, slot: 'site.nav.whyLombok' },
      { ...page('buying', '/buying-in-lombok', 'buying'), image: buyingImage, slot: 'site.nav.buying' },
      { ...page('notes', '/intelligence', 'notes'), image: notesImage, slot: 'site.nav.notes' },
    ],
  },
  page('private', '/private', 'private'),
  page('about', '/about', 'about'),
];

/** Whether `pathname` (with its language prefix) belongs to a menu page. */
export function isActivePath(path: string, pathname: string) {
  const rest = `/${pathname.split('/').filter(Boolean).slice(1).join('/')}`;
  if (path === '/properties' && /^\/property(\/|$)/.test(rest)) return true;
  return rest === path || rest.startsWith(`${path}/`);
}
