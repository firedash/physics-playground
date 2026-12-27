import { inward, onCircle } from '../../engines/mechanics/circular';
import { strip } from '../../engines/mechanics/strip';
import { fmt, rad } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import type { ViewInfo } from '../../kit/types';
import { body, radius, TARGET, type P, type S } from './model';

export const H = 350;
const PXV = 13;

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg('#e4eed8', '#eef4e4');
  (p.view === 'circle' ? circle : release)(g, s, p, v);
}

const stone = (g: Pen, x: number, y: number) => {
  g.circle(x, y, 8, { fill: C.metalDark, color: C.ink, width: 1.4 });
  g.circle(x - 2.5, y - 2.5, 2, { fill: C.metal });
};
/** Runner seen from above, facing along (vx, vy) on screen. */
const runner = (g: Pen, x: number, y: number, rot: number, stride: number) =>
  g.at(x, y, () => {
    g.line(-2, -6, 6 * Math.sin(stride), -7, { color: C.skin, width: 4 });
    g.line(-2, 6, -6 * Math.sin(stride), 7, { color: C.skin, width: 4 });
    g.ellipse(-1, 0, 5, 9, { fill: C.blue });
    g.circle(1, 0, 5, { fill: '#2a1a12' });
  }, rot, 1.1);

const hand = (g: Pen, x: number, y: number) => {
  g.ellipse(x, y, 13, 9, { fill: C.orange });
  g.circle(x, y, 6, { fill: '#2a1a12' });
  g.circle(x, y, 2.6, { fill: C.skin });
};

function circle(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const run = p.who === 'runner';
  const r = radius(p);
  const px = run ? 4.7 : 50;
  const O = { x: 130, y: 147 };
  const at = (q: { x: number; y: number }) => [O.x + q.x * px, O.y - q.y * px] as const;
  if (run) {
    g.circle(O.x, O.y, r * px, { color: '#e3ab8d', width: 24 });
    g.circle(O.x, O.y, r * px + 12, { color: C.paper, width: 1.5 });
    g.circle(O.x, O.y, r * px - 12, { color: C.paper, width: 1.5 });
  } else g.circle(O.x, O.y, r * px, { color: C.faint, width: 1.5, dash: [5, 5] });

  const q = body(s, p);
  const [x, y] = at(q);
  // Velocity arrows left behind every eighth of a turn.
  const eighth = Math.PI / 4;
  const last = Math.floor(s.phi / eighth + 1e-9);
  const old = p.trail ? Array.from({ length: 7 }, (_, k) => last - k).filter((i) => i >= 0 && s.phi - i * eighth > 0.12) : [];
  for (const i of old) {
    const b = onCircle(i * eighth, r, p.v);
    const [bx, by] = at(b);
    g.arrow(bx, by, b.vx * PXV, -b.vy * PXV, { color: C.velocity, width: 2.5, alpha: 0.42 });
  }
  if (run) g.circle(O.x, O.y, 2.5, { fill: C.soft });
  else {
    g.line(O.x, O.y, x, y, { color: C.woodDark, width: 2 });
    hand(g, O.x, O.y);
  }
  if (run) runner(g, x, y, Math.atan2(-q.vy, q.vx), s.t * 9);
  else stone(g, x, y);
  g.arrow(x, y, q.vx * PXV, -q.vy * PXV, { color: C.velocity, width: 4 });
  const a = inward(p.v, r) * (run ? 20 : 3);
  if (p.pull) g.arrow(x, y, -Math.cos(s.phi) * a, Math.sin(s.phi) * a, { color: C.force, width: 5 });
  g.text(8, 13, t('arrow.v'), { size: 11.5, weight: 'bold', color: C.velocity });
  if (p.pull) g.text(8, 29, t(run ? 'pull.ground' : 'pull.string'), { size: 11.5, weight: 'bold', color: C.force });

  // Side panel: the same arrows, moved to start from one point.
  const I = { x: 305, y: 114 };
  g.rect(254, 6, 102, 232, { fill: C.paper, color: C.line, width: 1, r: 8 });
  g.text(305, 14, t('inset'), { size: 10.5, align: 'center', wrap: 94, base: 'top', weight: 'bold' });
  const k = 11;
  g.circle(I.x, I.y, p.v * k, { color: C.line, width: 1.2, dash: [3, 3] });
  for (const i of old) {
    const b = onCircle(i * eighth, r, p.v);
    g.arrow(I.x, I.y, b.vx * k, -b.vy * k, { color: C.velocity, width: 2, alpha: 0.35, head: 7 });
  }
  g.arrow(I.x, I.y, q.vx * k, -q.vy * k, { color: C.velocity, width: 3.5 });
  const b = onCircle(s.phi - eighth, r, p.v);
  if (s.phi > eighth) g.arrow(I.x, I.y, b.vx * k, -b.vy * k, { color: C.velocity, width: 2.5, alpha: 0.6, head: 8 });
  if (s.phi > eighth) g.arrow(I.x + b.vx * k, I.y - b.vy * k, (q.vx - b.vx) * k, (b.vy - q.vy) * k, { color: C.accel, width: 3, head: 7 });
  g.text(305, 172, t('inset.same'), { size: 10.5, align: 'center', color: C.velocity, weight: 'bold', wrap: 94, base: 'top' });
  g.text(305, 204, t('inset.change'), { size: 10.5, align: 'center', color: C.accel, weight: 'bold', wrap: 94, base: 'top' });

  g.rect(0, 256, g.w, H - 256, { fill: C.wash });
  const t0 = Math.max(0, s.t - 10);
  const f = strip(g, { x: 34, y: 278, w: 302, h: 48 }, { t: [t0, t0 + 10], y: [0, 4.4], tTick: 2, yTicks: [0, 2, 4], title: t('g.speed'), color: C.velocity, tLabels: true, note: t('g.flat') });
  g.line(f.X(t0), f.Y(p.v), f.X(s.t), f.Y(p.v), { color: C.velocity, width: 3 });
  g.circle(f.X(s.t), f.Y(p.v), 4, { fill: C.velocity, color: C.paper });
}

