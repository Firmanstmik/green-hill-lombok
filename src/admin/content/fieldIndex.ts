import { PAGES, type ContentLocale, type FieldDef, type MediaDef, type PageDef, type PageKey, type SectionDef } from '@/content/schema';
import { ORIGINAL_MEDIA, originalValue } from '@/content/originals';
import { plain } from '@/content/previewBridge';
import type { ContentRow, MediaValue } from '../domain/content';
import { isPrivateRef, privatePath } from '../domain/media';

/**
 * Every text and photograph on the website in one list, so the admin can find
 * where something is edited from the words a visitor sees.
 */
export const PAGE_ROUTE: Record<PageKey, string> = {
  home: '/content/home',
  about: '/content/about',
  whyLombok: '/content/whyLombok',
  buying: '/content/buying',
  private: '/content/private',
  opportunities: '/content/opportunities',
  notes: '/content/notes',
  enquire: '/content/enquire',
  site: '/content/footer',
  seo: '/settings/seo',
};

/** Where a field is edited, opened at the field itself. */
export function fieldRoute(page: PageDef, section: SectionDef, key?: string, locale?: ContentLocale): string {
  const path = page.key === 'site' && section.id === 'contact' ? '/settings/site' : PAGE_ROUTE[page.key];
  const query = new URLSearchParams({ section: section.id });
  if (key) query.set('field', key);
  if (locale && locale !== 'en') query.set('lang', locale);
  return `${path}?${query}`;
}

type Current = { fields: Record<string, Record<string, string>>; media: Record<string, MediaValue> };

/** A page as it stands in the admin: its draft when there is one, else what is published. */
export function currentPage(rows: ContentRow[], page: PageKey): Current {
  const own = rows.filter((row) => row.page === page);
  const drafts = own.filter((row) => row.status === 'draft');
  const result: Current = { fields: {}, media: {} };
  for (const row of drafts.length ? drafts : own) {
    result.fields[row.locale] = row.fields;
    if (row.locale === '*') result.media = row.media;
  }
  return result;
}

export type FoundField = { page: PageDef; section: SectionDef; field: FieldDef; value: string };
export type FoundMedia = { page: PageDef; section: SectionDef; media: MediaDef };

export function allTexts(rows: ContentRow[], locale: ContentLocale): FoundField[] {
  return PAGES.flatMap((page) => {
    const now = currentPage(rows, page.key);
    return page.sections.flatMap((section) =>
      section.fields.map((field) => {
        const place = field.shared ? '*' : locale;
        return { page, section, field, value: now.fields[place]?.[field.key] ?? originalValue(field.key, place) };
      }),
    );
  });
}

const fold = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[|\s]+/g, ' ').toLowerCase().trim();

/** Words someone remembers from the page: matches in the text first, then in the names of fields. */
export function searchTexts(rows: ContentRow[], locale: ContentLocale, query: string, limit = 12): { found: FoundField[]; total: number } {
  const wanted = fold(query).split(' ').filter(Boolean);
  if (fold(query).length < 2) return { found: [], total: 0 };
  const ranked = allTexts(rows, locale).flatMap((entry) => {
    const value = fold(entry.value);
    const name = fold(`${entry.page.title} ${entry.section.title} ${entry.field.label}`);
    if (!wanted.every((word) => value.includes(word) || name.includes(word))) return [];
    return [{ entry, rank: value.startsWith(fold(query)) ? 0 : value.includes(fold(query)) ? 1 : wanted.every((word) => value.includes(word)) ? 2 : 3 }];
  });
  ranked.sort((a, b) => a.rank - b.rank);
  return { found: ranked.slice(0, limit).map((item) => item.entry), total: ranked.length };
}

/** Where something clicked in a preview is edited, when it belongs to another page. */
export function findElsewhere(rows: ContentRow[], locale: ContentLocale, except: PageKey | null, texts: string[], image?: string): { page: PageDef; section: SectionDef; key: string } | null {
  if (image) {
    for (const page of PAGES) {
      if (page.key === except) continue;
      const { media } = currentPage(rows, page.key);
      for (const section of page.sections) {
        const slot = section.media?.find(({ slot }) => sameImage(media[slot]?.url, image) || sameImage(ORIGINAL_MEDIA[slot], image));
        if (slot) return { page, section, key: slot.slot };
      }
    }
  }
  const list = allTexts(rows, locale).filter((entry) => entry.page.key !== except && entry.value);
  for (const text of texts) {
    const hit = list.find((entry) => plain(entry.value) === plain(text));
    if (hit) return { page: hit.page, section: hit.section, key: hit.field.key };
  }
  return null;
}

/** `b` is what the page shows: a draft's private image is shown there through a signed link. */
export const sameImage = (a: string | undefined, b: string) =>
  Boolean(a) && (isPrivateRef(a!) ? decodeURIComponent(b).includes(`/${privatePath(a!)}?`) : new URL(a!, window.location.href).href === b);
