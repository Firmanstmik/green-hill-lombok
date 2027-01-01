/** The ground Reece walks on: Lombok's hills cut from the swell in the logo. */
import type { Point } from './figure';

type Ctx = CanvasRenderingContext2D;
export const ramp = (t: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
/** How far something has come whose speed rises as `ramp` does. */
export const travelled = (t: number, a: number, b: number) => {
  if (t <= a) return 0;
  if (t >= b) return (b - a) / 2 + (t - b);
  const u = (t - a) / (b - a);
  return (b - a) * (u ** 3 - u ** 4 / 2);
};
/** The same number for the same place, every time. */
export const seed = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

export interface Hill { base: number; amp: number; length: number; shift: number }
export const hillAt = (h: Hill, x: number) => {
  const u = (x + h.shift) / h.length;
  return h.base - h.amp * (0.5 + 0.34 * Math.sin(u) + 0.2 * Math.sin(u * 1.73 + 1.3) + 0.07 * Math.sin(u * 3.9 + 0.4));
};

/** One hill, its lit crest and the contour lines a surveyor would draw on it. */
export function drawHill(ctx: Ctx, w: number, bottom: number, hill: Hill, scroll: number, tone: { top: string; foot: string; crest?: string; contour?: string }) {
  const trace = (drop: number) => {
    const path = new Path2D();
    for (let x = -8; x <= w + 8; x += 8) {
      const y = hillAt(hill, x + scroll) + drop;
      if (x < 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    return path;
  };
  const body = trace(0);
  body.lineTo(w + 8, bottom);
  body.lineTo(-8, bottom);
  body.closePath();
  const g = ctx.createLinearGradient(0, hill.base - hill.amp, 0, Math.min(bottom, hill.base + hill.amp * 1.2));
  g.addColorStop(0, tone.top);
  g.addColorStop(1, tone.foot);
  ctx.fillStyle = g;
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  ctx.lineCap = 'round';
  if (tone.contour) {
    ctx.strokeStyle = tone.contour;
    ctx.lineWidth = Math.max(0.8, w / 520);
    for (let i = 1; i < 6; i++) {
      const path = new Path2D();
      const gap = hill.amp * 0.17 * i * (1 + i * 0.12);
      for (let x = -8; x <= w + 8; x += 8) {
        const at = x + scroll;
        const y = hillAt(hill, at) + gap + Math.sin(at / (hill.length * 0.55) + i) * hill.amp * 0.045 * i;
        if (x < 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      ctx.stroke(path);
    }
  }
  if (tone.crest) {
    ctx.strokeStyle = tone.crest;
    ctx.lineWidth = Math.max(2, w / 200);
    ctx.stroke(trace(0));
  }
  ctx.restore();
}

/** A coconut palm: a leaning trunk and fronds that taper like the logo's strokes. */
export function drawPalm(ctx: Ctx, x: number, y: number, size: number, color: string, light: string, wind: number, n: number) {
  const lean = (seed(n) - 0.35) * 0.3;
  const top: Point = [x + size * (lean + wind * 0.02), y - size];
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.035, y + 2);
  ctx.quadraticCurveTo(x - size * 0.01, y - size * 0.55, top[0] - size * 0.012, top[1]);
  ctx.lineTo(top[0] + size * 0.014, top[1]);
  ctx.quadraticCurveTo(x + size * 0.035, y - size * 0.5, x + size * 0.04, y + 2);
  ctx.fill();
  const fronds = [-2.95, -2.5, -2.05, -1.35, -0.85, -0.35, 0.1, -3.4];
  fronds.forEach((a, i) => {
    const angle = a + (seed(n * 9 + i) - 0.5) * 0.25 + wind * 0.05;
    const len = size * (0.4 + seed(n * 5 + i) * 0.12);
    const end: Point = [top[0] + Math.cos(angle) * len, top[1] + Math.sin(angle) * len + len * 0.42];
    const mid: Point = [top[0] + Math.cos(angle) * len * 0.6, top[1] + Math.sin(angle) * len * 0.75 - len * 0.12];
    ctx.fillStyle = Math.cos(angle) > 0.35 ? light : color;
    ctx.beginPath();
    ctx.moveTo(...top);
    ctx.quadraticCurveTo(mid[0], mid[1] - len * 0.1, end[0], end[1]);
    ctx.quadraticCurveTo(mid[0] - len * 0.02, mid[1] + len * 0.16, top[0], top[1]);
    ctx.fill();
  });
}

/** A lumbung, the Sasak rice barn with its bonnet of thatch. */
export function drawBarn(ctx: Ctx, x: number, y: number, s: number) {
  ctx.fillStyle = '#4d3a26';
  for (const p of [-0.3, 0.3]) ctx.fillRect(x + s * p - s * 0.03, y - s * 0.42, s * 0.06, s * 0.45);
  ctx.fillRect(x - s * 0.4, y - s * 0.45, s * 0.8, s * 0.06);
  const roof = new Path2D(`M${x - s * 0.5} ${y - s * 0.44} C${x - s * 0.36} ${y - s * 0.62} ${x - s * 0.42} ${y - s * 1.16} ${x} ${y - s * 1.24} C${x + s * 0.42} ${y - s * 1.16} ${x + s * 0.36} ${y - s * 0.62} ${x + s * 0.5} ${y - s * 0.44} Z`);
  ctx.save();
  ctx.fillStyle = '#7d6036';
  ctx.fill(roof);
  ctx.clip(roof);
  ctx.translate(s * 0.15, -s * 0.05);
  ctx.fillStyle = '#c29a58';
  ctx.fill(roof);
  ctx.restore();
  ctx.fillStyle = '#4d3a26';
  ctx.beginPath();
  ctx.roundRect(x + s * 0.02, y - s * 0.82, s * 0.16, s * 0.24, s * 0.07);
  ctx.fill();
}

/** Blades of alang-alang along an edge, each bending with the wind. */
export function drawGrass(ctx: Ctx, from: number, to: number, edge: (x: number) => number, scroll: number, o: { gap: number; size: number; color: string; light: string; time: number }) {
  for (let i = Math.floor((from + scroll) / o.gap); i <= Math.ceil((to + scroll) / o.gap); i++) {
    const r = seed(i + 0.5);
    if (r < 0.32) continue;
    const x = i * o.gap - scroll + (seed(i * 3.1) - 0.5) * o.gap;
    const y = edge(x) + 1.5;
    const tall = o.size * (0.45 + r * 0.75);
    const bend = tall * (0.18 + (seed(i * 7.7) - 0.4) * 0.5 + 0.13 * Math.sin(o.time * 1.7 + i * o.gap * 0.02));
    ctx.fillStyle = seed(i * 2.3) > 0.62 ? o.light : o.color;
    ctx.beginPath();
    ctx.moveTo(x - tall * 0.045, y);
    ctx.quadraticCurveTo(x, y - tall * 0.6, x + bend, y - tall);
    ctx.quadraticCurveTo(x + tall * 0.07, y - tall * 0.55, x + tall * 0.05, y);
    ctx.fill();
  }
}

let paper: HTMLCanvasElement | undefined;
/** The tooth of painted paper, laid over a whole scene. */
export function drawPaper(ctx: Ctx, w: number, h: number) {
  if (!paper) {
    paper = document.createElement('canvas');
    paper.width = paper.height = 220;
    const p = paper.getContext('2d');
    if (!p) return;
    const data = p.createImageData(220, 220);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = 128 + (seed(i * 0.37) - 0.5) * 210;
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
      data.data[i + 3] = 255;
    }
    p.putImageData(data, 0, 0);
  }
  const pattern = ctx.createPattern(paper, 'repeat');
  if (!pattern) return;
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
