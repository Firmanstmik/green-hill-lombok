import morning from '@/assets/greenhill/notes/note-hills.webp';
import morningSmall from '@/assets/greenhill/entrance/entrance-morning-1200.webp';
import day from '@/assets/greenhill/notes/note-beach.webp';
import daySmall from '@/assets/greenhill/entrance/entrance-day-1200.webp';
import evening from '@/assets/greenhill/notes/note-evening.webp';
import eveningSmall from '@/assets/greenhill/entrance/entrance-evening-1200.webp';
import { lombokMoment } from '../lombokTime';

export type EntranceView = { large: string; small: string; focus: string; when: string };

/** The photograph at the door for this hour in Lombok: hills, then the beach, then the evening sky. */
export function entranceView(now = new Date()): EntranceView {
  const { when } = lombokMoment(now);
  const hour = Number(when.match(/(\d{2}):\d{2}/)?.[1]);
  if (hour >= 5 && hour < 11) return { large: morning, small: morningSmall, focus: '50% 40%', when };
  if (hour >= 11 && hour < 16) return { large: day, small: daySmall, focus: '30% 30%', when };
  return { large: evening, small: eveningSmall, focus: '50% 40%', when };
}
