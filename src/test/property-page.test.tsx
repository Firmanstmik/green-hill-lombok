import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import PropertyDetail from '@/pages/PropertyDetail';

/** The sample collection: a test never reads the live database. */
vi.mock('@/lib/supabase', async (original) => ({ ...(await original<object>()), isSupabaseConfigured: false }));
vi.mock('@/lib/privateTeasers', () => ({
  fetchPrivateTeaser: vi.fn(async () => ({
    id: 'p1',
    title: 'Quiet Ridge',
    address: 'South Lombok',
    type: 'Land',
    listing_code: 'GH-PRV-1',
    why_green_hill: 'Open views to the sea.',
    images: ['/one.webp', '/two.webp'],
  })),
}));

function open(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <LanguageProvider>
          <CurrencyProvider>
            <Routes>
              <Route path="/:lang/property/:id" element={<PropertyDetail />} />
              <Route path="/:lang/private/:id" element={<PropertyDetail teaser />} />
            </Routes>
          </CurrencyProvider>
        </LanguageProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
const hrefs = (root: HTMLElement) => [...root.querySelectorAll('.gh-pr-card__actions a')].map((a) => a.getAttribute('href') ?? '');

describe('an opportunity on its own page', () => {
  beforeAll(() => {
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } });
  });
  afterEach(cleanup);

  it.each(['en', 'id', 'nl', 'es'])('is complete in %s', async (lang) => {
    const { container } = open(`/${lang}/property/gh-2`);
    await waitFor(() => expect(container.querySelector('h1')?.textContent).toMatch(/Private Villa Opportunity/));
    expect(container.querySelector('main')?.textContent).not.toMatch(/properties\.|navigation\.|\{\w+\}/);
    expect(hrefs(container)).toContain(`/${lang}/enquire?opportunity=gh-2`);
  });

  it('shows a private one by what was disclosed, and leads with the memorandum', async () => {
    const { container } = open('/en/private/GH-PRV-1');
    await waitFor(() => expect(container.querySelector('h1')?.textContent).toMatch(/Quiet Ridge/));
    expect(hrefs(container)[0]).toBe('/en/enquire?private=GH-PRV-1');
    expect(container.querySelector('.gh-pr-share')).toBeNull();
    expect(container.querySelector('.gh-pr-others')).toBeNull();
  });

  it('opens a photograph, moves to the next and closes', async () => {
    const { container } = open('/en/private/GH-PRV-1');
    await waitFor(() => expect(container.querySelectorAll('.gh-pr-shot')).toHaveLength(2));
    fireEvent.click(container.querySelector('.gh-pr-shot')!);
    const shown = () => screen.getByRole('dialog').querySelector('img')?.getAttribute('src');
    expect(shown()).toBe('/one.webp');
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(shown()).toBe('/two.webp');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
