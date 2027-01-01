import { describe, expect, it } from 'vitest';
import { cornersOf, pathOf, type Trace } from './traceLines';

const square: Trace = { width: 100, height: 100, lines: [{ points: '10,10 60,10 60,60 10,60', closed: true }] };

describe('land trace', () => {
  it('closes a piece of land and leaves a roof line open', () => {
    expect(pathOf(square.lines[0])).toBe('M10 10L60 10L60 60L10 60Z');
    expect(pathOf({ points: '0,0 50,20' })).toBe('M0 0L50 20');
  });

  it('marks each corner when the line reaches it', () => {
    const at = cornersOf(square.lines[0], square).map((corner) => corner.at);
    expect(at[0]).toBe(0);
    expect(at[2]).toBe(0.5);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('puts no corner where a line leaves the photograph', () => {
    expect(cornersOf({ points: '0,0 50,20 100,60' }, square)).toHaveLength(1);
  });
});
