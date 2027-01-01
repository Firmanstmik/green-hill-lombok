import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from '../ui/icons';
import { ORIGINAL_MEDIA } from '@/content/originals';
import { CONTENT_LOCALES, LOCALE_LABEL, PAGES, type ContentLocale, type PageDef } from '@/content/schema';
import type { ContentRow } from '../domain/content';
import { useContentRows, useNotesList } from '../data/queries';
import { useAdminPath } from '../paths';
import { timeAgo } from '../ui/format';
import { MediaImg } from '../ui/media';
import { ErrorState, PageHead, SkeletonRows } from '../ui/primitives';
import { Select } from '../ui/Select';
import { PAGE_ROUTE, currentPage, fieldRoute, searchTexts } from './fieldIndex';

type PageState = { status: 'original' | 'published' | 'changes'; updatedAt: string | null; translations: number };

/** Where each part of the site stands: original copy, published edits or unpublished changes. */
export function usePageStates(): { states: Record<string, PageState> | null; error: Error | null } {
  const rows = useContentRows();
  const states = useMemo(() => {
    if (!rows.data) return null;
    const result: Record<string, PageState> = {};
    for (const page of PAGES) {
      const own = rows.data.filter((row) => row.page === page.key);
      const drafts = own.filter((row) => row.status === 'draft');
      const published = own.filter((row) => row.status === 'published');
      const source = drafts.length ? drafts : published;
      const en = source.find((row) => row.locale === 'en')?.fields ?? {};
      const translations = ['id', 'nl', 'es'].reduce((sum, locale) => {
        const local = source.find((row) => row.locale === locale)?.fields ?? {};
        return sum + Object.keys(en).filter((key) => local[key] === undefined).length;
      }, 0);
      result[page.key] = {
        status: drafts.length ? 'changes' : published.length ? 'published' : 'original',
        updatedAt: (drafts[0] ?? published[0])?.updatedAt ?? null,
        translations,
      };
    }
    return result;
  }, [rows.data]);
  return { states, error: rows.error as Error | null };
}

export function PageStatusChip({ state }: { state: PageState | undefined }) {
  if (!state || state.status === 'original') return <span className="gha-status gha-status--archived">As designed</span>;
  if (state.status === 'changes') return <span className="gha-status gha-status--draft">Unpublished changes</span>;
  return <span className="gha-status gha-status--available">Published</span>;
}

/** The photograph a page opens with, as it stands now. */
function PageThumb({ page, rows }: { page: PageDef; rows: ContentRow[] }) {
  const slot = (page.key === 'site' ? page.sections.find((section) => section.id === 'footer') : page.sections[0])?.media?.[0]?.slot;
  const src = slot ? currentPage(rows, page.key).media[slot]?.url ?? ORIGINAL_MEDIA[slot] : undefined;
  return <span className="gha-content-row__thumb">{src ? <MediaImg src={src} alt="" loading="lazy" /> : null}</span>;
}

