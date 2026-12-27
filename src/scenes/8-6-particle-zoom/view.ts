import type { Discs } from '../../engines/particles/discs';
import { clamp, fmt } from '../../kit/format';
import { flame } from '../../engines/fluids-heat/sprites';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { stopwatch } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { ROOM, spacing, SPREAD, stateOf, TANK, TUBE, type P, type S } from './model';

export const H = 340;
const INK = '#5b2a86';

/** Particles of a box whose bottom-left corner is at (x, y), k pixels to one particle width. */
function particles(g: Pen, d: Discs, x: number, y: number, k: number, fill: (i: number) => string, r = 0.5): void {
  for (let i = 0; i < d.n; i++) g.circle(x + d.x[i] * k, y - d.y[i] * k, r * k, { fill: fill(i), color: C.paper, width: 0.8 });
}

function follow(g: Pen, s: S, x: number, y: number, k: number, label: string): void {
  if (s.trail.length > 1) g.path(s.trail.map(([a, b]) => [x + a * k, y - b * k] as const), { color: C.red, width: 1.6, alpha: 0.75 });
  const px = x + s.a.x[s.mark] * k;
  const py = y - s.a.y[s.mark] * k;
  g.circle(px, py, k * 0.5, { fill: C.orange, color: C.ink, width: 1.6 });
  const left = px > 250;
  g.text(px + (left ? -k * 0.8 - 3 : k * 0.8 + 3), py - 8, label, { size: 11, weight: 'bold', align: left ? 'right' : 'left', bg: 'rgba(255,255,255,.85)' });
}

/** Label with a line to a spot between two particles. */
function gap(g: Pen, x: number, y: number, tx: number, ty: number, text: string): void {
  g.line(tx, ty, x, y, { color: C.red, width: 1.5 });
  g.circle(x, y, 2.5, { fill: C.red });
  g.text(tx, ty, text, { size: 11, align: 'center', color: C.red, weight: 'bold', bg: '#fff' });
}

/** Middle of the largest empty patch inside part of a box. */
function hole(d: Discs, x0: number, x1: number, y0: number, y1: number): [number, number] {
  let best: [number, number] = [x0, y0];
  let far = -1;
  for (let x = x0; x <= x1; x += 0.6) {
    for (let y = y0; y <= y1; y += 0.6) {
      let near = 1e9;
      for (let i = 0; i < d.n; i++) near = Math.min(near, (d.x[i] - x) ** 2 + (d.y[i] - y) ** 2);
      if (near > far) {
        far = near;
        best = [x, y];
      }
    }
  }
  return best;
}

function level(g: Pen, x: number, y: number, w: number, k: number, label: string, color: string, value?: string, hatch?: string): void {
  g.text(x, y - 9, label, { size: 11 });
  if (value) g.text(x + w, y - 9, value, { size: 11, align: 'right', weight: 'bold' });
  g.rect(x, y, w, 9, { fill: C.line, r: 4 });
  g.rect(x, y, Math.max(6, w * clamp(k, 0, 1)), 9, { fill: color, hatch, r: 4 });
}

function states(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const k = 11;
  const bx = 15;
  const by = 252;
  // The real beaker, and the dot of it that the big box shows
  g.path([[44, 295], [bx + 4, by], [78, by], [50, 295]], { fill: C.paper, alpha: 0.7, closed: true });
  const st = stateOf(s);
  if (st === 'solid') g.rect(32, 288, 26, 24, { fill: '#cfe8f7', color: C.sky, width: 1.5, r: 3 });
  else if (st === 'liquid') g.rect(26, 296, 38, 18, { fill: C.water });
  else g.rect(25, 274, 40, 40, { fill: C.water, alpha: 0.3 });
  g.path([[24, 272], [24, 315], [66, 315], [66, 272]], { color: C.metalDark, width: 2 });
  g.rect(44, 292, 6, 6, { color: C.red, width: 1.4 });
  const f = p.heat / 100;
  for (const x of [35, 45, 55]) flame(g, x, 335, (f - 0.2) * 22);

  g.rect(bx, by - ROOM.h * k, ROOM.w * k, ROOM.h * k, { fill: C.paper, color: C.ink, width: 2.5, r: 8 });
  particles(g, s.a, bx, by, k, () => C.blue);
  if (p.trail) follow(g, s, bx, by, k, t('same-one'));
  g.text(180, 17, t(`state.${st}`), { size: 16, align: 'center', weight: 'bold' });
  if (p.gaps) {
    const [hx, hy] = st === 'gas' ? hole(s.a, 6, 24, 4, 12) : hole(s.a, 12, 18, 2, 6);
    gap(g, bx + hx * k, by - hy * k, 180, 50, t('nothing'));
  }
  const n = (x: number, d = 1) => (v.numbers ? fmt(x, d) : undefined);
  const near = spacing(s.a);
  level(g, 86, 282, 136, s.speed / 1.4, t('bar.speed'), C.kinetic, n(s.speed));
  level(g, 86, 316, 136, (near - 0.8) / 1.7, t('bar.gap'), C.sky, n(near), 'rgba(255,255,255,.6)');
  g.text(284, 273, t('bar.size'), { size: 11, align: 'center' });
  g.circle(284, 298, 13, { fill: C.blue });
  g.line(271, 318, 297, 318, { width: 1.5 });
  g.line(271, 314, 271, 322, { width: 1.5 });
  g.line(297, 314, 297, 322, { width: 1.5 });
  g.text(284, 331, t('no-change'), { size: 11, align: 'center', weight: 'bold' });
}

