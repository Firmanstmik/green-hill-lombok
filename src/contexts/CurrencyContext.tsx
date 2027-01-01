import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';

export type SupportedCurrency = 'USD' | 'EUR' | 'IDR' | 'GBP';

export interface ExchangeRates {
  [key: string]: number;
}

/** Today's rates, for the admin. Visitors always see the price as it was entered. */
export interface CurrencyContextType {
  exchangeRates: ExchangeRates;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const EXCHANGE_RATES_KEY = 'greenhill_exchange_rates';
const EXCHANGE_RATES_TIMESTAMP_KEY = 'greenhill_exchange_rates_timestamp';
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

// Fetch exchange rates from exchangerate.host (EUR base)
async function fetchExchangeRates(): Promise<ExchangeRates> {
  const apis = [
    'https://api.exchangerate.host/latest?base=EUR&symbols=USD,EUR,IDR,GBP',
    'https://api.exchangerate-api.com/v4/latest/EUR',
    'https://open.er-api.com/v6/latest/EUR',
  ];

  for (const url of apis) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'Accept': 'application/json' }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      let rates: ExchangeRates;

      // Handle different API response formats
      if (data.rates) {
        rates = {
          EUR: 1,
          USD: data.rates.USD || 1,
          IDR: data.rates.IDR || 1,
          GBP: data.rates.GBP || 1,
        };
      } else {
        throw new Error('Invalid response format');
      }

      return rates;
    } catch (error) {
      console.error(`❌ Failed to fetch from ${url}:`, error instanceof Error ? error.message : error);
      // Continue to next API
    }
  }

  // All APIs failed — return safe 1:1 fallback so the app keeps working
  console.error('❌ All exchange rate APIs failed');
  return { EUR: 1, USD: 1, IDR: 1, GBP: 1 };
}

// Get cached exchange rates or fetch new ones
async function getExchangeRates(): Promise<ExchangeRates> {
  const now = Date.now();
  const cachedTimestamp = localStorage.getItem(EXCHANGE_RATES_TIMESTAMP_KEY);
  const cachedRates = localStorage.getItem(EXCHANGE_RATES_KEY);

  // Check if cache is still valid (< 24 hours)
  if (cachedTimestamp && cachedRates) {
    const cacheAge = now - parseInt(cachedTimestamp, 10);
    if (cacheAge < CACHE_DURATION_MS) {
      return JSON.parse(cachedRates);
    }
  }

  // Fetch new rates
  const newRates = await fetchExchangeRates();

  if (newRates) {
    // Cache with timestamp
    localStorage.setItem(EXCHANGE_RATES_KEY, JSON.stringify(newRates));
    localStorage.setItem(EXCHANGE_RATES_TIMESTAMP_KEY, now.toString());
    return newRates;
  }

  // Fallback to cached rates if fetch fails
  if (cachedRates) {
    console.warn('⚠️ Using cached exchange rates (API failed):', JSON.parse(cachedRates));
    return JSON.parse(cachedRates);
  }

  // Fallback to 1:1 if no cache available
  console.error('❌ Exchange rates unavailable, using 1:1 fallback');
  return { USD: 1, EUR: 1, IDR: 1, GBP: 1 };
}

interface CurrencyProviderProps {
  children: ReactNode;
}

export function CurrencyProvider({ children }: CurrencyProviderProps) {
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({
    USD: 1,
    EUR: 1,
    IDR: 1,
    GBP: 1,
  });

  useEffect(() => {
    let live = true;
    getExchangeRates()
      .then((rates) => live && setExchangeRates(rates))
      .catch((error) => console.error('Exchange rates unavailable:', error));
    return () => {
      live = false;
    };
  }, []);

  const value = useMemo<CurrencyContextType>(() => ({ exchangeRates }), [exchangeRates]);

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextType {
  const context = useContext(CurrencyContext);

  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }

  return context;
}
