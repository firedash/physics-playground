import { fmt, rad } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { cell, compass, ground } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { paperClip } from '../../engines/fields/sprites';
import { amps, FLOOR, HEAD, lifted, loaded, NAIL, RAIL, strength, TRUCK, type P, type S } from './model';

export const H = 330;
export const SWITCH = { wire: { x: 236, y: 38 }, nail: { x: 256, y: 72 } } as const;
const WIRE = { x: 120, y: 172, r: 66, right: 312, bottom: 306 };

/** Dots of current running along a path, forwards or backwards. */
function flow(g: Pen, pts: [number, number][], I: number, clock: number, gap = 24): void {
  if (!I) return;
  const path = I > 0 ? pts : [...pts].reverse();
  let left = (clock * 34 * Math.abs(I)) % gap;
  for (let i = 1; i < path.length; i++) {
    const [[x1, y1], [x2, y2]] = [path[i - 1], path[i]];
    const len = Math.hypot(x2 - x1, y2 - y1);
    for (; left < len; left += gap) g.circle(x1 + ((x2 - x1) * left) / len, y1 + ((y2 - y1) * left) / len, 2.7, { fill: C.sun, color: C.ink, width: 0.7 });
    left -= len;
  }
}
function wires(g: Pen, pts: [number, number][]): void {
  g.path(pts, { color: C.copper, width: 4 });
}
function knife(g: Pen, x: number, y: number, on: boolean, label: string): void {
  g.rect(x - 24, y + 4, 48, 7, { fill: C.wood, r: 2 });
  g.line(x - 17, y, x + (on ? 17 : 12), y - (on ? 0 : 22), { color: C.metalDark, width: 5 });
  g.circle(x - 17, y, 4.5, { fill: C.ink });
  g.circle(x + 17, y, 4.5, { fill: C.ink });
  g.text(x, y + 21, label, { size: 11, align: 'center', weight: 'bold' });
}
/** Up to four cells one above another, centred on (x, y). Returns the ends. */
function stack(g: Pen, x: number, y: number, n: number, reverse: boolean): [number, number] {
  const len = 38;
  for (let i = 0; i < n; i++) cell(g, x, y + (i - (n - 1) / 2) * len, len, reverse ? Math.PI / 2 : -Math.PI / 2);
  return [y - (n * len) / 2, y + (n * len) / 2];
}

function wireView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg('#f3ead9');
  const w = WIRE;
  const I = amps(p) * (p.reverse ? -1 : 1);
  const sw = SWITCH.wire;
  // Compass on the table, wire above it
  compass(g, w.x, w.y, w.r, s.under.a);
  for (const [k, a] of [['N', -90], ['E', 0], ['S', 90], ['W', 180]] as const) g.text(w.x + Math.cos(rad(a)) * (w.r + 13) - (a % 180 ? 14 : 0), w.y + Math.sin(rad(a)) * (w.r + 13), k, { size: 12, weight: 'bold', align: 'center', color: C.soft });
  const [y0, y1] = stack(g, w.right, 172, p.cells, p.reverse);
  const a: [number, number][] = [[w.right, y0], [w.right, sw.y], [sw.x + 17, sw.y]];
  const b: [number, number][] = [[sw.x - 17, sw.y], [w.x, sw.y], [w.x, w.bottom], [w.right, w.bottom], [w.right, y1]];
  g.line(w.x + 6, w.y - w.r, w.x + 6, w.y + w.r, { color: C.ink, width: 5, alpha: 0.12 });
  wires(g, a);
  wires(g, b);
  flow(g, [...a, ...b], I, v.clock);
  knife(g, sw.x, sw.y, p.on, t(p.on ? 'closed' : 'open'));
  if (I) {
    g.arrow(w.x + 96, w.y + (I > 0 ? -24 : 24), 0, I > 0 ? 48 : -48, { color: C.current, width: 4 });
    g.text(w.x + 106, w.y, t('current'), { size: 12, weight: 'bold' });
  }
  g.text(w.x + 14, w.bottom - 24, t('above'), { size: 11, color: C.soft, wrap: 130 });
}

