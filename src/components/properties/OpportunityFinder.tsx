import { useState, type FormEvent, type ReactNode } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { GhIconBed, GhIconEstate, GhIconHills, GhIconPlace, GhIconPlot, GhIconSeal, GhIconVilla } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { GlassPopover } from '@/components/layout/GlassPopover';
import { useLanguage } from '@/contexts/LanguageContext';
import type { UseFiltersReturn } from '@/hooks/useFilters';
import type { FilterState } from '@/types/filters';
import { LOMBOK_REGIONS, type OpportunityLens } from './opportunityMeta';
import { LAND_SIZES, SearchField, landRangeLabel } from './SearchField';

type Props = { filters: FilterState; setFilter: UseFiltersReturn['setFilter'] };

/** The search inside the photograph. Every answer applies at once; the button goes to the result. */
export function OpportunitySearch({ filters, setFilter, count, onFind }: Props & { count: number | null; onFind: () => void }) {
  const { language, t } = useLanguage();
  const range = filters.minSize || filters.maxSize ? `${filters.minSize}-${filters.maxSize}` : '';
  // Exact limits typed under Filters are shown here too.
  const sizes = range && !LAND_SIZES.includes(range) ? [range, ...LAND_SIZES] : LAND_SIZES;

  return (
    <form
      className="gh-search gh-find"
      role="search"
      aria-label={t('hero.search')}
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onFind();
      }}
    >
      <p className="gh-find__count" role="status">
        {count === null ? '' : `${count} ${t(count === 1 ? 'properties.archive.opportunity' : 'properties.archive.opportunities')}`}
      </p>
      <div className="gh-search__fields">
        <SearchField
          icon={<GhIconPlace size={28} />}
          label={t('properties.archive.location')}
          any={t('properties.archive.allRegions')}
          options={LOMBOK_REGIONS.map((name) => ({ value: name, label: name }))}
          value={filters.country}
          onChange={(value) => setFilter('country', value)}
        />
        <SearchField
          icon={<GhIconPlot size={28} />}
          label={t('properties.memo.landSize')}
          any={t('properties.archive.any')}
          options={sizes.map((value) => ({ value, label: landRangeLabel(value, language, t) }))}
          value={range}
          onChange={(value) => {
            const [from = '', to = ''] = value.split('-');
            setFilter('minSize', from);
            setFilter('maxSize', to);
          }}
        />
        <SearchField
          icon={<GhIconBed size={28} />}
          label={t('properties.archive.bedrooms')}
          any={t('properties.archive.any')}
          options={['1', '2', '3', '4'].map((value) => ({ value, label: `${value}+` }))}
          value={filters.bedrooms === 'any' ? '' : filters.bedrooms}
          onChange={(value) => setFilter('bedrooms', (value || 'any') as FilterState['bedrooms'])}
        />
      </div>
      <PillButton>{t('hero.search')}</PillButton>
    </form>
  );
}

const KINDS: Record<OpportunityLens, { label: string; icon: ReactNode }> = {
  all: { label: 'properties.archive.all', icon: <GhIconHills size={32} /> },
  land: { label: 'properties.archive.land', icon: <GhIconPlot size={32} /> },
  villa: { label: 'properties.archive.villas', icon: <GhIconVilla size={32} /> },
  development: { label: 'properties.archive.development', icon: <GhIconEstate size={32} /> },
  private: { label: 'properties.archive.private', icon: <GhIconSeal size={32} /> },
};

/** The kinds of opportunity, and the finer filters at the end of the line. */
export function OpportunityKinds({
  filters,
  setFilter,
  kinds,
  kind,
  onKind,
}: Props & { kinds: OpportunityLens[]; kind: OpportunityLens; onKind: (kind: OpportunityLens) => void }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const active = Number(Boolean(filters.location)) + Number(Boolean(filters.minSize || filters.maxSize));
  const digits = (value: string) => value.replace(/[^\d.]/g, '');

  return (
    <div className="gh-kinds">
      <ul className="gh-kinds__list">
        {(['all', ...kinds] as OpportunityLens[]).map((id) => (
          <li key={id}>
            <button type="button" aria-pressed={kind === id} onClick={(e) => {
                // The chosen kind comes fully into view when the line is longer than the screen.
                const item = e.currentTarget.parentElement;
                const list = item?.parentElement;
                if (item && list) list.scrollTo?.({ left: item.offsetLeft - list.offsetLeft - (list.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' });
                onKind(id);
              }}>
              {KINDS[id].icon}
              {id === 'all' ? (
                <>
                  <span className="gh-kinds__long">{t(KINDS.all.label)}</span>
                  <span className="gh-kinds__short">{t('properties.archive.allShort')}</span>
                </>
              ) : (
                <span>{t(KINDS[id].label)}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <div className="gh-kinds__end">
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger className="gh-kinds__filters" aria-label={active ? `${t('properties.archive.filters')} (${active})` : undefined}>
            <svg viewBox="0 0 20 20" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
              <path d="M2.500 6.500h7M14.500 6.500h3M2.500 13.500h3M10.500 13.500h7" />
              <circle cx="12" cy="6.500" r="2.300" />
              <circle cx="8" cy="13.500" r="2.300" />
            </svg>
            <span>{t('properties.archive.filters')}</span>
            {active ? <b>{active}</b> : null}
          </Popover.Trigger>
          <GlassPopover open={open} className="gh-kinds__panel" align="end" sideOffset={12} aria-label={t('properties.archive.filters')}>
            <label>
              <span>{t('properties.archive.keyword')}</span>
              <input type="search" value={filters.location} onChange={(e) => setFilter('location', e.target.value)} />
            </label>
            <div className="gh-kinds__pair">
              <label>
                <span>{t('properties.archive.sizeMin')}</span>
                <input inputMode="numeric" value={filters.minSize} onChange={(e) => setFilter('minSize', digits(e.target.value))} />
              </label>
              <label>
                <span>{t('properties.archive.sizeMax')}</span>
                <input inputMode="numeric" value={filters.maxSize} onChange={(e) => setFilter('maxSize', digits(e.target.value))} />
              </label>
            </div>
          </GlassPopover>
        </Popover.Root>
      </div>
    </div>
  );
}
