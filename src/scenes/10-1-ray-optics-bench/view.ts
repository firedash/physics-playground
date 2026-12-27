import { aim, arrowThing, blurred, cm, drawAxis, drawElement, drawRay, drawScreen, RAY, signArrow } from '../../engines/rays/bench';
import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import type { ViewInfo } from '../../kit/types';
import { bench, blocked, onScreen, reading, type P, type S } from './model';

export const H = 336;
const FLOOR = 164;
const LOW = 214;

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  const b = bench(p);
  const r = reading(p);
  const secret = p.el === 'mystery';
  g.bg(C.day, C.paper);
  g.rect(0, FLOOR, g.w, H - FLOOR, { fill: C.paper });

  const many = p.many || p.card !== 'none';
  const ix = b.x + (r.mirror ? -1 : 1) * r.w * b.k;
  const tip = b.y - r.m * b.h * b.k;
  const inside = Number.isFinite(r.v) && ix > 6 && ix < g.w - 6 && tip > 2 && tip < FLOOR;

  g.clip(0, 0, g.w, FLOOR, () => {
    drawAxis(g, b, { marks: !secret, w: g.w });
    if (many) for (let i = -4; i <= 4; i++) drawRay(g, b, (i / 4) * 21, { color: C.ray, clock, width: 1.2, stop: blocked(p, i), alpha: 0.85 });
    drawElement(g, b);
    if (!many) {
      drawRay(g, b, aim(b, 'parallel'), { color: RAY.parallel, clock, tag: '1' });
      drawRay(g, b, aim(b, 'centre'), { color: RAY.centre, clock, tag: '2' });
      if (p.third) drawRay(g, b, aim(b, 'focus'), { color: RAY.focus, clock, tag: '3' });
    }
    if (p.card !== 'none') g.rect(b.x - 25, p.card === 'top' ? b.y - 66 : b.y, 8, 66, { fill: C.wood, hatch: C.woodDark, r: 1 });
    if (p.screen) drawScreen(g, b.x + (r.mirror ? -1 : 1) * p.sx * b.k, b.y, 56);
    if (Number.isFinite(r.v)) g.fade(p.card === 'none' ? 1 : 0.55, () => arrowThing(g, ix, b.y, r.m * b.h * b.k, C.red, r.real));
    arrowThing(g, b.x - b.d * b.k, b.y, b.h * b.k, C.green);
  });

  // Names of the two arrows
  const ox = b.x - b.d * b.k;
  g.text(clamp(ox, 22, 330), b.y + 24, t('object'), { size: 11, align: 'center', color: C.green, weight: 'bold', bg: 'rgba(255,255,255,.8)' });
  if (inside) {
    const near = Math.abs(ix - ox) < 60 && r.m > 0;
    g.text(clamp(ix, 22, 336), r.m > 0 ? (near ? b.y + 38 : b.y + 24) : Math.max(12, b.y - 12), t('image'), { size: 11, align: 'center', color: C.red, weight: 'bold', bg: 'rgba(255,255,255,.8)' });
  } else {
    const right = r.mirror ? !r.real : r.real;
    g.text(right ? g.w - 6 : 6, 14, Number.isFinite(r.v) ? t(right ? 'off.right' : 'off.left') : t('off.never'), { size: 11, align: right ? 'right' : 'left', color: C.red, weight: 'bold', bg: C.paper });
  }

  // Signed distances from the pole
  if (v.numbers) {
    g.line(b.x, b.y + 62, b.x, LOW - 6, { color: C.faint, width: 1, dash: [3, 3] });
    signArrow(g, b.x, 174, ox, `u = ${cm(r.u)}`, C.green, g.w);
    if (Number.isFinite(r.v)) signArrow(g, b.x, 188, ix, `v = ${cm(r.v)}`, C.red, g.w);
    else g.text(b.x + 8, 188, 'v = ∞', { size: 11, color: C.red, weight: 'bold' });
    if (secret) g.text(b.x + 8, 202, 'f = ?', { size: 11, weight: 'bold' });
    else signArrow(g, b.x, 202, b.x + r.f * b.k, `f = ${cm(r.f)}`, C.ink, g.w);
  }

  // Left panel: what the image is like, or what the screen shows
  g.line(0, LOW, g.w, LOW, { color: C.line, width: 1 });
  if (p.screen) {
    const q = onScreen(p);
    g.text(10, LOW + 13, t('screen.title'), { size: 11, weight: 'bold' });
    g.rect(10, LOW + 23, 146, 78, { fill: '#59667f', r: 3 });
    g.clip(14, LOW + 27, 138, 70, () => {
      g.rect(14, LOW + 27, 138, 70, { fill: q.light === 1 ? '#f4efe0' : '#c3bfb4' });
      g.at(83, LOW + 38, () => blurred(g, q.blur * 2.1, () => arrowThing(g, 0, 0, q.m * 23, C.red), r.real ? 1 : 0.7));
    });
    g.text(83, LOW + 112, t(q.sharp ? (q.light < 1 ? 'screen.dim' : 'screen.sharp') : r.real ? 'screen.blur' : 'screen.none'), { size: 11, align: 'center', weight: 'bold', color: q.sharp ? C.green : C.red });
  } else {
    g.text(10, LOW + 13, t('image.title'), { size: 11, weight: 'bold' });
    const size = Math.abs(r.m);
    const tags = !Number.isFinite(r.m) ? [t('tag.none')] : [
      t(r.real ? 'tag.real' : 'tag.virtual'),
      t(r.m < 0 ? 'tag.inverted' : 'tag.upright'),
      `${t(size > 1.02 ? 'tag.bigger' : size < 0.98 ? 'tag.smaller' : 'tag.same')}${v.numbers ? ` (m = ${fmt(r.m, 2)})` : ''}`,
    ];
    tags.forEach((q, i) => {
      g.rect(10, LOW + 24 + i * 30, 150, 25, { fill: C.wash, color: i === 0 ? C.red : C.line, width: 1.3, r: 6 });
      if (i === 0) g.line(20, LOW + 29, 20, LOW + 44, { color: C.red, width: 3, dash: r.real ? undefined : [4, 3] });
      g.text(i === 0 ? 29 : 18, LOW + 37 + i * 30, q, { size: 11.5, weight: 'bold' });
    });
  }

  // Right panel: the table of readings
  const x0 = 178;
  const col = [x0 + 30, x0 + 92, x0 + 150];
  g.text(x0, LOW + 13, t('table'), { size: 11, weight: 'bold' });
  ['u (cm)', 'v (cm)', 'f (cm)'].forEach((q, i) => g.text(col[i], LOW + 31, q, { size: 11, align: 'center', color: C.soft, weight: 'bold' }));
  g.line(x0, LOW + 40, 352, LOW + 40, { color: C.faint, width: 1 });
  const rows = s.log.slice(-4);
  if (!rows.length) g.text(col[1], LOW + 76, t('table.empty'), { size: 11, align: 'center', color: C.soft, wrap: 150 });
  for (let i = 0; i < 4; i++) {
    const y = LOW + 51 + i * 18;
    const q = rows[i];
    if (q) {
      g.text(col[0], y, fmt(q.u, 1), { size: 12, align: 'center' });
      g.text(col[1], y, fmt(q.v, 1), { size: 12, align: 'center' });
      g.text(col[2], y, secret ? '?' : fmt(1 / (1 / q.v + (r.mirror ? 1 : -1) / q.u), 1), { size: 12, align: 'center', weight: 'bold' });
    }
  }
}
