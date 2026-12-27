import { blurred } from '../../engines/rays/bench';
import type { V2 } from '../../engines/rays/optics';
import { clamp, fmt, rad } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { candle, ground, person, sun } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { CANDLE, CUT, lands, LOW, pinhole, shadow, STOPS, TALL, times, type P, type S } from './model';

export const H = 330;
const FLOOR = 184;
const PANEL = 200;
export const HOLE = { x: 172, y: 92 };
export const SKY = { x: 180, y: 176, r: 142 };
export const PX = 1.05; // scene pixels per mm in the pinhole view

export function draw(g: Pen, _s: S, p: P, v: ViewInfo): void {
  if (p.view === 'sun') outdoors(g, p, v);
  else if (p.view === 'pinhole') camera(g, p, v);
  else lamp(g, p, v);
}

/** The kite cut-out, one unit tall and centred on 0, 0. */
function kite(g: Pen, h: number, fill: string, o: { alpha?: number; line?: string } = {}): void {
  const pts: V2[] = [[0, -0.5], [0.36, -0.12], [0, 0.34], [-0.36, -0.12]].map(([a, b]) => [a * h, b * h]);
  g.path(pts, { fill, closed: true, alpha: o.alpha, color: o.line, width: 1.3 });
  g.path([[0, 0.34 * h], [-0.12 * h, 0.5 * h], [0.12 * h, 0.5 * h]], { fill, closed: true, alpha: o.alpha, color: o.line, width: 1.3 });
}
const LOOK: Record<string, string> = { opaque: C.woodDark, translucent: '#f3dfa8', transparent: '#d8eef6' };

function lamp(g: Pen, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  const stop = STOPS[p.stuff];
  g.bg('#2b3a5e', '#3d4d74');
  g.rect(0, FLOOR, g.w, 16, { fill: C.woodDark });
  const top = CUT.y - CUT.half;
  const low = CUT.y + CUT.half;
  const [y1, y2] = [lands(p, top), lands(p, low)];
  g.clip(0, 0, g.w, FLOOR, () => {
    // The lamp lights the whole room up to the screen, except where the cut-out is in the way
    g.rect(0, 0, p.sx, FLOOR, { fill: '#fff1b8', alpha: 0.26 });
    g.path([[p.ox, top], [p.sx, y1], [p.sx, y2], [p.ox, low]], { fill: '#111c38', closed: true, alpha: 0.62 * stop });
    if (p.rays) {
      const aims = [22, 52, top - 1, 97, CUT.y + 5, low + 1, 158, 194];
      aims.forEach((y) => {
        const hit = y > top && y < low;
        const at: V2 = [p.ox, y];
        const end: V2 = [p.sx - 3, lands(p, y)];
        const bold = Math.abs(y - top) < 2 || Math.abs(y - low) < 2;
        if (!hit) g.ray([[p.lx, p.ly], end], { color: bold ? C.sun : '#f3d98b', width: bold ? 2.2 : 1.1, clock });
        else {
          g.ray([[p.lx, p.ly], at], { color: '#f3d98b', width: 1.1, clock });
          if (stop < 1) g.path([at, end], { color: '#f3d98b', width: 1.1, alpha: 1 - stop, dash: stop > 0.2 ? [3, 5] : undefined });
        }
      });
    }
  });
  // Screen, with the shadow on its face
  g.rect(p.sx - 3, 14, 6, FLOOR - 14, { fill: '#fff6d8', color: C.ink, width: 1 });
  const a = clamp(Math.min(y1, y2), 14, FLOOR);
  g.rect(p.sx - 3, a, 6, clamp(Math.max(y1, y2), 14, FLOOR) - a, { fill: C.ink, alpha: stop * 0.9 });
  // Cut-out seen edge on, on a stand
  g.line(p.ox, low, p.ox, FLOOR, { color: C.metal, width: 2 });
  g.rect(p.ox - 8, FLOOR - 4, 16, 4, { fill: C.metal, r: 2 });
  g.rect(p.ox - 3, top, 6, low - top, { fill: LOOK[p.stuff], color: C.paper, width: 1, r: 1 });
  // Lamp
  g.line(p.lx, p.ly + 8, p.lx, FLOOR, { color: C.metal, width: 3 });
  g.rect(p.lx - 9, FLOOR - 4, 18, 4, { fill: C.metal, r: 2 });
  g.circle(p.lx, p.ly, 14, { fill: '#fff1b8', alpha: 0.45 });
  g.circle(p.lx, p.ly, 7, { fill: '#ffe27a', color: C.paper, width: 1.2 });
  const name = { size: 11, align: 'center', weight: 'bold', color: C.paper } as const;
  g.text(Math.max(17, Math.min(p.lx, p.ox - 40)), FLOOR + 8, t('lamp'), name);
  g.text(p.ox, FLOOR + 8, t('cutout'), name);
  g.text(clamp(Math.max(p.sx, p.ox + 46), 24, 336), FLOOR + 8, t('screen'), name);

  // From the front: the cut-out and its shadow on the same scale
  g.rect(0, PANEL, g.w, H - PANEL, { fill: C.paper });
  const base = H - 8;
  const u = 32;
  const n = times(p);
  g.rect(118, PANEL + 6, 236, base - PANEL - 6, { fill: '#fff6d8', color: C.line, width: 1, r: 3 });
  for (let k = 0; k <= 3; k++) {
    g.line(26, base - k * u, 354, base - k * u, { color: k ? C.faint : C.soft, width: k ? 0.9 : 1.4, dash: k ? [4, 4] : undefined });
    if (k) g.text(22, base - k * u, `${k}×`, { size: 11, align: 'right', color: C.soft, weight: 'bold' });
  }
  g.at(70, base - u / 2, () => kite(g, u, LOOK[p.stuff], { line: C.ink }));
  g.clip(119, PANEL + 7, 234, base - PANEL - 7, () => g.at(236, base - (u * n) / 2, () => kite(g, u * n, C.ink, { alpha: 0.85 * stop })));
  g.text(70, PANEL + 13, t('cutout'), { size: 11, align: 'center', weight: 'bold' });
  g.text(125, PANEL + 16, t(`dark.${p.stuff}`), { size: 11, weight: 'bold', bg: '#fff6d8' });
  g.text(348, PANEL + 16, n > 3.35 ? t('toobig') : v.numbers ? `${fmt(n, 2)}×` : '', { size: 11, weight: 'bold', align: 'right', color: C.red, bg: '#fff6d8' });
}

