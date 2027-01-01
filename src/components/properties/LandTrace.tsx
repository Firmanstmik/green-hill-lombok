import type { CSSProperties } from 'react';
import { cornersOf, pathOf, type Trace } from './traceLines';

/**
 * The lie of the land, drawn over a card's photograph while it is pointed at (gh-trace.css).
 * Cropped exactly as an object-fit: cover photograph, so the line stays on the ground.
 */
export function LandTrace({ trace }: { trace?: Trace }) {
  if (!trace) return null;
  const { width, height, lines } = trace;
  const land = lines.filter((line) => line.closed).map(pathOf).join('');

  return (
    <svg className="gh-trace" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      {land && <path className="gh-trace__around" fillRule="evenodd" d={`M0 0H${width}V${height}H0Z${land}`} />}
      {lines.map((line) => (
        <g key={line.points}>
          <path className="gh-trace__line" d={pathOf(line)} pathLength={1} />
          {cornersOf(line, trace).map(({ x, y, at }) => (
            <circle key={`${x},${y}`} className="gh-trace__corner" cx={x} cy={y} r={9} style={{ '--at': at } as CSSProperties} />
          ))}
        </g>
      ))}
    </svg>
  );
}
