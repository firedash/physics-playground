import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bars, plot } from '../../kit/plot';
import { crate, person } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { asked, climbs, crateWork, job, type P, type Run, type S } from './model';

export const H = 350;
const WORK = C.purple;
const LABEL = { size: 12, weight: 'bold' as const, bg: 'rgba(255,255,255,.78)' };

/** Upright tank that fills with joules. */
function meter(g: Pen, x: number, y: number, h: number, joules: number, max: number, title: string, numbers: boolean): void {
  g.text(x, y - 10, title, { size: 12, weight: 'bold', align: 'center' });
  g.rect(x - 15, y, 30, h, { fill: C.wash, color: C.metalDark, width: 1.5, r: 5 });
  const k = Math.min(1, joules / max) * (h - 4);
  if (k > 0.3) g.rect(x - 13, y + h - 2 - k, 26, k, { fill: WORK, r: 3 });
  for (let i = 1; i < 4; i++) g.line(x - 15, y + (h * i) / 4, x - 9, y + (h * i) / 4, { color: C.metalDark, width: 1 });
  if (numbers) g.text(x, y + h + 13, `${fmt(joules, 0)} J`, { size: 15, weight: 'bold', align: 'center' });
}

function crateView(g: Pen, s: S, p: P, v: ViewInfo, runs: Run[]): void {
  const t = v.t;
  const M = 23;
  const x0 = 100; // front face of the crate at the start
  const y = 128;
  g.rect(0, y, g.w, 40, { fill: '#d9c9b4' });
  g.line(0, y, g.w, y, { color: C.woodDark, width: 1.5 });
  for (let m = 0; m <= 10; m++) {
    g.line(x0 + m * M, y, x0 + m * M, y + (m % 5 ? 5 : 9), { width: 1.2 });
    if (m % 2 === 0) g.text(x0 + m * M, y + 17, `${m}`, { size: 10, align: 'center' });
  }
  g.text(x0 - 12, y + 17, 'm', { size: 10, align: 'right', color: C.soft });
  const x = x0 + s.crate.x * M;
  const end = x0 + p.distance * M;
  g.line(x0, y - 44, x0, y, { color: C.soft, dash: [4, 3], width: 1.2 });
  g.rect(end, y - 40, 20, 40, { fill: '#8cc0dd', color: C.blue, width: 1.5, r: 5, hatch: 'rgba(255,255,255,.6)' });
  crate(g, x - 20, y, 40, 40, undefined);
  person(g, x - 61, y, 62, { arms: s.done ? 'down' : 'push', shirt: C.green });
  if (s.crate.x > 0.05) g.arrow(x0, y + 31, s.crate.x * M, 0, { color: C.velocity, width: 3 });
  if (s.crate.x * M > 40) g.text(x0 - 6, y + 31, v.numbers ? `${fmt(s.crate.x, 1)} m` : '', { size: 11, weight: 'bold', align: 'right', color: C.velocity });
  if (!s.done && p.force) {
    const len = Math.max(8, p.force * 0.75);
    g.arrow(Math.min(x - 20, 354 - len), y - 52, len, 0, { color: C.force, width: 5 });
    g.text(Math.min(x - 20, 272), y - 68, v.numbers ? `${t('force')} ${p.force} N` : t('force'), { ...LABEL, color: C.force });
  }
  const stuck = !s.done && s.crate.v === 0 && s.t > 0.4;
  if (stuck || (s.done && v.numbers)) g.text(180, 20, stuck ? t('stuck') : t('did', { f: p.force, d: fmt(p.distance, 1), w: fmt(crateWork(s, p), 0) }), { ...LABEL, size: 13, align: 'center', wrap: 330 });

  g.rect(0, 168, g.w, g.h - 168, { fill: C.paper });
  g.line(0, 168, g.w, 168, { color: C.line, width: 1 });
  const pl = plot(g, { x: 2, y: 172, w: 272, h: 174 }, { x: [0, 10.4], y: [0, 105], xTick: 2, yTick: 25, yLabel: t('graph.y'), xLabel: t('graph.x'), series: [] });
  const base = pl.Y(0);
  // Earlier pushes stay as outlines: same area, same work.
  const said: [number, number][] = [];
  for (const [f, d] of runs) if (f !== p.force || d !== p.distance) {
    g.rect(pl.X(0), pl.Y(f), pl.X(d) - pl.X(0), base - pl.Y(f), { color: C.soft, dash: [5, 3], width: 1.4 });
    // A label that would land on an earlier one is left out
    if (said.some(([x, y]) => Math.abs(x - pl.X(d)) < 36 && Math.abs(y - pl.Y(f)) < 11)) continue;
    said.push([pl.X(d), pl.Y(f)]);
    g.text(pl.X(d) - 3, pl.Y(f) + 8, v.numbers ? `${fmt(f * d, 0)} J` : '', { size: 10, align: 'right', color: C.soft });
  }
  const w = pl.X(s.crate.x) - pl.X(0);
  if (w > 0.5) g.rect(pl.X(0), pl.Y(p.force), w, base - pl.Y(p.force), { fill: WORK, alpha: 0.75, hatch: 'rgba(255,255,255,.35)' });
  g.line(pl.X(0), pl.Y(p.force), pl.X(p.distance), pl.Y(p.force), { color: C.force, width: 2 });
  if (w > 74 && base - pl.Y(p.force) > 18) g.text(pl.X(0) + w / 2, (base + pl.Y(p.force)) / 2, t('area'), { size: 11, align: 'center', weight: 'bold', color: C.paper });
  meter(g, 314, 196, 116, crateWork(s, p), 1000, t('work'), v.numbers);
}

