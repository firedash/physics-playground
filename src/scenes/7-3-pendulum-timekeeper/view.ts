import { fmt, rad } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { plot } from '../../kit/plot';
import { ruler, stopwatch } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { counted, SWINGS, swings, type P, type S, type Timing } from './model';

export const H = 356;
const TOP = 26;
export const CM = 1.06; // scene pixels per centimetre of string
export const WATCH = { x: 290, y: 84, r: 42 };
export const pivotA = (p: P) => (p.view === 'race' ? 94 : 124);
export const PIVOT_B = 266;
const PANEL = 268;
const A = C.blue;
const B = C.red;

/** Where a pendulum's bob is held before it is let go. */
export const release = (px: number, cm: number, deg: number) => ({ x: px + Math.sin(rad(deg)) * cm * CM, y: TOP + Math.cos(rad(deg)) * cm * CM });
export const fromRelease = (px: number, x: number, y: number) => ({
  cm: Math.round(Math.hypot(x - px, y - TOP) / CM),
  deg: Math.round((Math.atan2(x - px, Math.max(1, y - TOP)) * 180) / Math.PI),
});

function pendulum(g: Pen, px: number, cm: number, th: number, start: number, kind: string, color: string, name?: string): void {
  const r = kind === 'heavy' ? 14 : 9;
  const L = cm * CM;
  g.line(px, TOP, px, TOP + L + 20, { color: C.faint, width: 1, dash: [4, 4] });
  g.arc(px, TOP, L, Math.PI / 2 - rad(start), Math.PI / 2 + rad(start), { color, width: 1.2, dash: [3, 4], alpha: 0.7 });
  const from = release(px, cm, start);
  g.circle(from.x, from.y, r, { color, width: 1.4, dash: [3, 3] });
  const x = px + Math.sin(th) * L;
  const y = TOP + Math.cos(th) * L;
  g.line(px, TOP, x, y, { color: C.ink, width: 1.8 });
  if (cm < 50) g.text(px + (name === 'B' ? 26 : -26), TOP + L, `${cm} cm`, { size: 11, align: name === 'B' ? 'left' : 'right', color: C.soft, bg: 'rgba(255,255,255,.75)' });
  else g.at(px, TOP, () => g.text(-L * 0.45, -9, `${cm} cm`, { size: 11, align: 'center', color: C.soft, bg: 'rgba(255,255,255,.75)' }), Math.PI * 1.5 - th);
  g.rect(px - 5, TOP - 6, 10, 8, { fill: C.metalDark, r: 2 });
  g.circle(x, y, r, { fill: kind === 'heavy' ? C.metalDark : '#dcb27c', color, width: 3 });
  g.circle(x - r * 0.3, y - r * 0.35, r * 0.22, { fill: C.paper, alpha: 0.7 });
  if (name) g.text(x, y + 0.5, name, { size: kind === 'heavy' ? 12 : 10, align: 'center', weight: 'bold', color: kind === 'heavy' ? C.paper : C.ink });
}

/** Timings as bars, so "the same" and "longer" can be seen without reading numbers. */
function logbook(g: Pen, log: Timing[], v: ViewInfo): void {
  g.text(12, PANEL + 13, v.t('log.title'), { size: 12, weight: 'bold' });
  if (!log.length) {
    g.text(180, PANEL + 50, v.t('log.empty'), { size: 12, align: 'center', color: C.soft, wrap: 290 });
    return;
  }
  log.forEach((r, i) => {
    const y = PANEL + 31 + i * 16;
    const last = i === log.length - 1;
    g.text(12, y, v.t('log.row', { cm: r.length, bob: v.t(`c.bob.${r.bob}`), deg: r.angle }), { size: 11, weight: last ? 'bold' : 'normal' });
    g.rect(150, y - 5, (r.time / 30) * 160, 10, { fill: last ? A : mix(A, C.paper, 0.45), r: 2 });
    g.text(154 + (r.time / 30) * 160, y, `${fmt(r.time, 1)} s`, { size: 11, weight: 'bold' });
  });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo, log: Timing[]): void {
  const t = v.t;
  g.bg(C.day, C.dayLow);
  g.rect(0, PANEL, g.w, g.h - PANEL, { fill: C.paper });
  g.line(0, PANEL, g.w, PANEL, { color: C.line, width: 1 });
  const race = p.view === 'race';
  g.rect(race ? 20 : 54, 10, race ? 320 : 140, 11, { fill: C.wood, r: 3 });
  const px = pivotA(p);

  if (race) {
    pendulum(g, px, p.length, s.a.th, p.angle, p.bob, A, 'A');
    pendulum(g, PIVOT_B, p.length2, s.b.th, p.angle2, p.bob2, B, 'B');
    const n = [swings(s.a), swings(s.b)];
    g.text(180, 40, t('swings'), { size: 11, align: 'center', color: C.soft });
    [A, B].forEach((c, i) => {
      g.rect(150 + i * 32, 50, 28, 36, { fill: C.paper, color: c, width: 2, r: 5 });
      g.text(164 + i * 32, 59, i ? 'B' : 'A', { size: 10, align: 'center', color: c, weight: 'bold' });
      g.text(164 + i * 32, 75, fmt(n[i], 0), { size: 15, align: 'center', weight: 'bold' });
    });
    const t0 = Math.max(0, s.t - 8);
    plot(g, { x: 6, y: PANEL + 4, w: 348, h: 82 }, {
      x: [t0, t0 + 8.4],
      y: [-22, 22],
      xTick: 1,
      yTick: 22,
      bare: true,
      yLabel: t('graph.y'),
      xLabel: t('graph.x'),
      series: [
        { pts: s.trace.map((q) => [q[0], q[1]] as const), color: A, width: 3.2 },
        { pts: s.trace.map((q) => [q[0], q[2]] as const), color: B, dash: [6, 4], width: 2 },
      ],
    });
    g.line(286, PANEL + 9, 300, PANEL + 9, { color: A, width: 3 });
    g.text(303, PANEL + 9, 'A', { size: 11, weight: 'bold', color: A });
    g.line(320, PANEL + 9, 335, PANEL + 9, { color: B, width: 2, dash: [6, 3] });
    g.text(338, PANEL + 9, 'B', { size: 11, weight: 'bold', color: B });
    return;
  }

  pendulum(g, px, p.length, s.a.th, p.angle, p.bob, A);
  ruler(g, 32, TOP, { to: 218, scale: CM, h: 24, every: 50, minor: 5, rot: Math.PI / 2, unit: 'cm' });
  stopwatch(g, WATCH.x, WATCH.y, WATCH.r, s.watch.t);
  const n = s.watch.on || s.watch.t > 0 ? counted(s) : 0;
  g.text(WATCH.x, WATCH.y + 58, t(s.watch.on ? 'watch.on' : s.watch.done ? 'watch.done' : 'watch.off'), { size: 12, align: 'center', weight: 'bold', color: s.watch.on ? C.green : C.ink, wrap: 126, base: 'top' });
  g.text(WATCH.x, 184, t('count', { n: s.watch.done ? SWINGS : n }), { size: 13, align: 'center' });
  for (let i = 0; i < SWINGS; i++) {
    const on = i < (s.watch.done ? SWINGS : n);
    g.circle(WATCH.x - 36 + (i % 5) * 18, 204 + Math.floor(i / 5) * 18, 6, { fill: on ? A : C.paper, color: A, width: 1.4 });
  }
  logbook(g, log, v);
}
