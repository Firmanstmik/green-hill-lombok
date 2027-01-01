import { beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { ComponentType } from 'react';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { PAGES, allFields, allMedia } from '@/content/schema';
import en from '@/lib/i18n/translations/en.json';

/**
 * What a visitor sees can be edited in the admin. When a page gains a text or
 * a photograph that the admin does not know, these tests name it.
 */
const src = path.resolve(__dirname, '..');
function read(dir: string): { file: string; code: string }[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return ['admin', 'test', 'translations'].includes(entry.name) ? [] : read(file);
    return /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [{ file, code: fs.readFileSync(file, 'utf8') }] : [];
  });
}
const files = read(src).filter(({ file }) => !/content[\\/](schema|originals)\.ts$/.test(file));
const code = files.map((item) => item.code).join('\n');

/** Keys written in code, whole or built as `some.${part}.key` from parts that are written somewhere too. */
const built = [...new Set([...code.matchAll(/`([a-zA-Z][\w.]*\.\$\{[^`]*)`/g)].map((match) => match[1]))]
  .filter((text) => /^[\w.]+(\$\{[^}]*\}[\w.]*)+$/.test(text))
  .map((text) => new RegExp(`^${text.replace(/\$\{[^}]*\}/g, '(@)').replace(/\./g, '\\.').replace(/@/g, '.+')}$`));
const written = (part: string) => code.includes(`'${part}'`) || new RegExp(`[{,\\s]${part.replace(/\./g, '\\.')}:`).test(code);
const isUsed = (key: string) => code.includes(`'${key}'`) || code.includes(`"${key}"`) || built.some((rule) => key.match(rule)?.slice(1).every(written));

const copy: string[] = [];
(function walk(node: Record<string, unknown>, start: string) {
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string') copy.push(start + key);
    else walk(value as Record<string, unknown>, `${start}${key}.`);
  }
})(en as Record<string, unknown>, '');

/** Never seen on the page: spoken by screen readers, or shown only while signing in. */
const NOT_SHOWN = [
  /^reeceScenes\./,
  /^auth\./,
  /^hero\.chapters\./, // edited as the names of the three photographs
  /^navigation\.(menu|close|descriptions\.(opportunities|private|about))$/,
  /^whyLombok\.page\.final\.eyebrow$/, // copy of an earlier design, no longer on the page
  /^footer\.(dockAria|mapTitle)$/,
  /^properties\.archive\.(scrollBack|scrollOn)$/,
  /^common\.(pager\.(label|page)|openingPage)$/,
  /^properties\.memo\.(previous|next|viewPhoto|opensNewTab|loading)$/,
];

const fields = new Set(PAGES.flatMap((page) => [...allFields(page).map((field) => field.key), ...allMedia(page).flatMap((media) => (media.altKey ? [media.altKey] : []))]));
const slots = new Set(PAGES.flatMap((page) => allMedia(page).map((media) => media.slot)));

describe('the admin covers the website', () => {
  it('every text a visitor sees can be edited', () => {
    const missing = copy.filter((key) => isUsed(key) && !fields.has(key) && !NOT_SHOWN.some((rule) => rule.test(key)));
    expect(missing.join(' ')).toBe('');
  });

  it('every text in the admin is shown somewhere on the website', () => {
    expect([...fields].filter((key) => !isUsed(key)).join(' ')).toBe('');
  });

  it('every photograph slot is on a page, and every slot on a page is in the admin', () => {
    expect([...slots].filter((slot) => !isUsed(slot))).toEqual([]);
    const inCode = [...code.matchAll(/(?:useContentImage|contentImage)\((?:\w+, )?'([\w.]+)'/g)].map((match) => match[1]);
    expect(inCode.length).toBeGreaterThan(40);
    expect(inCode.filter((slot) => !slots.has(slot))).toEqual([]);
  });
});

describe('the live preview finds every part', () => {
  beforeAll(() => {
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } });
  });

  const pages: Record<string, () => Promise<{ default: ComponentType }>> = {
    home: () => import('@/pages/Index'),
    about: () => import('@/pages/About'),
    whyLombok: () => import('@/pages/WhyLombok'),
    buying: () => import('@/pages/BuyingInLombok'),
    private: () => import('@/pages/Private'),
    opportunities: () => import('@/pages/Properties'),
    notes: () => import('@/pages/Blog'),
    enquire: () => import('@/pages/Enquire'),
    site: () => import('@/pages/NotFound'),
  };
  /** Only on the page once something has been published. */
  const WAITING = ['.gh-pv-teasers'];

  it.each(Object.keys(pages))('%s', async (key) => {
    const page = PAGES.find((item) => item.key === key)!;
    const Page = (await pages[key]()).default;
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[`/en${page.path || '/'}`]}>
          <LanguageProvider>
            <CurrencyProvider>
              <Page />
            </CurrencyProvider>
          </LanguageProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    const lost = page.sections.filter((section) => section.anchor && !WAITING.includes(section.anchor) && !container.querySelector(section.anchor));
    expect(lost.map((section) => section.anchor)).toEqual([]);
    const unplaced = page.sections.filter((section) => !section.anchor && !section.preview && !['seo', 'contact', 'private'].includes(section.id));
    expect(unplaced.map((section) => section.id)).toEqual([]);
    cleanup();
  }, 30000);
});
