import portrait from './reece-portrait.webp';
import { INVESTOR, REECE, STRIDE, drawFigure, mixArm, mixPose, paint, reachFor, standing, walking, type Pose } from './figure';
import { drawBarn, drawGrass, drawHill, drawPalm, drawPaper, hillAt, ramp, seed, travelled, type Hill } from './land';

type Ctx = CanvasRenderingContext2D;
export interface Scene {
  /** Seconds until the story has been told; `loops` starts it over, otherwise it comes to rest. */
  length: number;
  loops?: boolean;
  /** The moment shown to visitors who ask for less motion. */
  still: number;
  /** A photograph the scene needs, and when the person in it is speaking. */
  photo?: string;
  speaks?: (t: number) => boolean;
  /** Where the clock starts the first time. */
  begin?: number;
  /** The scene idles until the page gives a cue; `cued` is the moment it came. */
  waits?: boolean;
  /** The longest he can take to reach his place, in seconds. */
  arrives?: number;
  draw: (ctx: Ctx, w: number, h: number, t: number, photo?: HTMLImageElement, cued?: number) => void;
}

const GOLD = '#d9a653';
const wind = (t: number, n = 0) => Math.sin(t * 1.5 + n) * 0.7 + Math.sin(t * 2.7 + n * 2) * 0.3;

function person(ctx: Ctx, look: typeof REECE, pose: Pose, x: number, y: number, s: number, flip = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  drawFigure(ctx, look, pose);
  ctx.restore();
}
function shadow(ctx: Ctx, x: number, y: number, s: number, color: string, reach = 30) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x - reach * 0.36 * s, y + 0.6 * s, reach * s * 0.72, 1.7 * s, 0, 0, 7);
  ctx.fill();
}

/* ---- 1. The walk: Reece shows an investor the plot he would choose, then invites you himself ---- */
const PACE = 40;
const LOOP = 25;
/** Seconds in one lap: they walk in, the view moves with them, they stop, point, and walk on. */
const FOLLOW: [number, number] = [2.9, 3.7];
const STOP: [number, number] = [7.6, 8.8];
const LEAVE: [number, number] = [14.4, 15.1];
const GONE = 18.8;
/** Reece himself: the drawing makes way for his own, unaltered photograph. */
const MEET: [number, number] = [16.6, 18.3];
const PART: [number, number] = [23.9, 25];
const camera = (at: number) => PACE * (travelled(at, ...FOLLOW) - travelled(at, ...STOP));
const PER_LOOP = camera(LOOP);

const walk: Scene = {
  length: LOOP,
  loops: true,
  begin: 3.4,
  still: 13.2,
  photo: portrait,
  speaks: (t) => t % LOOP > 18.5 && t % LOOP < 23.5,
  draw(ctx, w, h, t, photo) {
    const lap = Math.floor(t / LOOP);
    const at = t - lap * LOOP;
    const ground = h - Math.max(h * 0.2, 104);
    const s = ground * 0.0063;
    const k = h / 600;
    const seen = lap * PER_LOOP + camera(at);
    const near = seen * s;
    const meet = photo ? ramp(at, ...MEET) * (1 - ramp(at, ...PART)) : 0;

    // Their own way across the picture, in and out.
    const enter = (w * 0.53) / s + 30;
    const leave = (w * 0.47) / s + 80;
    const inPace = enter / (FOLLOW[0] + (FOLLOW[1] - FOLLOW[0]) / 2);
    const aside = Math.min(0, -enter + inPace * (at - travelled(at, ...FOLLOW)))
      + (leave / travelled(GONE, ...LEAVE)) * travelled(Math.min(at, GONE), ...LEAVE);
    const gone = seen + lap * (enter + leave) + aside;
    const moving = 1 - ramp(at, STOP[0] + 0.35, STOP[1]) + ramp(at, LEAVE[0], LEAVE[1]);

    // Late sun over the sea.
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
    sky.addColorStop(0, '#cfdcc4');
    sky.addColorStop(0.45, '#f1e7c6');
    sky.addColorStop(1, '#f3cf93');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const sun = [w * (0.73 - 0.23 * meet), h * (0.24 + 0.1 * meet)];
    const glow = ctx.createRadialGradient(sun[0], sun[1], 0, sun[0], sun[1], h * 0.42);
    glow.addColorStop(0, 'rgba(255, 236, 178, 0.95)');
    glow.addColorStop(1, 'rgba(255, 226, 160, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8ae55';
    ctx.beginPath(); ctx.arc(sun[0], sun[1], h * 0.052 + (Math.min(w * 0.42, h * 0.33) - h * 0.052) * meet, 0, 7); ctx.fill();

    const horizon = h * 0.415;
    drawHill(ctx, w, h, { base: horizon + 2, amp: 64 * k, length: 120 * k, shift: 90 }, near * 0.03, { top: '#a9b89a', foot: '#c4c7a0' });
    const sea = ctx.createLinearGradient(0, horizon, 0, h * 0.56);
    sea.addColorStop(0, '#a9c0ac');
    sea.addColorStop(1, '#6f9b8c');
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizon, w, h * 0.2);
    ctx.fillStyle = 'rgba(255, 238, 190, 0.85)';
    for (let i = 0; i < 15; i++) {
      const wide = (0.3 + seed(i)) * 34 * k * (0.75 + 0.25 * Math.sin(t * 0.9 + i * 2.1));
      ctx.beginPath();
      ctx.ellipse(sun[0] + (seed(i * 4) - 0.5) * (20 + i * 6) * k, horizon + (4 + i * 5) * k, wide, 1.1 * k, 0, 0, 7);
      ctx.fill();
    }

    const back: Hill = { base: h * 0.6, amp: 82 * k, length: 150 * k, shift: 700 };
    drawHill(ctx, w, h, back, near * 0.1, { top: '#8ba67c', foot: '#a5b582', crest: 'rgba(245, 226, 170, 0.7)', contour: 'rgba(236, 232, 190, 0.28)' });
    grove(ctx, w, back, near * 0.1, 46 * k, 27 * k, '#5d8060', '#7b9a68', t);

    // The hill with the plot. It is placed where they will stop and look.
    const slope: Hill = { base: ground * 0.825, amp: 74 * k, length: 205 * k, shift: 205 * k * 1.15 - w * 0.79 };
    const drift = near * 0.42;
    const between = PER_LOOP * s * 0.42;
    const lookAt = (lap + 1) * between + w * 0.79;
    drawHill(ctx, w, h, slope, drift, { top: '#5f8a55', foot: '#7fa062', crest: 'rgba(248, 224, 160, 0.8)', contour: 'rgba(224, 230, 176, 0.3)' });
    // Every lap has its own plot; barns and palms keep clear of all of them.
    for (let i = lap - 2; i <= lap + 4; i++) {
      if (i % 2) continue;
      const barn = w * 0.79 + (i + 0.5) * between;
      drawBarn(ctx, barn - drift, hillAt(slope, barn) + 7 * k, 30 * k);
    }
    grove(ctx, w, slope, drift, 40 * k, 50 * k, '#2f5b41', '#5c8a4c', t, (x) => {
      const off = (((x - w * 0.79) / between) % 1 + 1) % 1;
      return Math.min(off, 1 - off) * between > 84 * k && Math.abs(off - 0.5) * between > 16 * k;
    });
    plot(ctx, slope, lookAt, drift, k, ramp(at, 9.6, 11.6), ramp(at, 11, 12), 1 - ramp(at, 22, 23.4), t);

    // The path along the crest.
    const edge = (x: number) => ground + Math.sin((x + near) / (170 * k)) * 1.6 * k;
    const earth = ctx.createLinearGradient(0, ground, 0, h);
    earth.addColorStop(0, '#d3a468');
    earth.addColorStop(0.2, '#b98650');
    earth.addColorStop(0.22, '#4b7444');
    earth.addColorStop(1, '#234b36');
    drawGrass(ctx, -10, w + 10, edge, near, { gap: 9 * k, size: 25 * k, color: '#4c7a49', light: '#d2b062', time: t });
    ctx.fillStyle = earth;
    ctx.beginPath();
    ctx.moveTo(-5, h);
    for (let x = -5; x <= w + 5; x += 10) ctx.lineTo(x, edge(x));
    ctx.lineTo(w + 5, h);
    ctx.fill();
    ctx.fillStyle = 'rgba(112, 72, 40, 0.4)';
    for (let i = Math.floor(near / (31 * k)); i < (near + w) / (31 * k); i++) {
      ctx.beginPath();
      ctx.ellipse(i * 31 * k - near, ground + (4 + seed(i) * 13) * k, (2 + seed(i * 2) * 6) * k, 0.9 * k, 0, 0, 7);
      ctx.fill();
    }

    // Two people, two rhythms.
    const phase = gone / STRIDE;
    const show = ramp(at, 8.9, 9.9) * (1 - ramp(at, 13.5, 14.5));
    const invite = ramp(at, 3.9, 4.7) * (1 - ramp(at, 5.9, 6.7));
    const looks = ramp(at, 9.6, 10.4) * (1 - ramp(at, 13.6, 14.5));
    const agrees = ramp(at, 12, 12.4) * (1 - ramp(at, 13.2, 13.7));

    const rx = w * 0.53 + aside * s;
    const ix = rx - 47 * s;
    const lady = mixPose(standing(wind(t, 2)), walking(phase / 0.93 + 0.32, wind(t, 2)), Math.min(1, moving));
    lady.head -= looks * 0.07 - agrees * 0.09 * Math.sin((at - 12) * 5.5) ** 2;
    lady.armNear = { upper: lady.armNear.upper + (0.62 - lady.armNear.upper) * looks, elbow: lady.armNear.elbow + (1.95 - lady.armNear.elbow) * looks };
    shadow(ctx, ix, ground + 3 * k, s, 'rgba(72, 48, 28, 0.32)');
    person(ctx, INVESTOR, lady, ix, ground + 3 * k, s);

    const reece = mixPose(standing(wind(t)), walking(phase, wind(t)), Math.min(1, moving));
    const raise = Math.max(show, invite * 0.62);
    reece.armNear = { upper: reece.armNear.upper + ((show > 0 ? 1.29 : 1.7) - reece.armNear.upper) * raise, elbow: reece.armNear.elbow + ((show > 0 ? 0.1 : 0.34) - reece.armNear.elbow) * raise };
    reece.handNear = show > 0.35 ? 'point' : invite > 0.4 ? 'open' : 'relaxed';
    reece.head -= show * 0.02;
    reece.lean += show * 0.03;
    shadow(ctx, rx, ground + 5 * k, s, 'rgba(72, 48, 28, 0.36)');
    person(ctx, REECE, reece, rx, ground + 5 * k, s);

    drawPaper(ctx, w, h);
    if (photo && meet > 0) meetReece(ctx, photo, w, h, ramp(at, 17.7, 18.9) * (1 - ramp(at, 23.7, 24.5)), (at - 17.7) / 6.8);

    const verge = (x: number) => h - 12 * k - Math.sin((x + near * 1.35) / (120 * k)) * 9 * k;
    drawGrass(ctx, -20, w + 20, verge, near * 1.35, { gap: 8 * k, size: 62 * k, color: '#1c4331', light: '#6d8a45', time: t });
    ctx.fillStyle = '#1c4331';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 10; x += 10) ctx.lineTo(x, verge(x));
    ctx.lineTo(w + 10, h);
    ctx.fill();
  },
};

