import { vehicle, cycle } from '../../engines/mechanics/vehicles';
import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { plot } from '../../kit/plot';
import { tree } from '../../kit/sprites';
import { stopwatch } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { FINISH, ODD_ONE, SCHOOL, table, TRAILS, trailAt, uniform, type P, type S } from './model';

export const height = (p: P) => (p.view === 'road' && p.strip ? 366 : 270);
export const laneY = (i: number) => 54 + i * 59;
const len = (d: number) => fmt(d, Math.abs(d - Math.round(d)) < 0.02 ? 0 : 1);

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  ({ road, race, trails, school })[p.view]!(g, s, p, v);
}

/** Dots on the road with the steps between them in two shades, so that equal steps are easy to see. */
function trail(g: Pen, X: (m: number) => number, y: number, dots: number[], label: boolean, colors: [string, string] = [C.blue, C.sky]): void {
  for (let i = 1; i < dots.length; i++) {
    const a = X(dots[i - 1]);
    const b = X(dots[i]);
    if (b < -5) continue;
    g.line(a, y, b, y, { color: colors[i % 2], width: 5 });
    const word = `${len(dots[i] - dots[i - 1])} m`;
    if (label && b - a >= g.measure(word, 10, 'bold') + 5) g.text((a + b) / 2, y + 13, word, { size: 10, align: 'center', weight: 'bold', color: C.paper });
  }
  for (const d of dots) if (X(d) > -6) g.circle(X(d), y, 4, { fill: C.yellow, color: C.ink, width: 1.4 });
}

function road(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const PX = 4;
  const cam = Math.max(0, s.x - 52);
  const X = (m: number) => 60 + (m - cam) * PX;
  for (let i = Math.floor(cam / 45) - 1; i < cam / 45 + 3; i++) tree(g, X(i * 45 + 28), 88, 46);
  g.rect(0, 88, g.w, 62, { fill: C.road });
  for (let m = Math.max(0, Math.ceil(cam / 10 - 2) * 10); X(m) < g.w + 10; m += 10) {
    const big = m % 20 === 0;
    g.line(X(m), 88, X(m), big ? 97 : 93, { color: C.paper, width: big ? 2 : 1 });
    if (big && X(m) > 14 && X(m) < g.w - 18) g.text(X(m), 104, `${m} m`, { size: 10, align: 'center', color: C.paper });
  }
  trail(g, X, 122, s.dots, true);
  const x = X(s.x);
  g.line(x, 109, x, 118, { color: C.yellow, width: 1.5, dash: [3, 3] });
  vehicle(g, p.who, x, 90, 42, s.x * PX);
  g.text(8, 13, t('dots.key'), { size: 11, weight: 'bold' });
  if (p.meter) {
    // Speedometer as in a real vehicle: km/h.
    const c = { x: 258, y: 31 };
    const kmh = s.v * 3.6;
    g.rect(232, 3, 124, 36, { fill: C.ink, r: 8 });
    const a = (k: number) => Math.PI * (1 + k);
    for (let i = 0; i <= 9; i++) g.line(c.x + Math.cos(a(i / 9)) * 22, c.y + Math.sin(a(i / 9)) * 22, c.x + Math.cos(a(i / 9)) * 18, c.y + Math.sin(a(i / 9)) * 18, { color: C.paper, width: 1.3 });
    g.line(c.x, c.y, c.x + Math.cos(a(kmh / 90)) * 17, c.y + Math.sin(a(kmh / 90)) * 17, { color: C.sun, width: 2.4 });
    g.text(350, 21, `${fmt(kmh, 0)} km/h`, { size: 14, align: 'right', weight: 'bold', color: C.paper });
  }

  // Table of the last few seconds.
  g.rect(0, 150, g.w, g.h - 150, { fill: C.wash });
  const rows = table(s, 6);
  const cx = (i: number) => 134 + i * 38;
  [t('tab.time'), t('tab.total'), t('tab.step')].forEach((h, j) => {
    g.rect(6, 158 + j * 24, 348, 22, { fill: j === 2 ? '#fdf3c4' : C.paper, r: 4 });
    g.text(12, 169 + j * 24, h, { size: 11, weight: 'bold' });
  });
  rows.forEach((r, i) => {
    g.text(cx(i), 169, `${r.t}`, { size: 12, align: 'center' });
    g.text(cx(i), 193, len(r.d), { size: 12, align: 'center' });
    g.text(cx(i), 217, len(r.gap), { size: 12, align: 'center', weight: 'bold', color: C.blue });
  });
  if (rows.length > 1) {
    const same = uniform(rows.map((r) => r.gap));
    const still = same && rows[0].gap < 0.01;
    g.text(180, 246, t(still ? 'verdict.still' : same ? 'verdict.even' : 'verdict.uneven'), { size: 12.5, align: 'center', weight: 'bold', color: same ? '#007a59' : '#b34d00' });
  } else g.text(180, 246, t('verdict.wait'), { size: 12, align: 'center', color: C.soft });

  if (p.strip) {
    const T = Math.max(10, Math.ceil(s.t / 5) * 5);
    const top = Math.max(100, Math.ceil(s.x / 100) * 100);
    const f = plot(g, { x: 4, y: 260, w: 348, h: 106 }, {
      x: [0, T], y: [0, top], xTick: T > 30 ? 10 : T > 12 ? 5 : 1, yTick: top / 2, yLabel: t('g.d'), xLabel: t('g.t'),
      series: [{ pts: [...s.dots.map((d, i) => [i, d] as const), [s.t, s.x] as const], color: C.blue }],
    });
    s.dots.forEach((d, i) => g.circle(f.X(i), f.Y(d), 3, { fill: C.yellow, color: C.ink, width: 1 }));
  }
}