function syringe(g: Pen, d: Discs, full: number, y: number, label: string, fill: string, share: number, push: number, v: ViewInfo): void {
  const k = 9;
  const x = 24;
  const top = y - TUBE.h * k;
  const end = x + d.w * k;
  g.text(x, top - 13, label, { size: 13, weight: 'bold' });
  const start = x + full * k;
  g.rect(x, top, 254, TUBE.h * k, { fill: C.wash });
  g.rect(x, top, end - x, TUBE.h * k, { fill: C.paper });
  particles(g, d, x, y, k, () => fill);
  for (const [s, name] of [[1, 'start'], [0.5, 'half']] as const) {
    const m = x + (start - x) * s;
    g.line(m, top - 5, m, y + 3, { color: C.red, width: 1.3, dash: [4, 3] });
    g.text(m, top - 12, v.t(name), { size: 10, align: 'center', color: C.red });
  }
  // Plunger and rod
  g.rect(end, top + 1, 9, TUBE.h * k - 2, { fill: C.ink, r: 2 });
  g.rect(end + 9, y - TUBE.h * k * 0.5 - 5, 52, 10, { fill: C.metal });
  g.rect(end + 58, y - TUBE.h * k * 0.5 - 20, 7, 40, { fill: C.metalDark, r: 2 });
  g.path([[x + 254, top], [x, top], [x, y], [x + 254, y]], { color: C.metalDark, width: 3 });
  g.rect(x - 12, y - TUBE.h * k * 0.5 - 6, 11, 12, { fill: C.red, r: 2 });
  const reach = 6 + push * 3.4;
  const hx = end + 67;
  const mid = y - TUBE.h * k * 0.5;
  if (hx + reach + 8 < 356) g.arrow(hx + reach + 4, mid, -reach, 0, { width: 5 });
  else g.arrow(354, mid, -Math.max(8, 354 - hx - 3), 0, { width: 5 });
  g.text(start + 62, y - 6, v.numbers ? `${fmt(share * 100, 0)}%` : '', { size: 13, weight: 'bold', align: 'left' });
}

function squeeze(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  syringe(g, s.a, TUBE.gas, 148, t('air'), C.sky, s.vGas, p.push, v);
  syringe(g, s.b, TUBE.liquid, 296, t('water'), C.blue, s.vWater, p.push, v);
  if (p.trail) follow(g, s, 24, 148, 9, t('same-one'));
  if (p.gaps) {
    const [hx, hy] = hole(s.a, 2, Math.max(3, s.a.w - 2), 2, TUBE.h - 2);
    gap(g, 24 + hx * 9, 148 - hy * 9, 24 + clamp(hx * 9, 82, 190), hy > 5 ? 128 : 66, t('nothing'));
  }
  g.text(180, 322, t('same-push'), { size: 11, align: 'center', color: C.soft });
}

function ink(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const box = TANK[p.medium];
  const wet = p.medium === 'water';
  const k = wet ? 14.4 : 12;
  const x = 180 - (box.w * k) / 2;
  const y = 250;
  const top = y - box.h * k;
  g.rect(x, top, box.w * k, box.h * k, { fill: wet ? '#e4f2fb' : C.paper, color: C.metalDark, width: 2.5, r: 4 });
  particles(g, s.a, x, y, k, (i) => (s.ink[i] ? INK : wet ? '#8fc4e6' : '#c6d6e6'), wet ? 0.5 : 0.42);
  s.ink.forEach((on, i) => {
    // A white dot marks the ink, so it differs by more than colour.
    if (on) g.circle(x + s.a.x[i] * k, y - s.a.y[i] * k, 1.6, { fill: C.paper });
  });
  if (p.trail) follow(g, s, x, y, k, t('same-one'));
  if (p.gaps) {
    const [hx, hy] = hole(s.a, 3, box.w - 3, 3, box.h - 3);
    gap(g, x + hx * k, y - hy * k, 180, hy > box.h / 2 ? y - 24 : top + 24, t('nothing'));
  }
  g.text(180, 22, t(wet ? 'ink.water' : 'ink.air'), { size: 14, align: 'center', weight: 'bold' });
  stopwatch(g, 44, 304, 25, s.done ?? s.t, 0);
  level(g, 88, 306, 246, s.spread, t('bar.spread'), INK, s.done === null ? undefined : t('spread-in', { s: fmt(s.done, 1) }));
  const m = 88 + 246 * SPREAD;
  g.line(m, 301, m, 320, { color: C.red, width: 2 });
  g.text(m, 328, t('all-over'), { size: 10, align: 'center', color: C.red });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'squeeze') squeeze(g, s, p, v);
  else if (p.view === 'ink') ink(g, s, p, v);
  else states(g, s, p, v);
}
