import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import Enquire from '@/pages/Enquire';

vi.mock('@/lib/supabase', async (original) => ({ ...(await original<object>()), isSupabaseConfigured: false }));
vi.mock('@/lib/privateTeasers', () => ({
  fetchPrivateTeaser: async () => ({ id: 'p1', listing_code: 'GH-LOM-009', title: 'Ridge holding', type: 'land', private_teaser: true }),
}));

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

function open(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <LanguageProvider>
          <CurrencyProvider>
            <Enquire />
          </CurrencyProvider>
        </LanguageProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Talk to Reece', () => {
  it.each(['en', 'id', 'nl', 'es'])('is complete in %s, with no missing words', (lang) => {
    const { container } = open(`/${lang}/enquire`);
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(container.querySelectorAll('.gh-form__part')).toHaveLength(2);
    expect(container.querySelector('.gh-en__view canvas')).not.toBeNull();
    expect(container.textContent).not.toMatch(/enquiry\.(page|form)|reeceScenes/);
  });

  it('shows the opportunity in place of the view', async () => {
    const { container } = open('/en/enquire?opportunity=gh-1');
    expect(await screen.findByRole('heading', { level: 1, name: /South Lombok Coastal Land/ })).toBeTruthy();
    expect(container.querySelector('.gh-en__brief img')).not.toBeNull();
    expect(container.querySelector('.gh-en__view')).toBeNull();
  });

  it('asks the private questions for a private teaser', async () => {
    open('/en/enquire?private=GH-LOM-009');
    expect(await screen.findByRole('heading', { level: 1, name: /Ridge holding/ })).toBeTruthy();
    expect(screen.getByLabelText('Capital available')).toBeTruthy();
  });
});