const O2 = { x: 176, y: 159 };
const PX2 = 40;
export const toScene = (x: number, y: number) => ({ x: O2.x + x * PX2, y: O2.y - y * PX2 });
export const angleAt = (x: number, y: number) => ((Math.atan2(O2.y - y, x - O2.x) * 180) / Math.PI + 360) % 360;

/** Three possible paths after the cut, from the scissors: A straight out, B along the tangent, C curving on. */
export function paths(p: P): Record<'a' | 'b' | 'c', { x: number; y: number }[]> {
  const f = rad(p.cut);
  const c = onCircle(f, p.rs, 1);
  const L = 1.7;
  const line = (dx: number, dy: number) => [0, 1].map((k) => toScene(c.x + dx * L * k, c.y + dy * L * k));
  // A curve that keeps turning, on a slowly opening circle.
  const spiral = Array.from({ length: 13 }, (_, i) => {
    const q = (i / 12) * 1.35;
    const r = p.rs * (1 + 0.32 * q * q);
    return toScene(r * Math.cos(f + q), r * Math.sin(f + q));
  });
  return { a: line(Math.cos(f), Math.sin(f)), b: line(c.vx, c.vy), c: spiral };
}
export const label = (pts: { x: number; y: number }[]) => pts[pts.length - 1];
export const scissors = (p: P) => toScene(p.rs * Math.cos(rad(p.cut)), p.rs * Math.sin(rad(p.cut)));

function release(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const T = toScene(TARGET.x, TARGET.y);
  const rr = TARGET.r * PX2;
  g.circle(T.x, T.y, rr, { fill: s.hit ? '#c9ecdf' : C.paper, color: C.red, width: 3 });
  g.circle(T.x, T.y, rr * 0.45, { fill: C.red });
  g.text(T.x, T.y + rr + 10, t('target'), { size: 10.5, align: 'center', weight: 'bold' });
  g.circle(O2.x, O2.y, p.rs * PX2, { color: C.faint, width: 1.5, dash: [5, 5] });

  // The three guesses, with letters that can be tapped.
  const all = paths(p);
  for (const k of ['a', 'b', 'c'] as const) {
    const on = p.guess === k;
    g.path(all[k].map((q) => [q.x, q.y] as const), { color: on ? C.purple : C.soft, width: on ? 3.5 : 1.6, dash: [6, 5] });
    const e = label(all[k]);
    g.circle(e.x, e.y, 11, { fill: on ? C.purple : C.paper, color: on ? C.purple : C.soft, width: 1.5 });
    g.text(e.x, e.y + 0.5, k.toUpperCase(), { size: 12, align: 'center', weight: 'bold', color: on ? C.paper : C.ink });
  }

  const q = body(s, p);
  const b = toScene(q.x, q.y);
  if (s.free) {
    const from = onCircle(rad(p.cut), p.rs, 1);
    const c = toScene(from.x, from.y);
    g.line(c.x, c.y, b.x, b.y, { color: C.ink, width: 3 });
    g.line(O2.x, O2.y, (O2.x * 2 + c.x) / 3, (O2.y * 2 + c.y) / 3 + 5, { color: C.woodDark, width: 2 });
  } else g.line(O2.x, O2.y, b.x, b.y, { color: C.woodDark, width: 2 });
  hand(g, O2.x, O2.y);

  // Scissors on the circle, blades across the string.
  const c = scissors(p);
  g.at(c.x, c.y, () => {
    for (const k of [1, -1]) {
      g.line(0, 0, -11, 4.5 * k, { color: C.metalDark, width: 2.6 });
      g.line(0, 0, 8, 4 * k, { color: C.ink, width: 2 });
      g.circle(12, 6 * k, 4, { color: C.purple, width: 2.4 });
    }
  }, -rad(p.cut), s.armed ? 1.25 : 1.1);

  stone(g, b.x, b.y);
  g.arrow(b.x, b.y, q.vx * PXV, -q.vy * PXV, { color: C.velocity, width: 4 });
  const words = s.hit ? 'rel.hit' : s.free ? 'rel.free' : s.armed ? 'rel.armed' : 'rel.ready';
  g.rect(0, 318, g.w, H - 318, { fill: C.wash });
  g.text(180, 334, t(words), { size: 12, weight: 'bold', align: 'center', color: s.hit ? C.green : C.ink });
  g.text(8, 13, v.numbers ? `${t('arrow.v')} ${fmt(p.v, 1)} m/s` : t('arrow.v'), { size: 11.5, weight: 'bold', color: C.velocity });
}
