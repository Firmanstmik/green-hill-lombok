import { describe, expect, it } from 'vitest';
import { emptyOpportunity } from '../domain/opportunity';
import { fieldBehind } from './OpportunityLive';

const o = { ...emptyOpportunity('GH-1'), title: 'Ridge Plot', landSize: 2450, tenure: 'Freehold', whyGreenHill: 'A quiet ridge.' };

describe('click to edit on an opportunity', () => {
  it('opens the step and the field behind what was clicked', () => {
    expect(fieldBehind(o, { texts: ['Ridge Plot'], anchors: [] })).toMatchObject({ step: 'basics', label: 'Title' });
    expect(fieldBehind(o, { texts: ['2,450 m²'], anchors: [] })).toMatchObject({ step: 'specifications', label: 'Land size' });
    expect(fieldBehind(o, { texts: ['A quiet ridge.'], anchors: ['.gh-pr-why'] })).toMatchObject({ step: 'story', label: 'Why Green Hill' });
    expect(fieldBehind(o, { texts: ['IDR 1'], anchors: ['.gh-pr-price'] })).toMatchObject({ step: 'basics', label: 'Price' });
    expect(fieldBehind(o, { texts: [], anchors: ['.gh-pr-photos'] })).toMatchObject({ step: 'media' });
  });

  it('leaves the words of the page itself to their own editor', () => {
    expect(fieldBehind(o, { texts: ['Back to opportunities'], anchors: ['.gh-pr-back'] })).toBeNull();
  });
});
