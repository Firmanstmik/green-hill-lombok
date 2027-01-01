import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as icons from './GhIcons';

describe('Green Hill icons', () => {
  it.each(Object.entries(icons))('%s draws a shape and stays silent for screen readers', (_name, Icon) => {
    const { container } = render(<Icon size={20} />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '20');
    expect(svg.querySelector('path, circle')).not.toBeNull();
    svg.querySelectorAll('path').forEach((path) => expect(path.getAttribute('d')).toMatch(/^M[\d\s.,a-zA-Z-]+$/));
  });

  it('speaks when it is given a title', () => {
    const { getByRole } = render(<icons.GhIconVilla title="Villa" />);
    expect(getByRole('img')).toHaveTextContent('Villa');
  });
});
