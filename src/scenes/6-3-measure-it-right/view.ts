import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { person } from '../../kit/sprites';
import { magnifier } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { CM, EDGE, lengthOf, MAP_CM, RIVER, river, sight, SNAP, TABLE, table, THINGS, thread, WHO, Y, type P, type S } from './model';

export const H = 350;
const LABEL = { size: 12, weight: 'bold' as const, bg: 'rgba(255,255,255,.8)' };
const SHIRT: Record<string, string> = { anu: C.purple, ravi: C.blue, dada: C.green };
const TALL: Record<string, number> = { anu: 48, ravi: 60, dada: 72 };
const T0 = 22;
const TPX = 2.5;
export const PERSON = (i: number) => ({ x: 84 + i * 96, y: 96 });
const LENS = { x: 70, y: 262, r: 56, zoom: 3 };

/** Open hand lying flat, from thumb tip at (x, y) to little-finger tip at (x + w, y). */
function handspan(g: Pen, x: number, y: number, w: number, alpha: number): void {
  const px = x + w / 2;
  const py = y + w * 0.24;
  const line = { color: '#a8673b', width: Math.max(4, w * 0.13), alpha };
  const tips: [number, number][] = [[x + 3, y], [x + w * 0.3, y - w * 0.42], [x + w * 0.52, y - w * 0.5], [x + w * 0.74, y - w * 0.4], [x + w - 3, y]];
  g.fade(alpha, () => {
    for (const [a, b] of tips) g.line(px, py, a, b, { color: C.skin, width: line.width });
    g.ellipse(px, py + w * 0.04, w * 0.24, w * 0.24, { fill: C.skin });
    g.rect(px - w * 0.14, py + w * 0.12, w * 0.28, w * 0.34, { fill: C.skin, r: 3 });
  });
}

/** Ruler with its marks along the top edge; `from` is where a broken one starts. */
function rule(g: Pen, zero: number, y: number, to: number, h: number, scale: number, o: { broken?: boolean; size?: number; name?: string; half?: boolean } = {}): void {
  const a = zero + (o.broken ? SNAP : -EDGE) * scale;
  const b = zero + (to + EDGE) * scale;
  const left: [number, number][] = o.broken ? [[a, y], [a + scale * 0.12, y + h * 0.25], [a - scale * 0.08, y + h * 0.5], [a + scale * 0.15, y + h * 0.75], [a, y + h]] : [[a, y], [a, y + h]];
  g.path([[b, y], ...left, [b, y + h]], { fill: '#f6df8e', color: C.woodDark, width: 1, closed: true });
  for (let i = o.broken ? Math.ceil(SNAP * 10) + 1 : 0; i <= to * 10; i += o.half ? 5 : 1) {
    const x = zero + (i / 10) * scale;
    const len = i % 10 === 0 ? 0.46 : i % 5 === 0 ? 0.34 : 0.22;
    g.line(x, y, x, y + h * len, { width: i % 10 === 0 ? 1.4 : i % 5 === 0 ? 1 : 0.6, color: i % 5 === 0 ? C.ink : C.soft });
    if (i % 10 === 0) g.text(x, y + h * 0.64, `${i / 10}`, { size: o.size ?? 11, align: 'center', weight: 'bold' });
  }
  if (o.name) g.text(b - 4, y + h - 5, o.name, { size: 8, align: 'right', color: C.soft });
}

