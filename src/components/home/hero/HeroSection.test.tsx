import { describe, it, expect, beforeAll, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { HeroSection } from '../HeroSection';
import { HERO_SLIDES } from './heroData';

beforeAll(() => {
  // jsdom ships no IntersectionObserver; the hero pauses autoplay through it.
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

function renderHero(path = '/en') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <CurrencyProvider>
          <HeroSection />
        </CurrencyProvider>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('hero: structure', () => {
  it('has one h1 that reads as a sentence, and the offer beside it', async () => {
    renderHero();
    const headings = await screen.findAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Not the most listings. The right ones.');
    expect(screen.getByText(/Land, villas and private development in South Lombok/)).toBeInTheDocument();
  });

  it('leads to the collection in the visitor’s language', async () => {
    renderHero();
    expect(await screen.findByRole('link', { name: 'Explore Opportunities' })).toHaveAttribute('href', '/en/properties');
  });

  it('shows Reece’s own line with a direct way to reach Reece', async () => {
    renderHero();
    const aside = await screen.findByRole('complementary');
    expect(within(aside).getByText(/personally visit/i)).toBeInTheDocument();
    expect(within(aside).getByRole('link', { name: 'Speak with Reece' })).toBeInTheDocument();
  });
});

describe('hero: chapters', () => {
  it('marks the current chapter with aria-current rather than the tab pattern', async () => {
    renderHero();
    const nav = await screen.findByRole('navigation', { name: /hero chapters/i });
    const buttons = within(nav).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(HERO_SLIDES.map((s) => s.title));
    expect(buttons.filter((b) => b.getAttribute('aria-current') === 'true')).toEqual([buttons[0]]);
    expect(within(nav).queryAllByRole('tab')).toHaveLength(0);
  });

  it('translates the shipped chapter names', async () => {
    renderHero('/id');
    expect(await screen.findByRole('button', { name: 'Tanah' })).toBeInTheDocument();
  });

  it('changes photograph and chapter together, keeping the old photograph underneath', async () => {
    const { container } = renderHero();
    const nav = await screen.findByRole('navigation', { name: /hero chapters/i });
    // jsdom never loads images; the switch still happens (bounded wait).
    within(nav).getAllByRole('button')[2].click();
    await vi.waitFor(
      () => expect(within(nav).getAllByRole('button')[2]).toHaveAttribute('aria-current', 'true'),
      { timeout: 2500 },
    );
    expect(container.querySelector('.gh-hero__plate.is-active img')).toHaveAttribute('src', HERO_SLIDES[2].src);
    expect(container.querySelector('.gh-hero__plate:not(.is-active) img')).toHaveAttribute('src', HERO_SLIDES[0].src);
  });
});

describe('hero: image delivery', () => {
  it('prioritises the first photograph, describes it and reserves its box', async () => {
    const { container } = renderHero();
    await screen.findByRole('heading', { level: 1 });
    const img = container.querySelector('img.gh-hero-img') as HTMLImageElement;
    expect(img).toHaveAttribute('src', HERO_SLIDES[0].src);
    expect(img.alt.length).toBeGreaterThan(30);
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('fetchpriority', 'high');
    expect(img).toHaveAttribute('width');
    expect(img).toHaveAttribute('height');
    expect(img.style.getPropertyValue('--gh-focus-desktop')).toBe(HERO_SLIDES[0].focus.desktop);
    expect(img.style.getPropertyValue('--gh-focus-mobile')).toBe(HERO_SLIDES[0].focus.mobile);
  });

  it('fetches the next photograph only after the page has opened, and never the third', async () => {
    const asked: string[] = [];
    class FakeImage {
      onload: (() => void) | null = null;
      decoding = '';
      set src(url: string) {
        asked.push(url);
        queueMicrotask(() => this.onload?.());
      }
    }
    const realImage = window.Image;
    window.Image = FakeImage as unknown as typeof Image;
    renderHero();
    await screen.findByRole('heading', { level: 1 });
    await new Promise((r) => setTimeout(r, 300));
    const photos = () => asked.filter((src) => HERO_SLIDES.some((s) => s.src === src));
    expect(photos()).toEqual([HERO_SLIDES[0].src]);
    await waitFor(() => expect(photos()).toEqual([HERO_SLIDES[0].src, HERO_SLIDES[1].src]), { timeout: 4000 });
    window.Image = realImage;
  });

  it('has an upright version of every photograph for phones', () => {
    expect(new Set(HERO_SLIDES.map((s) => s.phone)).size).toBe(3);
  });

  it('ships three distinct photographs', () => {
    expect(new Set(HERO_SLIDES.map((s) => s.src)).size).toBe(3);
  });
});

describe('hero: Speak with Reece', () => {
  it('opens WhatsApp with the English note and leaves the enquiry page to the navbar', async () => {
    renderHero();
    const link = await screen.findByRole('link', { name: 'Speak with Reece' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    const href = link.getAttribute('href') ?? '';
    expect(href.startsWith('https://wa.me/')).toBe(true);
    expect(decodeURIComponent(href)).toContain(
      "Hi Reece, I'd like to learn more about Green Hill and the property opportunities in South Lombok.",
    );
    expect(href).not.toContain('/enquire');
  });

  it('uses the Indonesian note on the Indonesian homepage', async () => {
    renderHero('/id');
    const link = await screen.findByRole('link', { name: 'Berbicara dengan Reece' });
    expect(decodeURIComponent(link.getAttribute('href') ?? '')).toContain(
      'Halo Reece, saya ingin mengetahui lebih lanjut tentang Green Hill dan peluang properti di South Lombok.',
    );
  });
});

describe('hero: search', () => {
  it('speaks the visitor’s language', async () => {
    renderHero('/id');
    expect(await screen.findByRole('button', { name: 'Cari properti' })).toBeInTheDocument();
  });

  const Where = () => <output>{useLocation().pathname + useLocation().search}</output>;

  it('opens the collection with the visitor’s answers already applied', async () => {
    render(
      <MemoryRouter initialEntries={['/en']}>
        <LanguageProvider>
          <CurrencyProvider>
            <HeroSection />
            <Where />
          </CurrencyProvider>
        </LanguageProvider>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Location: All locations' }));
    fireEvent.click(await screen.findByRole('button', { name: 'South Lombok' }));
    fireEvent.click(screen.getByRole('button', { name: 'Type: Any' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Villas', current: false }));
    fireEvent.click(screen.getByRole('button', { name: 'Land size: Any' }));
    fireEvent.click(await screen.findByRole('button', { name: '1,000 to 5,000 m²' }));
    fireEvent.click(screen.getByRole('button', { name: 'Find a place' }));
    expect(screen.getByRole('status')).toHaveTextContent('/en/properties?country=South+Lombok&cat=villa&minS=1000&maxS=5000');
  });
});
