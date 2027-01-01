import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { MemoryRouter } from 'react-router-dom';
import { ReeceScene } from './ReeceScene';
import { REECE, reachFor, standing, STRIDE, walking } from './figure';

describe('Reece’s scenes', () => {
  it('describes the picture and can be paused', () => {
    render(<MemoryRouter initialEntries={['/en']}><LanguageProvider><ReeceScene name="walk" /></LanguageProvider></MemoryRouter>);
    expect(screen.getByRole('img', { name: /Reece walks a hill path with an investor/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pause animation' }));
    expect(screen.getByRole('button', { name: 'Continue animation' })).toBeInTheDocument();
  });

  it('keeps the standing foot still on the ground while he walks', () => {
    const at = (phase: number) => walking(phase).near.x + phase * STRIDE;
    expect(at(0.1)).toBeCloseTo(at(0.5), 5);
  });

  it('closes his hand on what he reaches for', () => {
    const pose = standing();
    const arm = reachFor(pose, 'near', [18, -55]);
    const hand = [
      -1.9 + 14.4 * Math.sin(arm.upper) + 14.6 * Math.sin(arm.upper + arm.elbow),
      -pose.hip - 22.9 + 14.4 * Math.cos(arm.upper) + 14.6 * Math.cos(arm.upper + arm.elbow),
    ];
    expect(REECE.scale).toBe(1);
    expect(hand[0]).toBeCloseTo(18, 3);
    expect(hand[1]).toBeCloseTo(-55, 3);
  });
});
