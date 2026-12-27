import { charges, flowArrow, halo, wire } from '../../engines/circuits/flow';
import { lamp, part } from '../../engines/circuits/symbols';
import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bars } from '../../kit/plot';
import { cell, sun } from '../../kit/sprites';
import { meter } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { BEFORE, count, glow, home, isOut, RATE, rated, volts, type P, type S } from './model';

export const H = 352;
const [LEFT, RIGHT, TOP, LOW] = [32, 334, 46, 210];
const ROW = 84; // height of the row of bulbs in series
const DOWN = 146; // height of the bulbs in parallel branches
const xs = (p: P) => (count(p) === 3 ? [120, 206, 292] : [140, 262]);

/** Centre of each bulb or resistor. */
export function places(p: P): [number, number][] {
  return xs(p).map((x, k) => (p.join === 'series' ? [x, ROW] : p.join === 'mixed' && k === 0 ? [x - 6, TOP] : [x, DOWN]));
}

function stretches(p: P): { id: string; pts: [number, number][] }[] {
  const x = xs(p);
  if (p.join === 'series') return [{ id: 'main', pts: [[LEFT, 150], [LEFT, ROW], [RIGHT, ROW], [RIGHT, LOW], [LEFT, LOW], [LEFT, 150]] }];
  const down = (k: number) => ({ id: `p${k}`, pts: [[x[k], TOP], [x[k], LOW]] as [number, number][] });
  const span = (id: string, a: number, b: number) => [
    { id, pts: [[a, TOP], [b, TOP]] as [number, number][] },
    { id, pts: [[b, LOW], [a, LOW]] as [number, number][] },
  ];
  if (p.join === 'mixed') return [{ id: 'main', pts: [[x[1], LOW], [LEFT, LOW], [LEFT, TOP], [x[1], TOP]] }, down(1), ...span('p2', x[1], x[2]), down(2)];
  return [
    { id: 'main', pts: [[x[0], LOW], [LEFT, LOW], [LEFT, TOP], [x[0], TOP]] },
    ...x.slice(1).flatMap((_, k) => span(`past${k}`, x[k], x[k + 1])),
    ...x.map((_, k) => down(k)),
  ];
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg('#eaf1fa', '#f8fbff');
  if (p.view === 'bill') return drawBill(g, p, v);
  const t = v.t;
  const amps = (i: number) => (v.numbers ? `${fmt(i, 2)} A` : undefined);
  const full = p.view === 'bulbs' ? 0.5 : 3;
  const paths = stretches(p);
  for (const q of paths) wire(g, q.pts);
  for (const q of paths) if (Math.abs(s.flow[q.id]) > 1e-5) charges(g, q.pts, s.moved[q.id] ?? 0);
  g.text(180, 14, t(`title.${p.view}`), { size: 11, align: 'center', color: C.soft, weight: 'bold' });

  // Supply: a wall socket, or a battery
  if (p.view === 'bulbs') {
    g.rect(LEFT - 20, 132, 40, 40, { fill: C.paper, color: C.ink, width: 1.8, r: 6 });
    for (const [x, y, r] of [[0, -9, 4.2], [-8, 6, 3], [8, 6, 3]]) g.circle(LEFT + x, 152 + y, r, { fill: C.ink });
  } else g.at(LEFT, 152, () => cell(g, 0, 0, 48), -Math.PI / 2);
  g.text(LEFT + 16, 186, `${volts(p)} V`, { size: 11, weight: 'bold' });

  // Bulbs or resistors
  places(p).forEach(([x, y], k) => {
    const q = s.parts[k];
    const flat = p.join === 'series' || (p.join === 'mixed' && k === 0);
    const rot = flat ? 0 : Math.PI / 2;
    const gone = isOut(p, k);
    if (p.view === 'bulbs') lamp(g, x, y, 16, glow(q), rot, { fused: gone });
    else if (gone) {
      g.at(x, y, () => {
        g.rect(-19, -6, 38, 12, { fill: '#f0f4fb' });
        for (const d of [-1, 1]) g.circle(d * 19, 0, 3.5, { fill: C.metalDark });
      }, rot);
    } else {
      halo(g, x, y, 34, Math.min(0.8, q.P / 14), '213,60,0');
      part(g, 'resistor', x, y, 40, { rot });
    }
    const name = p.view === 'bulbs' ? `${rated(p, k)} W` : `${q.R} Ω`;
    const line2 = gone ? t(`out.${p.view}`) : v.numbers ? `${fmt(q.V, p.view === 'bulbs' ? 0 : 1)} V` : '';
    if (flat && p.join === 'series') {
      g.text(x, y - 30, `${k + 1}: ${name}`, { size: 11, align: 'center', weight: 'bold' });
      g.text(x, y + 39, line2, { size: 11, align: 'center', color: gone ? C.red : C.purple, weight: 'bold' });
    } else if (flat) {
      g.text(x, y + 28, `${k + 1}: ${name}`, { size: 11, align: 'center', weight: 'bold' });
      g.text(x, y + 42, line2, { size: 11, align: 'center', color: gone ? C.red : C.purple, weight: 'bold' });
    } else {
      g.text(x + 23, y - 7, `${k + 1}: ${name}`, { size: 11, weight: 'bold' });
      g.text(x + 23, y + 8, line2, { size: 11, color: gone ? C.red : C.purple, weight: 'bold' });
    }
  });

  // Ammeters
  if (p.join === 'series') {
    const x = xs(p);
    const spots = [[(LEFT + 24 + x[0] - 8) / 2, ROW], ...x.slice(1).map((q, k) => [(q + x[k]) / 2, ROW]), [RIGHT - 8, 152], [180, LOW]];
    for (const [ax, ay] of spots) meter(g, ax, ay, 13, s.total / full, 'A', ay === LOW ? undefined : amps(s.total));
    if (v.numbers) g.text(200, LOW - 11, amps(s.total)!, { size: 11, weight: 'bold' });
    g.text(180, 160, t('same'), { size: 11, align: 'center', color: C.soft, wrap: 210 });
    if (s.total > 1e-5) flowArrow(g, LEFT + 12, 118, -Math.PI / 2);
  } else {
    meter(g, LEFT, 86, 15, s.total / (full * 3), 'A', amps(s.total));
    g.text(LEFT + 19, 80, t('total'), { size: 10, color: C.soft });
    places(p).forEach(([x], k) => {
      if (p.join === 'parallel' || k > 0) {
        meter(g, x, 80, 13, s.parts[k].I / full, 'A');
        if (v.numbers) g.text(x + 17, 80, amps(s.parts[k].I)!, { size: 11, weight: 'bold' });
      }
    });
  }

  // V, I and P (or heat) for each part
  g.rect(0, 226, 360, H - 226, { fill: C.paper });
  g.line(0, 226, 360, 226, { color: C.line, width: 1 });
  const heat = p.view === 'resistors';
  const hot = Math.max(...s.parts.map((q) => q.H));
  let top = 25;
  while (top < hot * 1.22) top *= 2;
  const charts: [string, (k: number) => number, number, string, number][] = [
    [t('chart.V'), (k) => s.parts[k].V, volts(p) * 1.22, C.purple, heat ? 1 : 0],
    [t('chart.I'), (k) => s.parts[k].I, full * 1.22, C.current, 2],
    heat ? [t('chart.H'), (k) => s.parts[k].H, top, C.thermal, 0] : [t('chart.P'), (k) => s.parts[k].P, 122, C.yellow, 0],
  ];
  charts.forEach(([title, get, max, color, d], c) => {
    const box = { x: 6 + c * 118, y: 250, w: 112, h: 98 };
    g.text(box.x + 56, 239, title, { size: 11, align: 'center', weight: 'bold' });
    bars(g, box, s.parts.map((_, k) => ({ label: String(k + 1), value: get(k), color, text: v.numbers ? fmt(get(k), d) : undefined, hatch: c === 1 ? 'rgba(255,255,255,.4)' : undefined })), max, { size: 11 });
  });
}

