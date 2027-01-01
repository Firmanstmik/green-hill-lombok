import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { Navbar } from './Navbar';

function renderNav(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <CurrencyProvider>
          <Navbar />
        </CurrencyProvider>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  localStorage.clear();
  vi.useRealTimers();
});

describe('navbar: Why Lombok', () => {
  it('opens onto the three reading pages and closes on Escape', async () => {
    renderNav('/en/about');
    const trigger = await screen.findByRole('button', { name: 'Why Lombok' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(trigger);
    const panel = await screen.findByRole('dialog', { name: 'Why Lombok' });
    expect(within(panel).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/en/why-lombok',
      '/en/buying-in-lombok',
      '/en/intelligence',
    ]);
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
  });

  it('marks the group and the page inside it as current', async () => {
    renderNav('/en/buying-in-lombok');
    const trigger = await screen.findByRole('button', { name: 'Why Lombok' });
    expect(trigger).toHaveClass('is-active');
    fireEvent.click(trigger);
    const panel = await screen.findByRole('dialog', { name: 'Why Lombok' });
    expect(within(panel).getByRole('link', { current: 'page' })).toHaveAttribute('href', '/en/buying-in-lombok');
  });

  it('lists every page in the phone menu', async () => {
    renderNav('/en');
    fireEvent.click(await screen.findByRole('button', { name: 'Toggle menu' }));
    const menu = await screen.findByRole('dialog', { name: 'Menu' });
    const nav = within(menu).getByRole('navigation');
    expect(within(nav).getAllByRole('link')).toHaveLength(6);
  });
});

describe('navbar: language and currency', () => {
  it('shows the choice at once, then changes the page', async () => {
    renderNav('/en/about');
    fireEvent.click(await screen.findByRole('button', { name: 'Language & Currency' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Nederlands' }));
    expect(screen.getByRole('button', { name: 'Nederlands' })).toHaveAttribute('aria-current', 'true');
    expect(await screen.findAllByRole('link', { name: 'Praat met Reece' })).not.toHaveLength(0);
  });

  it('changes currency and stays open', async () => {
    renderNav('/en/about');
    fireEvent.click(await screen.findByRole('button', { name: 'Language & Currency' }));
    await act(async () => {
      fireEvent.click(await screen.findByRole('button', { name: 'IDR' }));
    });
    expect(screen.getByRole('button', { name: 'IDR' })).toHaveAttribute('aria-current', 'true');
  });
});