function jobView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const q = job(s, p);
  const y = 196;
  const wobble = v.playing && !q.over ? Math.sin(v.clock * 30) * 0.5 : 0;
  const force = (x: number, yy: number, dx: number, dy: number, lx: number, ly: number, align: 'left' | 'right' | 'center' = 'left') => {
    g.arrow(x, yy, dx, dy, { color: C.force, width: 5 });
    g.text(lx, ly, v.numbers ? `${t('force')} ${fmt(q.force, 0)} N` : t('force'), { ...LABEL, color: C.force, align });
  };
  if (p.job === 'lift') {
    const M = 11;
    const top = 88;
    g.rect(0, top, g.w, 236 - top, { fill: '#b98d5f' });
    g.rect(172, top, 76, 236 - top, { fill: '#4a5a78' });
    g.rect(172, 222, 76, 14, { fill: C.waterDeep });
    g.line(0, top, 172, top, { color: '#6e8f58', width: 4 });
    g.line(248, top, g.w, top, { color: '#6e8f58', width: 4 });
    for (const x of [166, 248]) g.rect(x, top - 16, 6, 18, { fill: C.metalDark });
    g.line(162, top, 162, 24, { color: C.woodDark, width: 5 });
    g.line(258, top, 258, 24, { color: C.woodDark, width: 5 });
    g.line(158, 24, 262, 24, { color: C.woodDark, width: 5 });
    const by = top + 20 + (p.far - q.moved) * M;
    g.line(210, 36, 210, by - 22, { color: '#e8d6ae', width: 2.5 });
    g.line(202, 36, 118, 62, { color: C.woodDark, width: 2.5 });
    g.circle(210, 34, 10, { fill: C.metal, color: C.ink, width: 1.5 });
    person(g, 104, top, 58, { arms: 'push', shirt: C.green });
    g.path([[190, by - 14], [230, by - 14], [225, by + 11], [195, by + 11]], { fill: C.metal, color: C.ink, width: 1.5, closed: true });
    g.arc(210, by - 14, 16, Math.PI, 2 * Math.PI, { width: 1.5 });
    g.text(210, by - 1, `${p.load} kg`, { size: 10, align: 'center', weight: 'bold' });
    force(210, by - 20, 0, -14 - p.load * 0.7, 282, 112);
    g.line(256, top + 20 + p.far * M, 270, top + 20 + p.far * M, { color: C.paper, width: 1.5 });
    if (q.moved * M > 3) g.arrow(263, top + 20 + p.far * M, 0, -q.moved * M, { color: '#9ff0d2', width: 4 });
    g.text(282, top + 48, `${t('up')} ${fmt(q.moved, 1)} m`, { ...LABEL, color: '#00765a' });
  } else {
    g.rect(0, y, g.w, 40, { fill: '#d9c9b4' });
    g.line(0, y, g.w, y, { color: C.woodDark, width: 1.5 });
    if (p.job === 'wall') {
      g.rect(226, 56, 134, y - 56, { fill: '#c98562' });
      for (let r = 0; r < 10; r++) {
        g.line(226, 56 + r * 14, 360, 56 + r * 14, { color: '#f0d9c8', width: 1.2 });
        for (let c = 0; c < 6; c++) {
          const bx = 226 + c * 26 + (r % 2 ? 13 : 0);
          if (bx > 226 && bx < 360) g.line(bx, 56 + r * 14, bx, 70 + r * 14, { color: '#f0d9c8', width: 1.2 });
        }
      }
      person(g, 192 + wobble, y, 100, { arms: 'push', shirt: C.green });
      force(228, y - 62, 20 + p.push * 0.2, 0, 236, y - 82);
      g.text(120, y + 20, `${t('moved')} 0 m`, { ...LABEL, align: 'center', color: '#00765a' });
    } else {
      const M = 22;
      const x = 58 + q.moved * M;
      for (let m = 0; m <= 10; m += 2) {
        g.line(58 + m * M, y, 58 + m * M, y + 6, { width: 1.2 });
        g.text(58 + m * M, y + 15, `${m}`, { size: 10, align: 'center' });
      }
      const step = q.moved > 0 && !q.over ? Math.abs(Math.sin(q.t * 6)) * 2 : 0;
      person(g, x, y - step, 84, { arms: 'up', shirt: C.red });
      g.rect(x - 24, y - 114 - step, 48, 28, { fill: '#4d6a9c', color: C.ink, width: 1.5, r: 3 });
      g.text(x, y - 100 - step, `${p.load} kg`, { size: 11, align: 'center', weight: 'bold', color: C.paper });
      force(x, y - 116 - step, 0, -14 - p.load * 0.9, x + (x > 220 ? -10 : 10), y - 126, x > 220 ? 'right' : 'left');
      if (q.moved * M > 3) g.arrow(58, y + 30, q.moved * M, 0, { color: C.velocity, width: 4 });
      g.text(x > 220 ? 52 : x + 12, y + 30, `${fmt(q.moved, 1)} m`, { ...LABEL, align: x > 220 ? 'right' : 'left', color: '#00765a' });
    }
  }
  g.rect(0, 236, g.w, g.h - 236, { fill: C.paper });
  g.line(0, 236, g.w, 236, { color: C.line, width: 1 });
  const row = (yy: number, name: string, k: number, color: string, text: string, hatch?: string) => {
    g.text(12, yy, name, { size: 12, weight: 'bold' });
    g.rect(12, yy + 10, 262, 16, { fill: C.wash, color: C.line, width: 1, r: 3 });
    if (k > 0.004) g.rect(12, yy + 10, 262 * Math.min(1, k), 16, { fill: color, r: 3, hatch });
    g.text(282, yy + 18, text, { size: 14, weight: 'bold' });
  };
  row(249, t('work.load'), q.joules / 3000, WORK, v.numbers ? `${fmt(q.joules, 0)} J` : '');
  row(286, t('tired'), q.tired, '#e8b06a', t(q.tired > 0.66 ? 'tired.3' : q.tired > 0.25 ? 'tired.2' : 'tired.1'), 'rgba(255,255,255,.6)');
  g.text(180, 333, t(`why.${p.job !== 'wall' && p.far === 0 ? 'stand' : p.job}`), { size: 12, align: 'center', color: C.soft, wrap: 340 });
}

