/**
 * Reece and the investor, drawn by hand in code: flat gouache shapes lit by one
 * low sun, no outlines. Units: a standing person is about 100 tall, the ground
 * is y = 0, up is negative, and everyone faces right.
 */
export type Point = [number, number];
export type Hand = 'relaxed' | 'point' | 'open' | 'grip';
export interface Foot { x: number; y: number; pitch: number }
export interface Arm { upper: number; elbow: number }
export interface Pose {
  x: number;
  hip: number;
  lean: number;
  head: number;
  near: Foot;
  far: Foot;
  armNear: Arm;
  armFar: Arm;
  handNear?: Hand;
  handFar?: Hand;
  /** Wind and breath: small, signed. */
  breeze: number;
  helmet?: boolean;
}
interface Tone { base: string; shade: string; rim?: string }
interface Look {
  scale: number;
  skin: Tone; hair: Tone; shirt: Tone; trousers: Tone; shoe: Tone;
}

export const REECE: Look = {
  scale: 1,
  skin: { base: '#cd9068', shade: '#a5694a', rim: '#f0be8f' },
  hair: { base: '#5d3d28', shade: '#3e271a', rim: '#9a6c43' },
  shirt: { base: '#f4ecdb', shade: '#d2c0a0', rim: '#fffdf6' },
  trousers: { base: '#b5966a', shade: '#8d7049', rim: '#d9bd8e' },
  shoe: { base: '#6e472d', shade: '#4c2f1e' },
};
export const INVESTOR: Look = {
  scale: 0.94,
  skin: { base: '#b97c58', shade: '#935a3e', rim: '#dfa67d' },
  hair: { base: '#33251e', shade: '#211713', rim: '#5d4333' },
  shirt: { base: '#3c6d47', shade: '#264d35', rim: '#7d9f68' },
  trousers: { base: '#efe6d2', shade: '#cbb997', rim: '#fffaf0' },
  shoe: { base: '#a9713f', shade: '#7c4e2a' },
};

const LIGHT: Point = [0.86, -0.5];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const between = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

export function mixPose(a: Pose, b: Pose, k: number): Pose {
  const foot = (p: Foot, q: Foot): Foot => ({ x: mix(p.x, q.x, k), y: mix(p.y, q.y, k), pitch: mix(p.pitch, q.pitch, k) });
  const arm = (p: Arm, q: Arm): Arm => ({ upper: mix(p.upper, q.upper, k), elbow: mix(p.elbow, q.elbow, k) });
  return {
    x: mix(a.x, b.x, k), hip: mix(a.hip, b.hip, k), lean: mix(a.lean, b.lean, k), head: mix(a.head, b.head, k),
    near: foot(a.near, b.near), far: foot(a.far, b.far), armNear: arm(a.armNear, b.armNear), armFar: arm(a.armFar, b.armFar),
    handNear: k < 0.5 ? a.handNear : b.handNear, handFar: k < 0.5 ? a.handFar : b.handFar, breeze: mix(a.breeze, b.breeze, k), helmet: a.helmet,
  };
}

/** Ground covered by one full stride; the scenery uses it so feet never slide. */
export const STRIDE = 45;
const REACH = 13.5;
const STANCE = 0.6;

function step(phase: number): Foot {
  const u = ((phase % 1) + 1) % 1;
  if (u < STANCE) {
    const k = u / STANCE;
    const roll = Math.max(0, (k - 0.62) / 0.38);
    return { x: REACH - 2 * REACH * k, y: -3.4 * roll * roll, pitch: k < 0.16 ? -0.3 * (1 - k / 0.16) : 0.62 * roll * roll };
  }
  const k = (u - STANCE) / (1 - STANCE);
  const e = k * k * (3 - 2 * k);
  return { x: -REACH + 2 * REACH * e, y: -3.4 * (1 - e) - 4.4 * Math.sin(Math.PI * k), pitch: 0.62 * (1 - k) ** 1.5 - 0.3 * k * k };
}

