import { DENSITY } from '../../engines/fluids-heat/float';
import { clamp, fmt } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bars } from '../../kit/plot';
import { crate, spring } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { forces, G, hollow as isHollow, hull, MARBLE, sunk, TANKS, thing, type P, type S } from './model';

export const H = 340;
const LIQUID: Record<string, string> = { water: '#a9d3ef', salt: '#8fc9d8', oil: '#f0dd8f' };
const SOLID: Record<string, { fill: string; edge: string; hatch?: string }> = {
  wood: { fill: '#d9a767', edge: C.woodDark, hatch: 'rgba(138,92,44,.35)' },
  ice: { fill: '#e8f6fd', edge: C.sky },
  brick: { fill: '#c4643c', edge: '#7c3a20' },
  steel: { fill: C.metal, edge: C.metalDark, hatch: 'rgba(255,255,255,.4)' },
};

/** Weight down and upward push up, both to the same scale: the weight arrow is always `full` pixels long. */
function forceArrows(g: Pen, x: number, y: number, f: { weight: number; push: number }, full: number, v: ViewInfo): void {
  const up = (full * f.push) / f.weight;
  const n = (q: number) => (v.numbers ? ` ${fmt(q, f.weight < 1 ? 2 : 1)} N` : '');
  g.arrow(x - 7, y, 0, full, { color: C.force, width: 5 });
  g.arrow(x + 7, y, 0, -up, { color: C.blue, width: 5 });
  g.text(x - 16, y + full - 6, `${v.t('weight')}${n(f.weight)}`, { size: 11, align: 'right', weight: 'bold', color: C.force, bg: 'rgba(255,255,255,.85)' });
  if (up > 4) g.text(x + 17, y - up + 6, `${v.t('push')}${n(f.push)}`, { size: 11, weight: 'bold', color: C.blue, bg: 'rgba(255,255,255,.85)' });
}

function tankBox(g: Pen, x: number, floor: number, w: number, top: number, surface: number, liquid: string, inside: () => void): void {
  g.rect(x, top, w, floor - top, { fill: C.paper, alpha: 0.7 });
  inside();
  g.rect(x, surface, w, floor - surface, { fill: LIQUID[liquid], alpha: 0.42 });
  g.line(x, surface, x + w, surface, { color: liquid === 'oil' ? '#b89b2c' : C.waterDeep, width: 2 });
  g.path([[x, top], [x, floor], [x + w, floor], [x + w, top]], { color: C.metalDark, width: 3 });
}

function tank(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const k = 5.9;
  const x = 14;
  const w = TANKS.tank.w * k;
  const floor = 278;
  const cx = x + w / 2 + 6;
  const b = thing(p);
  const bottom = floor - s.body.y * k;
  const surface = floor - s.surface * k;
  tankBox(g, x, floor, w, 72, surface, p.liquid, () => {
    if (p.item === 'egg') g.ellipse(cx, bottom - (b.tall / 2) * k, 2.4 * k * 1.15, (b.tall / 2) * k * 1.05, { fill: '#f3dcc0', color: '#a8794a', width: 1.5 });
    else {
      const side = p.size * k;
      const m = SOLID[p.item];
      g.rect(cx - side / 2, bottom - side, side, side, { fill: m.fill, color: m.edge, hatch: m.hatch, width: 2, r: 2 });
    }
  });
  if (p.arrows) forceArrows(g, cx, bottom - (b.tall / 2) * k, forces(s, p), 46, v);
  g.text(x, 20, t(`c.item.${p.item}`), { size: 15, weight: 'bold' });
  const word = sunk(s) ? 'sinks' : s.t < 1.5 ? 'wait' : 'floats';
  g.text(x + w, 24, t(word), { size: 17, align: 'right', weight: 'bold', color: word === 'sinks' ? C.red : C.blue });
  g.text(x, floor + 50, `${t('in')} ${t(`c.liquid.${p.liquid}`)}`, { size: 11, color: C.soft });
  // How heavy equal amounts are
  g.text(310, 76, t('equal'), { size: 11, align: 'center', weight: 'bold', wrap: 92 });
  const d = DENSITY[p.item];
  const l = DENSITY[p.liquid];
  bars(g, { x: 262, y: 108, w: 94, h: 184 }, [
    { label: t(`c.item.${p.item}`), value: d, color: C.force, text: v.numbers || d > 2 ? (v.numbers ? `${fmt(d, 2)}${d > 2 ? ' ↑' : ''}` : t('off')) : undefined },
    { label: t(`short.${p.liquid}`), value: l, color: C.blue, hatch: 'rgba(255,255,255,.4)', text: v.numbers ? fmt(l, 2) : undefined },
  ], 2);
  if (v.numbers) g.text(310, 304, 'g/cm³', { size: 10, align: 'center', color: C.soft });
}

