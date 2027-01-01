import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { GhIconPlace, GhIconPlot, GhIconVilla } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { LOMBOK_REGIONS } from '@/components/properties/opportunityMeta';
import { LAND_SIZES, SearchField, landRangeLabel } from '@/components/properties/SearchField';
import { useLanguage } from '@/contexts/LanguageContext';

/** Three questions that open the collection already filtered. */
export function HeroSearch() {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [region, setRegion] = useState('');
  const [type, setType] = useState('');
  const [size, setSize] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const [from, to] = size.split('-');
    if (region) params.set('country', region);
    if (type) params.set('cat', type);
    if (from) params.set('minS', from);
    if (to) params.set('maxS', to);
    const query = params.toString();
    navigate(`/${language}/properties${query ? `?${query}` : ''}`);
  };

  return (
    <form className="gh-search" role="search" aria-label={t('hero.search')} onSubmit={submit}>
      <div className="gh-search__fields">
        <SearchField
          icon={<GhIconPlace size={28} />}
          label={t('properties.archive.location')}
          any={t('properties.archive.allRegions')}
          options={LOMBOK_REGIONS.map((name) => ({ value: name, label: name }))}
          value={region}
          onChange={setRegion}
        />
        <SearchField
          icon={<GhIconVilla size={28} />}
          label={t('properties.memo.type')}
          any={t('properties.archive.any')}
          options={[
            { value: 'land', label: t('properties.archive.land') },
            { value: 'villa', label: t('properties.archive.villas') },
            { value: 'development', label: t('properties.archive.development') },
          ]}
          value={type}
          onChange={setType}
        />
        <SearchField
          icon={<GhIconPlot size={28} />}
          label={t('properties.memo.landSize')}
          any={t('properties.archive.any')}
          options={LAND_SIZES.map((range) => ({ value: range, label: landRangeLabel(range, language, t) }))}
          value={size}
          onChange={setSize}
        />
      </div>
      <PillButton>{t('hero.search')}</PillButton>
    </form>
  );
}
