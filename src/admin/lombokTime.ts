import coast from '@/assets/greenhill/hero-masters/green-hill-hero-section-1.webp';
import headland from '@/assets/greenhill/hero-masters/green-hill-hero-development.webp';
import sunset from '@/assets/greenhill/hero-masters/green-hill-hero-section-3.webp';
import dusk from '@/assets/greenhill/hero/green-hill-hero-land-light-1506.webp';

const ZONE = 'Asia/Makassar';

export type LombokMoment = { greeting: string; photo: string; focus: string; when: string };

/** The island as it is now: its light outside, its date and its time. */
export function lombokMoment(now = new Date()): LombokMoment {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', hourCycle: 'h23' }).format(now));
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', minute: '2-digit' }).format(now);
  const when = `${day}, ${time} in Lombok`;
  if (hour >= 5 && hour < 11) return { greeting: 'Good morning', photo: coast, focus: '50% 42%', when };
  if (hour >= 11 && hour < 16) return { greeting: hour < 12 ? 'Good morning' : 'Good afternoon', photo: headland, focus: '50% 46%', when };
  if (hour >= 16 && hour < 19) return { greeting: hour < 18 ? 'Good afternoon' : 'Good evening', photo: sunset, focus: '50% 40%', when };
  return { greeting: 'Good evening', photo: dusk, focus: '50% 38%', when };
}