function row(g: Pen, y: number, value: number, max: number, label: string, color: string, text?: string, hatch?: string): void {
  g.text(24, y, label, { size: 11, weight: 'bold' });
  if (text) g.text(336, y, text, { size: 11, weight: 'bold', align: 'right' });
  g.rect(24, y + 8, 312, 11, { fill: C.line, r: 3 });
  g.rect(24, y + 8, clamp(value / max, 0, 1) * 312, 11, { fill: color, hatch, r: 3 });
}

function clay(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const k = 12;
  const x = 24;
  const w = TANKS.clay.w * k;
  const floor = 226;
  const cx = 180;
  const b = hull(p.shape);
  const base = floor - s.body.y * k;
  const surface = floor - s.surface * k;
  const half = (b.w / 2) * k;
  const top = base - b.h * k;
  const wall = b.wall * k;
  const hollow = isHollow(p.shape);
  const inside = Math.max(half - wall, 0);
  const floorIn = hollow ? base - wall : top;
  tankBox(g, x, floor, w, 46, surface, p.liquid, () => {});
  // The boat keeps the water out, until it comes over the rim
  if (hollow && !s.flooded) g.rect(cx - inside, top, inside * 2, floorIn - top, { fill: '#f7fbff' });
  // Marbles, in rows as wide as the boat
  const d = MARBLE.d * k;
  const per = hollow ? Math.max(1, Math.floor((2 * inside + 1) / d)) : 2;
  for (let i = 0; i < p.marbles; i++) {
    const rowOf = Math.floor(i / per);
    const n = Math.min(per, p.marbles - rowOf * per);
    const mx = cx + ((i % per) - (n - 1) / 2) * d;
    const my = floorIn - d / 2 - rowOf * d * 0.86;
    g.circle(mx, my, d / 2 - 0.5, { fill: '#79b99b', color: '#2b6b4e', width: 1.5 });
    g.arc(mx, my, d / 4, 3.6, 5, { color: C.paper, width: 2 });
  }
  g.path(hollow
    ? [[cx - half, top], [cx - half + wall * 0.4, base - 2], [cx - half + wall, base], [cx + half - wall, base], [cx + half - wall * 0.4, base - 2], [cx + half, top], [cx + inside, top], [cx + inside, floorIn], [cx - inside, floorIn], [cx - inside, top]]
    : [[cx - half, top], [cx - half, base], [cx + half, base], [cx + half, top]], { fill: '#b06a45', color: '#6e3b22', width: 1.8, closed: true });
  if (p.arrows) forceArrows(g, cx, base - (b.h * k) / 2, forces(s, p), 44, v);
  const word = s.flooded && hollow ? 'flooded' : s.flooded || sunk(s) ? 'sinks' : s.t < 1 ? 'wait' : 'floats';
  g.text(24, 22, t(p.marbles ? 'carrying' : 'boat', { n: p.marbles }), { size: 13, weight: 'bold' });
  g.text(336, 22, t(word), { size: 16, align: 'right', weight: 'bold', color: word === 'floats' || word === 'wait' ? C.blue : C.red });
  const m = thing(p).mass;
  const most = b.volume * DENSITY[p.liquid];
  const max = 620;
  row(g, 264, m, max, t('row.weight'), C.force, v.numbers ? `${fmt(m, 0)} g` : undefined);
  row(g, 302, most, max, t('row.most'), C.blue, v.numbers ? `${fmt(most, 0)} g` : undefined, 'rgba(255,255,255,.4)');
}

const LAND: Record<string, [string, string, string]> = {
  earth: ['#cfe6fa', '#eef7fe', '#8fb573'],
  moon: ['#0f1a36', '#24355f', '#b9bcc4'],
  mars: ['#e8b48c', '#f6dcc4', '#b8643c'],
  jupiter: ['#d9b48a', '#f3e2c8', '#c98f5a'],
};

