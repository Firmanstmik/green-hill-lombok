import en from './translations/en.json';

export type SupportedLanguage = 'en' | 'id' | 'nl' | 'es';
type Words = Record<string, unknown>;

/** English is always there (it also fills any gap); the others arrive when somebody reads them. */
const ready: Partial<Record<SupportedLanguage, Words>> = { en };

const FILES: Record<Exclude<SupportedLanguage, 'en'>, () => Promise<{ default: Words }>> = {
  id: () => import('./translations/id.ts'),
  nl: () => import('./translations/nl.ts'),
  es: () => import('./translations/es.ts'),
};

export const wordsOf = (language: SupportedLanguage): Words | undefined => ready[language];

/** Resolves once a language can be shown. Rejects when it cannot be fetched (no connection). */
export async function loadLanguage(language: SupportedLanguage): Promise<void> {
  if (language === 'en' || ready[language]) return;
  ready[language] = (await FILES[language]()).default;
}
