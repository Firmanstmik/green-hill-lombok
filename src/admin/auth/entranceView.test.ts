import { describe, expect, it } from 'vitest';
import { entranceView } from './entranceView';

const at = (utc: string) => entranceView(new Date(`2027-01-02T${utc}:00Z`)).large;

describe('the photograph at the entrance', () => {
  it('follows the hour in Lombok: hills, beach, evening', () => {
    expect(at('22:00')).toContain('hills'); // 06:00
    expect(at('02:59')).toContain('hills'); // 10:59
    expect(at('03:00')).toContain('beach'); // 11:00
    expect(at('08:00')).toContain('evening'); // 16:00
    expect(at('17:00')).toContain('evening'); // 01:00
  });
});