export function walking(phase: number, breeze = 0): Pose {
  const swing = Math.cos(phase * Math.PI * 2);
  return {
    x: 0,
    hip: 47.2 - 1.15 * Math.cos(phase * Math.PI * 4 - 0.3),
    lean: 0.055,
    head: 0.01 + 0.015 * Math.cos(phase * Math.PI * 4),
    near: step(phase),
    far: step(phase + 0.5),
    armNear: { upper: -0.4 * swing - 0.03, elbow: 0.3 - 0.16 * swing },
    armFar: { upper: 0.4 * swing - 0.03, elbow: 0.3 + 0.16 * swing },
    breeze,
  };
}

export function standing(breeze = 0): Pose {
  return {
    x: 0, hip: 48.3 + breeze * 0.12, lean: 0, head: 0,
    near: { x: 3.6, y: 0, pitch: 0 }, far: { x: -4.2, y: 0, pitch: 0 },
    armNear: { upper: -0.06, elbow: 0.2 }, armFar: { upper: 0.05, elbow: 0.24 }, breeze,
  };
}

/* ---- Shapes ---- */
function smooth(points: Point[], closed = true): Path2D {
  const path = new Path2D();
  const n = points.length;
  const at = (i: number) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  path.moveTo(...points[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    path.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) path.closePath();
  return path;
}

/** A sleeve, leg or arm: one outline around a softly bent centre line. */
function limb(a: Point, joint: Point, b: Point, ra: number, rj: number, rb: number, end: 'round' | 'cut' = 'cut'): Path2D {
  const line: Point[] = [];
  const p = between(joint, a, 0.34);
  const q = between(joint, b, 0.34);
  for (let i = 0; i < 6; i++) line.push(between(a, p, i / 6));
  for (let i = 0; i <= 8; i++) line.push(between(between(p, joint, i / 8), between(joint, q, i / 8), i / 8));
  for (let i = 1; i <= 6; i++) line.push(between(q, b, i / 6));
  const last = line.length - 1;
  const left: Point[] = [];
  const right: Point[] = [];
  line.forEach((c, i) => {
    const f = line[Math.max(0, i - 1)];
    const g = line[Math.min(last, i + 1)];
    const len = Math.hypot(g[0] - f[0], g[1] - f[1]) || 1;
    const k = i / last;
    const r = k < 0.5 ? mix(ra, rj, k * 2) : mix(rj, rb, k * 2 - 1);
    const n: Point = [(-(g[1] - f[1]) / len) * r, ((g[0] - f[0]) / len) * r];
    left.push([c[0] + n[0], c[1] + n[1]]);
    right.push([c[0] - n[0], c[1] - n[1]]);
  });
  const path = new Path2D();
  left.forEach((pt, i) => (i ? path.lineTo(...pt) : path.moveTo(...pt)));
  if (end === 'round') {
    const t = Math.atan2(left[last][1] - b[1], left[last][0] - b[0]);
    path.arc(b[0], b[1], rb, t, t - Math.PI, true);
  }
  right.reverse().forEach((pt) => path.lineTo(...pt));
  const t = Math.atan2(right[last][1] - a[1], right[last][0] - a[0]);
  path.arc(a[0], a[1], ra, t, t - Math.PI, true);
  path.closePath();
  return path;
}

/** Shade on the side away from the sun, a thin warm edge on the side facing it. */
export function paint(ctx: CanvasRenderingContext2D, path: Path2D, tone: Tone, depth = 1.6, rim = 0.55) {
  ctx.save();
  ctx.fillStyle = tone.shade;
  ctx.fill(path);
  ctx.clip(path);
  ctx.translate(LIGHT[0] * depth, LIGHT[1] * depth);
  ctx.fillStyle = tone.base;
  ctx.fill(path);
  ctx.translate(-LIGHT[0] * depth, -LIGHT[1] * depth);
  if (tone.rim && rim) {
    ctx.translate(-LIGHT[0] * rim * 0.66, -LIGHT[1] * rim * 0.66);
    ctx.strokeStyle = tone.rim;
    ctx.lineWidth = rim;
    ctx.stroke(path);
  }
  ctx.restore();
}

const away = (tone: Tone): Tone => ({ base: tone.shade, shade: tone.shade });

function line(ctx: CanvasRenderingContext2D, points: Point[], color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(smooth(points, false));
}

/* ---- Parts ---- */
const THIGH = 23;
const SHIN = 22;
const ANKLE = 4;

function drawLeg(ctx: CanvasRenderingContext2D, look: Look, hip: Point, foot: Foot, far: boolean) {
  const lady = look === INVESTOR;
  const c = Math.cos(foot.pitch);
  const s = Math.sin(foot.pitch);
  // The foot rolls over its ball, so the ankle follows the roll.
  const ankle: Point = [foot.x - 0.2 * c + ANKLE * s, foot.y - ANKLE * c - 0.2 * s];
  let dx = ankle[0] - hip[0];
  let dy = ankle[1] - hip[1];
  const d = Math.hypot(dx, dy);
  const reach = Math.min(d, THIGH + SHIN - 0.15);
  dx /= d; dy /= d;
  const along = (THIGH * THIGH - SHIN * SHIN + reach * reach) / (2 * reach);
  const out = Math.sqrt(Math.max(0, THIGH * THIGH - along * along));
  const knee: Point = [hip[0] + dx * along + dy * out, hip[1] + dy * along - dx * out];
  const tone = (t: Tone) => (far ? away(t) : t);

  ctx.save();
  ctx.translate(...ankle);
  ctx.rotate(foot.pitch);
  if (lady) {
    paint(ctx, smooth([[-1.9, -2.5], [1.6, -2.5], [3.6, 1], [7, 2.4], [7.2, 3.3], [2, 3.4], [-2.4, 3.4], [-2.5, 1]]), tone(look.skin), 0.7, 0);
    ctx.fillStyle = far ? look.shoe.shade : look.shoe.base;
    ctx.fill(smooth([[-2.8, 3], [2, 3.2], [7.5, 3], [7.7, 3.8], [2, 4.1], [-2.9, 4]]));
    line(ctx, [[2.2, 3.4], [3.5, 0.9], [5.3, 3]], look.shoe.shade, 0.75);
  } else {
    paint(ctx, smooth([[-2.7, -3], [2.4, -3], [3, -0.3], [6.4, 1.2], [8, 2.6], [7.8, 3.7], [2, 3.8], [-3, 3.7], [-3.1, 0.5]]), tone(look.shoe), 0.8, 0);
    ctx.fillStyle = '#d8c3a0';
    ctx.fill(smooth([[-3.1, 3.2], [2, 3.3], [8.1, 3.1], [8, 4], [2, 4], [-3.1, 4]]));
  }
  ctx.restore();

  const hem = between(ankle, knee, lady ? -0.03 : 0.02);
  const cloth = lady ? limb(hip, knee, hem, 6.2, 5.2, 5.6) : limb(hip, knee, hem, 6.3, 4.4, 3.5);
  paint(ctx, cloth, tone(look.trousers), lady ? 2.8 : 2.2, far ? 0 : 0.5);
  if (!far) {
    // The pressed crease, and the cloth breaking behind the knee.
    const crease = look.trousers.shade;
    ctx.globalAlpha = 0.55;
    line(ctx, [between(hip, knee, 0.45), [knee[0] + 0.7, knee[1]], between(knee, hem, 0.85)], crease, 0.35);
    line(ctx, [[knee[0] - 3.4, knee[1] - 1], [knee[0] - 0.8, knee[1] + 0.6]], crease, 0.6);
    line(ctx, [[knee[0] - 3.6, knee[1] + 1.8], [knee[0] - 1.6, knee[1] + 2.2]], crease, 0.45);
    ctx.globalAlpha = 1;
  }
}

function drawHand(ctx: CanvasRenderingContext2D, tone: Tone, hand: Hand) {
  // The wrist is the origin and the hand hangs along +y; the thumb side faces +x.
  if (hand === 'point') {
    paint(ctx, limb([1, 2.6], [1.25, 5], [1.1, 7.7], 0.85, 0.72, 0.5, 'round'), tone, 0.4, 0.25);
    paint(ctx, smooth([[-1.3, -0.4], [1.3, -0.4], [2, 1.8], [1.7, 3.7], [0.3, 4.4], [-1.3, 3.9], [-1.8, 1.9]]), tone, 0.8, 0.3);
    line(ctx, [[0.9, 1.4], [1.9, 2.6], [1, 3.5]], tone.shade, 0.35);
  } else if (hand === 'open') {
    for (const [x, y, w] of [[-1.7, 6, 0.55], [-0.7, 7, 0.6], [0.4, 7.2, 0.62], [1.45, 6.6, 0.58]] as const) {
      paint(ctx, limb([x * 0.7, 2.8], [x * 0.88, (y + 2.8) / 2], [x, y], 0.75, 0.68, w, 'round'), tone, 0.35, 0.2);
    }
    paint(ctx, limb([1.2, 1.2], [2.6, 2.3], [3.1, 4], 0.85, 0.75, 0.55, 'round'), tone, 0.35, 0.2);
    paint(ctx, smooth([[-1.2, -0.4], [1.2, -0.4], [2, 1.8], [1.7, 3.8], [-0.2, 4.3], [-1.7, 3.6], [-1.8, 1.7]]), tone, 0.7, 0);
  } else if (hand === 'grip') {
    paint(ctx, smooth([[-1.2, -0.4], [1.3, -0.4], [2.1, 1.6], [1.8, 3.6], [0, 4.1], [-1.7, 3.4], [-1.8, 1.5]]), tone, 0.8, 0.3);
    line(ctx, [[-1, 2.6], [0.3, 3], [1.6, 2.6]], tone.shade, 0.35);
  } else {
    paint(ctx, smooth([[-1.2, -0.4], [1.2, -0.4], [1.8, 1.8], [1.9, 4], [1.2, 6], [0.2, 6.6], [-1, 5.4], [-1.6, 3.4], [-1.6, 1.4]]), tone, 0.8, 0.3);
    paint(ctx, limb([1.1, 1], [2.1, 2.4], [2, 4.2], 0.7, 0.68, 0.5, 'round'), tone, 0.35, 0.2);
  }
}

const UPPER = 14.4;
const FORE = 12.6;
const dir = (angle: number, len: number, from: Point): Point => [from[0] + Math.sin(angle) * len, from[1] + Math.cos(angle) * len];

function drawArm(ctx: CanvasRenderingContext2D, look: Look, shoulder: Point, arm: Arm, hand: Hand, far: boolean) {
  const lady = look === INVESTOR;
  const elbow = dir(arm.upper, UPPER, shoulder);
  const wrist = dir(arm.upper + arm.elbow, FORE, elbow);
  const skin = far ? away(look.skin) : look.skin;
  const shirt = far ? away(look.shirt) : look.shirt;

  ctx.save();
  ctx.translate(...wrist);
  ctx.rotate(-(arm.upper + arm.elbow));
  if (lady) ctx.scale(0.86, 0.9);
  drawHand(ctx, skin, hand);
  ctx.restore();

  if (lady) {
    paint(ctx, limb(shoulder, elbow, wrist, 2.6, 1.95, 1.2, 'round'), skin, 1.1, far ? 0 : 0.4);
    // A cap sleeve, cut on the shoulder.
    paint(ctx, limb(shoulder, between(shoulder, elbow, 0.16), between(shoulder, elbow, 0.34), 3.1, 3.2, 3.2), shirt, 1.3, far ? 0 : 0.4);
    if (!far) line(ctx, [between(wrist, elbow, 0.06), [between(wrist, elbow, 0.06)[0] + 0.1, between(wrist, elbow, 0.06)[1]]], '#d9ab5c', 1.5);
    return;
  }
  paint(ctx, limb(elbow, between(elbow, wrist, 0.5), wrist, 2.4, 2.25, 1.5, 'round'), skin, 1.1, far ? 0 : 0.4);
  // The watch.
  ctx.save();
  ctx.translate(...between(wrist, elbow, 0.1));
  ctx.rotate(-(arm.upper + arm.elbow));
  ctx.fillStyle = '#2b2620';
  ctx.beginPath(); ctx.roundRect(-1.9, -0.75, 3.8, 1.5, 0.5); ctx.fill();
  if (!far) { ctx.fillStyle = '#dfe3d8'; ctx.beginPath(); ctx.ellipse(-0.1, 0, 0.95, 1.05, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  // The linen sleeve, rolled above the wrist.
  const cuff = between(elbow, wrist, 0.36);
  paint(ctx, limb(shoulder, elbow, cuff, 4, 3.35, 3), shirt, 1.7, far ? 0 : 0.5);
  paint(ctx, limb(between(elbow, wrist, 0.23), between(elbow, wrist, 0.31), between(elbow, wrist, 0.42), 3.15, 3.25, 3.1), shirt, 1.4, far ? 0 : 0.45);
  if (!far) {
    ctx.globalAlpha = 0.7;
    const bend = between(shoulder, elbow, 0.86);
    const side = arm.elbow > 0.1 ? 1 : 0.6;
    line(ctx, [[bend[0] + 1.7 * side, bend[1] - 1.2], [bend[0] - 0.4, bend[1] + 0.3], [bend[0] - 1.9, bend[1] + 0.1]], look.shirt.shade, 0.5);
    line(ctx, [between(shoulder, elbow, 0.28), between(shoulder, elbow, 0.55)], look.shirt.shade, 0.4);
    ctx.globalAlpha = 1;
  }
}

/** The ear is the origin of the head. */
function reeceHead(ctx: CanvasRenderingContext2D, breeze: number, helmet = false) {
  const look = REECE;
  const b = breeze * 0.35;
  // Hair behind the neck, reaching the collar.
  paint(ctx, smooth([[-1, -4], [-5.2, -3.6], [-6, 0], [-5.7, 2.4], [-6.9 - b, 4.2], [-5.9 - b, 5.1], [-4.7 - b, 4.7], [-4, 5.9], [-2.6, 5], [-0.8, 2.6]]), look.hair, 1.2, 0);
  const face = new Path2D('M-1.2 -5.5 C1.5 -8 4 -7.3 4.5 -5.3 C4.9 -4 4.950 -3.2 5.150 -2.550 C5.3 -2 4.850 -1.7 5.050 -1.150 C5.4 -.2 6.3 .75 6.750 1.350 C6.950 1.750 6.3 2.050 5.6 2.080 C5.450 2.4 5.850 2.650 5.850 2.980 C5.850 3.250 5.550 3.3 5.350 3.420 C5.650 3.550 5.8 3.8 5.650 4.150 C5.5 4.450 5.2 4.5 5.250 4.850 C5.5 5.5 5.6 6.2 5.050 6.750 C4.3 7.450 3 7.3 1.9 6.650 C.6 5.9 -.6 5 -1.3 3.6 Z');
  paint(ctx, face, look.skin, 1.1, 0.4);
  // Short beard, trimmed along the jaw, and the moustache.
  ctx.save();
  ctx.clip(face);
  ctx.fillStyle = 'rgba(92, 58, 36, 0.86)';
  ctx.fill(new Path2D('M-.7 -1 C.4 -.6 .7 1.2 1.1 2.5 C1.7 3.9 3 4 3.7 3.5 C4 2.7 4.7 2.150 5.7 2.050 L6 2.7 C5.4 2.7 4.8 2.9 4.4 3.450 L5.3 3.550 L5.2 4.250 C4.7 4.250 4.5 4.5 4.7 4.850 L6.5 5 L6 8 L-2 7 L-2 0 Z'));
  ctx.restore();
  line(ctx, [[3.75, 2.95], [4.3, 3.45], [5.35, 3.42]], '#7a3a28', 0.42);
  // Brow and eye, one stroke each, and the cheekbone catching the sun.
  line(ctx, [[2.9, -2.35], [3.8, -2.95], [4.9, -2.8]], '#4a2e1d', 0.55);
  line(ctx, [[3.5, -1.05], [4.05, -1.35], [4.65, -1.05]], '#2c1c14', 0.42);
  ctx.fillStyle = '#2c1c14';
  ctx.beginPath(); ctx.ellipse(4.2, -0.98, 0.34, 0.4, 0, 0, 7); ctx.fill();
  line(ctx, [[2.55, -1.2], [2.2, -0.95]], look.skin.shade, 0.25);
  // Ear.
  paint(ctx, smooth([[-1.2, -0.9], [0, -1.4], [0.7, -0.4], [0.3, 1], [-0.4, 1.9], [-1.1, 1.1]]), look.skin, 0.6, 0);
  if (helmet) {
    // An open-face helmet: the beard and the curls at the collar still give him away.
    line(ctx, [[-0.6, 0.5], [0.8, 4], [2.6, 6.9]], '#2b2620', 0.55);
    paint(ctx, smooth([[5, -3.9], [5.3, -6.4], [3.2, -9.3], [-0.8, -10.3], [-5, -8.9], [-7.3, -5], [-7.2, -0.6], [-5.8, 2.1], [-2.2, 2.4], [0, 1.2], [0.9, -1.8], [2.3, -3.7]]), { base: '#efe7d4', shade: '#c4b594', rim: '#fffdf4' }, 1.7, 0.5);
    line(ctx, [[4.9, -5.3], [1.3, -5.6], [-2.8, -4.3], [-6.9, -2.4]], '#2f5d3a', 0.9);
    line(ctx, [[5, -4.2], [6.5, -4.3], [7.4, -3.7]], '#2b2620', 0.7);
    return;
  }
  // Hair swept back in three waves.
  paint(ctx, smooth([[4.75, -5.1], [4.9, -6.7], [3, -8.3], [0.2, -9], [-3, -8.5], [-5.5, -6.5], [-6.2, -4.2], [-6, -2.5], [-6.7, -0.6], [-6, 1.3], [-6.5, 2.8 + b * 0.3], [-4.9, 3.2], [-3.3, 2.2], [-1.7, 1.3], [-1.1, -0.9], [0.3, -1.9], [1.3, -3.7], [3, -5.3]]), look.hair, 1.5, 0.45);
  ctx.globalAlpha = 0.8;
  line(ctx, [[3.9, -6.2], [1, -7], [-2, -5.8], [-3.9, -3.2], [-4.3, 0.6]], look.hair.rim!, 0.42);
  line(ctx, [[2.4, -5.5], [0.2, -5.6], [-1.6, -3.7], [-2.6, -0.9], [-4.1, 1.9]], look.hair.rim!, 0.34);
  line(ctx, [[-2.4, -7.3], [-4.8, -5], [-5.7, -1.8], [-5.6, 1.4]], look.hair.shade, 0.45);
  line(ctx, [[-3.9, 2.9], [-5.3 - b, 4.2], [-5.9 - b, 4.5]], look.hair.rim!, 0.35);
  ctx.globalAlpha = 1;
  // Sunglasses pushed up into the hair.
  line(ctx, [[2.2, -8.1], [0.2, -5.2], [-0.8, -1.5]], '#1d1b18', 0.45);
  ctx.save();
  ctx.translate(3.2, -8.2);
  ctx.rotate(-0.72);
  ctx.fillStyle = '#1d1b18';
  ctx.beginPath(); ctx.roundRect(-1.5, -1.2, 3.1, 2.1, 0.9); ctx.fill();
  ctx.fillStyle = 'rgba(240, 190, 120, 0.75)';
  ctx.beginPath(); ctx.roundRect(-0.2, -0.85, 1.35, 0.5, 0.25); ctx.fill();
  ctx.restore();
}

function investorHead(ctx: CanvasRenderingContext2D, breeze: number) {
  const look = INVESTOR;
  // A low knot at the nape.
  paint(ctx, smooth([[-5.4, 1.2], [-7.6, 1.5], [-8.3, 3.7], [-6.8, 5.5], [-4.6, 5], [-3.8, 3]]), look.hair, 0.9, 0.35);
  const face = new Path2D('M-1.5 -5.5 C1.5 -7.6 3.9 -7 4.3 -5 C4.6 -3.8 4.6 -3.1 4.7 -2.5 C4.750 -2 4.550 -1.6 4.750 -1.050 C5.050 -.3 5.750 .6 6 1.1 C6.1 1.450 5.6 1.7 5.1 1.750 C5.050 2.1 5.5 2.3 5.5 2.650 C5.5 2.950 5.150 3 5.050 3.1 C5.350 3.250 5.4 3.550 5.2 3.850 C5 4.1 4.850 4.2 4.9 4.5 C5 5.1 4.9 5.7 4.3 6 C3.5 6.350 2.3 5.8 1.3 5.1 C.2 4.3 -.8 3.9 -1.5 3 Z');
  paint(ctx, face, look.skin, 1, 0.35);
  line(ctx, [[2.8, -2], [3.7, -2.5], [4.5, -2.2]], '#2a1c16', 0.38);
  line(ctx, [[3, -0.8], [3.7, -1.2], [4.4, -0.9]], '#1f1511', 0.42);
  ctx.fillStyle = '#1f1511';
  ctx.beginPath(); ctx.ellipse(3.85, -0.82, 0.3, 0.38, 0, 0, 7); ctx.fill();
  line(ctx, [[4.2, 3.150], [4.7, 3.1], [5.2, 2.95]], '#8f3f33', 0.5);
  paint(ctx, smooth([[2.6, -5], [-1, -6.5], [-5, -4.6], [-6.2, -1], [-5.6, 2.4], [-4.4, 4.1], [-2.8, 3.5], [-1.8, 1.9], [-0.8, -0.6], [1, -2.6]]), look.hair, 1.2, 0);
  line(ctx, [[0, -3.5], [-2.4, -1.4], [-4.4, 2.4]], look.hair.rim!, 0.3);
  paint(ctx, smooth([[-1, -0.6], [0.1, -0.9], [0.5, 0], [0, 1.2], [-0.8, 0.8]]), look.skin, 0.4, 0);
  ctx.fillStyle = '#d9ab5c';
  ctx.beginPath(); ctx.arc(-0.1, 1.9, 0.5, 0, 7); ctx.fill();
  // The straw hat, brim lifting a little in the wind.
  const b = breeze * 0.35;
  const straw: Tone = { base: '#e3c78d', shade: '#b8955a', rim: '#fbe9bd' };
  paint(ctx, smooth([[-5.5, -4.3], [-5.2, -8], [-2.6, -10.3], [1, -10.1], [3.4, -8.9], [4.4, -5]]), straw, 1.4, 0.45);
  ctx.fillStyle = '#17382e';
  ctx.fill(smooth([[-5.6, -4.2], [-5.5, -6.1], [-0.5, -6.6], [4.2, -6.3], [4.6, -4.8], [-0.5, -4.4]]));
  paint(ctx, smooth([[-11.5, -1.7 - b], [-6, -4.7], [0, -5.2], [6, -5], [10.8, -3.5 + b], [6, -3.8], [0, -3.7], [-6, -2.9]]), straw, 0.55, 0.35);
}

const SHOULDER: Record<'near' | 'far', [Point, Point]> = { near: [[-1.9, 22.9], [-1.8, 22]], far: [[2.4, 23.4], [1.7, 22.3]] };

/** A point on the body, seen from the hip; the spine bends a little more towards the shoulders. */
function spine(pose: Pose, x: number, y: number): Point {
  const a = pose.lean * (0.55 + 0.45 * Math.min(1, Math.max(0, y / 28)));
  return [x * Math.cos(a) + y * Math.sin(a), -pose.hip + x * Math.sin(a) - y * Math.cos(a)];
}

/** Bends Reece's arm so that the hand closes on `target` (measured from where he stands). */
export function reachFor(pose: Pose, side: 'near' | 'far', target: Point): Arm {
  const from = spine(pose, ...SHOULDER[side][0]);
  const dx = target[0] - from[0];
  const dy = target[1] - from[1];
  const palm = 2;
  const fore = FORE + palm;
  const d = Math.min(Math.hypot(dx, dy), UPPER + fore - 0.2);
  const lift = Math.acos((UPPER ** 2 + d * d - fore ** 2) / (2 * UPPER * d));
  const fold = Math.PI - Math.acos((UPPER ** 2 + fore ** 2 - d * d) / (2 * UPPER * fore));
  return { upper: Math.atan2(dx, dy) - lift, elbow: fold };
}
export const mixArm = (a: Arm, b: Arm, k: number): Arm => ({ upper: mix(a.upper, b.upper, k), elbow: mix(a.elbow, b.elbow, k) });

/** Draws one person. The caller sets the ground, the scale and the mirroring; `hold` is what lies in the lap, under the near hand. */
export function drawFigure(ctx: CanvasRenderingContext2D, look: Look, pose: Pose, hold?: () => void) {
  const lady = look === INVESTOR;
  ctx.save();
  ctx.translate(pose.x, 0);
  ctx.scale(look.scale, look.scale);
  const on = (x: number, y: number) => spine(pose, x, y);
  const b = pose.breeze;
  const breath = b * 0.12;

  drawArm(ctx, look, on(...SHOULDER.far[lady ? 1 : 0]), pose.armFar, pose.handFar ?? 'relaxed', true);
  drawLeg(ctx, look, on(1, 0), pose.far, true);
  drawLeg(ctx, look, on(-0.7, 0), pose.near, false);

  const neckTop = on(lady ? 2 : 2.3, lady ? 30 : 31);
  const headAngle = pose.lean * 0.4 + pose.head;
  paint(ctx, limb(on(0, 24), on(0.7, 27.5), neckTop, lady ? 2.5 : 3.7, lady ? 1.9 : 3.1, lady ? 1.9 : 3.1, 'round'), look.skin, 1.6, 0.3);

  if (lady) {
    paint(ctx, smooth([on(-2.1, 26), on(-4.8, 24.2), on(-5.7, 20), on(-5.3, 13), on(-4.3, 6.5), on(-6, 0), on(-6.1, -2.4), on(0, -3), on(5.4, -2.2), on(5, 1), on(4.1, 7), on(5.6 + breath, 14), on(6 + breath, 17.5), on(4.2, 22.5), on(2.7, 25)]), look.shirt, 2.6, 0.55);
    // Sash waist.
    ctx.strokeStyle = '#d9ab5c'; ctx.lineWidth = 1.1; ctx.lineCap = 'butt';
    ctx.stroke(smooth([on(-4.3, 6.4), on(0, 5.7), on(4.1, 6.6)], false));
  } else {
    // The untucked linen shirt: only the hem listens to the wind.
    const hem = b * 0.7;
    paint(ctx, smooth([on(-2.9, 28), on(-5.6, 26.4), on(-7.6, 22.5), on(-7.9, 15), on(-6.8, 7), on(-7.5 - hem, -2.2), on(-6.9 - hem, -4.6), on(-1, -5.6), on(5.6 - hem * 0.5, -4.9), on(6.7 - hem * 0.5, -2.8), on(6.5, 6), on(7.2 + breath, 15), on(6.5 + breath, 21.5), on(4.6, 25.3), on(3.2, 26.8)]), look.shirt, 3.1, 0.65);
    const fold = look.shirt.shade;
    line(ctx, [on(4.3, 25), on(5, 17), on(4.6, 7), on(4.5 - hem * 0.5, -4.6)], fold, 0.38);
    ctx.fillStyle = '#b39d78';
    for (const y of [19, 13, 7, 1]) { ctx.beginPath(); ctx.arc(...on(5.4, y), 0.3, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 0.75;
    line(ctx, [on(-5, 6), on(-2, 4.6), on(1, 5)], fold, 0.5);
    line(ctx, [on(-5.6, 2), on(-3, 0.8), on(-0.5, 1.2)], fold, 0.5);
    line(ctx, [on(3.6, 3), on(2, 1), on(1.7, -1.5)], fold, 0.4);
    ctx.globalAlpha = 1;
    // Open neck.
    ctx.fillStyle = look.skin.base;
    ctx.fill(smooth([on(1.9, 28), on(3.6, 26.6), on(5, 22), on(3.3, 24)]));
  }

  ctx.save();
  ctx.translate(...neckTop);
  ctx.rotate(headAngle);
  ctx.translate(-0.4, -4.6);
  if (lady) { ctx.scale(0.94, 0.94); investorHead(ctx, b); } else reeceHead(ctx, b, pose.helmet);
  ctx.restore();

  if (!lady) {
    // The collar stands in front of the hair.
    paint(ctx, smooth([on(-3.9, 28.2), on(-2.4, 30.2), on(1, 28.9), on(3.5, 27.3), on(4.3, 23.9), on(1.7, 25.3), on(-1.6, 26.9)]), look.shirt, 0.8, 0.4);
  }
  hold?.();
  drawArm(ctx, look, on(...SHOULDER.near[lady ? 1 : 0]), pose.armNear, pose.handNear ?? 'relaxed', false);
  ctx.restore();
}
