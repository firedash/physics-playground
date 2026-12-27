import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bars } from '../../kit/plot';
import { crate, person, pointer, tree } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { BEAM, BED, LIMIT, live, PIVOT, strands, type P, type S } from './model';

export const H = 356;
const FLOOR = 196;
const PANEL = 224;
const EFFORT = C.red;
const LOAD = C.blue;
const LABEL = { size: 12, weight: 'bold' as const, bg: 'rgba(255,255,255,.8)' };
const F = 0.045; // scene pixels per newton
type Live = ReturnType<typeof live>;

export const LEVER = { x: 62, m: 56 };
export const fulcrumX = (p: P) => LEVER.x + p.arm * LEVER.m;
const size = (mass: number) => 26 + mass / 6;

/** Force arrow with its name and size. */
function force(g: Pen, v: ViewInfo, key: 'effort' | 'load', n: number, x: number, y: number, ux: number, uy: number, lx: number, ly: number, align: 'left' | 'right' | 'center' = 'left'): void {
  const len = Math.max(9, n * F);
  const color = key === 'effort' ? EFFORT : LOAD;
  g.arrow(x, y, ux * len, uy * len, { color, width: 5, head: 9 });
  g.text(lx, ly, `${v.t(key)} ${v.numbers ? `${fmt(n, 0)} N` : ''}`.trim(), { ...LABEL, color, align });
}

function leverView(g: Pen, s: S, p: P, v: ViewInfo, q: Live): void {
  const { x: x0, m: M } = LEVER;
  const other = BEAM - p.arm;
  const px = fulcrumX(p);
  const py = FLOOR - PIVOT * M;
  // sin of the tilt goes from −PIVOT/arm (load on the ground) to +PIVOT/other (effort end on the ground).
  const sin = (raised: number) => (raised - PIVOT) / p.arm;
  const ends = (raised: number) => {
    const k = sin(raised);
    const c = Math.sqrt(1 - k * k);
    return { ax: px - p.arm * M * c, ay: py - p.arm * M * k, bx: px + other * M * c, by: py + other * M * k };
  };
  const a = ends(0);
  const e = ends(q.raised);
  g.line(a.ax, a.ay, a.bx, a.by, { color: C.faint, width: 2, dash: [5, 4] });
  g.path([[px, py + 3], [px - 15, FLOOR], [px + 15, FLOOR]], { fill: C.metalDark, color: C.ink, width: 1.2, closed: true });
  g.line(e.ax, e.ay, e.bx, e.by, { color: C.woodDark, width: 8 });
  g.circle(px, py, 4, { fill: C.paper, color: C.ink });
  crate(g, e.ax, e.ay - 4, size(p.mass), size(p.mass), `${p.mass}`);
  pointer(g, e.bx, e.by - 5, 0.75, Math.PI / 2);
  force(g, v, 'effort', q.effort, e.bx + 14, e.by - 40, 0, 1, e.by > 86 ? Math.min(e.bx + 24, 352) : e.bx - 14, e.by > 86 ? e.by - 60 : e.by - 32, 'right');
  force(g, v, 'load', q.load, e.ax - size(p.mass) / 2 - 7, e.ay - 4 - size(p.mass) / 2, 0, 1, 8, e.ay - size(p.mass) - 16);
  if (q.raised > 0.02) {
    g.arrow(x0 - 50, a.ay, 0, e.ay - a.ay, { color: C.velocity, width: 3 });
    g.arrow(348, a.by, 0, e.by - a.by, { color: C.velocity, width: 3 });
  }
}