function tableView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const q = table(s, p);
  g.rect(0, 100, g.w, 140, { fill: '#e8edf5' });
  WHO.forEach((w, i) => {
    const { x, y } = PERSON(i);
    const on = p.who === w;
    if (on) g.rect(x - 38, 6, 76, 112, { fill: '#ffe9ad', color: C.brass, width: 1.5, r: 8 });
    person(g, x, y, TALL[w], { shirt: SHIRT[w], hair: w === 'anu' });
    g.text(x, 108, t(`c.who.${w}`), { size: 12, align: 'center', weight: on ? 'bold' : 'normal' });
  });
  const y = 128;
  g.rect(T0, y, TABLE * TPX, 86, { fill: '#e3c497', color: C.woodDark, width: 2, r: 3 });
  for (let i = 1; i < 4; i++) g.line(T0 + 6, y + i * 21, T0 + TABLE * TPX - 6, y + i * 21, { color: C.woodDark, width: 0.8, alpha: 0.35 });
  for (let i = 0; i < q.n; i++) {
    const x = T0 + i * q.each * TPX;
    const w = q.each * TPX;
    if (p.tool === 'hand') {
      handspan(g, x, y + 40, w, i === q.n - 1 ? 1 : 0.45);
      g.text(x + w / 2, y + 74, `${i + 1}`, { size: 13, align: 'center', weight: 'bold' });
      g.line(x, y - 5, x, y + 8, { width: 2 });
    } else if (i === q.n - 1) {
      // The metre scale is laid once, its end is marked, and it is laid again.
      g.clip(0, 0, g.w, g.h, () => {
        g.rect(x, y + 14, w, 24, { fill: '#f6df8e', color: C.woodDark, width: 1 });
        for (let c = 0; c <= 100; c++) {
          g.line(x + c * TPX, y + 14, x + c * TPX, y + 14 + (c % 10 ? (c % 5 ? 4 : 7) : 10), { width: 0.8 });
          if (c % 10 === 0 && c > 0 && c < 100) g.text(x + c * TPX, y + 31, `${c}`, { size: 9, align: 'center' });
        }
      });
      if (i) {
        g.line(x, y + 4, x, y + 52, { color: C.red, width: 2 });
        g.text(x - 4, y + 62, '100 cm', { ...LABEL, align: 'right', color: C.red });
        g.line(T0 + TABLE * TPX, y + 4, T0 + TABLE * TPX, y + 52, { color: C.red, width: 2 });
        g.text(T0 + TABLE * TPX - 4, y + 62, '+ 26 cm', { ...LABEL, align: 'right', color: C.red });
      }
    }
  }
  // Results so far
  g.rect(0, 228, g.w, g.h - 228, { fill: C.paper });
  g.line(0, 228, g.w, 228, { color: C.line, width: 1 });
  g.text(138, 243, t('col.hand'), { size: 12, align: 'center', weight: 'bold' });
  g.text(276, 243, t('col.scale'), { size: 12, align: 'center', weight: 'bold' });
  WHO.forEach((w, i) => {
    const yy = 266 + i * 23;
    if (p.who === w) g.rect(6, yy - 11, g.w - 12, 22, { fill: '#fff4d3', r: 4 });
    g.text(14, yy, t(`c.who.${w}`), { size: 13, weight: 'bold' });
    const live = p.who === w;
    const cell = (tool: string, x: number, text: (n: number) => string) => {
      const n = s.log.table[`${w}-${tool}`] ?? (live && p.tool === tool && q.done ? q.result : undefined);
      g.text(x, yy, n === undefined ? '–' : text(n), { size: 13, align: 'center', color: n === undefined ? C.faint : C.ink, weight: n === undefined ? 'normal' : 'bold' });
    };
    cell('hand', 138, (n) => t('spans', { n: fmt(n, 0) }));
    cell('scale', 276, (n) => `${fmt(n, 0)} cm`);
  });
  g.text(180, 337, t(s.log.table['anu-hand'] && s.log.table['ravi-hand'] && s.log.table['dada-hand'] ? 'table.after' : 'table.before'), { size: 12, align: 'center', color: C.soft });
}