function race(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const X = (m: number) => 20 + m * 2.6;
  g.rect(0, 58, g.w, 34, { fill: C.road });
  g.rect(0, 132, g.w, 34, { fill: C.road });
  for (let m = 0; m <= 100; m += 20) {
    for (const y of [58, 132]) g.line(X(m), y, X(m), y + 6, { color: C.paper, width: 1.5 });
    g.text(X(m), 100, `${m} m`, { size: 10, align: 'center', color: C.soft });
  }
  g.line(X(FINISH), 58, X(FINISH), 166, { color: C.ink, width: 2, dash: [4, 4] });
  trail(g, X, 78, s.dots, false);
  trail(g, X, 152, s.dotsB, false, [C.red, '#f0a57a']);
  vehicle(g, 'cycle', X(s.x), 61, 38, s.x * 6);
  vehicle(g, 'auto', X(s.xb), 135, 34, s.xb * 6);
  // Who is ahead now, and who covers more road each second: two different questions.
  g.rect(0, 166, g.w, g.h - 166, { fill: C.wash });
  const bar = (y: number, val: number, max: number, color: string, name: string, won: boolean, word: string) => {
    g.text(8, y, name, { size: 11, weight: 'bold', color });
    g.rect(58, y - 6, 210, 12, { fill: C.paper, color: C.line, width: 1, r: 3 });
    g.rect(58, y - 6, 210 * clamp(val / max, 0, 1), 12, { fill: color, r: 3 });
    g.text(276, y, `${len(val)} m`, { size: 11, weight: 'bold' });
    if (won) g.text(352, y, word, { size: 11, align: 'right', weight: 'bold', color: '#007a59' });
  };
  g.text(8, 176, t('race.where'), { size: 11.5, weight: 'bold' });
  bar(190, Math.round(s.x), FINISH, C.blue, t('cycle'), s.x > s.xb + 0.5, t('race.ahead'));
  bar(205, Math.round(s.xb), FINISH, C.red, t('auto'), s.xb > s.x + 0.5, t('race.ahead'));
  g.text(8, 226, t('race.step'), { size: 11.5, weight: 'bold' });
  bar(240, p.va, 12, C.blue, t('cycle'), p.va > p.vb, t('race.faster'));
  bar(255, p.vb, 12, C.red, t('auto'), p.vb > p.va, t('race.faster'));
  const words = s.over ? 'race.over' : Math.abs(s.x - s.xb) <= 0.5 ? 'race.level' : (s.x > s.xb) !== (p.va > p.vb) && p.va !== p.vb ? 'race.odd' : 'race.go';
  g.text(8, 12, t(words), { size: 12, weight: 'bold' });
}

