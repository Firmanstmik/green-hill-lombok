import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BrandIntro } from './BrandIntro';
import { introState } from './introState';

const intro = () => document.querySelector('.gh-open');
const reduced = (matches: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches, addEventListener: () => undefined, removeEventListener: () => undefined }));

describe('BrandIntro', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    window.history.replaceState(null, '', '/en');
    reduced(false);
    introState.markPageReady();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    introState.active = false;
  });

  it('opens into the page by itself, once per visit', async () => {
    const first = render(<BrandIntro />);
    expect(intro()).not.toBeNull();
    expect(introState.active).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(4100));
    expect(intro()?.getAttribute('data-phase')).toBe('open');
    expect(introState.active).toBe(false);
    await act(() => vi.advanceTimersByTimeAsync(1900));
    expect(intro()).toBeNull();
    first.unmount();
    render(<BrandIntro />);
    expect(intro()).toBeNull();
  });

  it('can be skipped', async () => {
    render(<BrandIntro />);
    fireEvent.keyDown(window, { key: 'Escape' });
    await act(() => vi.advanceTimersByTimeAsync(400));
    expect(intro()).toBeNull();
  });

  it('stays away with reduced motion and in the admin', () => {
    reduced(true);
    render(<BrandIntro />);
    expect(intro()).toBeNull();
    reduced(false);
    window.history.replaceState(null, '', '/en/admin');
    render(<BrandIntro />);
    expect(intro()).toBeNull();
    expect(introState.active).toBe(false);
  });
});
