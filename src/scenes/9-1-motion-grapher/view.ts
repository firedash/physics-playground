import { areaTo } from '../../engines/mechanics/kinematics';
import { strip } from '../../engines/mechanics/strip';
import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { auto, person, tree } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { now, runTime, SIGNAL, TARGETS, walk, type P, type S } from './model';

export const H = 366;
const L = 34;
const W = 302;
export const timeX = (p: P, t: number) => L + (t / runTime(p)) * W;
export const timeOf = (p: P, x: number) => ((x - L) / W) * runTime(p);
export const KNOB = 354;
export const CHIP = { x: 288, y: 13 };
const X_T = { x: L, y: 106, w: W, h: 80 };
const V_T = { x: L, y: 206, w: W, h: 80 };
const A_T = { x: L, y: 306, w: W, h: 38 };

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'walk') return drawWalk(g, s, p, v);
  const t = v.t;
  const q = now(s);
  const num = v.numbers;

  // The road: dead straight and flat, seen from the side, on the same scale as the position graph.
  const X = (x: number) => L + (x / s.xMax) * W;
  g.rect(0, 58, g.w, 30, { fill: C.road });
  g.rect(0, 86, g.w, H - 86, { fill: C.wash });
  for (let m = 0; m <= 400; m += s.xMax > 230 ? 100 : s.xMax > 130 ? 50 : 20) {
    if (X(m) > g.w - 14) break;
    g.line(X(m), 58, X(m), 64, { color: C.paper, width: 1.5 });
    g.text(X(m), 74, `${m}`, { size: 10, align: 'center', color: C.paper });
  }
  if (p.view === 'drive') {
    g.line(X(SIGNAL), 58, X(SIGNAL), 28, { color: C.ink, width: 2.5 });
    g.rect(X(SIGNAL) - 5, 18, 10, 18, { fill: C.ink, r: 3 });
    g.circle(X(SIGNAL), 23, 3.2, { fill: '#ff5a36' });
    g.circle(X(SIGNAL), 31, 3.2, { fill: '#3d4a68' });
  }
  const cx = X(q.x);
  auto(g, cx, 60, 26, q.x * 3);
  g.arrow(cx + 20, 45, q.v * 3.2, 0, { color: C.velocity, width: 3.5 });
  if (Math.abs(q.a) > 0.05) g.arrow(cx, 29, q.a * 11, 0, { color: C.accel, width: 3 });
  g.text(6, 11, t('arrow.v'), { size: 10.5, color: C.velocity, weight: 'bold' });
  g.text(6 + g.measure(t('arrow.v'), 10.5, 'bold') + 10, 11, t('arrow.a'), { size: 10.5, color: C.accel, weight: 'bold' });

  // Three graphs on one time axis.
  const T = runTime(p);
  const base = { t: [0, T] as [number, number], tTick: T / 10 };
  const step = s.xMax > 230 ? 200 : s.xMax > 130 ? 100 : 50;
  const area = areaTo(s.log, q.t);
  const join = (...parts: (string | false)[]) => parts.filter(Boolean).join('  ·  ');
  const gx = strip(g, X_T, {
    ...base, y: [0, s.xMax], yTicks: [0, step, step * 2], title: t('g.x'), color: C.blue,
    note: num ? join(`${fmt(q.x, 1)} m`, p.slope && `${t('slope')} ${fmt(q.v, 1)} m/s`) : '',
  });
  const gv = strip(g, V_T, {
    ...base, y: [0, 21], yTicks: [0, 10, 20], title: t('g.v'), color: C.velocity,
    note: num ? join(`${fmt(q.v, 1)} m/s`, p.slope && `${t('slope')} ${fmt(q.a, 1)} m/s²`, p.area && `${t('area')} ${fmt(area, 1)} m`) : '',
  });
  const ga = strip(g, A_T, { ...base, y: [-3.3, 3.3], yTicks: [-3, 0, 3], title: t('g.a'), color: C.accel, note: num ? `${fmt(q.a, 1)} m/s²` : '', tLabels: true });

  const past = [...s.log.filter((r) => r.t < q.t), q];
  if (p.area) {
    gv.inside(() => {
      const under = past.map((r) => [gv.X(r.t), gv.Y(r.v)] as const);
      g.path([[gv.X(0), gv.Y(0)], ...under, [gv.X(q.t), gv.Y(0)]], { fill: '#bfe5d8', closed: true });
      if (s.pure && p.a > 0) {
        // s = ut + ½at²: a rectangle and a triangle.
        g.path([[gv.X(0), gv.Y(p.u)], [gv.X(q.t), gv.Y(q.v)], [gv.X(q.t), gv.Y(p.u)]], { fill: '#d9c3e6', hatch: 'rgba(168,72,138,.35)', closed: true });
        if (q.t > T * 0.25) {
          if (p.u >= 3) g.text(gv.X(q.t / 2), gv.Y(p.u / 2), 'ut', { size: 11, align: 'center', weight: 'bold' });
          if (p.a * q.t > 5) g.text(gv.X(q.t * 0.78), gv.Y(p.u + p.a * q.t * 0.3), '½at²', { size: 11, align: 'center', weight: 'bold' });
        }
      }
    });
    g.line(gx.X(q.t), gx.Y(0), gx.X(q.t), gx.Y(q.x), { color: '#4fae90', width: 5, alpha: 0.6 });
  }
  if (p.view === 'match') {
    const k = TARGETS[p.target];
    const on = k.graph === 'x' ? gx : gv;
    const pts = Array.from({ length: 41 }, (_, i) => [on.X((i / 40) * T), on.Y(k[k.graph]((i / 40) * T))] as const);
    on.inside(() => g.path(pts, { color: C.yellow, width: 9, alpha: 0.75 }));
    g.text(40, (k.graph === 'x' ? X_T.y : V_T.y) + 10, t('match.this'), { size: 10.5, weight: 'bold', bg: '#fdf3c4' });
  }
  const curve = (f: ReturnType<typeof strip>, key: 'x' | 'v' | 'a', color: string) =>
    f.inside(() => {
      const all = s.log.map((r) => [f.X(r.t), f.Y(r[key])] as const);
      if (s.look !== null) g.path(all, { color, width: 2, alpha: 0.35 });
      g.path(past.map((r) => [f.X(r.t), f.Y(r[key])] as const), { color, width: 2.6 });
    });
  curve(gx, 'x', C.blue);
  curve(gv, 'v', C.velocity);
  curve(ga, 'a', C.accel);
  if (p.slope) {
    const tangent = (f: ReturnType<typeof strip>, y: number, m: number) =>
      f.inside(() => {
        const r = T * 0.12;
        g.path([[f.X(q.t - r), f.Y(y - m * r)], [f.X(q.t + r), f.Y(y - m * r)], [f.X(q.t + r), f.Y(y + m * r)]], { color: C.red, width: 1.4, dash: [4, 3] });
        g.line(f.X(q.t - r * 1.5), f.Y(y - m * r * 1.5), f.X(q.t + r * 1.5), f.Y(y + m * r * 1.5), { color: C.red, width: 2.2 });
      });
    tangent(gx, q.x, q.v);
    tangent(gv, q.v, q.a);
  }
  // Time line through all three, with its handle.
  for (const b of [X_T, V_T, A_T]) g.line(gx.X(q.t), b.y, gx.X(q.t), b.y + b.h, { color: C.ink, width: 1.2 });
  g.circle(gx.X(q.t), gx.Y(q.x), 4, { fill: C.blue, color: C.paper });
  g.circle(gx.X(q.t), gv.Y(q.v), 4, { fill: C.velocity, color: C.paper });
  g.rect(gx.X(q.t) - 20, KNOB - 9, 40, 18, { fill: C.ink, r: 9 });
  g.text(gx.X(q.t), KNOB, `${fmt(q.t, 1)} s`, { size: 10.5, align: 'center', color: C.paper, weight: 'bold' });

  // What is going on, top right.
  const say = (text: string, fill: string) => {
    const w = g.measure(text, 11, 'bold') + 16;
    g.rect(g.w - w - 6, 3, w, 20, { fill, color: C.ink, width: 1, r: 10 });
    g.text(g.w - w / 2 - 6, 13, text, { size: 11, align: 'center', weight: 'bold' });
  };
  if (p.view === 'match' && s.over) say(t(s.matched ? 'match.yes' : 'match.no'), s.matched ? '#c9ecdf' : '#fde3cf');
  else if (s.look !== null && !s.over) say(t('look'), '#fdf3c4');
  else if (s.over) say(t('over'), C.paper);
  if (p.view === 'match') {
    Object.keys(TARGETS).forEach((k, i) => {
      const x = 288 + i * 19;
      g.circle(x, 34, 8, { fill: s.matchedAll[k] ? C.green : C.paper, color: C.ink, width: k === p.target ? 2.2 : 0.8 });
      g.text(x, 34.5, s.matchedAll[k] ? '✓' : `${i + 1}`, { size: 10.5, align: 'center', weight: 'bold', color: s.matchedAll[k] ? C.paper : C.ink });
    });
  }
}

