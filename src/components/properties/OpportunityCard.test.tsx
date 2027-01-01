import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import type { Property } from '@/data/mockData';
import { OpportunityCard } from './OpportunityCard';

beforeAll(() => {
  // jsdom has no IntersectionObserver; the card's reveal uses it.
  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  vi.stubGlobal('IntersectionObserver', NoopObserver);
});

const base = {
  id: 'a',
  title: 'Coastal land',
  address: 'Are Guling, South Lombok',
  price: 0,
  priceType: 'sale',
  sqft: 9200,
  status: 'sale',
  featured: true,
  type: 'land',
  images: [],
} as unknown as Property;

function renderCard(props: Partial<Parameters<typeof OpportunityCard>[0]> & { property: Property }) {
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <CurrencyProvider>
          <OpportunityCard index={0} {...props} />
        </CurrencyProvider>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('OpportunityCard', () => {
  it('gives the featured opportunity editorial room: wider card and its summary', () => {
    const property = { ...base, summary: 'A quiet coastal plot we walked in person.' } as Property;
    const { container } = renderCard({ property, feature: true });
    expect(container.querySelector('article')).toHaveClass('is-featured');
    expect(screen.getByText('A quiet coastal plot we walked in person.')).toBeInTheDocument();
  });

  it('is one editorial plate: a single link to the opportunity, no share, favourite or briefing controls', () => {
    const property = { ...base, slug: 'coastal-land', summary: 'A quiet coastal plot we walked in person.' } as Property;
    const { container } = renderCard({ property });
    expect(container.querySelector('article')).not.toHaveClass('is-featured');
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/en/property/coastal-land');
    expect(screen.getByRole('heading', { name: 'Coastal land' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    // The summary belongs to the opportunity page and the featured lead, not every plate.
    expect(screen.queryByText('A quiet coastal plot we walked in person.')).toBeNull();
  });

  it('reads the place from the address and keeps the sample label honest', () => {
    const property = { ...base, listing_code: 'DEMO-009' } as unknown as Property;
    renderCard({ property });
    expect(screen.getByText('Are Guling · South Lombok')).toBeInTheDocument();
    expect(screen.getByText(/sample opportunity/i)).toBeInTheDocument();
  });

  it('leads with the price exactly as Green Hill set it', () => {
    const property = { ...base, price_amount: 150000000, price_currency: 'IDR', price_display: 'from' } as unknown as Property;
    renderCard({ property });
    expect(screen.getByText(/IDR\s?150,000,000/)).toBeInTheDocument();
  });

  it('shows Price on request rather than 0 when no price is set', () => {
    renderCard({ property: base });
    expect(screen.getByText(/price on request/i)).toBeInTheDocument();
    expect(screen.queryByText(/\b0\b/)).toBeNull();
  });
});
