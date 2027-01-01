import { beforeAll, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { PAGES } from '@/content/schema';
import About from '@/pages/About';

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

function open(lang: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[`/${lang}/about`]}>
        <LanguageProvider>
          <CurrencyProvider>
            <About />
          </CurrencyProvider>
        </LanguageProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('About Reece', () => {
  it.each(['en', 'id', 'nl', 'es'])('is complete in %s, with no missing words', (lang) => {
    const { container } = open(lang);
    expect(container.querySelector('h1')).toHaveAttribute('aria-label', 'Reece Green');
    expect(container.querySelector('.gh-ab-hero__say p')?.textContent).toMatch(/Reece/);
    expect(container.querySelector('#gh-ab-quote')?.textContent?.trim().split(/\s+/).length).toBe(container.querySelectorAll('#gh-ab-quote .gh-ab-word').length);
    expect(container.querySelector('.gh-ab-voice')?.textContent?.trim()).toMatch(/^“.+\.”$/);
    expect(container.querySelectorAll('.gh-ab-chapters > li')).toHaveLength(3);
    expect(container.querySelectorAll('.gh-ab-card')).toHaveLength(4);
    expect(container.querySelectorAll('.gh-ab-ties li a[href*="wa.me"]')).toHaveLength(4);
    expect(container.textContent).not.toMatch(/about\.page|reeceScenes|\||~|\*/);
    expect([...container.querySelectorAll('main img')].map((i) => i.getAttribute('alt')).join()).not.toMatch(/about\.page/);
    expect(container.querySelector('.gh-reece--plant canvas')?.getAttribute('aria-label')).not.toMatch(/reeceScenes/);
  });

  it('points every part of the admin at something on the page', () => {
    const { container } = open('en');
    const parts = PAGES.find((p) => p.key === 'about')!.sections.filter((s) => s.anchor);
    expect(parts).toHaveLength(6);
    for (const part of parts) expect(container.querySelector(part.anchor!), part.anchor).not.toBeNull();
  });
});
