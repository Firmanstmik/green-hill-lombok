/** A line over a property photograph, in the photograph's own pixels: "x,y x,y …". */
export interface TraceLine {
  points: string;
  /** Closed lines are a piece of land and light it up; open ones follow a roof or a pool. */
  closed?: boolean;
}
export interface Trace {
  width: number;
  height: number;
  lines: TraceLine[];
}

type Point = { x: number; y: number };

export const pointsOf = (line: TraceLine): Point[] =>
  line.points.trim().split(/\s+/).map((pair) => {
    const [x, y] = pair.split(',').map(Number);
    return { x, y };
  });

export const pathOf = (line: TraceLine) =>
  `M${pointsOf(line).map(({ x, y }) => `${x} ${y}`).join('L')}${line.closed ? 'Z' : ''}`;

/** When, from 0 to 1, a line drawn with an ease-in-out reaches this share of its length. */
const reachedAt = (share: number) => (share < 0.5 ? Math.cbrt(share / 4) : 1 - Math.cbrt((1 - share) / 4));

/** The corners inside the photograph, each with the moment the line arrives there. */
export function cornersOf(line: TraceLine, { width, height }: Trace) {
  const points = pointsOf(line);
  const travelled = [0];
  const route = line.closed ? [...points, points[0]] : points;
  for (let i = 1; i < route.length; i += 1) {
    travelled.push(travelled[i - 1] + Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y));
  }
  const total = travelled[travelled.length - 1] || 1;
  return points
    .map((point, i) => ({ ...point, at: Number(reachedAt(travelled[i] / total).toFixed(3)) }))
    .filter(({ x, y }) => x > 0 && y > 0 && x < width && y < height);
}
