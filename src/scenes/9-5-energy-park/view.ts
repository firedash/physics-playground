import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bars, plot } from '../../kit/plot';
import type { ViewInfo } from '../../kit/types';
import { energy, gOf, TOP, XS, type P, type S } from './model';

export const H = 340;
const LEFT = 26;
const PX = 16.1; // scene pixels per metre
const BASE = 172;
export const X = (x: number) => LEFT + x * PX;
export const Y = (y: number) => BASE - y * PX;
export const invY = (py: number) => (BASE - py) / PX;
const PIVOT = { x: 190, y: 30 };
const SW = 32; // pixels per metre in the swing view
/** The bar chart, and where its thermal bar can be tapped. */
export const BARS = { x: 8, y: 212, w: 176, h: 122 };
export const HEAT = { x: BARS.x + (BARS.w / 4) * 2.5, y: BARS.y + 62 };

function rider(g: Pen, x: number, y: number, rot: number, mass: number): void {
  const k = 0.82 + (mass - 20) / 180;
  g.at(x, y, () => {
    g.circle(-7, -3.5, 3.5, { fill: C.ink });
    g.circle(7, -3.5, 3.5, { fill: C.ink });
    g.rect(-12, -10, 24, 4, { fill: C.red, r: 2 });
    g.line(-3, -10, -1, -20, { color: C.ink, width: 4 });
    g.line(4, -10, 1, -20, { color: C.ink, width: 4 });
    g.line(0, -20, 1, -31, { color: C.blue, width: 8 });
    g.line(1, -29, 10, -24, { color: C.blue, width: 3 });
    g.line(1, -29, -8, -25, { color: C.blue, width: 3 });
    g.circle(1, -38, 5, { fill: C.skin });
    g.wedge(1, -38.5, 5.6, Math.PI, 2 * Math.PI, { fill: C.red });
  }, rot, k);
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.day, C.dayLow);
  const e = energy(s, p);

  if (p.view === 'swing') {
    const L = p.length * SW;
    const bx = PIVOT.x + Math.sin(s.swing.th) * L;
    const by = PIVOT.y + Math.cos(s.swing.th) * L;
    const lineY = PIVOT.y + Math.cos((p.angle * Math.PI) / 180) * L;
    g.rect(0, 186, g.w, 20, { fill: C.grass });
    g.line(PIVOT.x - 60, 20, PIVOT.x + 60, 20, { color: C.woodDark, width: 8 });
    g.line(PIVOT.x - 56, 20, PIVOT.x - 78, 186, { color: C.woodDark, width: 6 });
    g.line(PIVOT.x + 56, 20, PIVOT.x + 78, 186, { color: C.woodDark, width: 6 });
    g.line(20, lineY, g.w - 20, lineY, { color: C.red, width: 1.6, dash: [7, 5] });
    g.text(22, lineY - 8, t('line'), { size: 11, color: C.red, weight: 'bold' });
    g.line(PIVOT.x, 22, bx, by, { color: C.ink, width: 2 });
    g.at(bx, by, () => {
      g.rect(-15, -3, 30, 6, { fill: C.wood, r: 2 });
      g.line(-3, -3, -3, -20, { color: C.blue, width: 9 });
      g.line(-3, -5, 9, -5, { color: C.ink, width: 5 });
      g.line(9, -5, 13, 7, { color: C.ink, width: 4 });
      g.circle(-3, -29, 6, { fill: C.skin });
      g.wedge(-3, -29.5, 6.6, Math.PI, 2 * Math.PI, { fill: '#2a1a12' });
    }, -s.swing.th, 0.85 + (p.mass - 20) / 200);
  } else {
    // Height ruler
    for (let m = 0; m <= TOP; m += 2) {
      g.line(LEFT - 9, Y(m), LEFT - 4, Y(m), { color: C.soft, width: 1 });
      g.text(LEFT - 11, Y(m), fmt(m, 0), { size: 10, align: 'right', color: C.soft });
    }
    g.text(4, Y(TOP) - 16, t('metres'), { size: 10, color: C.soft });
    // Hill under the track
    const pts: [number, number][] = [];
    for (let x = 0; x <= 20.001; x += 0.2) pts.push([X(x), Y(s.track.y(Math.min(x, 20)))]);
    g.path([[X(0), 206], ...pts, [X(20), 206]], { fill: C.grass, closed: true });
    g.path(pts, { color: C.ink, width: 4 });
    // Release line
    g.line(LEFT, Y(s.h0), X(20), Y(s.h0), { color: C.red, width: 1.6, dash: [7, 5] });
    g.text(X(14.4), Y(s.h0) - 9, v.numbers ? `${t('line')} ${fmt(s.h0, 1)} m` : t('line'), { size: 11, color: C.red, weight: 'bold', align: 'center' });
    // Springs at the ends, seen only where the track is low enough to reach them
    for (const end of [0, 20]) {
      if (s.track.y(end) < s.h0 - 0.01) g.rect(X(end) - 3, Y(s.track.y(end)) - 22, 6, 22, { fill: C.metalDark, hatch: C.paper, r: 2 });
    }
    const x = s.bead.x;
    rider(g, X(x), Y(s.track.y(x)) - 2, -Math.atan(s.track.slope(x)), p.mass);
  }

  // Energy bars
  g.rect(0, 206, g.w, g.h - 206, { fill: C.paper });
  g.line(0, 206, g.w, 206, { color: C.line, width: 1 });
  const full = (e.start / p.mass) * 100;
  const num = (j: number) => (v.numbers ? fmt(j, 0) : undefined);
  bars(
    g,
    BARS,
    [
      { label: t('bar.ep'), value: e.ep, color: C.potential, text: num(e.ep) },
      { label: t('bar.ek'), value: e.ek, color: C.kinetic, text: num(e.ek), hatch: 'rgba(255,255,255,.5)' },
      { label: t('bar.heat'), value: e.heat, color: C.thermal, text: num(e.heat) },
      { label: t('bar.total'), value: e.total, color: C.total, text: num(e.total) },
    ],
    full,
  );

  const box = { x: 192, y: 212, w: 164, h: 122 };
  if (p.graph && p.view === 'track') {
    const m = p.mass / 1000;
    const maxE = Math.max(0.1, (e.start / 1000) * 1.1);
    const pl = plot(g, box, {
      x: [0, 20],
      y: [0, maxE],
      yLabel: t('graph.y'),
      xLabel: t('graph.x'),
      series: [
        { pts: s.trail.map((q) => [q[0], q[1] * m] as const), color: C.potential },
        { pts: s.trail.map((q) => [q[0], q[2] * m] as const), color: C.kinetic, dash: [5, 3] },
      ],
    });
    g.circle(pl.X(s.bead.x), pl.Y(e.ep / 1000), 3.5, { fill: C.potential });
    g.circle(pl.X(s.bead.x), pl.Y(e.ek / 1000), 3.5, { fill: C.kinetic });
  } else {
    // Speed dial: always shown, so speed can be compared without numbers.
    const cx = box.x + box.w / 2;
    const cy = 296;
    const vmax = Math.max(4, Math.sqrt(2 * gOf(p) * TOP) * 1.05);
    g.arc(cx, cy, 58, Math.PI, 2 * Math.PI, { color: C.line, width: 12 });
    const k = clamp(e.v / vmax, 0, 1);
    if (k > 0.004) g.arc(cx, cy, 58, Math.PI, Math.PI * (1 + k), { color: C.velocity, width: 12 });
    const a = Math.PI * (1 + k);
    g.line(cx, cy, cx + Math.cos(a) * 48, cy + Math.sin(a) * 48, { width: 3 });
    g.circle(cx, cy, 5);
    g.text(cx, cy + 20, v.numbers ? `${fmt(e.v, 1)} m/s` : t('speed'), { size: 15, align: 'center', weight: 'bold' });
  }
}

export const HANDLE_X = XS.map((x) => X(x));
