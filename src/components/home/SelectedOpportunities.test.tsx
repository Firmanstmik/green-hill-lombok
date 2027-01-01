import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const live = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], loaded: true, failed: false, retry: vi.fn() }));
vi.mock('@/lib/usePublicOpportunities', () => ({ usePublicOpportunities: () => live }));
vi.mock('@/lib/supabase', () => ({ isSupabaseConfigured: true, supabase: {}, supabasePublic: {} }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: 'en', t: (key: string) => key }) }));
vi.mock('@/contexts/CurrencyContext', () => ({ useCurrency: () => ({ currency: 'IDR', exchangeRates: { IDR: 1, USD: 1, GBP: 1, EUR: 1 } }) }));
vi.mock('@/content/hooks', () => ({ useContentText: () => '' }));

import { SelectedOpportunities } from './SelectedOpportunities';

const row = (id: string, extra = {}) => ({ id, title: `Place ${id}`, address: 'Are Guling', status: 'available', type: 'land', featured: true, ...extra });
const open = () => render(<MemoryRouter><SelectedOpportunities /></MemoryRouter>);

describe('SelectedOpportunities', () => {
  beforeEach(() => {
    live.rows = [];
    live.failed = false;
    live.retry.mockClear();
  });

  it('links every chosen place to its own page and shows the price as set', () => {
    live.rows = [row('a', { price_amount: 3200000000, price_currency: 'IDR' }), row('b'), row('c')];
    open();
    expect(screen.getByRole('link', { name: /viewOpportunity\s*: Place a/ })).toHaveAttribute('href', '/en/property/a');
    expect(screen.getByRole('link', { name: /viewOpportunity\s*: Place c/ })).toHaveAttribute('href', '/en/property/c');
    expect(screen.getByText(/3,200,000,000/)).toBeInTheDocument();
    expect(screen.getAllByText('selected.priceOnRequest')).toHaveLength(2);
  });

  it('offers another try when the collection could not be read', () => {
    live.failed = true;
    open();
    fireEvent.click(screen.getByRole('button', { name: 'properties.archive.retry' }));
    expect(live.retry).toHaveBeenCalled();
  });
});