const DIST = C.red;
function drawWalk(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const q = walk(p, s.t);
  const lo = Math.min(0, p.out - p.back);
  const X = (x: number) => 30 + ((x - lo) / (p.out - lo)) * 300;
  g.rect(0, 62, g.w, H - 62, { fill: C.wash });
  g.rect(0, 62, g.w, 12, { fill: C.ground });
  tree(g, X(0), 63, 40);
  person(g, X(q.displacement), 68, 38, { shirt: C.orange, dir: q.velocity < 0 ? -1 : 1 });
  // Every step walked, laid out below the path: out on one line, back on the next.
  const out = Math.min(q.distance, p.out);
  g.line(X(0), 86, X(out), 86, { color: DIST, width: 4 });
  if (q.distance > p.out) {
    g.path([[X(p.out), 86], [X(p.out) + 5, 90], [X(p.out), 94], [X(q.displacement), 94]], { color: DIST, width: 4 });
  }
  g.line(X(0), 66, X(0), 118, { color: C.soft, width: 1, dash: [3, 3] });
  if (Math.abs(q.displacement) < p.out * 0.01) g.circle(X(0), 112, 4, { fill: C.blue });
  else g.arrow(X(0), 112, X(q.displacement) - X(0), 0, { color: C.blue, width: 4 });
  const n = (m: number) => (v.numbers ? ` ${fmt(m, 1)} m` : '');
  g.text(10, 12, `${t('walk.distance')}${n(q.distance)}`, { size: 12, weight: 'bold', color: DIST });
  g.text(g.w - 10, 12, `${t('walk.displacement')}${n(q.displacement)}`, { size: 12, weight: 'bold', color: C.blue, align: 'right' });
  g.text(X(0), 126, t('walk.start'), { size: 10.5, weight: 'bold', align: 'center', color: C.soft });

  const T = Math.ceil(q.t2);
  const top = p.out + p.back;
  const ticks = [0, top <= 12 ? 5 : top <= 26 ? 10 : 20];
  if (lo < -4) ticks.unshift(-ticks[1] <= lo - 1 ? Math.ceil(lo) : -ticks[1]);
  if (ticks[ticks.length - 1] * 2 <= top) ticks.push(ticks[ticks.length - 1] * 2);
  const base = { t: [0, T] as [number, number], tTick: T > 16 ? 5 : T > 8 ? 2 : 1 };
  const gx = strip(g, { x: L, y: 150, w: W, h: 112 }, { ...base, y: [lo - 0.5, top + 0.5], yTicks: ticks, title: t('g.both') });
  const gv = strip(g, { x: L, y: 284, w: W, h: 60 }, { ...base, y: [-p.pace * 1.25, p.pace * 1.25], yTicks: [-p.pace, 0, p.pace], title: t('g.v'), color: C.velocity, tLabels: true });
  const pts = (f: (d: number) => number, to: number) => (to <= p.out ? [0, to] : [0, p.out, to]).map((d) => [gx.X(d / p.pace), gx.Y(f(d))] as const);
  g.path(pts((d) => d, q.distance), { color: DIST, width: 3 });
  g.path(pts((d) => (d <= p.out ? d : 2 * p.out - d), q.distance), { color: C.blue, width: 3, dash: q.distance > p.out ? undefined : [7, 7] });
  const now = gx.X(q.t);
  g.circle(now, gx.Y(q.distance), 4, { fill: DIST });
  g.circle(now, gx.Y(q.displacement), 4, { fill: C.blue });
  if (q.distance > p.out * 1.05) {
    const mid = clamp((p.out + q.distance) / 2, 0, top);
    g.text(gx.X(mid / p.pace) - 6, gx.Y(mid) - 8, t('walk.distance'), { size: 10.5, color: DIST, weight: 'bold', align: 'right' });
    g.text(gx.X(mid / p.pace) - 6, gx.Y(2 * p.out - mid) + 10, t('walk.displacement'), { size: 10.5, color: C.blue, weight: 'bold', align: 'right' });
  }
  const vel: [number, number][] = [[gv.X(0), gv.Y(p.pace)], [gv.X(Math.min(q.t, q.t1)), gv.Y(p.pace)]];
  if (q.t > q.t1) vel.push([gv.X(q.t1), gv.Y(-p.pace)], [gv.X(q.t), gv.Y(-p.pace)]);
  g.path(vel, { color: C.velocity, width: 3 });
}
