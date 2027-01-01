import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { usePages } from '@/lib/usePages';
import { AdminPager } from '../ui/AdminPager';
import { ArrowRight, ChevronDown, Plus, Search } from '../ui/icons';
import { useOpportunities } from '../data/queries';
import {
  OPPORTUNITY_TYPES,
  formatArea,
  publicLocationLine,
  shortPrice,
  type Opportunity,
} from '../domain/opportunity';
import {
  DEFAULT_FILTERS,
  applyOpportunityFilters,
  areaOptions,
  filtersFromParams,
  filtersToParams,
  type OpportunityFilters,
} from '../domain/opportunityFilters';
import { OpportunityCard } from '../ui/OpportunityCard';
import { OpportunityActions } from '../opportunityActions';
import { useAdminPath } from '../paths';
import { formatDate, plural } from '../ui/format';
import { Select, type SelectOption } from '../ui/Select';
import {
  opensRow,
  EmptyState,
  ErrorState,
  FeaturedMark,
  PageHead,
  StatusBadge,
  Thumb,
  VisibilityBadge,
} from '../ui/primitives';

const VIEWS = ['all', 'available', 'reserved', 'sold', 'draft', 'archived'] as const;

const VIEW_TITLES: Record<string, string> = {
  all: 'All opportunities',
  draft: 'Drafts',
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
  archived: 'Archived',
};

const LAYOUT_KEY = 'gh-admin-opportunities';
type Layout = 'photos' | 'list';

function readLayout(): Layout {
  try {
    return localStorage.getItem(LAYOUT_KEY) === 'list' ? 'list' : 'photos';
  } catch {
    return 'photos';
  }
}

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

const VISIBILITY_OPTIONS: SelectOption<OpportunityFilters['visibility']>[] = [
  { value: 'all', label: 'Public & private' },
  { value: 'public', label: 'Public only' },
  { value: 'private', label: 'Private only' },
];
const SORT_OPTIONS: SelectOption<OpportunityFilters['sort']>[] = [
  { value: 'updated', label: 'Recently updated' },
  { value: 'title', label: 'Title, A to Z' },
  { value: 'landSize', label: 'Largest land first' },
  { value: 'status', label: 'Status' },
];

