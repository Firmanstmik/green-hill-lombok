import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BuyingPath } from './BuyingPath';

describe('BuyingPath', () => {
  it('shows every question in order, with its link target, before any motion runs', () => {
    const { container } = render(
      <BuyingPath
        label="Buying in Lombok"
        steps={[
          { id: 'ownership', label: 'Part 1', title: 'Ownership', detail: 'Who holds it.', icon: null, photo: '/a.webp' },
          { id: 'zoning', label: 'Part 2', title: 'Zoning', icon: null, photo: '/b.webp' },
        ]}
      >
        {(ended) => <p data-stop>{ended ? 'Arrived' : 'Talk'}</p>}
      </BuyingPath>,
    );
    const items = within(screen.getByRole('list', { name: 'Buying in Lombok' })).getAllByRole('listitem');
    expect(items.map((item) => item.id)).toEqual(['ownership', 'zoning']);
    expect(screen.getByRole('article', { name: 'Ownership' })).toHaveTextContent('Part 1');
    expect(screen.getByText('Who holds it.')).toBeInTheDocument();
    expect(screen.getByText('Talk')).toBeInTheDocument();
    // Cards are only held back while the line is really running.
    expect(container.querySelector('[data-live]')).toBeNull();
  });
});
