import { EARTH_R, gAt } from '../../engines/sky/gravity';
import { dust, globe, globeView, radialGlow, SPACE, PALE } from '../../engines/sky/art';
import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { plot } from '../../kit/plot';
import type { T, ViewInfo } from '../../kit/types';
import { airOn, escapes, farOut, force, landing, g as gOf, R0, THINGS, type P, type Point, type S } from './model';

export const H = 356;
const TOP = 46;
const START = TOP + 32; // release level, just below the platform
const GROUND = 312;
const COL = [126, 184];
export const PULL = { x: 34, y: 86, k: 48 };

export function draw(g: Pen, s: S, p: P, v: ViewInfo, shots: { v: number; path: Point[] }[]): void {
  if (p.view === 'drop') drawDrop(g, s, p, v);
  else if (p.view === 'cannon') drawCannon(g, s, p, v, shots);
  else drawPull(g, s, p, v);
}

// ── Drop tower ────────────────────────────────────────────────────────────

function thing(g: Pen, id: string, x: number, y: number, alpha = 1): void {
  g.fade(alpha, () => {
    if (id === 'heavy' || id === 'light') {
      const r = id === 'heavy' ? 13 : 6; // sizes in the true ratio for ten times the mass
      g.circle(x, y - r, r, { fill: '#8d8478', color: C.ink, width: 1.2 });
      g.arc(x, y - r, r * 0.6, 3.6, 4.8, { color: '#c9c0b2', width: 1.5 });
    } else if (id === 'coin') {
      g.ellipse(x, y - 4, 9, 4, { fill: C.brass, color: C.woodDark, width: 1.3 });
    } else {
      g.path([[x - 13, y - 3], [x - 6, y - 10], [x + 6, y - 10], [x + 14, y - 5], [x + 5, y - 2], [x - 6, y - 1]], { fill: '#f7fafc', color: C.soft, width: 1.1, closed: true });
      g.line(x - 17, y - 2, x + 11, y - 6, { color: C.soft, width: 1.1 });
    }
  });
}

function drawDrop(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const moon = p.place === 'moon';
  if (moon) {
    g.bg(SPACE);
    dust(g, 0, 0, g.w, GROUND, 60);
  } else g.bg(airOn(p) ? C.day : '#eef1f6', airOn(p) ? C.dayLow : '#f8f9fb');
  const ink = moon ? C.paper : C.ink;
  const Y = (h: number) => GROUND - (h / p.height) * (GROUND - START);
  g.rect(0, GROUND, g.w, g.h - GROUND, { fill: moon ? '#9a9a9f' : C.grass });
  // Tower
  g.rect(8, TOP, 48, GROUND - TOP, { fill: moon ? '#5d6681' : '#e0cda9', color: C.woodDark, width: 1.2 });
  for (let y = TOP + 14; y < GROUND - 20; y += 26) for (const x of [16, 36]) g.rect(x, y, 12, 13, { fill: moon ? '#8d99b8' : C.glass, r: 1 });
  g.rect(8, TOP - 3, 200, 5, { fill: C.woodDark, r: 1 });
  // Height scale
  const every = p.height > 20 ? 10 : p.height > 8 ? 5 : 1;
  for (let h = 0; h <= p.height + 1e-9; h += every) {
    g.line(60, Y(h), 66, Y(h), { color: ink, width: 1 });
    g.text(69, h === 0 ? Y(h) - 7 : Y(h), `${h} m`, { size: 10, color: ink });
  }
  const things = THINGS[p.pair];
  const f = [s.a, s.b];
  const air = airOn(p);
  things.forEach((q, i) => {
    for (const fl of s.flashes) thing(g, q.id, COL[i], Y(fl[i]), 0.22);
    const y = Y(f[i].y);
    const hung = s.wait > 0;
    thing(g, q.id, COL[i], y);
    g.text(COL[i], TOP - 13, t(q.id), { size: 11.5, align: 'center', weight: 'bold', color: ink });
    if (p.arrows && !hung && f[i].landed === null) {
      const w = (q.m / things[0].m) * 46 * (gOf(p) / 9.8);
      const k = air ? (f[i].v / q.vt) ** 2 : 0;
      const side = COL[i] + (i ? 20 : -20);
      g.arrow(side, y - 10, 0, w, { color: C.force, width: 2.6 });
      g.arrow(side, y - 10, 0, -w * k, { color: C.blue, width: 2.6 });
    }
  });

  // Speed–time graph
  g.rect(216, 8, 140, 210, { fill: C.paper, color: C.line, width: 1, r: 6 });
  const quick = Math.sqrt((2 * p.height) / gOf(p));
  const tMax = Math.max(quick * (p.pair === 'coin' && air ? 2.6 : 1.12), 0.5);
  plot(g, { x: 218, y: 14, w: 134, h: 200 }, {
    x: [0, tMax],
    y: [0, gOf(p) * quick * 1.1],
    xLabel: t('graph.t'),
    yLabel: t('graph.v'),
    series: [
      { pts: s.trace.map((q) => [q[0], q[1]] as const), color: C.blue, width: 4.5, alpha: 0.55 },
      { pts: s.trace.map((q) => [q[0], q[2]] as const), color: C.red, width: 1.8, dash: [6, 3] },
    ],
  });
  things.forEach((q, i) => {
    const y = 238 + i * 34;
    g.line(218, y, 236, y, { color: i ? C.red : C.blue, width: i ? 1.8 : 4.5, dash: i ? [6, 3] : undefined });
    g.text(241, y, t(q.id), { size: 11.5, color: ink, weight: 'bold' });
    const done = f[i].landed;
    g.text(241, y + 14, done === null ? t('falling') : v.numbers ? t('landedAt', { n: fmt(done, 2) }) : t('landed'), { size: 11, color: ink });
  });
  const both = s.a.landed !== null && s.b.landed !== null;
  const gap = both ? Math.abs(s.a.landed! - s.b.landed!) / s.a.landed! : 0;
  g.text(180, 328, both ? t(gap < 0.03 ? 'together' : 'apart') : t(moon ? 'noAirMoon' : air ? 'withAir' : 'noAir'), { size: 12.5, align: 'center', weight: 'bold' });
  if (p.arrows) {
    g.arrow(64, 340, 0, 11, { color: C.force, width: 2.4 });
    g.text(74, 346, t('weight'), { size: 11 });
    if (air) {
      g.arrow(196, 351, 0, -11, { color: C.blue, width: 2.4 });
      g.text(206, 346, t('airPush'), { size: 11 });
    }
  }
}

