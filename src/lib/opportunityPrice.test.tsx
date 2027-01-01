import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (key: string) => (key.endsWith('priceRange') ? '{from} to {to}' : 'From {price}') }),
}));

const { useOpportunityPrice } = await import('./opportunityPrice');
const record = { price_amount: 1000000000, price_currency: 'IDR', price_on_request: false };
const priceOf = (value: object) => renderHook(() => useOpportunityPrice(value)).result.current;

describe('public prices', () => {
  it('shows the price exactly as it was entered', () => {
    expect(priceOf(record)).toMatch(/^IDR\s1,000,000,000$/);
    expect(priceOf({ ...record, price_amount: 250000, price_currency: 'USD' })).toBe('$250,000');
  });

  it('ignores a currency an earlier visit had chosen', () => {
    localStorage.setItem('greenhill_currency_preference', 'USD');
    expect(priceOf(record)).toMatch(/1,000,000,000/);
    localStorage.clear();
  });

  it('keeps "from" and a range in the same currency', () => {
    expect(priceOf({ ...record, price_display: 'from' })).toMatch(/^From IDR\s1,000,000,000$/);
    expect(priceOf({ ...record, price_display: 'range', price_amount_max: 2000000000 })).toMatch(/^IDR\s1,000,000,000 to IDR\s2,000,000,000$/);
  });

  it('treats price on request as no price', () => {
    expect(priceOf({ price_on_request: true })).toBeNull();
  });
});