function icon(g: Pen, id: string, x: number, y: number, clock: number, on: boolean): void {
  g.at(x, y, () => {
    if (id === 'ac') {
      g.rect(-14, -9, 28, 13, { fill: C.paper, color: C.metalDark, width: 1.5, r: 3 });
      g.line(-9, 0, 9, 0, { color: C.metalDark, width: 1.5 });
      if (on) for (const d of [-7, 0, 7]) g.line(d, 7, d + 1.5 * Math.sin(clock * 5 + d), 13, { color: C.sky, width: 1.8 });
    } else if (id === 'geyser') {
      g.rect(-9, -13, 18, 22, { fill: C.paper, color: C.metalDark, width: 1.5, r: 7 });
      g.circle(0, 3, 2.6, { fill: on ? C.red : C.faint });
      for (const d of [-5, 5]) g.line(d, 9, d, 13, { color: d < 0 ? C.blue : C.red, width: 2 });
    } else if (id === 'fan') {
      for (let k = 0; k < 3; k++) g.at(0, 0, () => g.ellipse(8, 0, 7, 3, { fill: C.woodDark }), (k * 2 * Math.PI) / 3 + (on ? clock * 7 : 0));
      g.circle(0, 0, 3.5, { fill: C.ink });
    } else if (id === 'lamp') {
      if (on) sun(g, 0, -2, 7);
      else g.circle(0, -2, 7, { fill: C.wash, color: C.faint, width: 1.3 });
      g.rect(-3, 6, 6, 5, { fill: C.metalDark });
    } else {
      g.rect(-9, -14, 18, 27, { fill: '#cfe0f2', color: C.metalDark, width: 1.5, r: 3 });
      g.line(-9, -4, 9, -4, { color: C.metalDark, width: 1.2 });
      g.line(5, 0, 5, 5, { color: C.metalDark, width: 1.8 });
    }
  });
}