function nailView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.day, C.dayLow);
  ground(g, FLOOR, C.wood);
  const I = amps(p) * (p.reverse ? -1 : 1);
  const { x, head, tip } = NAIL;
  const sw = SWITCH.nail;
  const [top, bot] = [78, 180];
  const loops = Math.min(25, p.turns);
  const layers = Math.ceil(p.turns / 25);
  const half = 9 + layers * 3.4;
  const gap = (bot - top) / loops;
  const yAt = (i: number) => top + (i + 0.5) * gap;
  // Circuit
  const [y0, y1] = stack(g, 326, 168, p.cells, p.reverse);
  const a: [number, number][] = [[326, y0], [326, sw.y], [sw.x + 17, sw.y]];
  const b: [number, number][] = [[sw.x - 17, sw.y], [x + half, sw.y], [x + half, yAt(0)]];
  const c: [number, number][] = [[x + half, yAt(loops - 1)], [226, yAt(loops - 1) + 8], [226, 262], [326, 262], [326, y1]];
  for (const q of [a, b, c]) wires(g, q);
  flow(g, [...a, ...b], I, v.clock);
  flow(g, c, I, v.clock);
  knife(g, sw.x, sw.y, p.on, t(p.on ? 'closed' : 'open'));
  // Back of the coil, nail, front of the coil
  for (let i = 0; i < loops - 1; i++) g.line(x - half, yAt(i) + gap * 0.3, x + half, yAt(i + 1) - gap * 0.3, { color: '#8a4f28', width: 2 });
  if (p.nail) {
    g.path([[x - 7, head + 8], [x + 7, head + 8], [x + 7, tip - 18], [x, tip], [x - 7, tip - 18]], { fill: C.metal, color: C.metalDark, width: 1.4, closed: true });
    g.rect(x - 19, head, 38, 9, { fill: C.metal, color: C.metalDark, width: 1.4, r: 3 });
  } else {
    g.rect(x - 7, top - 4, 14, bot - top + 8, { fill: C.paper, alpha: 0.7 });
    g.at(72, 317, () => {
      g.path([[-52, -5], [40, -5], [54, 0], [40, 5], [-52, 5]], { fill: C.metal, color: C.metalDark, width: 1.2, closed: true });
      g.rect(-59, -11, 8, 22, { fill: C.metal, color: C.metalDark, width: 1.2, r: 2 });
    });
  }
  for (let i = 0; i < loops; i++) g.line(x - half, yAt(i) - gap * 0.18, x + half, yAt(i) + gap * 0.18, { color: C.copper, width: Math.min(3.6, gap * 0.8) });
  if (I) {
    const u = (v.clock * 1.1 * Math.abs(I)) % 1;
    for (let i = 1; i < loops; i += 4) g.circle(x + (I > 0 ? u * 2 - 1 : 1 - u * 2) * half, yAt(i), 2.7, { fill: C.sun, color: C.ink, width: 0.7 });
    g.arrow(x - Math.sign(I) * (half + 2), bot + 6, Math.sign(I) * (2 * half + 4), 0, { color: C.current, width: 3 });
  }
  if (p.nail) g.text(x + 25, head + 3, t('head'), { size: 11.5, weight: 'bold' });
  // Clips
  for (const c1 of [...s.clips].reverse()) paperClip(g, c1.x, c1.y, 19, c1.rot, c1.up ? C.blue : C.metalDark);
  const n = lifted(s);
  g.text(252, 288, String(n), { size: 30, weight: 'bold', align: 'right', color: n === 12 ? C.green : C.ink });
  g.text(259, 289, t('lifted'), { size: 13, weight: 'bold' });
  compass(g, s.comp.x, s.comp.y, 23, s.comp.n.a, { face: '#fff6d6' });
}