function pulleyView(g: Pen, s: S, p: P, v: ViewInfo, q: Live): void {
  const t = v.t;
  const n = strands(p);
  const k = size(p.mass);
  const R = 8;
  const up = p.rig === 'movable';
  const top = 34;
  const lift = q.raised * (up ? 26 : 32);
  const low = FLOOR - k - 14 - lift; // centre line of the lower wheels
  const rope = { color: '#8d6a34', width: 2.4 };
  const X = (i: number) => (up ? 168 : 166) + i * 2 * R;
  const mid = n === 1 ? X(1) : (X(1) + X(n)) / 2;
  g.rect(up ? 120 : 130, 4, up ? 140 : 170, 10, { fill: C.wood, r: 2 });
  crate(g, mid, FLOOR - lift, k, k, `${p.mass}`);
  // Rope strands that hold the load, numbered.
  for (let i = 1; i <= n; i++) {
    const y1 = i % 2 === 0 && i === n && !up ? 14 : up && i === 1 ? 14 : top;
    const y2 = n === 1 ? FLOOR - lift - k : i === n && n % 2 === 1 ? low + 6 : low;
    if (!(up && i === 2)) g.line(X(i), y1, X(i), y2, rope);
  }
  const wheel = (x: number, y: number) => {
    g.circle(x, y, R, { fill: C.metal, color: C.ink, width: 1.3 });
    g.circle(x, y, 2);
    const a = (s.pulled * 32) / R;
    g.line(x, y, x + Math.cos(a) * R, y + Math.sin(a) * R, { width: 1 });
  };
  let hand: [number, number];
  if (up) {
    // One end is tied to the beam; the person on the ledge pulls the other end straight up.
    const ledge = 92;
    g.rect(219, ledge, g.w - 219, 8, { fill: C.wood });
    g.rect(330, ledge + 8, 9, FLOOR - ledge - 8, { fill: C.woodDark });
    hand = [X(2), ledge - 36];
    g.line(X(2), low, X(2), hand[1], rope);
    person(g, X(2) + 18, ledge, 58, { arms: 'push', dir: -1, shirt: C.green });
    g.ellipse(262, ledge - 3, 6 + s.pulled * 4, 3 + s.pulled * 0.8, { color: rope.color, width: 2.4 });
  } else {
    hand = [96, 142];
    g.line(X(0), top, hand[0], hand[1], rope);
    g.line(hand[0], hand[1], hand[0] + 4, FLOOR - 4, rope);
    g.ellipse(hand[0] + 6, FLOOR - 3, 6 + s.pulled * 2.2, 3 + s.pulled * 0.5, { color: rope.color, width: 2.4 });
    person(g, 78, FLOOR, 72, { arms: 'push', shirt: C.green });
    for (let i = 0; i + 1 <= n; i += 2) {
      g.line(X(i) + R, 14, X(i) + R, top, { color: C.metalDark, width: 3 });
      wheel(X(i) + R, top);
    }
  }
  if (n > 1) {
    for (let i = 1; i + 1 <= n; i += 2) wheel(X(i) + R, low);
    g.line(X(1) + R - 4, low + 9, X(n) - (n > 2 ? 0 : R - 4), low + 9, { color: C.metalDark, width: 4 });
    g.line(mid, low + 9, mid, FLOOR - lift - k, { color: C.metalDark, width: 3 });
  }
  // Count the strands that hold the load.
  const cy = Math.max(top + 16, Math.min((top + low) / 2, low - 14));
  for (let i = 1; i <= n; i++) g.text(X(i), cy, `${i}`, { size: 10, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.9)' });
  if (up) force(g, v, 'effort', q.effort, X(2), hand[1] - 1, 0, -1, X(1) - 10, 44, 'right');
  else force(g, v, 'effort', q.effort, 128, 112, -0.545, 0.84, 10, 106);
  force(g, v, 'load', q.load, mid + k / 2 + 7, FLOOR - lift - k / 2 - 12, 0, 1, mid + k / 2 + 16, FLOOR - lift - 14);
  if (q.raised > 0.05) g.arrow(mid - k / 2 - 8, FLOOR, 0, -lift, { color: C.velocity, width: 3 });
  g.text(350, FLOOR + 15, t('strands', { n }), { ...LABEL, align: 'right' });
}

function rampView(g: Pen, s: S, p: P, v: ViewInfo, q: Live): void {
  const M = 46;
  const bed = FLOOR - BED * M;
  const edge = 288;
  const run = Math.sqrt(p.length ** 2 - BED ** 2) * M;
  const foot = edge - run;
  const a = Math.atan2(FLOOR - bed, run);
  if (foot > 170) g.fade(0.5, () => tree(g, 62, FLOOR, 110));
  // Truck seen from behind its open tail
  g.rect(edge, bed, 90, 8, { fill: C.metalDark });
  g.rect(edge + 8, bed - 56, 80, 56, { fill: C.day, color: C.metalDark, width: 2 });
  g.rect(edge + 8, bed - 62, 80, 8, { fill: C.orange });
  g.circle(edge + 38, FLOOR - 15, 15, { fill: C.ink });
  g.circle(edge + 38, FLOOR - 15, 6, { fill: C.metal });
  g.path([[foot, FLOOR], [edge, bed], [edge, bed + 7], [foot + 14, FLOOR]], { fill: C.wood, color: C.woodDark, width: 1.5, closed: true });
  const c = Math.cos(a);
  const sn = Math.sin(a);
  const k = size(p.mass) * 0.9;
  const x = foot + s.pulled * M * c;
  const y = FLOOR - s.pulled * M * sn;
  g.at(x, y, () => crate(g, 0, 0, k, k), -a);
  g.text(x - (sn * k) / 2, y - (c * k) / 2, `${p.mass}`, { size: 11, align: 'center', weight: 'bold', bg: '#f3dcb8' });
  const bx = x - (k / 2) * c - k * sn - 17;
  const feet = bx < foot ? FLOOR : FLOOR - ((bx - foot) * sn) / c;
  person(g, bx, feet, 62, { arms: 'push', shirt: C.green });
  const cx = x - sn * (k + 8);
  const cy = y - c * (k + 8);
  force(g, v, 'effort', q.effort, cx, cy, c, -sn, Math.min(Math.max(cx, 76), 196), Math.min(cy - 30, feet - 76));
  force(g, v, 'load', q.load, x, Math.min(y + 1, PANEL - 3 - q.load * F), 0, 1, Math.max(8, Math.min(x + 26, 196)), PANEL - 12);
  if (s.pulled > 0.05) g.arrow(foot + 4, FLOOR + 5, s.pulled * M * c, -s.pulled * M * sn, { color: C.velocity, width: 3 });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const q = live(s, p);
  g.bg(C.day, C.dayLow);
  g.rect(0, FLOOR, g.w, PANEL - FLOOR, { fill: '#cdb793' });
  g.line(0, FLOOR, g.w, FLOOR, { color: C.woodDark, width: 1.5 });
  (p.view === 'lever' ? leverView : p.view === 'ramp' ? rampView : pulleyView)(g, s, p, v, q);

  g.rect(0, PANEL, g.w, g.h - PANEL, { fill: C.paper });
  g.line(0, PANEL, g.w, PANEL, { color: C.line, width: 1 });
  if (!q.can) {
    g.text(180, PANEL + 30, t('cannot'), { size: 15, align: 'center', weight: 'bold', color: C.red });
    g.text(180, PANEL + 74, t('cannot.why', { need: fmt(q.effort, 0), max: fmt(LIMIT, 0) }), { size: 13, align: 'center', wrap: 320 });
    return;
  }
  // Force × distance = work, for the effort (left bar) and the load (right bar) of each group.
  const group = (x: number, w: number, title: string, items: [string, number, string, string][], unit: string, digits: number, max: number) => {
    g.text(x + w / 2, PANEL + 12, `${title} (${unit})`, { size: 11, align: 'center', weight: 'bold' });
    bars(g, { x, y: PANEL + 30, w, h: 98 }, items.map(([label, value, color, hatch]) => ({ label, value, color, hatch, text: v.numbers ? fmt(value, digits) : undefined })), max, { size: 10 });
  };
  const stripe = 'rgba(255,255,255,.45)';
  const all = q.total * q.ratio;
  group(4, 100, t('g.force'), [[t('effort'), q.effort, EFFORT, stripe], [t('load'), q.load, LOAD, '']], 'N', 0, Math.max(q.effort, q.load) * 1.24);
  g.text(112, PANEL + 74, '×', { size: 18, align: 'center', color: C.soft });
  group(120, 100, t('g.distance'), [[t('effort'), s.pulled, EFFORT, stripe], [t('load'), q.raised, LOAD, '']], 'm', 2, Math.max(all, q.total) * 1.24);
  g.text(228, PANEL + 74, '=', { size: 18, align: 'center', color: C.soft });
  const w: [string, number, string, string][] = [[t('in'), q.work.in, EFFORT, stripe], [t('out'), q.work.out, LOAD, '']];
  if (p.friction) w.push([t('heat'), q.heat, C.brass, 'rgba(0,0,0,.25)']);
  group(236, 122, t('g.work'), w, 'J', 0, Math.max(q.effort * all, q.load * q.total) * 1.24);
}
