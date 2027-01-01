import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { FounderSection } from './FounderSection';

it('opens and closes the rest of Reece’s story with the same button', () => {
  render(<MemoryRouter initialEntries={['/en']}><LanguageProvider><FounderSection /></LanguageProvider></MemoryRouter>);
  const button = screen.getByRole('button', { name: 'Read more' });
  expect(button).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(button);
  expect(screen.getByRole('button', { name: 'Read less' })).toHaveAttribute('aria-expanded', 'true');
  fireEvent.click(button);
  expect(screen.getByRole('button', { name: 'Read more' })).toHaveAttribute('aria-expanded', 'false');
});