export function OpportunitiesPage() {
  const { admin } = useAdminPath();
  const [params, setParams] = useSearchParams();
  const filters = filtersFromParams(params);
  const query = useOpportunities();
  const [search, setSearch] = useState(filters.q);
  const debouncedSearch = useDebounced(search, 200);

  const update = (patch: Partial<OpportunityFilters>) => {
    setParams(filtersToParams({ ...filters, ...patch }), { replace: true });
  };

  useEffect(() => {
    if (debouncedSearch !== filters.q) update({ q: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Navigating from the sidebar resets the URL; keep the box in step with it.
  useEffect(() => {
    setSearch(filters.q);
  }, [filters.q]);

  useEffect(() => {
    document.title = `${VIEW_TITLES[filters.status]} · Green Hill Admin`;
  }, [filters.status]);

  const all = useMemo(() => query.data ?? [], [query.data]);
  const areas = useMemo(() => areaOptions(all), [all]);
  const rows = useMemo(() => applyOpportunityFilters(all, filters), [all, filters]);
  const pages = usePages(rows, { size: 12 });
  const top = useRef<HTMLDivElement>(null);
  const counts = useMemo(
    () => Object.fromEntries(VIEWS.map((view) => [view, applyOpportunityFilters(all, { ...DEFAULT_FILTERS, status: view }).length])),
    [all],
  );
  const [layout, setLayout] = useState<Layout>(readLayout);
  const chooseLayout = (next: Layout) => {
    setLayout(next);
    try {
      localStorage.setItem(LAYOUT_KEY, next);
    } catch {
      // A private window simply starts with photographs again.
    }
  };
  const [filtersOpen, setFiltersOpen] = useState(false);
  const chosen = [filters.visibility, filters.type, filters.area, filters.featured].filter((value) => value !== 'all').length;
  const refined =
    filters.q !== '' ||
    filters.visibility !== 'all' ||
    filters.type !== 'all' ||
    filters.area !== 'all' ||
    filters.featured !== 'all';

  const addButton = (
    <Link className="gha-btn gha-btn--primary" to={admin('/opportunities/new')}>
      <Plus size={18} aria-hidden />
      Add opportunity
    </Link>
  );

  return (
    <div className="gha-enter">
      <PageHead
        title="Opportunities"
        lead="Choose one to change its words, photographs, price or status."
        actions={addButton}
      />

      <div className="gha-tabs" role="group" aria-label="Show opportunities by status" ref={top}>
        {VIEWS.map((view) => (
          <button key={view} type="button" className="gha-tab" aria-pressed={filters.status === view} onClick={() => update({ status: view })}>
            {view === 'all' ? 'All' : VIEW_TITLES[view]}
            <span className="gha-tab__count">{query.isLoading ? '' : counts[view]}</span>
          </button>
        ))}
      </div>

      <div className="gha-toolbar gha-toolbar--opps" role="search" aria-label="Filter opportunities">
        <div className="gha-search">
          <Search size={17} aria-hidden />
          <label className="gha-sr-only" htmlFor="gha-opp-search">
            Search opportunities
          </label>
          <input
            id="gha-opp-search"
            className="gha-input"
            type="search"
            placeholder="Search title, reference or area"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button
          type="button"
          className="gha-btn gha-btn--secondary gha-filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="gha-opp-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          Filters{chosen ? ` (${chosen})` : ''}
          <ChevronDown size={16} aria-hidden />
        </button>

        <div className="gha-filters" id="gha-opp-filters" data-open={filtersOpen}>
        <label className="gha-sr-only" htmlFor="gha-f-vis">Visibility</label>
        <Select
          id="gha-f-vis"
          value={filters.visibility}
          options={VISIBILITY_OPTIONS}
          onChange={(visibility) => update({ visibility })}
        />

        <label className="gha-sr-only" htmlFor="gha-f-type">Type</label>
        <Select
          id="gha-f-type"
          value={filters.type}
          options={[{ value: 'all', label: 'All types' }, ...OPPORTUNITY_TYPES.map((type) => ({ value: type as string, label: type }))]}
          onChange={(type) => update({ type })}
        />

        {areas.length > 1 ? (
          <>
            <label className="gha-sr-only" htmlFor="gha-f-area">Area</label>
            <Select
              id="gha-f-area"
              value={filters.area}
              options={[{ value: 'all', label: 'All areas' }, ...areas.map((area) => ({ value: area, label: area }))]}
              onChange={(area) => update({ area })}
            />
          </>
        ) : null}

        <label className="gha-switch" style={{ minHeight: 44 }}>
          <input
            type="checkbox"
            checked={filters.featured === 'yes'}
            onChange={(event) => update({ featured: event.target.checked ? 'yes' : 'all' })}
          />
          <span className="gha-switch__track" aria-hidden />
          On the homepage
        </label>
        </div>
      </div>

      <div className="gha-count-row">
      <p className="gha-meta" role="status" aria-live="polite">
        {query.isLoading
          ? 'Loading opportunities…'
          : `${plural(rows.length, 'opportunity', 'opportunities')}${refined ? ' match your filters' : ''}`}
        {refined ? (
          <>
            {'. '}
            <button
              type="button"
              className="gha-link"
              style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', font: 'inherit' }}
              onClick={() => {
                setSearch('');
                setParams(filtersToParams({ ...DEFAULT_FILTERS, status: filters.status }), { replace: true });
              }}
            >
              Clear filters
            </button>
          </>
        ) : null}
      </p>
        <div className="gha-toolbar__end">
          <div className="gha-view" role="group" aria-label="Show as">
            {(['photos', 'list'] as const).map((value) => (
              <button key={value} type="button" aria-pressed={layout === value} onClick={() => chooseLayout(value)}>
                {value === 'photos' ? 'Photos' : 'List'}
              </button>
            ))}
          </div>
          <label className="gha-sr-only" htmlFor="gha-f-sort">Sort by</label>
          <Select id="gha-f-sort" value={filters.sort} options={SORT_OPTIONS} onChange={(sort) => update({ sort })} />
        </div>
      </div>

      {query.isError ? (
        <ErrorState message={(query.error as Error).message} onRetry={() => void query.refetch()} />
      ) : query.isLoading ? (
        <div className="gha-cards" aria-hidden>
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <span key={n} className="gha-skel gha-card--wait" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="gha-panel">
          {all.length === 0 ? (
            <EmptyState
              title="No opportunities yet"
              text="Start with the essentials: a title, the type, where it is and one photograph. Everything else can follow."
              action={addButton}
            />
          ) : refined ? (
            <EmptyState title="Nothing matches" text="Try a different search or clear the filters." compact />
          ) : (
            <EmptyState
              title={`No ${VIEW_TITLES[filters.status].toLowerCase()}`}
              text={
                filters.status === 'archived'
                  ? 'Archived opportunities will be kept here, out of sight but never lost.'
                  : 'Opportunities with this status will appear here.'
              }
              compact
            />
          )}
        </div>
      ) : layout === 'photos' ? (
        <div className="gha-cards">
          {pages.items.map((o) => (
            <OpportunityCard key={o.id} o={o} />
          ))}
        </div>
      ) : (
        <div className="gha-panel">
          <div className="gha-table-wrap">
            <table className="gha-table">
              <caption className="gha-sr-only">{VIEW_TITLES[filters.status]}</caption>
              <thead>
                <tr>
                  <th scope="col">Opportunity</th>
                  <th scope="col">Type</th>
                  <th scope="col" className="gha-table__num">Land</th>
                  <th scope="col">Price</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
                  <th scope="col"><span className="gha-sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {pages.items.map((o) => (
                  <OpportunityRow key={o.id} o={o} />
                ))}
              </tbody>
            </table>
          </div>

          <ul className="gha-list gha-rowcards">
            {pages.items.map((o) => (
              <li key={o.id}>
                <OpportunityCardRow o={o} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {query.data ? <AdminPager pages={pages} top={top} /> : null}
    </div>
  );
}

function OpportunityRow({ o }: { o: Opportunity }) {
  const { admin } = useAdminPath();
  const navigate = useNavigate();
  const href = admin(`/opportunities/${o.id}`);
  const place = publicLocationLine(o).split(',').map((part) => part.trim()).filter(Boolean).join(', ');
  return (
    <tr className="gha-table__open" onClick={(event) => opensRow(event) && navigate(href)}>
      <td style={{ maxWidth: 420 }}>
        <div className="gha-opp">
          <Thumb src={o.images[0] ?? ''} />
          <div style={{ minWidth: 0 }}>
            <span className="gha-opp__line">
              <Link className="gha-opp__title" to={href}>
                {o.title || 'Untitled opportunity'}
              </Link>
              {o.featured ? <FeaturedMark /> : null}
            </span>
            <span className="gha-opp__sub">
              {place || 'Location not set'}
              {o.reference ? <span className="gha-opp__ref">{o.reference}</span> : null}
            </span>
          </div>
        </div>
      </td>
      <td>
        <span className="gha-meta" style={{ color: 'var(--gha-ink)' }}>{o.type || '—'}</span>
      </td>
      <td className="gha-table__num">{formatArea(o.landSize) || <span className="gha-meta">—</span>}</td>
      <td style={{ whiteSpace: 'nowrap' }}>{shortPrice(o) || <span className="gha-meta">Not set</span>}</td>
      <td>
        <span className="gha-status-stack">
          <StatusBadge status={o.status} />
          {o.visibility === 'private' ? <VisibilityBadge visibility="private" teaser={o.privateTeaser} /> : null}
        </span>
      </td>
      <td className="gha-meta" style={{ whiteSpace: 'nowrap' }}>{formatDate(o.updatedAt)}</td>
      <td className="gha-table__actions">
        <Link className="gha-btn gha-btn--ghost gha-btn--sm" to={href} aria-label={`Edit ${o.title || 'untitled opportunity'}`}>
          Edit
          <ArrowRight size={15} aria-hidden />
        </Link>
        <OpportunityActions opportunity={o} compact />
      </td>
    </tr>
  );
}

function OpportunityCardRow({ o }: { o: Opportunity }) {
  const { admin } = useAdminPath();
  const place = publicLocationLine(o).split(',').map((part) => part.trim()).filter(Boolean).join(', ');
  return (
    <div className="gha-rowcard">
      <Thumb src={o.images[0] ?? ''} />
      <div style={{ minWidth: 0 }}>
        <Link className="gha-opp__title" to={admin(`/opportunities/${o.id}`)} style={{ whiteSpace: 'normal' }}>
          {o.title || 'Untitled opportunity'}
        </Link>
        <span className="gha-opp__sub" style={{ whiteSpace: 'normal' }}>
          {[place || 'Location not set', formatArea(o.landSize)].filter(Boolean).join(', ')}
        </span>
        {shortPrice(o) ? <span className="gha-rowcard__price">{shortPrice(o)}</span> : null}
        <div className="gha-rowcard__meta">
          <StatusBadge status={o.status} />
          {o.visibility === 'private' ? <VisibilityBadge visibility="private" teaser={o.privateTeaser} /> : null}
          {o.featured ? <FeaturedMark /> : null}
        </div>
      </div>
      <OpportunityActions opportunity={o} />
    </div>
  );
}