function drawThing(g: Pen, kind: string, x: number, y: number, w: number): void {
  // Every object reaches exactly from x to x + w.
  if (kind === 'pencil') {
    g.rect(x, y - 8, 14, 11, { fill: '#d9828f', r: 2 });
    g.rect(x + 12, y - 8, w - 36, 11, { fill: C.blue });
    g.rect(x + 12, y - 4.5, w - 36, 3, { fill: C.paper, alpha: 0.35 });
    g.path([[x + w - 24, y - 8], [x + w, y - 2.5], [x + w - 24, y + 3]], { fill: '#ecc894', closed: true });
    g.path([[x + w - 8, y - 4.3], [x + w, y - 2.5], [x + w - 8, y - 0.7]], { fill: C.ink, closed: true });
  } else if (kind === 'key') {
    g.circle(x + 12, y - 8, 9.5, { color: C.brass, width: 5 });
    g.rect(x + 23, y - 11, w - 23, 6, { fill: C.brass });
    g.rect(x + w - 8, y - 6, 8, 9, { fill: C.brass });
    g.rect(x + w - 21, y - 6, 7, 7, { fill: C.brass });
  } else if (kind === 'leaf') {
    const top: [number, number][] = [];
    const low: [number, number][] = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const h = 15 * Math.sin(Math.PI * u ** 0.8) * (1 - u * 0.3);
      top.push([x + 20 + (w - 20) * u, y - 8 - h]);
      low.unshift([x + 20 + (w - 20) * u, y - 8 + h * 0.8]);
    }
    g.path([...top, ...low], { fill: '#5f9150', closed: true });
    g.line(x + 1, y - 8, x + w - 4, y - 8, { color: '#335c2b', width: 2 });
  } else if (kind === 'eraser') {
    g.rect(x, y - 20, w, 23, { fill: '#f4f4f4', color: C.soft, width: 1, r: 2 });
    g.rect(x + 22, y - 20, w - 22, 23, { fill: C.sky, color: C.soft, width: 1, r: 2 });
  } else {
    g.rect(x, y - 7, w - 40, 6, { fill: C.metal, r: 3 });
    g.ellipse(x + w - 24, y - 4, 24, 10, { fill: C.metal, color: C.metalDark, width: 1 });
    g.ellipse(x + w - 23, y - 3, 17, 6, { fill: C.metalDark, alpha: 0.35 });
  }
}

const SAY_COLOR = { ok: '#00765a', zero: C.red, eye: C.red, again: C.red, thread: C.red };

function verdict(g: Pen, s: S, p: P, v: ViewInfo, x: number, y: number, wrap: number): void {
  const key = s.say || (p.view === 'map' ? 'map' : 'bench');
  g.text(x, y, v.t(`say.${key}`, { cm: fmt(p.view === 'map' ? p.along : p.reading, 1) }), { size: 12, wrap, base: 'top', weight: s.say ? 'bold' : 'normal', color: s.say ? SAY_COLOR[s.say] : C.soft });
}

function benchView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const o = sight(s, p);
  g.rect(0, 78, g.w, 112, { fill: '#efe3cf' });
  drawThing(g, p.thing, o.start, Y.thing, o.end - o.start);
  rule(g, s.zero, Y.rule, 15, 40, CM, { broken: p.broken, name: 'cm' });
  // The start of the object, and the line of sight past its end.
  g.line(o.start, Y.thing - 16, o.start, Y.rule + 6, { color: C.green, width: 1.5, dash: [4, 3] });
  const ex = o.end + s.eye;
  g.line(ex, Y.eye + 8, o.mark, Y.rule + 20, { color: C.red, width: 1.6, dash: [5, 3] });
  g.ellipse(ex, Y.eye, 14, 8, { fill: C.paper, color: C.ink, width: 1.6 });
  g.circle(ex + Math.sign(-s.eye) * 2, Y.eye + 2, 5, { fill: C.ink });
  g.text(ex < 200 ? ex + 22 : ex - 22, Y.eye - 2, t('eye'), { size: 12, align: ex < 200 ? 'left' : 'right', color: C.soft });

  g.text(s.zero + 7.5 * CM, Y.rule + 53, '↔', { size: 16, align: 'center', weight: 'bold', color: C.woodDark });
  g.rect(0, 190, g.w, g.h - 190, { fill: C.paper });
  g.line(0, 190, g.w, 190, { color: C.line, width: 1 });
  // Magnified view of the mark that the eye sees
  const z = LENS.zoom * CM;
  magnifier(g, LENS.x, LENS.y, LENS.r, () => {
    g.rect(LENS.x - LENS.r, LENS.y - LENS.r, LENS.r * 2, LENS.r * 2, { fill: '#efe3cf' });
    g.at(LENS.x, LENS.y - 14, () => rule(g, (s.zero - o.mark) * LENS.zoom, 0, 15, 60, z, { broken: p.broken, size: 17 }));
    g.line(LENS.x + (s.eye * 30) / 64, LENS.y - 44, LENS.x, LENS.y - 14, { color: C.red, width: 2 });
    g.line(LENS.x, LENS.y - 14, LENS.x, LENS.y + 24, { color: C.red, width: 1.6, dash: [4, 3] });
  }, Math.PI * 0.8);
  g.text(LENS.x, 338, t('lens'), { size: 11, align: 'center', color: C.soft });
  verdict(g, s, p, v, 144, 200, 206);
  Object.keys(THINGS).forEach((k, i) => {
    const yy = 262 + i * 18;
    const n = s.log.things[k];
    g.circle(152, yy, 6, { fill: n ? C.green : C.paper, color: n ? C.green : C.faint, width: 1.4 });
    if (n) g.path([[149, yy], [151.5, yy + 2.6], [155.5, yy - 2.8]], { color: C.paper, width: 1.8 });
    g.text(166, yy, t(`c.thing.${k}`), { size: 12, weight: p.thing === k ? 'bold' : 'normal' });
    g.text(344, yy, n ? `${fmt(n, 1)} cm` : '–', { size: 12, align: 'right', weight: 'bold', color: n ? C.ink : C.faint });
  });
}