/** What has become of the shot. */
export const shotText = (t: T, s: S, p: P): string =>
  t(`shot.${s.state === 'gone' ? (escapes(p.v) ? 'escape' : 'far') : s.state === 'round' && p.v > 7.95 ? 'oval' : s.state}`, { n: fmt(s.turned * EARTH_R, 0) });

// ── Cannon on a mountain ──────────────────────────────────────────────────

function drawCannon(g: Pen, s: S, p: P, v: ViewInfo, shots: { v: number; path: Point[] }[]): void {
  const t = v.t;
  g.bg(SPACE);
  dust(g, 0, 0, g.w, g.h, 90);
  // Slow shots are seen from close by, where the ground looks flat; fast ones with the whole Earth.
  const reach = landing(p.v).angle;
  const Rpx = reach < 1.2 ? Math.min(9000, Math.max(96, 150 / Math.sin(reach))) : Math.min(96, 282 / (1 + farOut(p.v)));
  const close = clamp((Rpx - 96) / 250, 0, 1);
  const cx = 180 - 112 * close;
  const cy = 52 + 118 * close + Rpx;
  const lift = Math.min(12.5 + 30 * close, 0.13 * Rpx);
  // The first 16 km are stretched so that the mountain and the start of the fall can be seen.
  const at = ([x, y]: Point): [number, number] => {
    const r = Math.hypot(x, y);
    const q = (Rpx * r) / EARTH_R + lift * Math.min(1, Math.max(0, (r - EARTH_R) / (R0 - EARTH_R)));
    return [cx + (x / r) * q, cy - (y / r) * q];
  };
  const [mx, my] = at([0, R0]);
  radialGlow(g, cx, cy, Rpx * 1.25, 'rgba(86,180,233,.5)', 0.75);
  if (Rpx < 200) globe(g, cx, cy, Rpx, globeView(cx, cy, Rpx, [0, Math.cos(0.41), Math.sin(0.41)], 170), { night: false });
  else g.circle(cx, cy, Rpx, { fill: '#5d9468', color: '#b9e0c0', width: 2 });
  g.path([[cx - lift * 0.9, cy - Rpx + 1.5], [cx - lift * 0.15, my + 1], [cx + lift * 0.15, my + 1], [cx + lift * 0.9, cy - Rpx + 1.5]], { fill: '#8a7a66', closed: true });
  g.rect(mx - 9, my - 4, 14, 5, { fill: C.metalDark, r: 2 });
  g.line(mx + 6, my, 352, my, { color: PALE, width: 1, dash: [2, 5] });
  g.text(354, my - 9, t('straight'), { size: 10.5, align: 'right', color: PALE });

  let lastX = -99;
  for (const q of shots) {
    if (q.v === p.v) continue;
    g.path(q.path.map(at), { color: C.yellow, width: 1.2, alpha: 0.55 });
    const [x, y] = at(q.path[q.path.length - 1]);
    g.circle(x, y, 2.4, { fill: C.yellow, alpha: 0.8 });
    if (x > 14 && x < 346 && Math.abs(q.v - p.v) > 0.25 && Math.abs(x - lastX) > 20) {
      lastX = x;
      g.text(x - ((x - cx) / Rpx) * 13, y + ((cy - y) / Rpx) * 13, fmt(q.v, 1), { size: 10, align: 'center', color: C.yellow, bg: 'rgba(10,18,45,.65)' });
    }
  }
  g.path(s.path.map(at), { color: C.orange, width: 2.4 });
  const r = Math.hypot(s.ball.x, s.ball.y);
  const [bx, by] = at([s.ball.x, s.ball.y]);
  if (p.arrows && s.state !== 'down' && s.state !== 'gone') {
    const w = 40 * (gAt(r) / 9.8);
    g.arrow(bx, by, (-s.ball.x / r) * w, (s.ball.y / r) * w, { color: C.force, width: 3 });
    g.text(bx - (s.ball.x / r) * (w + 14), by + (s.ball.y / r) * (w + 10), t('gravity'), { size: 11, align: 'center', color: C.paper, weight: 'bold', bg: 'rgba(10,18,45,.65)' });
    g.arrow(bx, by, s.ball.vx * 5, -s.ball.vy * 5, { color: '#2fd3a0', width: 3 });
  }
  g.circle(bx, by, 5, { fill: C.paper, color: C.ink, width: 1.5 });
  g.text(8, 15, shotText(t, s, p), { size: 13, color: C.paper, weight: 'bold' });
  if (v.numbers) g.text(8, 343, t('clock', { n: fmt(s.t / 60, 0) }), { size: 11, color: PALE });
}

