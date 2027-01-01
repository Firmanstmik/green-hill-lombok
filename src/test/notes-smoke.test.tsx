import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { STARTER_NOTES, addStarterNotes, starterRecord } from '@/admin/data/starterNotes';
import { noteProblems, noteToDbRow, type NoteRecord } from '@/admin/domain/content';
import { arrangeNotes, readingMinutes } from '@/components/notes/noteFormat';
import { noteFromRow } from '@/content/types';
import type { NotesArticle } from '@/data/notesData';
import Notes from '@/pages/Blog';
import NotePage from '@/pages/BlogPost';

const LANGS = ['en', 'id', 'nl', 'es'] as const;
let stored: NotesArticle[] = [];
vi.mock('@/content/hooks', async (original) => ({ ...(await original<object>()), useNotesArticles: () => stored }));

const published = () => STARTER_NOTES.map((s, i) => noteFromRow({ ...noteToDbRow(starterRecord(s, `https://cdn/${s.slug}.webp`)), id: String(i), status: 'published' }));

beforeAll(() => {
  class VisibleObserver {
    constructor(private cb: IntersectionObserverCallback) {}
    observe(target: Element) {
      this.cb([{ isIntersecting: true, target } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver);
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  globalThis.IntersectionObserver = VisibleObserver as unknown as typeof IntersectionObserver;
});
afterEach(() => {
  stored = [];
});

function renderNotes(lang: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[`/${lang}/intelligence`]}>
        <LanguageProvider>
          <CurrencyProvider>
            <Notes />
          </CurrencyProvider>
        </LanguageProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Notes page', () => {
  for (const lang of LANGS) {
    it(`is complete in ${lang}, with and without notes`, () => {
      for (const notes of [[], published()]) {
        stored = notes;
        const { container, unmount } = renderNotes(lang);
        expect(container.querySelectorAll('h1')).toHaveLength(1);
        for (const el of Array.from(container.querySelectorAll('main [aria-labelledby]'))) {
          expect(container.querySelector(`#${el.getAttribute('aria-labelledby')}`)).not.toBeNull();
        }
        expect(container.textContent).not.toMatch(/notes\.page\.|\{n\}|\|/);
        unmount();
      }
    });
  }

  it('opens the journal when nothing is published', () => {
    const { container } = renderNotes('en');
    expect(container.querySelectorAll('.gh-nt-row--theme')).toHaveLength(4);
    expect(container.querySelector('.gh-nt-card')).toBeNull();
    expect(container.querySelector('main a[href*="/intelligence/"]')).toBeNull();
  });

  it('shows the lead once, then every other note once', () => {
    stored = published();
    const { container } = renderNotes('en');
    expect(container.querySelector('.gh-nt-lead h2')?.textContent).toBe(STARTER_NOTES.find((s) => s.featured)?.words.en.title);
    const links = Array.from(container.querySelectorAll<HTMLAnchorElement>('.gh-nt-list a')).map((a) => a.getAttribute('href'));
    expect(new Set(links).size).toBe(STARTER_NOTES.length - 1);
  });

  it('keeps the cards in full rows of three', () => {
    for (let n = 0; n < 24; n++) {
      const { trail, cards } = arrangeNotes(Array.from({ length: n }, (_, i) => i));
      expect([...trail, ...cards]).toHaveLength(n);
      expect(cards.length % 3).toBe(0);
      expect(trail.length).toBeLessThanOrEqual(5);
    }
  });
});

describe('a note on its own page', () => {
  const open = (lang: string, slug: string) =>
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[`/${lang}/intelligence/${slug}`]}>
          <LanguageProvider>
            <CurrencyProvider>
              <Routes><Route path="/:lang/intelligence/:slug" element={<NotePage />} /></Routes>
            </CurrencyProvider>
          </LanguageProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

  for (const lang of LANGS) {
    it(`has its contents lead to every part in ${lang}`, () => {
      stored = published();
      const { container } = open(lang, STARTER_NOTES[1].slug);
      const links = Array.from(container.querySelectorAll<HTMLAnchorElement>('.gh-nt-toc a'));
      expect(links.length).toBe(starterRecord(STARTER_NOTES[1], '').translations[lang]?.sections.length);
      for (const link of links) expect(container.querySelector(`${link.getAttribute('href')} h2`)?.textContent).toBe(link.textContent);
      expect(container.querySelectorAll('h1')).toHaveLength(1);
      expect(container.textContent).not.toMatch(/notes\.page\.|\{n\}|\|/);
    });
  }

  it('says so when the note is gone', () => {
    const { container } = open('en', 'not-there');
    expect(container.querySelector('.gh-nt-missing h1')).not.toBeNull();
    expect(container.querySelector('.gh-nt-read')).toBeNull();
  });
});

describe('prepared notes', () => {
  it('can each be published, in four languages', () => {
    for (const starter of STARTER_NOTES) {
      const record = starterRecord(starter, 'https://cdn/a.webp');
      expect(noteProblems(record), starter.slug).toEqual([]);
      expect(record.status).toBe('draft');
      for (const lang of LANGS) {
        expect(record.translations[lang]?.sections.every((s) => s.heading && s.content), `${starter.slug} ${lang}`).toBe(true);
        expect(readingMinutes(noteFromRow(noteToDbRow(record)).translations[lang]!)).toBeGreaterThan(0);
      }
    }
  });

  it('adds only what is missing, with the lead last', async () => {
    vi.stubGlobal('fetch', async () => new Response(new Blob(['x'])));
    const saved: NoteRecord[] = [];
    const actions = { upload: async () => 'private-media:content/a.webp', save: async (note: NoteRecord) => saved.push(note) };
    expect(await addStarterNotes([STARTER_NOTES[1].slug], actions)).toBe(STARTER_NOTES.length - 1);
    expect(saved[saved.length - 1].featured).toBe(true);
    expect(saved.map((n) => n.slug)).not.toContain(STARTER_NOTES[1].slug);
    vi.unstubAllGlobals();
  });
});