/** Type words from the website, go straight to where they are edited. */
function FindText({ rows, query, onQuery }: { rows: ContentRow[]; query: string; onQuery: (query: string) => void }) {
  const { admin } = useAdminPath();
  const [locale, setLocale] = useState<ContentLocale>('en');
  const { found, total } = useMemo(() => searchTexts(rows, locale, query), [rows, locale, query]);
  const asking = query.trim().length > 1;
  return (
    <section className="gha-find" aria-label="Find a text">
      <div className="gha-find__bar">
        <label className="gha-find__box">
          <Search size={18} aria-hidden />
          <span className="gha-sr-only">Find a text on the website</span>
          <input type="search" value={query} placeholder="Find any text on the website" onChange={(event) => onQuery(event.target.value)} />
        </label>
        <Select
          className="gha-find__lang"
          aria-label="Language to search in"
          value={locale}
          options={CONTENT_LOCALES.map((code) => ({ value: code, label: LOCALE_LABEL[code] }))}
          onChange={(next) => setLocale(next)}
        />
      </div>
      <p className="gha-sr-only" role="status">
        {asking ? `${total} found` : ''}
      </p>
      {asking && !found.length ? (
        <p className="gha-find__none">
          Nothing found in {LOCALE_LABEL[locale]}. Try fewer words, or another language. Opportunities and notes are searched on their own pages.
        </p>
      ) : null}
      {found.length && asking ? (
        <ul className="gha-content-list">
          {found.map(({ page, section, field, value }) => (
            <li key={`${page.key}-${field.key}`}>
              <Link className="gha-content-row gha-find__hit" to={admin(fieldRoute(page, section, field.key, locale))}>
                <span className="gha-content-row__main">
                  <span className="gha-find__value">{value.split('|').join(' ') || 'Not filled in yet'}</span>
                  <span className="gha-content-row__text">
                    {page.title} › {section.title} › {field.label}
                  </span>
                </span>
                <ArrowRight size={16} aria-hidden className="gha-content-row__go" />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {asking && total > found.length ? <p className="gha-find__none">{total - found.length} more. Add a word to narrow it down.</p> : null}
    </section>
  );
}

export function ContentOverviewPage() {
  const { admin } = useAdminPath();
  const { states, error } = usePageStates();
  const notes = useNotesList();
  const rows = useContentRows();
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = 'Website pages · Green Hill Admin';
  }, []);

  const now = Date.now();
  const contentPages = PAGES.filter((page) => page.group === 'content');
  const noteCounts = useMemo(() => {
    const list = notes.data ?? [];
    return {
      published: list.filter((n) => n.status === 'published').length,
      drafts: list.filter((n) => n.status === 'draft').length,
    };
  }, [notes.data]);

  return (
    <div>
      <PageHead
        title="Website pages"
        lead="Choose a page to change its words and photographs. Visitors see nothing until you publish."
      />
      {error ? <ErrorState message={error.message} /> : null}
      {!states && !error ? <SkeletonRows rows={5} /> : null}
      {rows.data ? <FindText rows={rows.data} query={query} onQuery={setQuery} /> : null}
      {states && query.trim().length < 2 ? (
        <ul className="gha-content-list gha-content-list--cards" aria-label="Pages">
          {[...contentPages, ...PAGES.filter((p) => p.key === 'site')].map((page) => {
            const state = states[page.key];
            return (
              <li key={page.key}>
                <Link className="gha-content-row" to={admin(PAGE_ROUTE[page.key])}>
                  <PageThumb page={page} rows={rows.data ?? []} />
                  <span className="gha-content-row__main">
                    <span className="gha-content-row__title">{page.key === 'site' ? 'Menu & footer' : page.title}</span>
                    <span className="gha-content-row__text">{page.summary}</span>
                  </span>
                  <span className="gha-content-row__meta">
                    <PageStatusChip state={state} />
                    {state?.translations ? <span className="gha-soon">{state.translations} to translate</span> : null}
                    {state?.updatedAt ? <span className="gha-meta">Edited {timeAgo(state.updatedAt, now)}</span> : null}
                  </span>
                  <ArrowRight size={16} aria-hidden className="gha-content-row__go" />
                </Link>
              </li>
            );
          })}
          <li>
            <Link className="gha-content-row" to={admin('/notes')}>
              <span className="gha-content-row__thumb">
                <MediaImg src={notes.data?.find((note) => note.coverImage)?.coverImage ?? ORIGINAL_MEDIA['notes.journal.photo']} alt="" loading="lazy" />
              </span>
              <span className="gha-content-row__main">
                <span className="gha-content-row__title">Notes</span>
                <span className="gha-content-row__text">Field notes and articles on the Notes page.</span>
              </span>
              <span className="gha-content-row__meta">
                <span className="gha-meta">
                  {noteCounts.published} published, {noteCounts.drafts} {noteCounts.drafts === 1 ? 'draft' : 'drafts'}
                </span>
              </span>
              <ArrowRight size={16} aria-hidden className="gha-content-row__go" />
            </Link>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