// ── Two masses ────────────────────────────────────────────────────────────

const micro = (n: number) => `${fmt(n, n < 9.95 ? 1 : 0)} μN`;

function drawPull(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.wash);
  const F = force(p);
  const xs = [PULL.x, PULL.x + p.r * PULL.k];
  // Steel balls drawn to the same scale as the distance between them
  const size = (m: number) => Math.cbrt((3 * m) / (4 * Math.PI * 7850)) * PULL.k;
  g.line(0, 112, g.w, 112, { color: C.line, width: 2 });
  [p.m1, p.m2].forEach((m, i) => {
    const r = size(m);
    g.circle(xs[i], PULL.y, r, { fill: i ? '#9fb0c8' : '#8c9db8', color: C.ink, width: 1.4 });
    g.arc(xs[i], PULL.y, r * 0.65, 3.6, 4.7, { color: C.paper, width: 2 });
    g.circle(xs[i], PULL.y, 1.8);
  });
  const L = F * 0.6;
  g.arrow(xs[0], PULL.y - 42, L, 0, { color: C.force, width: 4 });
  g.arrow(xs[1], PULL.y - 30, -L, 0, { color: C.force, width: 4 });
  for (const i of [0, 1]) g.line(xs[i], PULL.y - (i ? 36 : 48), xs[i], PULL.y - (i ? 24 : 36), { color: C.force, width: 1.5 });
  g.text(8, 16, v.numbers ? t('pullN', { n: micro(F) }) : t('pull'), { size: 13, weight: 'bold', color: C.force });
  // Distance between centres
  g.line(xs[0], 122, xs[1], 122, { color: C.ink, width: 1.4 });
  for (const x of xs) g.line(x, 117, x, 127, { color: C.ink, width: 1.4 });
  g.text((xs[0] + xs[1]) / 2, 122, `${fmt(p.r, 1)} m`, { size: 12, align: 'center', weight: 'bold', bg: C.wash });

  // Force against distance
  g.rect(6, 142, 348, 208, { fill: C.paper, color: C.line, width: 1, r: 6 });
  const curve: Point[] = [];
  for (let r = 1.5; r <= 6.51; r += 0.05) curve.push([r, force({ ...p, r })]);
  const yMax = Math.max(12, force({ ...p, r: 2 }) * 1.12);
  const ref = force(s.ref);
  const pl = plot(g, { x: 10, y: 150, w: 338, h: 194 }, { x: [0, 6.5], y: [0, yMax], xTick: 1, xLabel: t('graph.r'), yLabel: t('graph.F'), series: [{ pts: curve, color: C.red, width: 2 }] });
  const mark = (r: number, F: number, color: string, on: boolean) => {
    g.line(pl.X(0), pl.Y(F), pl.X(r), pl.Y(F), { color, width: 1.2, dash: [4, 3] });
    g.line(pl.X(r), pl.Y(0), pl.X(r), pl.Y(F), { color, width: 1.2, dash: [4, 3] });
    g.circle(pl.X(r), pl.Y(F), 5, on ? { fill: color } : { fill: C.paper, color, width: 2 });
  };
  mark(s.ref.r, ref, C.purple, false);
  mark(p.r, F, C.red, true);
  g.text(346, 166, t('marked', { r: fmt(s.ref.r, 1), F: v.numbers ? micro(ref) : '' }), { size: 11.5, align: 'right', color: C.purple, weight: 'bold' });
  g.text(346, 183, t('now', { r: fmt(p.r, 1), F: v.numbers ? micro(F) : '' }), { size: 11.5, align: 'right', color: C.red, weight: 'bold' });
}
