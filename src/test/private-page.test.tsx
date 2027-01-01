import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { PAGES } from '@/content/schema';
import type { TeaserRow } from '@/lib/privateTeasers';
import Private from '@/pages/Private';

let teasers: TeaserRow[] = [];
vi.mock('@/lib/privateTeasers', () => ({ fetchPrivateTeasers: async () => teasers }));
beforeAll(() => {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
});
afterEach(() => {
  teasers = [];
});

function open(lang = 'en') {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[`/${lang}/private`]}>
        <LanguageProvider>
          <CurrencyProvider>
            <Private />
          </CurrencyProvider>
        </LanguageProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Green Hill Private', () => {
  it.each(['en', 'id', 'nl', 'es'])('is complete in %s, with no missing words', (lang) => {
    const { container } = open(lang);
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(container.querySelectorAll('.gh-pv-tile')).toHaveLength(4);
    expect(container.querySelectorAll('.gh-pv-steps > li')).toHaveLength(4);
    expect(container.textContent).not.toMatch(/private\.page|reeceScenes|\|/);
    expect(container.querySelector('.gh-reece--gate canvas')?.getAttribute('aria-label')).not.toMatch(/reeceScenes/);
    expect(document.head.querySelectorAll('link[hreflang]')).toHaveLength(5);
  });

  it('fills in the interest when someone starts from hospitality', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Reece: Hospitality' }));
    expect(screen.getByRole('checkbox', { name: 'Hospitality' })).toHaveAttribute('aria-checked', 'true');
  });

  it('shows teasers by name, linked to their own page, and nothing when there are none', async () => {
    const empty = open();
    await waitFor(() => expect(empty.container.querySelector('.gh-pv-teasers')).toBeNull());
    empty.unmount();
    teasers = [{ id: '1', listing_code: 'GH-LOM-001', title: 'Ridge holding', visibility: 'private', private_teaser: true, type: 'land', status: 'available', address: 'South Lombok' }];
    open();
    expect((await screen.findByText('Ridge holding')).closest('a')).toHaveAttribute('href', '/en/private/GH-LOM-001');
  });

  it('offers every word and photograph it shows in the admin', () => {
    const page = PAGES.find((p) => p.key === 'private')!;
    const slots = page.sections.flatMap((s) => (s.media ?? []).map((m) => m.slot));
    expect(slots).toEqual(expect.arrayContaining(['private.hero', 'private.investors', 'private.developers', 'private.hospitality', 'private.groups', 'private.why']));
  });
});
