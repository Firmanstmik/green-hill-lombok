import { afterEach, describe, expect, it } from 'vitest';
import { drawnWidth, pick, sizesOf } from './photoSource';

afterEach(() => {
  delete window.__ghPhotos;
});

describe('photographs sized for the screen', () => {
  it('leaves everything alone in development', () => {
    expect(sizesOf('/assets/hills.webp')).toBeNull();
  });

  it('takes the smallest file that is still sharp', () => {
    window.__ghPhotos = { 'hills.webp': [1536, 1024] };
    const sized = sizesOf('/assets/hills.webp')!;
    expect(sized.widths).toEqual([480, 800, 1200]);
    expect(pick('/assets/hills.webp', sized, 360)).toBe('/assets/hills.webp.w480.webp');
    expect(pick('/assets/hills.webp', sized, 780)).toBe('/assets/hills.webp.w800.webp');
    expect(pick('/assets/hills.webp', sized, 2400)).toBe('/assets/hills.webp');
  });

  it('counts the part that cover cuts away, so an upright frame is never soft', () => {
    expect(drawnWidth({ width: 390, height: 700 }, [1500, 1000], true)).toBe(1050);
    expect(drawnWidth({ width: 390, height: 260 }, [1500, 1000], false)).toBe(390);
  });

  it('never touches a small picture or an unknown address', () => {
    window.__ghPhotos = {};
    expect(sizesOf('/assets/logo.webp')).toBeNull();
    expect(sizesOf('https://example.com/a.jpg')).toBeNull();
  });
});
