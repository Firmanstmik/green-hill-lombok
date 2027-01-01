import { describe, expect, it } from 'vitest';
import { lombokMoment } from './lombokTime';

/** Lombok is eight hours ahead of UTC all year. */
const at = (utc: string) => lombokMoment(new Date(`2027-01-02T${utc}:00Z`));

describe('the welcome follows the light in Lombok', () => {
  it('greets and pictures by local time, wherever the browser is', () => {
    expect(at('00:10')).toMatchObject({ greeting: 'Good morning', when: 'Saturday 2 January, 08:10 in Lombok' });
    expect(at('05:00').greeting).toBe('Good afternoon');
    expect(at('09:30').greeting).toBe('Good afternoon');
    expect(at('12:00').greeting).toBe('Good evening');
    expect(at('18:00')).toMatchObject({ greeting: 'Good evening', when: 'Sunday 3 January, 02:00 in Lombok' });
    expect(new Set(['00:10', '05:00', '09:30', '12:00'].map((time) => at(time).photo)).size).toBe(4);
  });
});
