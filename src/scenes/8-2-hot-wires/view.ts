import { ROOM } from '../../engines/circuits/heating';
import { charges, halo, pathLength } from '../../engines/circuits/flow';
import { clamp, fmt } from '../../kit/format';
import { C, heat, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bars } from '../../kit/plot';
import { cell } from '../../kit/sprites';
import { meter } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { feel, GLOWS, loopAmps, wireOf, type P, type S, type Wire } from './model';

export const H = 346;
const [L, R, T, B] = [36, 324, 68, 186];
export const FUSE = { x: 276, y: B };
type Pts = [number, number][];

/** Loops of a coil between x0 and x1, ending where they start in height. */
function helix(x0: number, x1: number, turns: number): Pts {
  const pts: Pts = [];
  const n = turns * 20;
  for (let k = 0; k <= n; k++) {
    const a = (k / 20) * 2 * Math.PI;
    pts.push([x0 + ((x1 - x0) * k) / n + 5 * (1 - Math.cos(a)), T - 15 * Math.sin(a)]);
  }
  return pts;
}
const tint = (T0: number) => heat(clamp((T0 - ROOM) / 1000, 0, 1));
/** `heat` gives rgb(); `mix` needs #rrggbb. */
const solid = (rgb: string) => `#${rgb.match(/\d+/g)!.map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;
const pale = (T0: number) => mix(solid(tint(T0)), '#ffffff', 0.5);
const COLD: Record<string, string> = { nichrome: '#767b87', iron: '#55514f', copper: C.copper };
/** Colour of the metal itself, with its own light added once it is hot enough. */
function metal(name: string, T0: number): string {
  const k = clamp((T0 - (GLOWS - 60)) / 700, 0, 1);
  if (k <= 0) return COLD[name];
  return k < 0.5 ? mix('#9c2a12', '#ff4a14', k * 2) : mix('#ff4a14', '#ffc060', k * 2 - 1);
}

function coil(g: Pen, pts: Pts, w: Wire, name: string, p: P): void {
  const x0 = pts[0][0];
  const x1 = pts[pts.length - 1][0];
  const k = clamp((w.T - GLOWS + 40) / 600, 0, 1);
  if (p.colours) g.rect(x0 - 8, T - 25, x1 - x0 + 16, 50, { fill: pale(w.T), r: 12 });
  for (let x = x0 + 10; x < x1; x += 22) halo(g, x, T, 30 + 22 * k, k * 0.75, '255,80,20');
  g.path(pts, { color: C.ink, width: 3.2 + (w.d - 0.2) * 16, alpha: 0.5 });
  g.path(pts, { color: metal(name, w.T), width: 1.9 + (w.d - 0.2) * 16 });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg('#eef3fa', '#fbfdff');
  const cord = wireOf(s, 'cord');
  const words = (w: Wire) => t(`feel.${feel(w.T)}`);
  const state = (w: Wire, x: number) => {
    const o = { size: 12, align: 'center' as const, weight: 'bold' as const, color: w.T >= GLOWS ? C.red : C.ink };
    g.text(x, 104, words(w), o);
    if (v.numbers) g.text(x, 119, `${fmt(w.T, 0)} °C`, o);
  };

  const pair = p.view === 'pair';
  const hot = s.wires.filter((w) => w.id !== 'cord');
  const spans = pair ? [[68, 148], [212, 292]] : [[180 - p.length * 8, 170 + p.length * 8]];
  const coils = spans.map(([a, b]) => helix(a, b, pair ? 5 : Math.round(p.length * 0.7) + 1));
  const cords: Pts[] = pair
    ? [[[L, B], [L, T], coils[0][0]], [coils[0][coils[0].length - 1], coils[1][0]], [coils[1][coils[1].length - 1], [R, T], [R, B], [L, B]]]
    : [[[L, B], [L, T], coils[0][0]], [coils[0][coils[0].length - 1], [R, T], [R, B], [L, B]]];
  if (p.colours) for (const c of cords) g.path(c, { color: pale(cord.T), width: 19 });
  for (const c of cords) {
    g.path(c, { color: '#8a4518', width: 10 });
    g.path(c, { color: C.copper, width: 7.5 });
  }
  coils.forEach((c, k) => coil(g, c, hot[k], pair ? 'nichrome' : p.material, p));

  // One line of charges through everything: the same current in cord and coil
  const line = [cords[0], coils[0], ...(pair ? [cords[1], coils[1], cords[2]] : [cords[1]])].flat();
  const gap = pathLength(line) / Math.round(pathLength(line) / 17);
  let done = 0;
  for (const part of [cords[0], coils[0], ...(pair ? [cords[1], coils[1], cords[2]] : [cords[1]])]) {
    charges(g, part, s.moved - done, { gap, r: coils.includes(part) ? 1.7 : 2.7 });
    done += pathLength(part);
  }

  for (let k = 0; k < p.cells; k++) g.at(62 + k * 30, B, () => cell(g, 0, 0, 32), 0, -1, 1);
  const i = loopAmps(s);
  for (const x of [L, R]) meter(g, x, 126, 16, i / 4, 'A', v.numbers ? `${fmt(i, 2)} A` : undefined);

  // Names and how hot each part is
  if (pair) {
    hot.forEach((w, k) => {
      const x = (spans[k][0] + spans[k][1]) / 2 + 5;
      g.text(x, 26, `${t(`wire.${w.id}`)}: ${fmt(w.d, 2)} mm`, { size: 12, align: 'center', weight: 'bold' });
      state(w, x);
    });
  } else {
    g.text(180, 26, t(`coil.${p.material}`), { size: 12, align: 'center', weight: 'bold' });
    state(hot[0], 180);
  }
  g.text(60, 164, `${t('cord')}: ${words(cord)}${v.numbers ? `, ${fmt(cord.T, 0)} °C` : ''}`, { size: 11 });
  if (p.colours) {
    for (let k = 0; k < 30; k++) g.rect(130 + k * 3.4, 135, 3.8, 8, { fill: heat(k / 29) });
    g.text(126, 139, v.numbers ? '25 °C' : t('scale.cold'), { size: 10, align: 'right', color: C.soft });
    g.text(236, 139, v.numbers ? '1000 °C' : t('scale.hot'), { size: 10, color: C.soft });
  }

  if (p.fuse && !pair) {
    g.rect(FUSE.x - 23, B - 11, 46, 22, { fill: '#fbfaf5', color: C.ink, width: 1.6, r: 5 });
    for (const d of [-1, 1]) g.rect(FUSE.x + d * 19 - 3, B - 6, 6, 12, { fill: C.metalDark });
    if (s.blown) {
      g.line(FUSE.x - 16, B, FUSE.x - 8, B + 2, { color: C.metalDark, width: 2 });
      g.line(FUSE.x + 16, B, FUSE.x + 8, B + 2, { color: C.metalDark, width: 2 });
      g.circle(FUSE.x - 7, B + 3, 2.4, { fill: C.metalDark });
      g.circle(FUSE.x + 7, B + 3, 2.4, { fill: C.metalDark });
    } else g.line(FUSE.x - 16, B, FUSE.x + 16, B, { color: mix('#6b7384', C.red, (s.fuseT - ROOM) / 175), width: 2.2 });
    g.text(308, 164, t(s.blown ? 'fuse.tap' : 'fuse.ok'), { size: 11, align: 'right', weight: 'bold', color: s.blown ? C.red : C.ink });
  }

  // Four quantities, side by side for the two parts
  g.rect(0, 208, 360, H - 208, { fill: C.paper });
  g.line(0, 208, 360, 208, { color: C.line, width: 1 });
  const rows = pair ? hot : [cord, hot[0]];
  const charts: [string, (w: Wire) => number, number, string, string, number][] = [
    ['current', (w) => s.amps[w.id], 4, C.current, 'A', 1],
    ['resistance', (w) => w.R, 3.4, C.metalDark, 'Ω', 2],
    ['heat', (w) => s.amps[w.id] ** 2 * w.R, 9, C.thermal, 'W', 1],
    ['temperature', (w) => w.T - ROOM, 1150, C.purple, '°C', 0],
  ];
  charts.forEach(([key, get, max, color, unit, d], c) => {
    const x = 4 + c * 89;
    g.text(x + 42, 220, t(`chart.${key}`), { size: 10, align: 'center', weight: 'bold' });
    bars(
      g,
      { x, y: 230, w: 84, h: 112 },
      rows.map((w) => ({ label: t(`bar.${w.id}`), value: get(w), color, hatch: w.id === 'cord' || w.id === 'one' ? 'rgba(255,255,255,.4)' : undefined, text: v.numbers ? `${fmt(key === 'temperature' ? w.T : get(w), d)} ${unit}` : undefined })),
      max * 1.15,
      { size: 11 },
    );
  });
}