function outdoors(g: Pen, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  g.bg(C.day, C.dayLow);
  const { x, y, r } = SKY;
  const a = rad(p.sun);
  const h = TALL[p.who];
  const len = shadow(p);
  const d: V2 = [Math.cos(a), Math.sin(a)]; // from the Sun, x to the west (right)
  g.arc(x, y, r, Math.PI + rad(LOW), 2 * Math.PI - rad(LOW), { color: C.faint, width: 1.4, dash: [4, 5] });
  ground(g, y, C.ground);
  g.clip(0, 0, g.w, y + 1, () => {
    if (!p.rays) return;
    const gap = 27 / Math.sin(a);
    for (let k = -16; k <= 16; k++) {
      // Sunrays are parallel. Those that meet the person stop there.
      const fx = x + len + k * gap;
      const up = 700;
      const from: V2 = [fx - d[0] * up, y - d[1] * up];
      const block = len > 0 ? fx > x + 5 && fx < x + len - 1 : fx < x - 5 && fx > x + len + 1;
      const kk = block ? up - (fx - x) / d[0] : up;
      const to: V2 = [from[0] + d[0] * kk, from[1] + d[1] * kk];
      g.ray([from, to], { color: k === 0 ? C.ray : '#efc15a', width: k === 0 ? 2.4 : 1.2, clock });
    }
  });
  g.path([[x - 5, y + 3], [x + len, y + 3], [x + len * 0.98, y + 9], [x + 5, y + 9]], { fill: C.ink, alpha: 0.72, closed: true });
  person(g, x, y + 4, h, { shirt: p.who === 'child' ? C.green : C.blue });
  sun(g, x - d[0] * r, y - d[1] * r, 13);
  g.text(8, y + 16, t('morning'), { size: 11, weight: 'bold', color: C.woodDark });
  g.text(352, y + 16, t('evening'), { size: 11, weight: 'bold', color: C.woodDark, align: 'right' });

  // Graph: shadow length through the day
  g.rect(0, PANEL, g.w, H - PANEL, { fill: C.paper });
  const X = (s: number) => 40 + ((s - LOW) / (180 - 2 * LOW)) * 296;
  const base = H - 24;
  const Y = (l: number) => base - (Math.abs(l) / 175) * 82;
  g.text(10, PANEL + 13, t('graph'), { size: 12, weight: 'bold' });
  g.line(40, base, 340, base, { color: C.soft, width: 1.2 });
  g.line(40, base, 40, PANEL + 24, { color: C.soft, width: 1.2 });
  g.line(40, Y(h), 340, Y(h), { color: C.green, width: 1.2, dash: [4, 4] });
  g.text(188, Y(h) - 8, t('height'), { size: 10, align: 'center', color: C.green, weight: 'bold' });
  const curve: V2[] = [];
  for (let s = LOW; s <= 180 - LOW; s += 2) curve.push([X(s), Y(shadow(p, s))]);
  g.path(curve, { color: C.faint, width: 2 });
  g.line(X(p.sun), base, X(p.sun), Y(len), { color: C.ink, width: 5 });
  g.circle(X(p.sun), Y(len), 5, { fill: C.sun, color: C.ink, width: 1.4 });
  g.text(40, H - 11, t('morning'), { size: 11, align: 'left', color: C.soft });
  g.text(190, H - 11, t('noon'), { size: 11, align: 'center', color: C.soft });
  g.text(340, H - 11, t('evening'), { size: 11, align: 'right', color: C.soft });
}

