import { useRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSectionMotion } from './useSectionMotion';

let reach: (el: Element) => void;

function Page({ late = false }: { late?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref);
  return (
    <main ref={ref}>
      <section className="gh-home__section">
        <h2 className="gh-home__title"><span>One</span></h2>
        {late && <article className="gh-place"><a href="#x">Card</a></article>}
      </section>
    </main>
  );
}

describe('section motion', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb: IntersectionObserverCallback) {
        reach = (target) => cb([{ isIntersecting: true, target } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('brings a part in when it is reached, then leaves it alone', () => {
    render(<Page />);
    const line = screen.getByText('One');
    expect(line).toHaveAttribute('data-motion', 'line');
    act(() => reach(line));
    expect(line).toHaveAttribute('data-seen');
    act(() => vi.advanceTimersByTime(3000));
    expect(line).not.toHaveAttribute('data-motion');
  });

  it('includes cards that load later and shows them on keyboard focus', async () => {
    const { rerender } = render(<Page />);
    rerender(<Page late />);
    await act(async () => {});
    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('data-motion', 'card');
    act(() => screen.getByRole('link').focus());
    expect(card).toHaveAttribute('data-seen');
  });

  it('hides nothing for visitors who ask for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    render(<Page />);
    expect(screen.getByText('One')).not.toHaveAttribute('data-motion');
  });
});
