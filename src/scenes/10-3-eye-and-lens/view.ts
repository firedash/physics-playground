import { blurred } from '../../engines/rays/bench';
import type { V2 } from '../../engines/rays/optics';
import { clamp, fmt } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { tree } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { FAR, isSharp, need, off, range, type P, type S } from './model';

export const H = 338;
const AXIS = 98;
const LENS = 222;
const RETINA = 324;
const SPEC = 164;
const PUPIL = 21;
const NEAR_X = 122;
const FAR_X = 22;
/** Distance to picture position: each step to the left is so many times farther. */
export const posX = (cm: number) => NEAR_X - (Math.log(clamp(cm, 10, 1000) / 10) / Math.log(100)) * (NEAR_X - FAR_X);
export const invX = (x: number) => 10 * Math.exp(((NEAR_X - x) / (NEAR_X - FAR_X)) * Math.log(100));

const kind = (cm: number) => (cm < 40 ? 'book' : cm < 130 ? 'screen' : cm < 600 ? 'board' : 'tree');

/** What is being looked at, about 1 unit tall, centred on 0, 0. */
function thing(g: Pen, k: string, h: number, t: ViewInfo['t']): void {
  if (k === 'tree') {
    tree(g, 0, h * 0.5, h);
    return;
  }
  if (k === 'board') {
    g.rect(-h * 0.7, -h * 0.42, h * 1.4, h * 0.84, { fill: '#2f5d4c', color: C.wood, width: Math.max(1, h * 0.05) });
    g.text(0, 0, t('board.text'), { size: h * 0.25, align: 'center', color: C.paper, weight: 'bold' });
    return;
  }
  if (k === 'screen') {
    g.rect(-h * 0.66, -h * 0.46, h * 1.32, h * 0.8, { fill: C.ink, r: h * 0.05 });
    g.rect(-h * 0.6, -h * 0.4, h * 1.2, h * 0.68, { fill: '#dcecfa' });
    g.text(0, -h * 0.05, t('screen.text'), { size: h * 0.27, align: 'center', color: C.blue, weight: 'bold' });
    g.path([[-h * 0.8, h * 0.44], [-h * 0.66, h * 0.34], [h * 0.66, h * 0.34], [h * 0.8, h * 0.44]], { fill: C.metal, closed: true });
    return;
  }
  g.rect(-h * 0.72, -h * 0.48, h * 0.71, h * 0.96, { fill: '#fffaf0', color: C.wood, width: 1 });
  g.rect(h * 0.01, -h * 0.48, h * 0.71, h * 0.96, { fill: '#fffaf0', color: C.wood, width: 1 });
  g.text(-h * 0.365, -h * 0.16, t('book.a'), { size: h * 0.32, align: 'center', weight: 'bold' });
  g.text(h * 0.365, -h * 0.16, t('book.b'), { size: h * 0.32, align: 'center', weight: 'bold' });
  for (const x of [-0.6, 0.12]) for (const y of [0.12, 0.24, 0.36]) g.line(x * h, y * h, (x + 0.48) * h, y * h, { color: C.soft, width: h * 0.045 });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  g.bg(C.day, C.dayLow);
  const err = off(s, p);
  const sharp = isSharp(s, p);
  const ox = posX(p.dist);

  // Eyeball
  g.circle(LENS - 10, AXIS, 31, { fill: '#dff1fa', color: C.metalDark, width: 2 }); // cornea
  g.circle(LENS + 40, AXIS, 66, { fill: '#fdf3ee', color: C.metalDark, width: 3 });
  g.path(Array.from({ length: 13 }, (_, i): V2 => { const a = (i / 6 - 1) * 1.05; return [LENS + 40 + Math.cos(a) * 62, AXIS + Math.sin(a) * 62]; }), { color: C.red, width: 4 });

  // Rays from one point of the object. Heights at the eye lens are fixed; slopes follow the vergence.
  const slope = (d: number) => (d >= 0.1 ? PUPIL / (LENS - posX(100 / d)) : d >= 0 ? (PUPIL / (LENS - FAR_X)) * (d / 0.1) : -0.16 * Math.tanh(-d / 3));
  const into = slope(need(p) - p.spec);
  const atSpec = PUPIL - into * (LENS - SPEC);
  const back = LENS + ((RETINA - LENS) * 10) / Math.max(5.5, 10 + err);
  const distant = p.dist >= 1000;
  for (const e of [-1, 0, 1]) {
    const y1 = AXIS + e * atSpec;
    const y2 = AXIS + e * PUPIL;
    const start: V2 = distant ? [FAR_X - 40, y1] : [ox, AXIS];
    const m = (AXIS - y2) / (back - LENS);
    const end = Math.min(back > RETINA ? back : RETINA, 356);
    g.ray([start, [SPEC, y1], [LENS, y2], [RETINA, y2 + m * (RETINA - LENS)]], { color: C.ray, width: 1.8, clock });
    if (back > RETINA + 1) g.line(RETINA, y2 + m * (RETINA - LENS), end, y2 + m * (end - LENS), { color: C.ray, width: 1.4, dash: [3, 3] });
    // Where the spectacles make the light seem to start
    const app = need(p) - p.spec;
    if (p.spec !== 0 && app >= 0.1 && e !== 0) g.line(SPEC, y1, posX(100 / app), AXIS, { color: C.purple, width: 1.2, dash: [4, 4] });
  }
  if (p.spec !== 0 && need(p) - p.spec >= 0.1) {
    const x = posX(100 / (need(p) - p.spec));
    g.circle(x, AXIS, 3.5, { fill: C.purple });
    g.text(clamp(x, 46, 140), AXIS + 46, t('seems'), { size: 10, align: 'center', color: C.purple, weight: 'bold', bg: 'rgba(255,255,255,.85)', wrap: 80 });
    g.line(x, AXIS + 5, clamp(x, 46, 140), AXIS + 34, { color: C.purple, width: 1 });
  }
  // Iris and lens
  for (const e of [-1, 1]) g.line(LENS - 9, AXIS + e * (PUPIL + 3), LENS - 5, AXIS + e * 47, { color: C.blue, width: 5 });
  const fat = 6 + s.acc * 2.1;
  g.ellipse(LENS, AXIS, fat, 28, { fill: C.glass, color: C.blue, width: 1.8, alpha: 0.9 });
  // Spectacle lens
  if (p.spec !== 0) {
    const c = 2 + Math.abs(p.spec) * 1.1;
    const pts: V2[] = [];
    for (let i = -8; i <= 8; i++) pts.push([SPEC + (p.spec > 0 ? 2 + c * (1 - (i / 8) ** 2) : 2 + c * (i / 8) ** 2), AXIS + i * 4]);
    g.path([...pts, ...pts.map(([x, y]) => [2 * SPEC - x, y] as V2).reverse()], { fill: '#e7dcf2', color: C.purple, width: 1.8, closed: true, alpha: 0.92 });
    g.text(SPEC, AXIS - 44, `${p.spec > 0 ? '+' : ''}${fmt(p.spec, 2)} D`, { size: 12, align: 'center', color: C.purple, weight: 'bold', bg: 'rgba(255,255,255,.85)' });
  }
  g.circle(back > 354 ? 354 : back, AXIS, 4.5, { fill: sharp ? C.green : C.red, color: C.paper, width: 1.5 });
  g.at(clamp(ox, 22, 124), AXIS, () => thing(g, kind(p.dist), distant ? 44 : 26, t));
  g.text(clamp(ox, 30, 130), AXIS - 34, p.dist >= FAR ? t('veryfar') : p.dist >= 100 ? `${fmt(p.dist / 100, 1)} m` : `${fmt(p.dist, 0)} cm`, { size: 11, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.8)' });
  g.text(LENS, AXIS + 78, t(p.eye === 'presby' && s.acc > 0.9 ? 'lens.max' : s.acc < 0.15 ? 'lens.thin' : s.acc > 2.4 ? 'lens.fat' : 'lens.mid'), { size: 11, align: 'center', color: C.blue, weight: 'bold' });
  g.text(352, 14, t('retina'), { size: 11, align: 'right', color: C.red, weight: 'bold' });
  g.line(330, 21, RETINA - 3, AXIS - 28, { color: C.red, width: 1 });
  g.text(8, 14, t(sharp ? 'on' : err > 0 ? 'front' : 'behind'), { size: 13, weight: 'bold', color: sharp ? C.green : C.red });

  // What this person sees
  g.rect(0, 190, g.w, H - 190, { fill: C.paper });
  g.text(10, 203, t('sees'), { size: 12, weight: 'bold' });
  g.rect(10, 214, 148, 116, { fill: C.day, color: C.ink, width: 2, r: 8 });
  g.clip(11, 215, 146, 114, () => {
    const k = kind(p.dist);
    if (k === 'tree') g.rect(10, 300, 150, 32, { fill: C.grass });
    else if (k !== 'board') g.rect(10, 314, 150, 20, { fill: mix(C.wood, C.paper, 0.35) });
    g.at(84, 270, () => blurred(g, sharp ? 0 : Math.min(26, Math.abs(err) * 4.6), () => thing(g, k, k === 'tree' ? 86 : 78, t)));
  }, 8);

  // Range of clear sight, and the object on it
  const X = (cm: number) => 178 + (Math.log(clamp(cm, 10, 1000) / 10) / Math.log(100)) * 166;
  g.text(172, 203, t('range'), { size: 12, weight: 'bold' });
  const y = 262;
  g.rect(178, y - 7, 166, 14, { fill: C.wash, color: C.line, width: 1, r: 4 });
  const r = range(p);
  if (r && r[0] < 1000) {
    g.rect(X(r[0]), y - 7, Math.max(3, X(r[1]) - X(r[0])), 14, { fill: C.green, hatch: 'rgba(255,255,255,.35)', r: 3 });
  }
  for (const [cm, s2] of [[10, '10 cm'], [25, '25'], [100, '1 m'], [300, '3 m'], [1000, '∞']] as const) {
    g.line(X(cm), y + 7, X(cm), y + 11, { color: C.soft, width: 1 });
    g.text(X(cm), y + 19, s2, { size: 10, align: 'center', color: C.soft });
  }
  const px = X(p.dist);
  g.path([[px, y - 9], [px - 6, y - 20], [px + 6, y - 20]], { fill: sharp ? C.green : C.red, closed: true });
  g.text(clamp(px, 198, 326), y - 29, t('here'), { size: 10, align: 'center', weight: 'bold' });
  g.text(261, 305, r ? t('range.say', { a: r[0] >= 100 ? `${fmt(r[0] / 100, 1)} m` : `${fmt(r[0], 0)} cm`, b: Number.isFinite(r[1]) ? (r[1] >= 100 ? `${fmt(r[1] / 100, 1)} m` : `${fmt(r[1], 0)} cm`) : t('veryfar') }) : t('range.none'), { size: 11, align: 'center', wrap: 172, weight: 'bold' });
}
