import { flame, warmth } from '../../engines/fluids-heat/sprites';
import { clamp, fmt } from '../../kit/format';
import { C, heat, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { pointer, sun, tree } from '../../kit/sprites';
import { thermometer } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { breeze, degrees, feel, GRIDS, NAMES, PINS, pinsDown, ROOM, SEA, SHELF, SHORE, SOAK, type P, type S } from './model';

export const H = 340;
const RX = 48;
const RK = 1230; // pixels per metre
const LOOK: Record<string, string> = { copper: C.copper, aluminium: '#c3cad6', iron: '#6f7888', glass: '#cfe6ee', wood: '#c99a5e' };
export const rowY = (i: number) => 30 + i * 47;
export const ROD_END = RX + 0.2 * RK;

function words(T: number): string {
  return T < 28 ? 'cold' : T < 31 ? 'cool' : T < 36 ? 'mild' : T < 46 ? 'warm' : 'burn';
}

function conduction(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const hot = p.burner ? p.hot : ROOM;
  // Hot block that all five rods are pushed into
  g.rect(6, 12, RX - 6, 224, { fill: p.burner ? heat((hot - 20) / 230) : C.metal, color: C.ink, width: 2, r: 4 });
  g.text(26, 124, t(p.burner ? 'block.hot' : 'block.off'), { size: 13, align: 'center', weight: 'bold', rotate: -Math.PI / 2, color: p.burner && p.hot > 160 ? C.paper : C.ink });
  NAMES.forEach((name, i) => {
    const y = rowY(i);
    const rod = s.rods[i];
    const n = 40;
    g.line(RX + 4, y + 23, ROD_END, y + 23, { color: C.faint, width: 1.5 });
    if (p.colours) for (let j = 0; j < n; j++) g.rect(RX + (j / n) * (ROD_END - RX), y - 6, (ROD_END - RX) / n + 0.6, 12, { fill: heat((rod.at(((j + 0.5) / n) * 0.2) - 20) / 230) });
    else g.rect(RX, y - 6, ROD_END - RX, 12, { fill: LOOK[name] });
    g.rect(RX, y - 6, ROD_END - RX, 12, { color: C.ink, width: 1.2 });
    PINS.forEach((q, j) => {
      const x = RX + q * RK;
      const f = s.fallen[i][j];
      if (f < 0) {
        g.circle(x, y + 7, 3, { fill: '#f4ecd2', color: C.soft, width: 0.8 });
        g.line(x, y + 8, x, y + 19, { color: C.ink, width: 1.8 });
        g.circle(x, y + 19, 2.2, { fill: C.ink });
      } else g.at(x, y + 7 + f, () => {
        g.line(-6, 0, 6, 0, { color: C.ink, width: 1.8 });
        g.circle(6, 0, 2.2, { fill: C.ink });
      }, f >= SHELF ? 0 : 1.2 - f * 0.08);
    });
    if (p.flow) for (const q of [0.02, 0.07, 0.12]) {
      const w = rod.flow(q);
      if (w > 0.02) g.arrow(RX + q * RK, y, Math.min(46, 9 + w * 6), 0, { color: C.paper, width: 3, head: 8 });
    }
    g.text(RX + 6, y - 13, t(`m.${name}`), { size: 12, weight: 'bold' });
    if (v.numbers) g.text(ROD_END, y - 13, `${fmt(rod.at(0.2), 0)} °C`, { size: 11, align: 'right', color: C.soft });
    const d = pinsDown(s, i);
    g.text(356, y + 26, t('pins', { n: d }), { size: 11, align: 'right', weight: d ? 'bold' : 'normal', color: d ? C.red : C.soft });
  });
  const i = s.touching;
  g.rect(8, 262, 344, 70, { fill: C.paper, color: C.line, width: 1.5, r: 8 });
  if (i < 0) {
    g.text(180, 297, t('touch-hint'), { size: 12, align: 'center', wrap: 310, color: C.soft });
    return;
  }
  const y = rowY(i);
  g.at(ROD_END - 2, y - 2, () => pointer(g, 0, 0, 1), 0, -1, 1);
  const T = rod(s, i);
  const w = words(feel(s, i));
  g.text(20, 281, t('touch.reads', { m: t(`m.${NAMES[i]}`), n: fmt(T, 0) }), { size: 12 });
  g.text(20, 300, t('touch.feels'), { size: 12 });
  g.text(20 + g.measure(t('touch.feels'), 12) + 6, 300, t(`feel.${w}`), { size: 14, weight: 'bold', color: w === 'cold' || w === 'cool' ? C.cold : w === 'mild' ? C.ink : C.hot });
  g.text(20, 319, t(w === 'warm' || w === 'burn' ? 'why.in' : w === 'mild' ? 'why.slow' : 'why.out'), { size: 11, color: C.soft });
}
const rod = (s: S, i: number) => s.rods[i].at(0.2);

function beaker(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const { nx, ny } = GRIDS.beaker;
  const [x, y, w, h] = [56, 40, 248, 196];
  const X = (q: number) => x + (q / (nx - 1)) * w;
  const Y = (q: number) => y + h - (q / (ny - 1)) * h;
  g.rect(x, y, w, h, { fill: '#dff0fb' });
  g.clip(x, y, w, h, () => {
    if (p.colours) warmth(g, s.fluid, { x, y, w, h }, 24, 19);
    for (const q of s.specks) g.circle(X(q.x), Y(q.y), 2.8, { fill: C.purple, alpha: 0.75 });
  });
  g.path([[x, y - 16], [x, y + h], [x + w, y + h], [x + w, y - 16]], { color: C.metalDark, width: 4 });
  const left = p.corner === 'left';
  g.circle(X(left ? 3 : nx - 4), Y(0.6), 5, { fill: '#5d1f4c' });
  g.text(left ? 27 : 333, Y(1), t('crystal'), { size: 10, align: 'center', color: C.purple, weight: 'bold' });
  // Stand and flame
  g.line(24, y + h + 5, 336, y + h + 5, { color: C.ink, width: 4 });
  g.line(34, y + h + 5, 24, 330, { color: C.ink, width: 4 });
  g.line(326, y + h + 5, 336, 330, { color: C.ink, width: 4 });
  const fx = left ? x + 18 : x + w - 18;
  g.rect(fx - 11, 296, 22, 34, { fill: C.metalDark, r: 3 });
  flame(g, fx, 297, p.flame > 0 ? 12 + p.flame * 0.36 : 0);
  const side = left ? 1 : -1;
  const up = s.fluid.velocity(left ? 2 : nx - 3, 14)[1];
  if (up > 3) {
    const hx = left ? x + 14 : x + w - 14;
    g.arrow(hx + side * 12, 152, 0, -46, { color: C.hot, width: 5 });
    g.text(hx + side * 22, 128, t('warm-up'), { size: 12, weight: 'bold', align: side > 0 ? 'left' : 'right', color: C.hot, bg: 'rgba(255,255,255,.85)' });
  }
  const back = -side * s.fluid.velocity(18, 2)[0];
  if (up > 3 && back > 1.5) {
    g.arrow(180 + side * 26, 222, -side * 52, 0, { color: C.cold, width: 5 });
    g.text(180, 206, t('cool-in'), { size: 12, weight: 'bold', align: 'center', color: C.cold, bg: 'rgba(255,255,255,.85)' });
  }
  g.text(180, 14, t(p.flame ? 'beaker.on' : 'beaker.off'), { size: 13, align: 'center', weight: 'bold' });
}

function coast(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const { nx, ny } = GRIDS.coast;
  const day = s.land;
  const base = 252;
  const X = (q: number) => (q / (nx - 1)) * 360;
  const Y = (q: number) => base - (q / (ny - 1)) * 208;
  const shore = SHORE * 360;
  g.bg(mix(C.night, C.day, day), mix(C.nightLow, C.dayLow, day));
  const ink = day > 0.5 ? C.ink : C.paper;
  if (day > 0.5) sun(g, 326, 30, 13);
  else {
    g.circle(326, 30, 13, { fill: '#e9ecf4' });
    g.circle(320, 27, 12, { fill: C.night });
  }
  if (p.colours) warmth(g, s.fluid, { x: 0, y: base - 208, w: 360, h: 208 }, 36, 14, 1.4);
  for (const q of s.specks) if (q.tail.length > 1) {
    g.path(q.tail.map(([a, b]) => [X(a), Y(b)] as const), { color: ink, width: 1.6, alpha: 0.4 });
    g.circle(X(q.x), Y(q.y), 2, { fill: ink, alpha: 0.8 });
  }
  g.path([[0, base], [shore - 26, base], [shore, base + 18], [shore, 340], [0, 340]], { fill: mix('#7d6a48', '#d9b878', day), closed: true });
  g.rect(shore, base + 12, 360 - shore, 80, { fill: mix('#23466e', C.waterDeep, day) });
  g.path([[shore - 26, base], [shore, base + 18], [shore, base + 12], [shore - 17, base + 5]], { fill: mix('#7d6a48', '#d9b878', day), closed: true });
  tree(g, 30, base + 1, 62);
  // Boat
  g.path([[268, base + 8], [316, base + 8], [308, base + 20], [276, base + 20]], { fill: C.red, color: C.ink, width: 1.2, closed: true });
  g.line(292, base + 8, 292, base - 30, { color: ink, width: 2 });
  const u = breeze(s);
  const puff = clamp(u * 2, -18, 18);
  g.path([[292, base - 28], [292 + puff, base - 14], [292, base]], { fill: C.paper, color: C.ink, width: 1.2, closed: true });
  if (Math.abs(u) > 0.6) {
    const dir = Math.sign(u);
    const len = clamp(Math.abs(u) * 9, 34, 96);
    g.arrow(shore - (dir * len) / 2, base - 14, dir * len, 0, { color: C.velocity, width: 7 });
    g.text(180, 18, t(u < 0 ? 'sea-breeze' : 'land-breeze'), { size: 16, align: 'center', weight: 'bold', color: ink });
    g.text(180, 40, t(u < 0 ? 'sea-why' : 'land-why'), { size: 12, align: 'center', color: ink });
  } else g.text(180, 18, t('turning'), { size: 14, align: 'center', weight: 'bold', color: ink });
  const tag = (x: number, name: string, T: number, warmer: boolean) => {
    g.text(x, 292, t(name), { size: 13, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.88)' });
    g.text(x, 316, `${t(warmer ? 'warmer' : 'cooler')}${v.numbers ? ` ${fmt(degrees(T), 0)} °C` : ''}`, { size: 12, align: 'center', weight: 'bold', color: warmer ? C.hot : C.cold, bg: 'rgba(255,255,255,.88)' });
  };
  tag(76, 'land', s.land, s.land > SEA);
  tag(236, 'sea', SEA, s.land < SEA);
}


function radiation(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  if (p.space) {
    g.bg(C.night, C.nightLow);
    for (let i = 0; i < 30; i++) g.circle((i * 97) % 360, (i * 59) % 230, 0.8 + (i % 3) * 0.4, { fill: C.paper, alpha: 0.8 });
  }
  const ink = p.space ? C.paper : C.ink;
  sun(g, 44, 40, 20);
  g.rect(0, 262, 360, 78, { fill: p.space ? '#59617a' : C.wood });
  const spots = [{ x: 118, c: 'black' as const }, { x: 262, c: 'white' as const }];
  const power = p.sun / 100;
  for (const { x, c } of spots) {
    const T = s.cloth[c];
    const fill = c === 'black' ? '#23262e' : '#fbfbfb';
    // Rays: they run to the cloth, or stop at the umbrella
    if (p.sun > 0) for (let i = -1; i <= 1; i++) {
      const ex = x + i * 22;
      const ey = 215 + (i ? 4 : 0);
      const sx = 60 + (ex - 60) * 0.06 + i * 5;
      const sy = 52 + i * 3;
      const k = p.shade ? (128 - sy) / (ey - sy) : 1;
      const o = { color: C.ray, width: 1 + power * 2, clock: v.clock, alpha: 0.35 + 0.6 * power };
      g.ray([[sx, sy], [sx + (ex - sx) * k, sy + (ey - sy) * k]], o);
      if (!p.shade && (c === 'white' || i === 0)) {
        const far = c === 'white' ? 48 : 14;
        g.ray([[ex, ey], [ex + far * 0.75, ey - far]], { ...o, alpha: c === 'white' ? 0.75 : 0.35 });
      }
    }
    thermometer(g, x, 248, 118, T, { min: 20, max: 110, every: 20, w: 13, labels: false });
    g.path([[x - 40, 262], [x - 34, 232], [x - 18, 216], [x + 18, 216], [x + 34, 232], [x + 40, 262]], { fill, color: C.ink, width: 1.8, closed: true });
    g.text(x, 246, t(`cloth.${c}`), { size: 12, align: 'center', weight: 'bold', color: c === 'black' ? C.paper : C.ink });
    g.text(x, 282, `${fmt(T, 0)} °C`, { size: 18, align: 'center', weight: 'bold', bg: C.paper });
    if (v.numbers) g.text(x, 304, t('soak', { n: fmt(SOAK[c] * 100, 0) }), { size: 11, align: 'center', color: C.paper });
  }
  if (p.shade) {
    g.line(190, 128, 190, 262, { color: C.ink, width: 4 });
    g.path([[64, 132], [84, 112], [130, 96], [190, 90], [250, 96], [296, 112], [316, 132], [274, 124], [232, 132], [190, 124], [148, 132], [106, 124]], { fill: C.green, color: C.ink, width: 1.8, closed: true });
  }
  g.text(212, 24, t(p.space ? 'no-air' : p.shade || !p.sun ? 'shaded' : 'rays'), { size: 13, align: 'center', weight: 'bold', color: ink, wrap: 250 });
  g.text(180, 328, t('table'), { size: 10, align: 'center', color: C.paper });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'convection') (p.where === 'coast' ? coast : beaker)(g, s, p, v);
  else if (p.view === 'radiation') radiation(g, s, p, v);
  else conduction(g, s, p, v);
}
