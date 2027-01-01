import { act, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePageTurn } from './usePageTurn';
import { pageWait } from './pageWait';

function App() {
  const { location, phase } = usePageTurn((path) => path, { close: 200, least: 800, open: 400 });
  return (
    <>
      <Link to="/b">to b</Link>
      <Link to="/a?page=2">page 2</Link>
      <Link to="/c" replace>replace</Link>
      <p data-testid="phase">{phase}</p>
      <Routes location={location}>
        <Route path="/:name" element={<p data-testid="page">{location.pathname + location.search}</p>} />
      </Routes>
    </>
  );
}
const at = (id: string) => screen.getByTestId(id).textContent;
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe('usePageTurn', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(<MemoryRouter initialEntries={['/a']}><App /></MemoryRouter>);
  });
  afterEach(() => vi.useRealTimers());

  it('covers the old page, then shows the new one', () => {
    fireEvent.click(screen.getByText('to b'));
    expect([at('page'), at('phase')]).toEqual(['/a', 'closing']);
    pass(210);
    expect([at('page'), at('phase')]).toEqual(['/b', 'waiting']);
    pass(700);
    expect(at('phase')).toBe('opening');
    pass(410);
    expect(at('phase')).toBe('idle');
  });

  it('stays covered while the code of the page is still arriving', () => {
    const arrived = pageWait.begin();
    fireEvent.click(screen.getByText('to b'));
    pass(2000);
    expect(at('phase')).toBe('waiting');
    arrived();
    pass(50);
    expect(at('phase')).toBe('opening');
  });

  it('turns a list page or a redirect without a loading moment', () => {
    fireEvent.click(screen.getByText('page 2'));
    expect([at('page'), at('phase')]).toEqual(['/a?page=2', 'idle']);
    fireEvent.click(screen.getByText('replace'));
    expect([at('page'), at('phase')]).toEqual(['/c', 'idle']);
  });
});