function worlds(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const [sky, low, land] = LAND[p.world];
  g.bg(sky, low);
  const night = p.world === 'moon';
  const ink = night ? C.paper : C.ink;
  if (night) for (let i = 0; i < 26; i++) g.circle((i * 97) % 360, (i * 53) % 190, 1 + (i % 3) * 0.4, { fill: C.paper, alpha: 0.8 });
  if (p.world === 'jupiter') for (const [y, h] of [[70, 16], [120, 24], [176, 12]]) g.rect(0, y, 360, h, { fill: mix('#d9b48a', '#a86f3e', 0.35), alpha: 0.5 });
  else g.rect(0, 286, 360, 54, { fill: land });
  g.text(180, 18, t(`c.world.${p.world}`), { size: 16, align: 'center', weight: 'bold', color: ink });

  // Spring balance: the pointer goes down one scale for every world
  const x = 84;
  const top = 44;
  const N = 1.06; // pixels per newton
  const y = top + 14 + s.pull * N;
  g.line(30, 34, 138, 34, { color: C.woodDark, width: 7 });
  g.line(x, 34, x, top, { color: C.metalDark, width: 3 });
    g.rect(x - 24, top, 58, 150, { fill: C.paper, color: C.metalDark, width: 2, r: 5, alpha: 0.88 });
  spring(g, x - 9, top + 3, x - 9, y, 7, 5);
  for (let n = 0; n <= 120; n += 10) {
    g.line(x + 3, top + 14 + n * N, x + (n % 40 ? 8 : 12), top + 14 + n * N, { width: 1, color: C.soft });
    if (n % 40 === 0) g.text(x + 31, top + 14 + n * N, String(n), { size: 10, align: 'right', color: C.ink });
  }
  g.path([[x + 4, y], [x - 6, y - 4], [x - 6, y + 4]], { fill: C.red, closed: true });
  g.line(x - 9, y, x - 9, y + 4, { color: C.metalDark, width: 2 });
  const hang = top + 150 + 12 + s.pull * 0.16;
  g.line(x, top + 150, x, hang, { color: C.metalDark, width: 2.5 });
  const side = 22 + p.mass * 4;
  crate(g, x, hang + side, side);
  const ey = top + 14 + p.mass * G.earth * N;
  if (p.world !== 'earth') {
    g.line(x - 24, ey, x + 34, ey, { color: C.blue, width: 1.4, dash: [4, 3] });
    g.text(x - 28, ey, t('earth-mark'), { size: 10, align: 'right', color: night ? '#9fd0ff' : C.blue, weight: 'bold' });
  }
  g.text(x, 304, t('spring'), { size: 11, align: 'center', color: C.ink, bg: 'rgba(255,255,255,.85)' });
  g.text(x, 326, `${fmt(s.pull, 1)} N`, { size: 16, align: 'center', weight: 'bold', bg: '#fff' });

  // Beam balance
  const bx = 256;
  const by = 110;
  g.path([[bx - 26, 284], [bx, 262], [bx + 26, 284]], { fill: C.metalDark, closed: true });
  g.line(bx, by, bx, 270, { color: C.metalDark, width: 6 });
  const L = 60;
  const pan = (sign: 1 | -1, draw: (px: number, py: number) => void) => {
    const px = bx + sign * L * Math.cos(s.tilt);
    const py = by - sign * L * Math.sin(s.tilt);
    g.line(px, py, px - 24, py + 104, { color: ink, width: 1.2 });
    g.line(px, py, px + 24, py + 104, { color: ink, width: 1.2 });
    draw(px, py + 104);
    g.path([[px - 27, py + 104], [px - 20, py + 112], [px + 20, py + 112], [px + 27, py + 104]], { fill: C.brass, color: C.woodDark, width: 1.2, closed: true });
  };
  pan(-1, (px, py) => crate(g, px, py, 22 + p.mass * 4));
  pan(1, (px, py) => {
    for (let i = 0; i < p.std; i++) {
      const cx = px + ((i % 3) - (Math.min(3, p.std - Math.floor(i / 3) * 3) - 1) / 2) * 17;
      g.rect(cx - 7, py - 16 - Math.floor(i / 3) * 18, 14, 16, { fill: C.metal, color: C.ink, width: 1.2, r: 2 });
      g.text(cx, py - 8 - Math.floor(i / 3) * 18, '1', { size: 10, align: 'center', weight: 'bold' });
    }
  });
  g.line(bx - L * Math.cos(s.tilt), by + L * Math.sin(s.tilt), bx + L * Math.cos(s.tilt), by - L * Math.sin(s.tilt), { color: ink, width: 5 });
  g.circle(bx, by, 5, { fill: C.brass, color: C.ink, width: 1.2 });
  const level = Math.abs(s.tilt) < 0.02;
  g.text(bx, 304, t('beam'), { size: 11, align: 'center', bg: 'rgba(255,255,255,.85)' });
  g.text(bx, 326, level && p.mass === p.std ? `${p.std} kg` : t(p.mass > p.std ? 'more' : 'less'), { size: p.mass === p.std ? 16 : 12, align: 'center', weight: 'bold', bg: '#fff' });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'worlds') worlds(g, s, p, v);
  else if (p.view === 'clay') clay(g, s, p, v);
  else tank(g, s, p, v);
}