function scrap(g: Pen, x: number, y: number, w: number, h: number, i: number): void {
  const [l, u] = [x - w / 2, y - h];
  g.rect(l, u, w, h, { fill: ['#8d7a6b', '#7c8596', '#a06a4c'][i], color: C.ink, width: 1.4, r: 2 });
  for (let k = 1; k < 4; k++) g.line(l + (w * k) / 4, u + 3, l + (w * (k - 0.6)) / 4, y - 3, { color: C.paper, width: 1.2, alpha: 0.45 });
  g.circle(l + w * 0.7, u + h * 0.5, h * 0.2, { color: C.paper, width: 1.5, alpha: 0.6 });
  g.text(x, y - h / 2, '●'.repeat(i + 1), { size: 9, align: 'center', color: C.paper, bg: 'rgba(22,37,74,.7)' });
}

function craneView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.day, C.dayLow);
  ground(g, FLOOR, C.ground);
  // Gantry
  g.rect(6, RAIL - 6, 348, 9, { fill: C.yellow, color: C.ink, width: 1.2 });
  for (const x of [10, 344]) g.rect(x, RAIL + 3, 6, FLOOR - RAIL - 3, { fill: C.yellow, color: C.ink, width: 1.2 });
  // Truck, open side towards us
  const { x0, x1, bed } = TRUCK;
  g.rect(x0 - 2, bed, x1 - x0 - 2, 10, { fill: '#2f8f5b', color: C.ink, width: 1.2 });
  g.rect(x0 - 5, bed - 12, 5, 22, { fill: '#2f8f5b', color: C.ink, width: 1.2 });
  for (const x of [x0 + 20, x1 - 26]) {
    g.circle(x, bed + 24, 14, { fill: '#2b3448' });
    g.circle(x, bed + 24, 6, { fill: C.metal });
  }
  const c = s.crane;
  g.rect(c.x - 14, RAIL - 9, 28, 14, { fill: C.metalDark, r: 3 });
  g.line(c.x, RAIL + 4, c.x, c.y - HEAD.h - 6, { color: C.ink, width: 2 });
  s.loads.forEach((l, i) => scrap(g, l.x, l.y, l.w, l.h, i));
  const live = amps(p) > 0;
  if (live) for (let i = 1; i <= p.cells; i++) for (const e of [1, -1]) g.arc(c.x, c.y - HEAD.h / 2, HEAD.w / 2 + 3 + i * 6, e > 0 ? rad(-28) : rad(152), e > 0 ? rad(28) : rad(208), { color: C.current, width: 2, alpha: 0.5 + 0.5 * Math.sin(v.clock * 5 - i) ** 2 });
  g.path([[c.x - 9, c.y - HEAD.h], [c.x, c.y - HEAD.h - 9], [c.x + 9, c.y - HEAD.h]], { fill: C.metalDark, closed: true });
  g.rect(c.x - HEAD.w / 2, c.y - HEAD.h, HEAD.w, HEAD.h, { fill: live ? C.copper : C.metal, color: C.ink, width: 1.5, r: 3 });
  g.text(c.x, c.y - HEAD.h / 2, t(live ? 'on' : 'off'), { size: 11, weight: 'bold', align: 'center', color: live ? C.paper : C.ink });
  if (s.weak) g.text(180, 52, t('tooWeak'), { size: 12, weight: 'bold', align: 'center', bg: C.paper });
  g.text(293, bed + 50, t('inTruck', { n: loaded(s) }), { size: 12, weight: 'bold', align: 'center' });
  g.text(20, FLOOR + 12, t('dots'), { size: 11 });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  (p.view === 'wire' ? wireView : p.view === 'nail' ? nailView : craneView)(g, s, p, v);
}
export const strengthText = (p: P) => `${p.turns} × ${fmt(amps(p), 1)} A = ${fmt(strength({ ...p, nail: true }), 0)}`;