function trails(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const X = (m: number) => 44 + m * 2.72;
  Object.keys(TRAILS).forEach((k, i) => {
    const y = laneY(i);
    const on = p.pick === k;
    g.rect(0, y, g.w, 20, { fill: C.road });
    const done = Array.from({ length: Math.floor(s.t + 1e-6) + 1 }, (_, q) => trailAt(k, q));
    const x = trailAt(k, s.t);
    trail(g, X, y + 10, done, false);
    vehicle(g, TRAILS[k].who, X(x), y + 1, 28, x * 4);
    g.circle(20, y + 9, 14, { fill: on ? C.purple : C.paper, color: on ? C.purple : C.ink, width: 1.6 });
    g.text(20, y + 9.5, k.toUpperCase(), { size: 14, align: 'center', weight: 'bold', color: on ? C.paper : C.ink });
  });
  g.text(8, 12, t(p.pick === ODD_ONE ? 'pick.yes' : p.pick === 'none' ? 'pick.ask' : 'pick.no'), { size: 12, weight: 'bold', color: p.pick === ODD_ONE ? '#007a59' : C.ink });
}

function school(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const X = (m: number) => 28 + (m / SCHOOL) * 300;
  g.rect(0, 178, g.w, g.h - 178, { fill: C.grass });
  g.rect(0, 178, g.w, 32, { fill: C.road });
  // Home and school
  g.rect(6, 138, 40, 40, { fill: '#e9c9a0', color: C.woodDark, width: 1.2 });
  g.path([[1, 139], [26, 116], [51, 139]], { fill: C.red, closed: true });
  g.rect(20, 154, 12, 24, { fill: C.woodDark });
  g.rect(282, 122, 72, 56, { fill: C.yellow, color: C.woodDark, width: 1.2 });
  g.rect(278, 116, 80, 8, { fill: C.red });
  for (let i = 0; i < 6; i++) g.rect(288 + (i % 3) * 22, 130 + Math.floor(i / 3) * 22, 14, 12, { fill: C.day, color: C.woodDark, width: 1 });
  g.line(318, 116, 318, 92, { color: C.ink, width: 1.5 });
  g.path([[318, 92], [334, 97], [318, 102]], { fill: C.orange, closed: true });
  tree(g, 90, 179, 48);
  tree(g, 236, 179, 40);
  for (let m = 0; m <= SCHOOL; m += 100) {
    g.line(X(m), 210, X(m), 216, { color: C.ink, width: 1.4 });
    g.text(X(m), 223, m === SCHOOL ? `${m} m` : `${m}`, { size: 10, align: 'center' });
  }
  trail(g, X, 200, s.dots, false);
  cycle(g, X(s.x), 188, 44, s.x * 0.8);
  stopwatch(g, 166, 64, 42, s.t, 0);
  g.text(8, 12, t('school.fast'), { size: 11, weight: 'bold', color: C.soft });
  g.text(220, 50, t('school.need'), { size: 12, weight: 'bold', wrap: 100 });
  const off = s.t - 120;
  const m = Math.floor(s.t / 60 + 1e-6);
  const words = s.over ? t(Math.abs(off) < 0.6 ? 'school.exact' : off > 0 ? 'school.late' : 'school.early', { m, s: fmt(s.t - m * 60, 0) }) : t('school.dots');
  g.text(180, 250, words, { size: 12, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.88)' });
}