function mapView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.rect(0, 0, g.w, 200, { fill: '#dfe8c8' });
  g.rect(8, 8, 344, 186, { color: C.soft, width: 1, r: 4 });
  for (const [x, y] of [[60, 150], [78, 164], [96, 152], [300, 30], [320, 38], [180, 40], [28, 46], [40, 34]]) g.path([[x - 11, y + 8], [x, y - 9], [x + 11, y + 8]], { fill: '#b9c79a', color: '#8fa06d', width: 1, closed: true });
  g.path([[290, 124], [352, 102], [352, 194], [236, 194], [262, 158]], { fill: C.water, closed: true });
  g.path(river, { color: C.waterDeep, width: 13 });
  g.path(river, { color: C.water, width: 9 });
  const [a, b] = [RIVER[0], RIVER[RIVER.length - 1]];
  g.text(a[0] - 34, a[1] + 20, t('source'), { ...LABEL, size: 11 });
  g.text(320, b[1] + 38, t('sea'), { ...LABEL, size: 11, align: 'center' });
  const th = thread(s);
  g.path(th, { color: C.red, width: 2.6 });
  for (const q of [a, b]) g.circle(q[0], q[1], 5, { fill: C.ink });
  for (const q of s.pins) g.circle(q[0], q[1], 5.5, { fill: C.red, color: C.paper, width: 1.5 });
  // The same thread pulled straight along a ruler
  g.rect(0, 200, g.w, g.h - 200, { fill: C.paper });
  g.line(0, 200, g.w, 200, { color: C.line, width: 1 });
  const cm = lengthOf(th);
  g.text(12, 213, t(cm > 20.3 ? 'long' : 'straight'), { size: 12, weight: 'bold' });
  const k = MAP_CM;
  const x0 = 18;
  g.line(x0, 232, x0 + Math.min(cm, 20.4) * k, 232, { color: C.red, width: 4 });
  g.circle(x0, 232, 4, { fill: C.ink });
  g.circle(x0 + Math.min(cm, 20.4) * k, 232, 4, { fill: C.ink });
  g.line(x0 + Math.min(cm, 20.4) * k, 232, x0 + Math.min(cm, 20.4) * k, 254, { color: C.red, width: 1.5, dash: [4, 3] });
  rule(g, x0, 242, 20, 34, k, { size: 11, half: true });
  verdict(g, s, p, v, 14, 290, 330);
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  (p.view === 'table' ? tableView : p.view === 'bench' ? benchView : mapView)(g, s, p, v);
}
