import { charges, flowArrow, wire } from '../../engines/circuits/flow';
import { part } from '../../engines/circuits/symbols';
import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bars, plot } from '../../kit/plot';
import { cell } from '../../kit/sprites';
import { meter } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { MAX, mine, slope, wireId, type P, type S } from './model';

export const H = 352;
const [L, R, T, B] = [36, 324, 50, 172];
export const KEY = { x: 286, y: B };
export const voltmeter = (p: P) => (p.inLoop ? { x: 290, y: T } : { x: 180, y: 108 });
const LOOP: [number, number][] = [[L, B], [L, T], [R, T], [R, B], [L, B]];
const ROUND = 2 * (R - L + B - T);
const LOOKS: Record<string, [string, string]> = {
  copper: [C.copper, '#8a4518'],
  aluminium: ['#c9d2de', '#75819a'],
  nichrome: ['#8b8f98', '#4a4e58'],
  x: ['#5b4a8a', '#33285a'],
};

function waterLoop(g: Pen, s: S, p: P, t: ViewInfo['t'], x: number, y: number): void {
  // Pump on the left, narrow pipe on top; the flow is the same everywhere in the ring.
  const [x0, x1, y0, y1] = [x + 24, x + 122, y + 34, y + 112];
  const ring: [number, number][] = [[x0, y1], [x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const pipe = { color: '#3f7fae', width: 19 };
  const inside = { color: C.water, width: 15 };
  const half = p.material === 'x' ? 30 : 12 + 9 * p.length;
  const w = p.material === 'x' ? 6 : 4 + 9 * Math.sqrt(p.area) * 0.8;
  const mid = (x0 + x1) / 2;
  g.path(ring, pipe);
  g.path(ring, inside);
  g.rect(mid - half, y0 - 11, half * 2, 22, { fill: C.paper });
  g.line(mid - half, y0, mid + half, y0, { color: '#3f7fae', width: w + 4 });
  g.line(mid - half - 3, y0, mid + half + 3, y0, { color: C.water, width: w });
  const len = 2 * (x1 - x0 + y1 - y0);
  charges(g, ring, s.moved * 0.8, { gap: len / 24, r: 2.2, color: C.paper });
  g.circle(x0, (y0 + y1) / 2, 17, { fill: C.paper, color: C.ink, width: 2 });
  g.at(x0, (y0 + y1) / 2, () => {
    for (let k = 0; k < 3; k++) g.at(0, 0, () => g.ellipse(6, 0, 7, 3.5, { fill: C.blue }), (k * 2 * Math.PI) / 3);
  }, s.moved / 14);
  g.text(x0 + 23, (y0 + y1) / 2, t('water.pump'), { size: 11 });
  g.text(mid, y0 - 20, t('water.pipe'), { size: 11, align: 'center' });
  g.text(mid, y1 + 18, t('water.flow'), { size: 11, align: 'center' });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg('#eaf1fa', '#f8fbff');
  const num = (x: number, d: number, u: string) => (v.numbers ? `${fmt(x, d)} ${u}` : undefined);

  // Circuit
  wire(g, LOOP);
  const len = p.material === 'x' ? 116 : 56 + 24 * p.length;
  const thick = p.material === 'x' ? 20 : 18 * Math.sqrt(p.area);
  const [fill, edge] = LOOKS[p.material];
  g.rect(180 - len / 2, T - thick / 2, len, thick, { fill, color: edge, width: 1.4, r: 2 });
  const vm = voltmeter(p);
  if (!p.inLoop) {
    for (const d of [-1, 1]) {
      g.path([[180 + (d * len) / 2, T], [180 + (d * len) / 2, vm.y], [180, vm.y]], { color: C.purple, width: 2 });
      g.circle(180 + (d * len) / 2, T, 3.5, { fill: C.purple });
    }
  }
  charges(g, LOOP, s.moved, { gap: ROUND / 58 });
  g.text(180, 14, p.material === 'x' ? t('wire.x') : `${t(`c.material.${p.material}`)}${v.numbers ? `, ${fmt(p.length, 1)} m, ${fmt(p.area, 2)} mm²` : ''}`, { size: 12, align: 'center', weight: 'bold' });
  if (p.material === 'x') g.text(180, T, '?', { size: 15, align: 'center', weight: 'bold', color: C.paper });
  if (s.i1 > 0.001) for (const x of [70, 262]) if (!(p.inLoop && x > 200)) flowArrow(g, x, T - 13, 0);

  for (let k = 0; k < p.cells; k++) g.at(66 + k * 33, B, () => cell(g, 0, 0, 34), 0, -1, 1);
  part(g, 'switch', KEY.x, KEY.y, 50, { closed: p.keyOn });
  g.text(KEY.x, KEY.y + 17, t(p.keyOn ? 'key.on' : 'key.off'), { size: 10, align: 'center', color: C.soft });
  g.text(66 + (p.cells - 1) * 16.5, B + 17, t('cells'), { size: 10, align: 'center', color: C.soft });

  meter(g, L, 106, 19, s.i1 / MAX.I, 'A', num(s.i1, 2, 'A'));
  meter(g, R, 106, 19, s.i2 / MAX.I, 'A', num(s.i2, 2, 'A'));
  meter(g, vm.x, vm.y, 19, s.V / MAX.V, 'V', num(s.V, 2, 'V'));
  g.text(p.inLoop ? 180 : vm.x, p.inLoop ? 134 : vm.y + 41, t('tap'), { size: 10, align: 'center', color: C.soft });
  if (!p.inLoop) {
    g.text(L + 24, 100, t('before'), { size: 10, color: C.soft });
    g.text(R - 24, 100, t('after'), { size: 10, align: 'right', color: C.soft });
  } else {
    g.text(180, 100, t('wrong'), { size: 11.5, align: 'center', weight: 'bold', color: C.red, wrap: 190 });
  }

  // Graph of the readings
  g.rect(0, 198, 360, H - 198, { fill: C.paper });
  g.line(0, 198, 360, 198, { color: C.line, width: 1 });
  const own = mine(s, p);
  const line = own.length > 1 ? slope(own) : 0;
  const iMax = line ? 10 / (line + 3) : 0; // a little past what six cells can drive
  const pl = plot(g, { x: 2, y: 202, w: 210, h: 146 }, {
    x: [0, MAX.I],
    y: [0, 9.8],
    xTick: 0.5,
    yTick: 1,
    xLabel: t('graph.x'),
    yLabel: t('graph.y'),
    series: [
      { pts: s.points.filter((q) => q.wire !== wireId(p)).map((q) => [q.i, q.v] as const), dots: true, color: C.faint },
      ...(line ? [{ pts: [[0, 0], [iMax, iMax * line]] as const, color: C.blue, width: 1.8 }] : []),
      { pts: own.map((q) => [q.i, q.v] as const), dots: true, color: C.blue },
    ],
  });
  if (!p.inLoop) g.circle(pl.X(s.i1), pl.Y(s.V), 5.5, { color: C.red, width: 2 });
  if (line && v.numbers) g.text(pl.X(3) - 4, pl.Y(8), p.material === 'x' ? t('slope.x') : `${t('slope')} ${fmt(line, line < 1 ? 2 : 1)} Ω`, { size: 11, align: 'right', weight: 'bold', color: C.blue, bg: C.paper });

  // Beside it: push, opposition, result; or the water picture
  if (p.water) waterLoop(g, s, p, t, 214, 206);
  else {
    g.text(286, 209, t('bars'), { size: 11, align: 'center', weight: 'bold' });
    bars(g, { x: 218, y: 218, w: 136, h: 116 }, [
      { label: 'V', value: s.Vwire / MAX.V, color: C.purple, text: num(s.Vwire, 1, 'V') },
      { label: 'R', value: p.material === 'x' ? 0 : s.R / MAX.R, color: C.metalDark, hatch: 'rgba(255,255,255,.45)', text: p.material === 'x' ? '?' : num(s.R, s.R < 1 ? 2 : 1, 'Ω') },
      { label: 'I', value: s.i1 / MAX.I, color: C.current, text: num(s.i1, 2, 'A') },
    ], 1.12, { size: 12 });
    [t('bar.push'), t('bar.oppose'), t('bar.result')].forEach((w, k) => g.text(218 + (136 / 3) * (k + 0.5), 341, w, { size: 10, align: 'center', color: C.soft }));
  }
}
