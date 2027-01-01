import type { NotesTranslation } from '@/data/notesData';

const LOCALES: Record<string, string> = { id: 'id-ID', nl: 'nl-NL', es: 'es-ES' };

export function formatNoteDate(date: string | null, language: string): string | null {
  const day = date ? new Date(date) : null;
  if (!day || Number.isNaN(day.getTime())) return null;
  return day.toLocaleDateString(LOCALES[language] ?? 'en-GB', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/** Whole minutes at an unhurried 200 words a minute. */
export function readingMinutes(note: NotesTranslation): number {
  const words = [note.dek ?? '', ...note.sections.flatMap((part) => [part.heading ?? '', part.pullQuote ?? '', part.content])].join(' ').split(/\s+/).filter(Boolean);
  return Math.max(1, Math.round(words.length / 200));
}

/**
 * The notes after the lead: the newest follow the vine as wide entries and the
 * older ones become cards, always in full rows of three.
 */
export function arrangeNotes<T>(rest: T[]): { trail: T[]; cards: T[] } {
  const onTrail = rest.length < 6 ? rest.length : 3 + (rest.length % 3);
  return { trail: rest.slice(0, onTrail), cards: rest.slice(onTrail) };
}