function drawBill(g: Pen, p: P, v: ViewInfo): void {
  const t = v.t;
  const h = home(p);
  // Electricity meter
  g.rect(8, 8, 118, 84, { fill: '#e9edf4', color: C.metalDark, width: 2, r: 8 });
  g.text(67, 20, t('meter'), { size: 10, align: 'center', color: C.soft });
  g.rect(24, 29, 86, 24, { fill: C.ink, r: 3 });
  g.text(67, 41.5, `${fmt(h.units, 0)} kWh`, { size: 14, align: 'center', weight: 'bold', color: C.paper });
  g.rect(24, 62, 86, 18, { fill: C.paper, color: C.metalDark, width: 1.2, r: 3 });
  g.ellipse(67, 71, 34, 4.5, { fill: C.metal, color: C.metalDark, width: 1 });
  const turn = (v.clock * h.units) / 160;
  const a = (turn % 1) * 2 * Math.PI;
  if (Math.sin(a) > -0.2) g.ellipse(67 + 32 * Math.cos(a), 71 + 3.4 * Math.sin(a), 3.2, 2.4, { fill: C.red });

  // Bill against the old one
  g.text(142, 24, t('bill'), { size: 11, color: C.soft, weight: 'bold' });
  g.text(142, 46, `₹${fmt(h.bill, 0)}`, { size: 24, weight: 'bold' });
  g.text(352, 24, `₹${RATE} ${t('unit')}`, { size: 11, align: 'right', color: C.soft });
  const cut = 1 - h.bill / BEFORE;
  if (Math.abs(cut) > 0.0005) g.text(352, 47, t(cut > 0 ? 'less' : 'more', { n: fmt(Math.abs(cut) * 100, 0) }), { size: 13, align: 'right', weight: 'bold', color: cut > 0 ? C.green : C.red });
  const full = 210 / 1.8;
  g.rect(142, 64, 210, 13, { fill: '#dfe7f2', r: 3 });
  g.rect(142, 64, Math.min(210, full * (h.bill / BEFORE)), 13, { fill: cut >= 0.2 ? C.green : C.orange, r: 3 });
  for (const [k, w] of [[0.8, '−20%'], [1, t('old')]] as const) {
    g.line(142 + full * k, 60, 142 + full * k, 81, { color: C.ink, width: 1.8, dash: k < 1 ? [3, 2] : undefined });
    g.text(142 + full * k + (k < 1 ? -2 : 2), 89, w, { size: 10, align: k < 1 ? 'right' : 'left' });
  }

  // One row for each appliance
  h.list.forEach((x, k) => {
    const y = 102 + k * 50;
    g.rect(6, y, 348, 45, { fill: C.paper, color: C.line, width: 1, r: 8 });
    icon(g, x.id, 28, y + 22, v.clock, x.hours > 0);
    g.text(52, y + 13, `${x.n > 1 ? `${x.n} × ` : ''}${t(`app.${x.id === 'lamp' ? p.lamp : x.id}`)}`, { size: 12, weight: 'bold' });
    g.text(346, y + 13, `${fmt(x.watts, 0)} W × ${fmt(x.hours, x.hours % 1 ? 2 : 0)} h`, { size: 11, align: 'right', color: C.soft });
    g.rect(52, y + 25, 230, 11, { fill: C.wash, r: 2 });
    if (x.units > 0) g.rect(52, y + 25, Math.max(2, Math.min(1, x.units / 540) * 230), 11, { fill: C.blue, r: 2 });
    g.text(346, y + 31, `${fmt(x.units, 0)} kWh`, { size: 12, align: 'right', weight: 'bold' });
  });
}