function camera(g: Pen, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  const q = pinhole(p);
  g.bg(C.day, C.dayLow);
  g.rect(0, PANEL - 16, g.w, 16, { fill: C.wood });
  const cx = HOLE.x - p.far * PX;
  const sx = HOLE.x + p.len * PX;
  const tall = CANDLE * PX;
  const top = HOLE.y - tall * 0.5;
  const foot = HOLE.y + tall * 0.5;
  const box = 74;
  g.rect(HOLE.x, HOLE.y - box, sx - HOLE.x, box * 2, { fill: '#2b3a5e' });
  // Light from the tip of the flame and from the foot, through both edges of the hole
  const gap = Math.max(1.2, p.hole * PX) / 2;
  const spots: [number, number][] = [];
  for (const [y, color] of [[top, C.ray], [foot, C.blue]] as const) {
    const at = (e: number): V2 => [sx, HOLE.y + e + ((HOLE.y + e - y) * p.len) / p.far];
    const [m, n] = [at(-gap), at(gap)];
    const beam = () => {
      g.path([[cx, y], [HOLE.x, HOLE.y - gap], m, n, [HOLE.x, HOLE.y + gap]], { fill: color, closed: true, alpha: 0.35 });
      g.ray([[cx, y], [HOLE.x, HOLE.y], [sx, (m[1] + n[1]) / 2]], { color, width: 1.8, clock });
    };
    g.clip(0, 0, HOLE.x, PANEL, beam);
    g.clip(HOLE.x, HOLE.y - box, sx - HOLE.x, box * 2, beam);
    spots.push([m[1], n[1]]);
  }
  g.rect(cx - 8, foot, 16, PANEL - 16 - foot, { fill: C.metalDark, r: 2 });
  candle(g, cx, foot, tall);
  for (const [y0, y1] of [[HOLE.y - box, HOLE.y - gap], [HOLE.y + gap, HOLE.y + box]]) g.rect(HOLE.x - 3, y0, 6, y1 - y0, { fill: C.woodDark });
  for (const y of [HOLE.y - box, HOLE.y + box]) g.line(HOLE.x, y, sx, y, { color: C.woodDark, width: 5 });
  g.rect(sx - 2, HOLE.y - box, 5, box * 2, { fill: C.paper, color: C.ink, width: 1 });
  spots.forEach(([a, b], i) => g.line(sx, clamp(a, HOLE.y - box, HOLE.y + box), sx, clamp(b, HOLE.y - box, HOLE.y + box), { color: i ? C.sky : C.sun, width: 4 }));
  const name = { size: 11, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.85)' } as const;
  g.text(clamp(cx, 28, 330), PANEL - 8, t('candle'), { ...name, bg: undefined, color: C.paper });
  g.text(HOLE.x, 10, t('hole'), name);
  g.text(clamp(sx, 26, 332), PANEL - 8, t('screen'), { ...name, bg: undefined, color: C.paper });

  // The picture, and two meters that pull against each other
  g.rect(0, PANEL, g.w, H - PANEL, { fill: C.paper });
  g.text(10, PANEL + 13, t('picture'), { size: 12, weight: 'bold' });
  g.rect(10, PANEL + 24, 132, 100, { fill: '#141d38', color: C.ink, width: 1.5, r: 3 });
  const lit = clamp(q.bright * 1.25, 0.05, 1);
  g.clip(11, PANEL + 25, 130, 98, () => {
    const h = Math.min(q.size * 0.95, 400);
    g.at(76, PANEL + 74 - h / 2, () => blurred(g, (q.smear * 0.95) / 2, () => candle(g, 0, 0, h, -1), lit));
  });
  const bar = (y: number, k: number, label: string, color: string) => {
    g.text(158, y, label, { size: 12, weight: 'bold' });
    g.rect(158, y + 10, 190, 14, { fill: C.wash, color: C.line, width: 1, r: 4 });
    g.rect(158, y + 10, Math.max(4, 190 * clamp(k, 0, 1)), 14, { fill: color, r: 4 });
    g.line(253, y + 6, 253, y + 28, { color: C.ink, width: 2 });
    g.text(348, y, t(k >= 0.5 ? 'ok' : 'low'), { size: 11, align: 'right', weight: 'bold', color: k >= 0.5 ? C.green : C.red });
  };
  bar(PANEL + 26, q.sharp, t('sharp'), C.blue);
  bar(PANEL + 72, q.bright, t('bright'), C.orange);
  g.text(253, PANEL + 116, t('mark'), { size: 10, align: 'center', color: C.soft });
}