function stairsView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const y = 208;
  const M = 22;
  const run = 19 * p.height;
  const top = y - p.height * M;
  const n = Math.round(p.height * 3);
  g.rect(0, y, g.w, 14, { fill: '#d9c9b4' });
  const both = climbs(s, p);
  g.rect(144, top, 72, y - top, { fill: '#d8c3a5', color: C.woodDark, width: 1.2 });
  [-1, 1].forEach((d, i) => {
    const edge = 180 + d * 36;
    const pts: [number, number][] = [[edge, y], [edge, top]];
    for (let j = 0; j < n; j++) pts.push([edge + (d * run * (j + 0)) / n, top + ((j + 1) * (y - top)) / n], [edge + (d * run * (j + 1)) / n, top + ((j + 1) * (y - top)) / n]);
    g.path(pts, { fill: '#c9ae86', color: C.woodDark, width: 1.2, closed: true });
    const c = both[i];
    const color = i ? C.orange : C.blue;
    // Walk up the steps, then stand on the landing.
    const at = c.k * n;
    const x = c.k >= 1 ? 180 + d * 17 : edge + d * run * (1 - c.k) + d * 6;
    const yy = c.k >= 1 ? top : y - (Math.floor(at) / n) * (y - top);
    person(g, x, yy, 46, { shirt: color, dir: d < 0 ? 1 : -1 });
    g.text(d < 0 ? 12 : 348, 20, t(i ? 'b' : 'a'), { ...LABEL, size: 13, align: d < 0 ? 'left' : 'right', color: i ? '#a86f00' : C.blue });
    g.text(d < 0 ? 12 : 348, 38, `${fmt(c.t, 1)} s`, { ...LABEL, size: 13, align: d < 0 ? 'left' : 'right' });
  });
  g.text(180, (top + y) / 2, `${fmt(p.height, 1)} m`, { size: 12, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.7)' });
  g.rect(0, 222, g.w, g.h - 222, { fill: C.paper });
  g.line(180, 230, 180, 342, { color: C.line, width: 1 });
  const chart = (x: number, name: string, vals: number[], max: number, unit: string, hide = false) => {
    g.text(x + 82, 233, name, { size: 12, weight: 'bold', align: 'center' });
    bars(g, { x, y: 252, w: 164, h: 92 }, vals.map((q, i) => ({ label: t(i ? 'b' : 'a'), value: q, color: i ? C.orange : C.blue, hatch: i ? 'rgba(255,255,255,.5)' : undefined, text: v.numbers ? `${hide && asked(p, i) ? '?' : fmt(q, 0)} ${unit}` : undefined })), max, { size: 11 });
  };
  chart(8, t('work'), both.map((c) => c.joules * c.k), both[0].joules * 1.15, 'J');
  chart(188, t('power'), both.map((c) => (c.k > 0 ? c.watts : 0)), Math.max(...both.map((c) => c.watts)) * 1.15, 'W', true);
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo, runs: Run[]): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'crate') crateView(g, s, p, v, runs);
  else (p.view === 'jobs' ? jobView : stairsView)(g, s, p, v);
}
