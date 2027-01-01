import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DescriptionRenderer } from './DescriptionRenderer';
import { headingTag, isAllBold, pipePoints } from './descriptionNormalise';

const text = (value: string, bold = false) => ({ type: 'text', text: value, ...(bold ? { marks: [{ type: 'bold' }] } : {}) });
const doc = (...content: object[]) => ({ type: 'doc', content });

describe('description normalisation (render time only)', () => {
  it('splits "A | B | C" lines into points, and leaves ordinary text alone', () => {
    expect(pipePoints('Ocean views | Natural beauty | Investment potential')).toEqual([
      'Ocean views',
      'Natural beauty',
      'Investment potential',
    ]);
    expect(pipePoints('A plain sentence.')).toBeNull();
    expect(pipePoints('Only | one')).toEqual(['Only', 'one']);
    expect(pipePoints('a | ' + 'x'.repeat(120))).toBeNull();
  });

  it('never renders a description heading above h3', () => {
    expect(headingTag(1)).toBe('h3');
    expect(headingTag(2)).toBe('h3');
    expect(headingTag(3)).toBe('h4');
    expect(headingTag(undefined)).toBe('h3');
  });

  it('detects a paragraph that is bold from start to finish', () => {
    expect(isAllBold({ type: 'paragraph', content: [text('All bold', true)] })).toBe(true);
    expect(isAllBold({ type: 'paragraph', content: [text('Mixed '), text('bold', true)] })).toBe(false);
    expect(isAllBold({ type: 'paragraph', content: [] })).toBe(false);
  });

  it('renders pasted sales formatting as a calm dossier, keeping every word', () => {
    render(
      <DescriptionRenderer
        json={doc(
          { type: 'heading', attrs: { level: 2 }, content: [text('Discover Tampah')] },
          { type: 'paragraph', content: [text('Ocean Views | Natural Beauty', true)] },
          { type: 'paragraph', content: [text('A lead line in bold.', true)] },
          { type: 'paragraph', content: [text('Body with '), text('emphasis', true), text('.')] },
          { type: 'script', content: [text('ignored')] },
        )}
      />,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Discover Tampah' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Ocean Views', 'Natural Beauty']);
    const lead = screen.getByText('A lead line in bold.');
    expect(lead).toHaveClass('gh-rich__lead');
    expect(lead.querySelector('strong')).toBeNull();
    expect(screen.getByText('emphasis').tagName).toBe('STRONG');
    expect(screen.queryByText('ignored')).toBeNull();
  });
});