/**
 * Reece's own photograph, cut out and otherwise untouched: it is only moved and
 * scaled evenly, never bent, recoloured or redrawn. Life comes from the world
 * around him and a slow step closer.
 */
function meetReece(ctx: Ctx, photo: HTMLImageElement, w: number, h: number, here: number, time: number) {
  const wide = Math.min(w * 0.78, h * 0.74) * (1 + 0.05 * time);
  const tall = (wide * photo.naturalHeight) / photo.naturalWidth;
  if (here <= 0) return;
  ctx.save();
  ctx.globalAlpha = here;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, w * 0.5 - wide * 0.51, h * 0.12 - tall * 0.012 * time + (1 - here) * h * 0.025, wide, tall);
  ctx.restore();
}

function grove(ctx: Ctx, w: number, hill: Hill, scroll: number, gap: number, size: number, color: string, light: string, t: number, free?: (x: number) => boolean) {
  for (let i = Math.floor((scroll - 60) / gap); i < (scroll + w + 60) / gap; i++) {
    if (seed(i * 1.9) < 0.42) continue;
    const at = i * gap + seed(i) * gap * 0.7;
    if (free && !free(at)) continue;
    drawPalm(ctx, at - scroll, hillAt(hill, at) + size * 0.12, size * (0.75 + seed(i * 6) * 0.5), color, light, wind(t * 0.7, i), i);
  }
}

/** The chosen plot: its boundary is walked in gold, the ground warms, and the sun of the logo marks it. */
function plot(ctx: Ctx, hill: Hill, x: number, scroll: number, k: number, drawn: number, lit: number, alpha: number, t: number) {
  if (drawn <= 0 || alpha <= 0) return;
  const corners = ([[-52, 24], [30, 15], [64, 50], [-32, 70]] as const).map(([dx, dy]) => [x + dx * k - scroll, hillAt(hill, x + dx * k) + dy * k] as const);
  ctx.save();
  ctx.globalAlpha = alpha;
  const area = new Path2D();
  corners.forEach((c, i) => (i ? area.lineTo(...c) : area.moveTo(...c)));
  area.closePath();
  ctx.fillStyle = `rgba(244, 196, 98, ${0.78 * lit})`;
  ctx.fill(area);
  const sides = corners.map((c, i) => Math.hypot(corners[(i + 1) % 4][0] - c[0], corners[(i + 1) % 4][1] - c[1]));
  const round = sides.reduce((a, b) => a + b, 0);
  ctx.strokeStyle = '#fff3cf';
  ctx.lineWidth = 2.6 * k;
  ctx.lineJoin = 'round';
  ctx.setLineDash([round * drawn, round]);
  ctx.stroke(area);
  ctx.setLineDash([]);
  let reached = 0;
  corners.forEach((c, i) => {
    const up = ramp(round * drawn, reached - 1, reached + 24 * k);
    reached += sides[i];
    ctx.fillStyle = '#fff3cf';
    ctx.fillRect(c[0] - 1.5 * k, c[1] - 13 * k * up, 3 * k, 14 * k * up);
  });
  if (lit > 0) {
    const cx = (corners[0][0] + corners[1][0] + corners[2][0] + corners[3][0]) / 4;
    const cy = (corners[0][1] + corners[2][1]) / 2 - 2 * k;
    const lift = (1 - lit) * 16 * k + Math.sin(t * 1.6) * 1.2 * k;
    const r = 15 * k;
    ctx.globalAlpha = alpha * lit;
    ctx.fillStyle = 'rgba(30, 60, 40, 0.3)';
    ctx.beginPath(); ctx.ellipse(cx, cy, 9 * k, 2.6 * k, 0, 0, 7); ctx.fill();
    ctx.translate(cx, cy - lift);
    ctx.fillStyle = '#17382e';
    ctx.fill(new Path2D(`M0 0 C${-r * 0.35} ${-r * 0.7} ${-r} ${-r * 1.1} ${-r} ${-r * 1.85} A${r} ${r} 0 1 1 ${r} ${-r * 1.85} C${r} ${-r * 1.1} ${r * 0.35} ${-r * 0.7} 0 0 Z`));
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(0, -r * 1.9, r * 0.46, 0, 7); ctx.fill();
  }
  ctx.restore();
}

/* ---- The page itself as ground: a swell in the panel's colour ---- */
function swell(ctx: Ctx, w: number, h: number, color: string, top: (x: number) => number) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-2, h + 2);
  for (let x = -2; x <= w + 6; x += 6) ctx.lineTo(x, top(x));
  ctx.lineTo(w + 6, h + 2);
  ctx.fill();
}

/** Walks in from the edge and comes to a stop at `to`; the last step closes the feet. */
function arrive(t: number, distance: number, seconds: number, n = 0) {
  const speed = distance / (seconds - 0.45);
  const done = Math.min(distance, speed * (t - travelled(t, seconds - 0.9, seconds)));
  return { left: distance - done, pose: mixPose(standing(wind(t, n)), walking(done / STRIDE, wind(t, n)), 1 - ramp(t, seconds - 0.65, seconds)) };
}

/* ---- 2. The selection: he plants a marker where a place is worth it ---- */
const mark: Scene = {
  length: 9,
  still: 8.8,
  draw(ctx, w, h, t) {
    const rest = 1 - ramp(t, 7.4, 9);
    const top = (x: number) => h - 10 - h * 0.13 * Math.exp(-(((x - w * 0.5) / (w * 0.3)) ** 2));
    const s = h * 0.0083;
    const spot = w * 0.5;
    const grass = { gap: 7, size: h * 0.11, color: '#7f9c62', light: '#d2b06a', time: t };
    drawGrass(ctx, w * 0.12, w * 0.88, top, 0, grass);
    const fade = ctx.createLinearGradient(0, 0, w, 0);
    fade.addColorStop(0, 'rgba(47, 93, 58, 0)');
    fade.addColorStop(0.5, '#2f5d3a');
    fade.addColorStop(1, 'rgba(47, 93, 58, 0)');
    swell(ctx, w, h + 40, '#fbfbf6', top);
    // The line tapers out to both sides, like the mark in the logo.
    ctx.fillStyle = fade;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) ctx.lineTo(x, top(x) - 0.4);
    for (let x = w; x >= 0; x -= 6) ctx.lineTo(x, top(x) + 5 * Math.exp(-(((x - w * 0.5) / (w * 0.24)) ** 2)));
    ctx.fill();

    const { left, pose } = arrive(t, 118, 3.2);
    const planted = ramp(t, 3.9, 4.5);
    const bow = ramp(t, 3.2, 3.9) * (1 - ramp(t, 4.7, 5.6));
    const proud = ramp(t, 5.2, 6.3);
    pose.lean += bow * 0.3;
    pose.hip -= bow * 4;
    pose.near.x += bow * 5;
    pose.far.x -= bow * 4;
    pose.head += bow * 0.16 - proud * 0.05;
    const carry = 1 - ramp(t, 4.6, 5.3);
    // Hand on the hip once it stands.
    pose.armNear.upper += (-0.72 - pose.armNear.upper) * proud;
    pose.armNear.elbow += (1.4 - pose.armNear.elbow) * proud;
    pose.handNear = carry > 0.4 ? 'grip' : 'relaxed';
    const rx = spot - (22 + left) * s;
    const ry = top(rx) + 1;

    // The marker travels in his hand, then belongs to the ground.
    const px = spot - left * s;
    const foot = top(px) + 2 - (1 - planted) * 8 * s;
    const flag = ramp(t, 4.4, 5.6);
    drawMarker(ctx, px, foot, s, flag, wind(t, 1) * (0.3 + 0.7 * rest));
    const held = reachFor(pose, 'near', [(px - rx) / s, (foot - 40 * s - ry) / s]);
    pose.armNear = mixArm(pose.armNear, held, carry);
    person(ctx, REECE, pose, rx, ry, s);
  },
};

function drawMarker(ctx: Ctx, x: number, foot: number, s: number, flag: number, gust: number) {
  const head = foot - 62 * s;
  ctx.fillStyle = '#8a6237';
  ctx.beginPath(); ctx.roundRect(x - 0.9 * s, head, 1.8 * s, foot - head, 0.8 * s); ctx.fill();
  ctx.fillStyle = '#d8b27a';
  ctx.fillRect(x, head + s, 0.8 * s, foot - head - 2 * s);
  if (flag <= 0) return;
  const len = 27 * s * flag;
  const wave = gust * 2.4 * s;
  const cloth = new Path2D(`M${x} ${head + 2 * s} C${x + len * 0.35} ${head - 1.5 * s + wave} ${x + len * 0.6} ${head + 7 * s - wave} ${x + len} ${head + 5 * s + wave} C${x + len * 0.72} ${head + 13 * s - wave} ${x + len * 0.35} ${head + 11 * s + wave} ${x} ${head + 17 * s} Z`);
  paint(ctx, cloth, { base: '#2f5d3a', shade: '#214631' }, 2 * s, 0);
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = flag;
  ctx.beginPath(); ctx.arc(x + len * 0.33, head + 8.6 * s + wave * 0.2, 3 * s * flag, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
}

/* ---- 3. Private: an unhurried conversation at a small table ---- */
function seated(breeze: number): Pose {
  return {
    x: 0, hip: 27, lean: -0.05, head: 0.02, breeze,
    near: { x: 23, y: 0, pitch: 0 }, far: { x: 17.5, y: 0, pitch: 0 },
    armNear: { upper: 0.5, elbow: 1.02 }, armFar: { upper: 0.55, elbow: 0.9 },
  };
}
function chair(ctx: Ctx, x: number, y: number, s: number, flip: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.strokeStyle = '#6d4a2b';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M-13.5 -48 C-11.5 -38 -9.5 -30 -8.5 -20.5 L-12 -.5 M11 -20.5 L12.5 -.5 M-9 -20.5 H11.5'));
  ctx.strokeStyle = '#b78a55';
  ctx.lineWidth = 0.7;
  ctx.stroke(new Path2D('M-12.8 -47.5 C-10.8 -38 -8.8 -30 -7.9 -20.9 H11'));
  ctx.restore();
}
const talk: Scene = {
  length: 12,
  still: 4.4,
  draw(ctx, w, h, t) {
    const color = '#17382e';
    const calm = 1 - ramp(t, 10.6, 12);
    const top = (x: number) => h * 0.86 - h * 0.05 * Math.sin((x / w) * Math.PI) + h * 0.05 * (1 - x / w);
    const s = h * 0.0094;
    const mid = w * 0.56;
    const y = top(mid) + 1.5 * s;
    drawGrass(ctx, 0, w, top, 0, { gap: 9, size: h * 0.085, color, light: '#3f5e38', time: t });
    swell(ctx, w, h, color, top);
    const talkA = (ramp(t, 1, 1.7) * (1 - ramp(t, 4.6, 5.4)) + ramp(t, 8.4, 9.1) * (1 - ramp(t, 10.6, 11.6)));
    const talkB = ramp(t, 5.4, 6.2) * (1 - ramp(t, 7.7, 8.5));

    const guest = seated(wind(t, 2) * calm);
    guest.armNear.upper += talkB * 0.3;
    guest.armNear.elbow += talkB * (0.42 + 0.14 * Math.sin(t * 3.2));
    guest.handNear = talkB > 0.4 ? 'open' : 'relaxed';
    guest.lean += talkA * 0.09;
    guest.head += 0.07 * talkA * Math.sin(t * 2.4) ** 2;
    chair(ctx, mid - 41 * s, y, s, false);
    person(ctx, INVESTOR, guest, mid - 40 * s, y, s);

    const host = seated(wind(t) * calm);
    host.armNear.upper += talkA * 0.36;
    host.armNear.elbow += talkA * (0.3 + 0.16 * Math.sin(t * 3));
    host.handNear = talkA > 0.4 ? 'open' : 'relaxed';
    host.lean += talkA * 0.12;
    host.head += 0.07 * talkB * Math.sin(t * 2.6) ** 2;
    chair(ctx, mid + 42 * s, y, s, true);
    person(ctx, REECE, host, mid + 41 * s, y, s, true);

    ctx.save();
    ctx.translate(mid, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#5a3c23';
    ctx.fill(new Path2D('M-1.2 -30 H1.2 L1.6 -3 C5 -2.5 7 -1.5 8 0 H-8 C-7 -1.5 -5 -2.5 -1.6 -3 Z'));
    ctx.fillStyle = '#a87c49';
    ctx.beginPath(); ctx.roundRect(-14, -32.5, 28, 2.8, 1.4); ctx.fill();
    ctx.fillStyle = '#d8b27a';
    ctx.beginPath(); ctx.roundRect(-13.5, -32.5, 27, 0.9, 0.45); ctx.fill();
    // The plan between them, two coffees.
    ctx.fillStyle = '#fbf6e8';
    ctx.fill(new Path2D('M-6.5 -32.7 L5.5 -32.7 L6.8 -34 L-5 -33.7 Z'));
    for (const cup of [-9.6, 9.4]) {
      ctx.fillStyle = '#f7f1e2';
      ctx.fill(new Path2D(`M${cup - 1.7} -36 H${cup + 1.7} L${cup + 1.2} -32.6 H${cup - 1.2} Z`));
      ctx.strokeStyle = `rgba(255, 248, 230, ${0.55 * calm})`;
      ctx.lineWidth = 0.45;
      const d = Math.sin(t * 1.7 + cup) * 0.9;
      ctx.stroke(new Path2D(`M${cup} -37 C${cup + d} -38.5 ${cup - d} -40 ${cup + d * 0.6} -42`));
    }
    ctx.restore();
  },
};

/* ---- 4. Why Lombok: the scooter he actually rides to every plot ---- */
/** The scooter is drawn smaller than the people are; this makes the two agree. */
const SCOOTER = 1.42;
function wheel(ctx: Ctx, x: number, r: number, turn: number) {
  ctx.save();
  ctx.translate(x, -r);
  ctx.rotate(turn);
  ctx.fillStyle = '#1f2320';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7b8078';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, 7); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.66); ctx.stroke();
  }
  ctx.fillStyle = '#a5aaa0';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, 7); ctx.fill();
  ctx.restore();
}
const ride: Scene = {
  length: 9,
  still: 8.8,
  draw(ctx, w, h, t) {
    const color = '#fbfbf6';
    const top = (x: number) => h * 0.86 - h * 0.13 * Math.sin((x / w) * Math.PI * 0.95 + 0.25) ** 2;
    const s = h * 0.0074;
    const calm = 1 - ramp(t, 7.4, 9);
    const goal = w * 0.5;
    const distance = goal + 80 * s;
    const secs = 4.2;
    const speed = distance / (secs - 0.9);
    const x = -80 * s + Math.min(distance, speed * (t - travelled(t, secs - 1.8, secs)));
    const slowing = ramp(t, secs - 1.5, secs - 0.5) * (1 - ramp(t, secs - 0.1, secs + 0.5));
    const parked = ramp(t, secs - 0.1, secs + 0.5);
    drawGrass(ctx, 0, w, top, 0, { gap: 8, size: h * 0.1, color: '#6b8d50', light: '#d6b469', time: t });
    swell(ctx, w, h, color, top);
    const back = top(x - 26 * s);
    const front = top(x + 31 * s);
    const jolt = (1 - parked) * Math.sin(x * 0.11) * 0.35;

    ctx.save();
    ctx.translate(x, (back * 31 + front * 26) / 57 + 0.6 * s);
    ctx.rotate(Math.atan2(front - back, 57 * s));
    ctx.scale(s * SCOOTER, s * SCOOTER);
    if (parked < 1) {
      ctx.fillStyle = 'rgba(214, 180, 118, 0.42)';
      for (let i = 0; i < 6; i++) {
        const age = (t * 1.6 + i / 6) % 1;
        ctx.globalAlpha = (1 - age) * (1 - parked);
        ctx.beginPath(); ctx.arc(-26 - age * 24, -2.5 - age * 6 * seed(i), 1.4 + age * 4.5, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    wheel(ctx, -18, 8, x / (8 * s * SCOOTER));
    wheel(ctx, 21.5, 8, x / (8 * s * SCOOTER));
    ctx.translate(0, jolt + slowing * 0.5);
    ctx.rotate(slowing * 0.022);
    // Rider: hands on the bars; one foot goes down once it stops, then he looks up at the view.
    const rider = seated(wind(t) * calm);
    rider.helmet = true;
    rider.hip = 47;
    rider.lean = 0.12 - slowing * 0.08 - parked * 0.1;
    rider.head = -0.05 - parked * 0.08;
    rider.far = { x: 27, y: -18.5, pitch: 0 };
    rider.near = { x: 27 - parked * 18, y: -18.5 * (1 - parked) - 3 * Math.sin(parked * Math.PI), pitch: 0 };
    const bars: [number, number] = [28.5, -64];
    rider.armFar = reachFor(rider, 'far', bars);
    rider.armNear = mixArm(reachFor(rider, 'near', bars), { upper: 0.3, elbow: 0.95 }, parked);
    rider.handNear = parked > 0.6 ? 'relaxed' : 'grip';
    rider.handFar = 'grip';

    const body = { base: '#c2a57d', shade: '#957a55', rim: '#ecd4a6' };
    const dark = { base: '#2c302c', shade: '#1b1e1b' };
    // Fork, exhaust and swing arm sit behind the body.
    ctx.strokeStyle = '#3b403b'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.stroke(new Path2D('M21.5 -8 L15.5 -28 M-18 -8 L-3 -12'));
    paint(ctx, new Path2D('M-31 -13.5 L-17 -9.5 L-16 -12.5 L-29.5 -17.5 Z'), { base: '#8b918a', shade: '#5d635d' }, 0.8, 0);
    // Tail, seat and step-through.
    paint(ctx, new Path2D('M-30 -30 C-24 -31 -14 -28 -4 -27 C0 -24 2 -15 6 -13 L15 -12.5 C16 -10 14 -8 11 -7.5 L-6 -7.5 C-10 -9 -11 -13 -14 -16 C-20 -19 -27 -23 -30 -30 Z'), dark, 1, 0);
    paint(ctx, new Path2D('M-31.5 -30.5 C-25 -32 -14 -29 -5 -26 C-3 -22 -4 -18 -8 -17 C-16 -18 -26 -22 -31.5 -30.5 Z'), body, 1.4, 0.5);
    paint(ctx, new Path2D('M-26 -32.5 C-18 -35 -12 -31.5 -4 -31 C0 -30.5 3 -28 3 -26 C-6 -26 -16 -28.5 -26 -30.5 Z'), { base: '#23201c', shade: '#151310' }, 0.8, 0);
    ctx.save();
    ctx.translate(-10, 0);
    ctx.scale(1 / SCOOTER, 1 / SCOOTER);
    drawFigure(ctx, REECE, rider);
    ctx.restore();
    // Shield, screen, lamp and mudguard in front of his knees.
    paint(ctx, new Path2D('M13 -41 C17 -40 23 -34 25.5 -27 C24 -23 21 -21 18.5 -20 C16 -16 14 -13 9 -11 C12 -18 13 -28 13 -41 Z'), body, 1.5, 0.5);
    paint(ctx, new Path2D('M12.5 -18 C14.5 -15.5 14 -12 10 -9.5 L4 -9 C8 -11 11 -14 12.5 -18 Z'), dark, 0.6, 0);
    paint(ctx, new Path2D('M13.5 -20.5 C20 -21 27 -18.5 30.5 -12 C26 -16 20 -17 15 -15.5 Z'), body, 0.8, 0.35);
    ctx.fillStyle = 'rgba(222, 235, 230, 0.72)';
    ctx.fill(new Path2D('M12.7 -41 C13.5 -47 14.5 -50 15 -52 C18.5 -47 20.5 -42 21 -37 C18 -40 15.5 -41 12.7 -41 Z'));
    ctx.fillStyle = '#fff0c2';
    ctx.fill(new Path2D('M20.5 -32.5 C23 -31 24.5 -29 25.2 -27 C23 -26.5 21 -28 20 -30 Z'));
    ctx.strokeStyle = '#1b1e1b'; ctx.lineWidth = 1.8;
    ctx.stroke(new Path2D('M14.5 -41 L9.5 -44.5'));
    ctx.lineWidth = 0.7;
    ctx.stroke(new Path2D('M12.5 -43 L10.5 -51'));
    ctx.fillStyle = '#1b1e1b';
    ctx.beginPath(); ctx.ellipse(10.2, -52.2, 2.3, 1.5, -0.3, 0, 7); ctx.fill();
    ctx.restore();
  },
};

/* ---- 5. The invitation: he walks up and greets you ---- */
const greet: Scene = {
  length: 8,
  still: 3.9,
  draw(ctx, w, h, t) {
    // The ground is whatever the page puts below the picture.
    const color = (ctx.canvas && getComputedStyle(ctx.canvas).getPropertyValue('--ground').trim()) || '#eaeedf';
    const calm = 1 - ramp(t, 6.4, 8);
    const top = (x: number) => h * 0.88 - h * 0.075 * Math.sin((x / w) * Math.PI * 0.9 + 0.3);
    const s = h * 0.0078;
    drawGrass(ctx, 0, w, top, 0, { gap: 7, size: h * 0.075, color: '#7e9a5f', light: '#d6b469', time: t });
    swell(ctx, w, h, color, top);
    const goal = w * 0.56;
    const distance = (w - goal) / s + 24;
    const { left, pose } = arrive(t, distance, Math.max(2, distance / 40));
    const secs = Math.max(2, distance / 40);
    const hello = ramp(t, secs - 0.1, secs + 0.7) * (1 - ramp(t, secs + 3, secs + 4));
    const wave = Math.sin((t - secs) * 7) * 0.2 * (1 - ramp(t, secs + 1.9, secs + 2.7));
    pose.armNear.upper += (1.38 - pose.armNear.upper) * hello;
    pose.armNear.elbow += (1.4 + wave - pose.armNear.elbow) * hello;
    pose.handNear = hello > 0.35 ? 'open' : 'relaxed';
    pose.head -= hello * 0.05;
    pose.breeze *= calm;
    const x = goal + left * s;
    person(ctx, REECE, pose, x, top(x) + s, s, true);
  },
};

/* ---- 6. The view: he climbs a hill and Lombok appears as he looks at it ---- */
const look: Scene = {
  length: 12,
  still: 11.9,
  draw(ctx, w, h, clock) {
    const k = h / 330;
    const s = h * 0.0057;
    const spot = w * (w < 600 ? 0.31 : 0.27);
    /** The panel's rounded corners stay clear of the hill. */
    const corner = 42;
    // A narrow screen has a shorter climb; the story then starts that much sooner.
    const climb = Math.min(120, (spot - corner) / s);
    const secs = Math.max(2, climb / 36);
    const t = clock + Math.max(0, 3.6 - secs);
    const calm = 1 - ramp(t, 10.4, 12);
    // The hill is the panel below, swelling up to carry him and running out flat at both ends.
    const top = (x: number) => {
      const from = (x - spot) / (w * (x < spot ? 0.15 : 0.3));
      const ends = ramp(x, corner, corner + w * 0.1) * (1 - ramp(x, w * 0.8, w - corner));
      return h - h * 0.25 * Math.exp(-(from ** 2)) * ends;
    };

    const line = ramp(t, 3.9, 7.4);
    const wash = ramp(t, 4.9, 8.6);
    const rise = ramp(t, 7.4, 10.4);
    const horizon = h * 0.64;
    const far: Hill = { base: horizon + 3 * k, amp: 74 * k, length: 105 * k, shift: 60 * k - w * 0.45 };
    const cape: Hill = { base: h * 0.98, amp: 128 * k, length: 190 * k, shift: 262 * k - w * 0.86 };
    if (wash > 0) {
      const sun = [w * 0.6, horizon + 26 * k - rise * 92 * k];
      const glow = ctx.createRadialGradient(sun[0], sun[1], 0, sun[0], sun[1], Math.min(sun[1], h * 0.44));
      glow.addColorStop(0, `rgba(248, 214, 140, ${0.35 + 0.45 * rise})`);
      glow.addColorStop(1, 'rgba(248, 224, 170, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.arc(sun[0], sun[1], 21 * k, 0, 7); ctx.fill();
      drawHill(ctx, w, horizon + 3 * k, far, 0, { top: '#a3b596', foot: '#c6cba6' });
      const sea = ctx.createLinearGradient(0, horizon, 0, h);
      sea.addColorStop(0, '#b4c9b5');
      sea.addColorStop(1, '#6f9b8c');
      ctx.fillStyle = sea;
      ctx.fillRect(0, horizon, w, h);
      ctx.fillStyle = `rgba(255, 238, 190, ${0.85 * rise})`;
      for (let i = 0; i < 11; i++) {
        const wide = (0.3 + seed(i)) * 22 * k * (0.75 + 0.25 * Math.sin(t * 0.9 * calm + i * 2.1));
        ctx.beginPath();
        ctx.ellipse(sun[0] + (seed(i * 4) - 0.5) * (14 + i * 5) * k, horizon + (4 + i * 6) * k, wide, k, 0, 0, 7);
        ctx.fill();
      }
      drawHill(ctx, w, h, cape, 0, { top: '#5f8a55', foot: '#8aa868', contour: 'rgba(224, 230, 176, 0.34)' });
      const barn = w * 0.8;
      if (w > 600) drawBarn(ctx, barn, hillAt(cape, barn) + 6 * k, 27 * k);
      for (let i = 0; i < 16; i++) {
        const x = w * (0.66 + (i + seed(i) * 0.8) * 0.02);
        if (w > 600 ? Math.abs(x - barn) < 30 * k : i % 2) continue;
        const size = (36 + seed(i * 6) * 26) * k * ramp(t, 6.2 + i * 0.12, 7.8 + i * 0.12);
        if (size > 1) drawPalm(ctx, x, hillAt(cape, x) + 5 * k, size, '#2f5b41', '#5c8a4c', wind(t * 0.7, i) * calm, i);
      }
      // Colour arrives from where he stands, and the picture has no frame.
      const edge = spot + (w * 1.3 - spot) * wash;
      const soft = w * 0.24;
      const only = (from: number, to: number) => {
        const g = ctx.createLinearGradient(from, 0, to, 0);
        g.addColorStop(0, 'rgba(0, 0, 0, 0)');
        g.addColorStop(1, '#000');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      only(spot - w * 0.1, spot + w * 0.16);
      only(w * 0.985, w * 0.84);
      only(edge, edge - soft);
      ctx.restore();
    }
    // First only the line of the land, drawn in gold.
    if (line > 0) {
      const ink = ctx.createLinearGradient(spot, 0, w, 0);
      ink.addColorStop(0, 'rgba(201, 146, 62, 0)');
      ink.addColorStop(0.2, '#c9923e');
      ink.addColorStop(0.75, '#c9923e');
      ink.addColorStop(0.97, 'rgba(201, 146, 62, 0)');
      ctx.save();
      ctx.beginPath(); ctx.rect(spot, 0, (w - spot) * line, h); ctx.clip();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      for (const hill of [far, cape]) {
        const ridge = new Path2D();
        let on = false;
        for (let x = spot; x <= w; x += 5) {
          const y = hillAt(hill, x);
          const hidden = hill === far && (y > horizon || y > hillAt(cape, x));
          if (hidden) on = false;
          else if (on) ridge.lineTo(x, y);
          else { ridge.moveTo(x, y); on = true; }
        }
        ctx.globalAlpha = hill === far ? 1 - 0.6 * wash : 1;
        ctx.stroke(ridge);
      }
      ctx.restore();
    }

    drawGrass(ctx, w * 0.07, w * 0.86, top, 0, { gap: 8 * k, size: h * 0.085, color: '#17382e', light: '#6d8a45', time: t * 0.6 });
    ctx.save();
    ctx.beginPath(); ctx.rect(corner, 0, w - corner * 2, h); ctx.clip();
    swell(ctx, w, h, '#17382e', top);
    ctx.restore();

    const { left, pose } = arrive(clock, climb, secs);
    const shade = ramp(t, 4.2, 5.1) * (1 - ramp(t, 8.2, 9.2));
    const ease = ramp(t, 9, 10.2);
    pose.breeze *= 0.3 + 0.7 * calm;
    pose.lean += shade * 0.03;
    pose.head += -0.03 * shade - 0.05 * ease;
    const brow = reachFor(pose, 'near', [9.5, -91]);
    pose.armNear = mixArm(pose.armNear, brow, shade);
    pose.armNear = mixArm(pose.armNear, { upper: -0.72, elbow: 1.4 }, ease);
    const x = spot - left * s;
    ctx.save();
    ctx.globalAlpha = ramp(clock, 0, 0.7);
    person(ctx, REECE, pose, x, top(x) + s, s);
    ctx.restore();
  },
};

/* ---- 7. The end of the line: he comes up with the papers, waits for the sun, and shows you in ---- */
/** Where the top of the hill is, as parts of the picture; gh-buying.css lands the line on the same spot. */
const CREST = { x: 0.55, y: 0.25 };
const meet: Scene = {
  length: 7.4,
  still: 99,
  waits: true,
  arrives: 5,
  draw(ctx, w, h, t, _photo, cued = Infinity) {
    const s = h * 0.0061;
    const corner = 42;
    const peak = w * CREST.x;
    const spot = peak - 33 * s;
    const top = (x: number) => {
      const from = (x - peak) / (w * (x < peak ? 0.27 : 0.17));
      const ends = ramp(x, corner, corner + w * 0.14) * (1 - ramp(x, w * 0.84, w - corner));
      return h - h * CREST.y * Math.exp(-(from ** 2)) * ends;
    };
    const climb = (spot - corner) / s;
    const secs = Math.max(2, climb / 38);
    const since = Math.max(-1, t - Math.max(cued, secs));
    const calm = 1 - ramp(since, 5.6, 7.4);

    drawGrass(ctx, w * 0.13, w * 0.82, top, 0, { gap: 7, size: h * 0.075, color: '#17382e', light: '#6d8a45', time: t * 0.6 });
    ctx.save();
    ctx.beginPath(); ctx.rect(corner, 0, w - corner * 2, h); ctx.clip();
    swell(ctx, w, h, '#17382e', top);
    ctx.restore();

    const { left, pose } = arrive(t, climb, secs);
    const hello = ramp(since, 0.15, 0.95) * (1 - ramp(since, 2.9, 3.8));
    const wave = Math.sin((since - 0.5) * 7) * 0.2 * ramp(since, 0.6, 1) * (1 - ramp(since, 2.3, 2.9));
    const show = ramp(since, 3.1, 4.2);
    pose.breeze *= 0.3 + 0.7 * calm;
    pose.head += 0.06 * show - 0.05 * hello;
    pose.lean += 0.045 * show;
    // The papers stay in the crook of the far arm; the near one is free to greet.
    pose.armFar = { upper: 0.1, elbow: 1.28 };
    pose.handFar = 'grip';
    pose.armNear = mixArm(pose.armNear, { upper: 1.38, elbow: 1.4 + wave }, hello);
    pose.armNear = mixArm(pose.armNear, { upper: 1.02, elbow: 0.16 }, show);
    pose.handNear = hello > 0.35 || show > 0.35 ? 'open' : 'relaxed';

    const x = spot - left * s;
    ctx.save();
    ctx.globalAlpha = ramp(t, 0, 0.7);
    ctx.translate(x, top(x) + s);
    ctx.scale(s, s);
    drawFolder(ctx, pose);
    drawFigure(ctx, REECE, pose);
    ctx.restore();
  },
};

/** A green folder with the sun of the logo, its papers showing along the top. */
function drawFolder(ctx: Ctx, pose: Pose) {
  ctx.save();
  ctx.translate(12.5 + pose.lean * 20, -pose.hip - 12);
  ctx.rotate(0.13 + pose.lean);
  ctx.fillStyle = '#fbf6e8';
  ctx.beginPath(); ctx.roundRect(-7.2, -11.6, 14.6, 20, 0.6); ctx.fill();
  paint(ctx, new Path2D('M-8 -9.600 Q-8 -10.400 -7.200 -10.400 H-2.400 L-1 -8.800 H7.600 Q8.400 -8.800 8.400 -8 V9.600 Q8.400 10.400 7.600 10.400 H-7.200 Q-8 10.400 -8 9.600 Z'), { base: '#3b6f48', shade: '#27512f', rim: '#7d9f68' }, 1, 0.35);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(4.2, -3.6, 1.9, 0, 7); ctx.fill();
  ctx.restore();
}

/* ---- 8. Field notes: he writes on a stone in the grass, and a leaf of the page's own vine lands in his notebook ---- */
/** The open notebook on his knees: its near edge, and how far the page reaches away from us. */
const BOOK = { from: [8.5, -33.6], to: [22.5, -37.4], deep: [2.6, -4.6] } as const;
const onPage = (along: number, across: number): [number, number] => [
  BOOK.from[0] + (BOOK.to[0] - BOOK.from[0]) * along + BOOK.deep[0] * across,
  BOOK.from[1] + (BOOK.to[1] - BOOK.from[1]) * along + BOOK.deep[1] * across,
];
const write: Scene = {
  length: 13,
  still: 99,
  draw(ctx, w, h, t) {
    const s = h * 0.0083;
    const spot = w * (w < 480 ? 0.4 : 0.44);
    const top = (x: number) => h - h * 0.2 * Math.exp(-(((x - spot) / (w * 0.36)) ** 2)) * (1 - ramp(x, w * 0.72, w * 0.98));
    const calm = 1 - ramp(t, 11.2, 13);
    const ground = top(spot) + 1.5 * s;

    // The stone is older than the grass: it lies in the ground, and the blades stand in front of it.
    ctx.save();
    ctx.translate(spot, ground);
    ctx.scale(s, s);
    const stone = new Path2D('M-25 5 C-25.500 -1 -23.500 -6 -19.500 -9.500 C-17.500 -13.500 -14.500 -18.600 -9.500 -20.300 C-4 -21.900 3.500 -21.600 8.500 -20.500 C11.500 -19.600 12.500 -15.500 14.500 -11.500 C17 -7.500 17.500 -1 18 5 Z');
    paint(ctx, stone, { base: '#b3ad97', shade: '#8a8570', rim: '#dcd6c0' }, 2.4, 0.5);
    ctx.clip(stone);
    ctx.fillStyle = 'rgba(108, 103, 84, 0.42)';
    ctx.fill(new Path2D('M-19.500 -9.500 C-13 -8.500 -8 -11 -3.500 -9 C-1 -5 -3 1 -1 6 H-26 V-4 Z'));
    ctx.fillStyle = 'rgba(109, 138, 69, 0.5)';
    ctx.fill(new Path2D('M-25 6 C-22 -3 -17 -3.500 -13 -.5 C-9 1 -7 2 -6 6 Z'));
    ctx.restore();

    drawGrass(ctx, 0, w * 0.94, top, 0, { gap: 7, size: h * 0.085, color: '#4a6f38', light: '#8fa763', time: t * 0.7 });
    swell(ctx, w, h, '#2f5d3a', top);

    // He writes, looks up when the leaf comes past, and goes on once it has landed.
    const busy = Math.max(1 - ramp(t, 3.6, 4.2), ramp(t, 8.6, 9.3) * (1 - ramp(t, 11.2, 11.9)));
    const watch = ramp(t, 3.7, 4.6) * (1 - ramp(t, 6.6, 7.9));
    const fall = ramp(t, 3.2, 7.4);
    const pose: Pose = {
      ...seated(wind(t) * (0.25 + 0.75 * calm)),
      lean: 0.13 - 0.1 * watch,
      head: 0.3 - 0.52 * watch + 0.012 * Math.sin(t * 1.3) * calm,
      handNear: 'grip',
      handFar: 'grip',
    };
    const row = (t * 0.42) % 1;
    const nib = onPage(0.3 + 0.34 * row * busy, 0.42 + 0.06 * Math.sin(t * 17) * busy);
    const rest = 1.6 * (1 - busy);
    pose.armNear = reachFor(pose, 'near', [nib[0] - 1.6, nib[1] - 2.6 - rest]);
    pose.armFar = reachFor(pose, 'far', onPage(0.8, 1.05));

    ctx.save();
    ctx.translate(spot, ground);
    ctx.scale(s, s);
    drawFigure(ctx, REECE, pose, () => {
      const quad = (drop: number, grow: number) => {
        ctx.beginPath();
        ctx.moveTo(...lower(onPage(-grow, -grow), drop));
        ctx.lineTo(...lower(onPage(1 + grow, -grow), drop));
        ctx.lineTo(...lower(onPage(1 + grow, 1 + grow), drop));
        ctx.lineTo(...lower(onPage(-grow, 1 + grow), drop));
        ctx.closePath();
        ctx.fill();
      };
      const lower = ([x, y]: [number, number], drop: number): [number, number] => [x, y + drop];
      ctx.fillStyle = '#1f4a30'; quad(1.1, 0.05);
      ctx.fillStyle = '#d8cba9'; quad(0.5, 0);
      ctx.fillStyle = '#fdf9ee'; quad(0, 0);
      ctx.lineCap = 'round';
      ctx.lineWidth = 0.32;
      ctx.strokeStyle = 'rgba(23, 56, 46, 0.55)';
      for (const [n, end] of [0.44, 0.38, 0.42].entries()) {
        ctx.beginPath(); ctx.moveTo(...onPage(0.08, 0.84 - n * 0.2)); ctx.lineTo(...onPage(end, 0.84 - n * 0.2)); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(23, 56, 46, 0.25)';
      ctx.beginPath(); ctx.moveTo(...onPage(0.5, 0)); ctx.lineTo(...onPage(0.5, 1)); ctx.stroke();
      // The pen.
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(nib[0], nib[1] - rest); ctx.lineTo(nib[0] - 3.4, nib[1] - 7.4 - rest); ctx.stroke();
    });

    // The leaf swings down on the wind and stays on the right-hand page.
    const land = onPage(0.72, 0.5);
    const loose = 1 - fall;
    ctx.globalAlpha = ramp(t, 3.2, 3.8);
    ctx.translate(land[0] + loose * 66 + Math.sin(fall * 11) * 9 * loose, land[1] - loose * 46);
    ctx.rotate(-0.5 + Math.sin(fall * 11 + 1) * 1.1 * loose);
    ctx.scale(1, 0.62 + 0.38 * loose);
    ctx.fillStyle = '#6d8a45';
    ctx.fill(new Path2D('M0 0 C-.6 -1.600 -2.400 -1.500 -3.200 -2.900 C-2.300 -3.200 -2 -3.800 -2.200 -5 C-1.200 -4.900 -.5 -5.700 0 -7.200 C.5 -5.700 1.200 -4.900 2.200 -5 C2 -3.800 2.300 -3.200 3.200 -2.900 C2.400 -1.500 .6 -1.600 0 0 Z'));
    ctx.strokeStyle = '#4a6f38';
    ctx.lineWidth = 0.35;
    ctx.stroke(new Path2D('M0 1.600 V-5.400'));
    ctx.restore();
  },
};

/* ---- 9. The private way in: he opens the garden gate and the evening comes through it ---- */
const gate: Scene = {
  length: 11,
  still: 99,
  draw(ctx, w, h, t) {
    const s = h * 0.0049;
    const corner = 42;
    const wide = w > 820;
    const gx = w * (wide ? 0.29 : 0.54);
    const broad = Math.min(w * 0.3, 118 * s);
    const spot = gx - 45 * s;
    const top = (x: number) => {
      const from = (x - gx) / broad;
      const along = (x - w * 0.78) / (w * 0.15);
      const ends = ramp(x, corner, corner + broad * 0.5) * (1 - ramp(x, w - corner - broad * 0.5, w - corner));
      return h - h * (0.2 * Math.exp(-(from ** 2)) + (wide ? 0.085 * Math.exp(-(along ** 2)) : 0)) * ends;
    };
    const climb = (spot - corner) / s;
    const secs = Math.max(2, climb / 38);
    const since = Math.max(-1, t - secs);
    const calm = 1 - ramp(t, 9.4, 11);
    const reach = ramp(since, 0.05, 0.75) * (1 - ramp(since, 1.5, 2.1));
    const open = ramp(since, 0.8, 3);
    const show = ramp(since, 1.9, 2.9);
    const rise = ramp(since, 1.2, 4.6);

    // On a wide page the same hill runs on to a few palms.
    if (wide) {
      for (const [n, at, size] of [[3, 0.752, 0.3], [8, 0.78, 0.43], [5, 0.812, 0.34]] as const) {
        drawPalm(ctx, w * at, top(w * at) + 3 * s, h * size, '#2f5b41', '#5c8a4c', wind(t * 0.7, n) * calm, n);
      }
    }
    drawFence(ctx, gx, s, top);
    ctx.save();
    ctx.translate(gx, top(gx) + 2 * s);
    ctx.scale(s, s);
    drawGate(ctx, open, rise, wind(t) * calm);
    ctx.restore();

    drawGrass(ctx, Math.max(corner + 20, gx - broad * 1.35), wide ? w * 0.92 : w * 0.9, top, 0, { gap: wide ? 9 : 7, size: h * 0.07, color: '#17382e', light: '#6d8a45', time: t * 0.6 });
    ctx.save();
    ctx.beginPath(); ctx.rect(corner, 0, w - corner * 2, h); ctx.clip();
    swell(ctx, w, h, '#17382e', top);
    ctx.restore();

    // He takes the latch, lets the door go once it swings, and shows you through.
    const { left, pose } = arrive(t, climb, secs);
    pose.breeze *= 0.3 + 0.7 * calm;
    pose.lean += 0.05 * reach + 0.02 * show;
    pose.head += 0.05 * reach - 0.03 * show;
    pose.armNear = mixArm(pose.armNear, reachFor(pose, 'near', [17 + 9 * open, -52]), reach);
    pose.armNear = mixArm(pose.armNear, { upper: 1.16, elbow: 0.2 }, show);
    pose.handNear = show > 0.4 ? 'open' : reach > 0.5 ? 'grip' : 'relaxed';
    const x = spot - left * s;
    ctx.save();
    ctx.globalAlpha = ramp(t, 0, 0.7);
    person(ctx, REECE, pose, x, top(x) + s, s);
    ctx.restore();
  },
};

/* ---- 10. About: he sets a young palm in the ground; by the time it gives shade, someone comes up to talk ---- */
const plant: Scene = {
  length: 16,
  still: 15.9,
  draw(ctx, w, h, t) {
    const s = h * 0.0052;
    const wide = w > 820;
    const spot = w * (wide ? 0.5 : 0.56);
    const broad = wide ? Math.min(w * 0.24, 190 * s) : w * 0.34;
    const top = (x: number) => h - h * 0.17 * Math.exp(-(((x - spot) / broad) ** 2)) * ramp(x, w * 0.16, w * 0.3);
    const climb = Math.min(150, (spot - w * 0.16) / s);
    const secs = Math.max(2.4, climb / 40);
    const since = Math.max(-1, t - secs);
    const calm = 1 - ramp(t, 14.2, 16);
    const bow = ramp(since, 0, 0.75) * (1 - ramp(since, 1.35, 2.2));
    const set = ramp(since, 0.55, 1.05);
    const grown = ramp(since, 1.7, 5.4);
    const proud = ramp(since, 2.2, 3.2) * (1 - ramp(since, 5.9, 6.6));
    const { left, pose } = arrive(t, climb, secs);
    const rx = spot - (wide ? 30 : 26) * s - left * s;
    const ry = top(rx) + s;

    // The sun comes up behind the palm as it finds its height.
    const sun = ramp(since, 2, 5.6);
    ctx.globalAlpha = sun * 0.9;
    ctx.fillStyle = '#e3bd74';
    ctx.beginPath(); ctx.arc(spot + 72 * s, top(spot) + (26 - 62 * sun) * s, 23 * s, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    // The hills of the south, one soft shape that fades out at both sides.
    const mist = ctx.createLinearGradient(0, 0, w, 0);
    for (const [at, a] of [[0.06, 0], [0.34, 1], [0.7, 1], [0.97, 0]] as const) mist.addColorStop(at, `rgba(216, 226, 203, ${a * sun})`);
    ctx.fillStyle = mist;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 6; x += 6) ctx.lineTo(x, h - h * (0.2 + 0.075 * Math.sin((x - spot) / (88 * s) + 1.1) + 0.035 * Math.sin((x - spot) / (37 * s))) * (0.4 + 0.6 * sun));
    ctx.lineTo(w, h);
    ctx.fill();

    const gust = wind(t * 0.8, 2) * calm;
    if (wide) {
      for (const [n, at, size] of [[3, 0.765, 0.3], [8, 0.79, 0.42], [5, 0.82, 0.33]] as const) {
        drawPalm(ctx, w * at, h + 3 * s, h * size, '#2f5b41', '#5c8a4c', gust, n);
      }
    }
    pose.breeze *= 0.3 + 0.7 * calm;
    // Down on one knee, as you would for something that has to last.
    pose.lean += bow * 0.36;
    pose.hip -= bow * 17;
    pose.near.x += bow * 9;
    pose.far.x -= bow * 11;
    pose.far.pitch += bow * 0.9;
    pose.far.y -= bow * 2.6;
    pose.head += bow * 0.2 - proud * 0.16;

    // The young palm travels in his hand, then belongs to the ground.
    const px = spot - left * s;
    const foot = top(px) + 2 * s - (1 - set) * 30 * s;
    const size = (26 + 95 * grown) * s;
    drawPalm(ctx, px, foot, size, '#2b5a3c', '#6b9a55', gust + Math.sin(t * 9) * 0.5 * (left > 1 ? 1 : 0), 8);
    if (set < 1) {
      ctx.fillStyle = '#7a5433';
      ctx.beginPath(); ctx.ellipse(px, foot + 1.5 * s, 4.6 * s, 3.8 * s, 0, 0, 7); ctx.fill();
    }
    drawGrass(ctx, w * 0.17, wide ? w * 0.9 : w * 0.97, top, 0, { gap: wide ? 9 : 7, size: h * 0.06, color: '#17382e', light: '#6d8a45', time: t * 0.6 });
    swell(ctx, w, h, '#17382e', (x) => (x < w * 0.16 ? h + 3 : top(x)));

    // She comes up the other side; he lifts a hand, and they talk under the palm.
    const way = Math.min(118, (w - spot) / s - 34);
    const calls = 4.1;
    const walk = Math.max(2.2, way / 38);
    const met = since - calls - walk;
    if (since > calls) {
      const guest = arrive(since - calls, way, walk, 3);
      const nod = ramp(met, 0.1, 0.6) * (1 - ramp(met, 1.1, 1.8));
      guest.pose.breeze *= 0.3 + 0.7 * calm;
      guest.pose.head += 0.09 * nod + 0.025 * Math.sin(met * 2.4) * ramp(met, 1.6, 2.2) * (1 - ramp(met, 4.2, 5));
      guest.pose.armNear = mixArm(guest.pose.armNear, { upper: 0.34, elbow: 1.5 }, ramp(met, 0.4, 1.3));
      const gx = spot + (34 + guest.left) * s;
      ctx.save();
      ctx.globalAlpha = ramp(since, calls, calls + 0.7);
      person(ctx, INVESTOR, guest.pose, gx, top(gx) + s, s, true);
      ctx.restore();
    }
    const hello = ramp(met, -1.5, -0.8) * (1 - ramp(met, 0.3, 1.1));
    const tell = ramp(met, 1, 1.8) * (1 - 0.4 * ramp(met, 4, 5));

    const carry = 1 - ramp(since, 1.05, 1.7);
    pose.armNear = mixArm(pose.armNear, { upper: -0.72, elbow: 1.4 }, proud);
    pose.armNear = mixArm(pose.armNear, reachFor(pose, 'near', [(px - rx) / s, (foot - 7 * s - ry) / s]), carry);
    pose.armNear = mixArm(pose.armNear, { upper: 1.3, elbow: 1.42 + Math.sin(met * 7) * 0.18 }, hello);
    pose.armNear = mixArm(pose.armNear, { upper: 0.5 + 0.1 * calm * Math.sin(met * 2.1), elbow: 1.05 + 0.16 * calm * Math.sin(met * 2.9) }, tell);
    pose.head += 0.03 * calm * Math.sin(met * 2.6) * tell;
    pose.handNear = carry > 0.4 ? 'grip' : hello > 0.35 || tell > 0.35 ? 'open' : 'relaxed';
    ctx.save();
    ctx.globalAlpha = ramp(t, 0, 0.6);
    person(ctx, REECE, pose, rx, ry, s);
    ctx.restore();
  },
};

/** A low bamboo fence that follows the hill on both sides of the gate. */
function drawFence(ctx: Ctx, gx: number, s: number, top: (x: number) => number) {
  for (const side of [-1, 1]) {
    const at = (n: number) => gx + side * (36 + n * 9) * s;
    const tall = (n: number) => (36 - n * 1.1) * s;
    ctx.lineCap = 'round';
    for (const level of [0.36, 0.8]) {
      ctx.strokeStyle = level > 0.5 ? '#b78a55' : '#8a6237';
      ctx.lineWidth = 1.7 * s;
      ctx.beginPath();
      for (let n = 0; n <= 7; n++) ctx.lineTo(at(n), top(at(n)) - tall(n) * level);
      ctx.stroke();
    }
    for (let n = 0; n <= 7; n++) {
      const [x, y, high] = [at(n), top(at(n)) + 2 * s, tall(n) * (0.94 + 0.12 * seed(n + side))];
      ctx.fillStyle = '#8a6237';
      ctx.beginPath(); ctx.roundRect(x - 1.5 * s, y - high, 3 * s, high, 1.2 * s); ctx.fill();
      ctx.fillStyle = '#d8b27a';
      ctx.beginPath(); ctx.roundRect(x + 0.1 * s, y - high, 1.2 * s, high, 0.6 * s); ctx.fill();
    }
  }
}

/** Two posts under a roof of thatch. The door hangs on the right and swings away from us. */
function drawGate(ctx: Ctx, open: number, rise: number, gust: number) {
  const [half, lintel] = [27, -98];
  // What lies behind it: a warm sky, the sun of the logo, a far hill.
  ctx.save();
  ctx.beginPath(); ctx.rect(-half, lintel, half * 2, -lintel + 4); ctx.clip();
  const sky = ctx.createLinearGradient(0, lintel, 0, 0);
  sky.addColorStop(0, '#dfe6cd');
  sky.addColorStop(0.6, '#f6e5b9');
  sky.addColorStop(1, '#f1cf90');
  ctx.fillStyle = sky;
  ctx.fillRect(-half, lintel, half * 2, -lintel + 4);
  const sunY = -12 - 44 * rise;
  const glow = ctx.createRadialGradient(0, sunY, 0, 0, sunY, 44);
  glow.addColorStop(0, 'rgba(255, 240, 196, 0.95)');
  glow.addColorStop(1, 'rgba(255, 234, 180, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-half, lintel, half * 2, -lintel);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(0, sunY, 12.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#8ba67c';
  ctx.fill(new Path2D('M-30 -24 C-18 -38 -8 -31 2 -27 C12 -23 20 -33 30 -30 V6 H-30 Z'));
  ctx.fillStyle = '#5f8a55';
  ctx.fill(new Path2D('M-30 -12 C-16 -17 -6 -19 6 -15 C16 -12 22 -18 30 -17 V6 H-30 Z'));
  // The way on from here.
  ctx.fillStyle = '#e7cf9b';
  ctx.fill(new Path2D('M-13 6 C-7 -3 5 -5 1 -15.500 H3.200 C10 -6 6 -2 12 6 Z'));
  ctx.restore();

  const turn = open * 1.24;
  const edge = half - half * 2 * Math.cos(turn);
  const far = Math.sin(turn) * 7;
  const door = new Path2D(`M${half} -4 L${half} ${lintel + 3} L${edge} ${lintel + 3 + far} L${edge} ${-4 - far * 0.7} Z`);
  ctx.fillStyle = '#35603f';
  ctx.fill(door);
  ctx.save();
  ctx.clip(door);
  ctx.fillStyle = `rgba(16, 40, 28, ${0.34 * open})`;
  ctx.fillRect(-half, lintel, half * 2, -lintel);
  ctx.strokeStyle = 'rgba(16, 40, 28, 0.5)';
  ctx.lineWidth = 0.7;
  for (let i = 1; i < 6; i++) {
    const x = half + ((edge - half) * i) / 6;
    ctx.beginPath(); ctx.moveTo(x, lintel); ctx.lineTo(x, 2); ctx.stroke();
  }
  ctx.strokeStyle = '#4f7d52';
  ctx.lineWidth = 3.4;
  for (const [y, lift] of [[-80, 0.62], [-22, -0.42]] as const) {
    ctx.beginPath(); ctx.moveTo(half, y); ctx.lineTo(edge, y + far * lift); ctx.stroke();
  }
  ctx.restore();
  const grip = edge + 4.4 * Math.cos(turn);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.ellipse(grip, -50, 0.7 + 1 * Math.cos(turn), 1.9, 0, 0, 7); ctx.fill();

  for (const x of [-half - 5.5, half]) {
    ctx.fillStyle = '#7a5530';
    ctx.fillRect(x, lintel - 8, 5.5, -lintel + 14);
    ctx.fillStyle = '#c29a62';
    ctx.fillRect(x + 3.3, lintel - 8, 1.7, -lintel + 14);
  }
  ctx.fillStyle = '#6a4726';
  ctx.beginPath(); ctx.roundRect(-41, lintel - 5, 82, 5.5, 1.5); ctx.fill();
  ctx.fillStyle = '#c29a62';
  ctx.fillRect(-40, lintel - 5, 80, 1.2);
  const roof = new Path2D('M-54 -101 C-43 -108 -38 -122 -31 -134 C-12 -137.500 12 -137.500 31 -134 C38 -122 43 -108 54 -101 C30 -105.500 -30 -105.500 -54 -101 Z');
  ctx.save();
  ctx.fillStyle = '#7d6036';
  ctx.fill(roof);
  ctx.clip(roof);
  ctx.translate(5, -3);
  ctx.fillStyle = '#c29a58';
  ctx.fill(roof);
  ctx.translate(-5, 3);
  ctx.strokeStyle = 'rgba(92, 66, 34, 0.34)';
  ctx.lineWidth = 0.7;
  for (let i = -9; i <= 9; i++) {
    ctx.beginPath(); ctx.moveTo(i * 3.3, -137); ctx.quadraticCurveTo(i * 4.3, -116, i * 5.9 + gust * 0.5, -100); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#6a4f2b';
  ctx.beginPath(); ctx.roundRect(-33, -138.5, 66, 5, 2.5); ctx.fill();
}

export const SCENES = { walk, mark, talk, ride, greet, look, meet, write, gate, plant };
export type SceneName = keyof typeof SCENES;
