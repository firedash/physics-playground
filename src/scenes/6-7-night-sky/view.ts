import { altitude, mod } from '../../engines/sky/astro';
import { dust, PALE, radialGlow, SPACE } from '../../engines/sky/art';
import { modelSizeMm, planetAngle, PLANETS } from '../../engines/sky/planets';
import { FIGURES, NAMED, STARS } from '../../engines/sky/stars';
import { clamp, fmt, rad, TAU } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { person, sun } from '../../kit/sprites';
import type { T, ViewInfo } from '../../kit/types';
import { azOf, darkness, FLAGS, look, pointerAt, starAt, sunAt, type P, type S } from './model';

export const H = 360;
const SUN = { x: 180, y: 114 };
const BOOK_R = [20, 31, 42, 54, 69, 84, 96, 107];
const BOOK_SIZE = [2.6, 3.8, 4, 3.2, 7.5, 6.5, 4.8, 4.8];
const SPLIT = 230;

export function clock(t: T, hours: number): string {
  const q = mod(Math.round((18 + hours) * 2) / 2, 24);
  const h = Math.floor(q);
  const m = q % 1 ? ':30' : '';
  if (!m && h % 12 === 0) return t(h ? 'noon' : 'midnight');
  return t(q < 12 ? 'am' : 'pm', { h: `${h % 12 || 12}${m}` });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  if (p.view === 'sky') return drawSky(g, s, p, v);
  const t = v.t;
  g.bg(SPACE);
  dust(g, 0, 0, g.w, SPLIT, 70);
  const R = p.scale ? PLANETS.map((q) => (q.dist / PLANETS[7].dist) * 110) : BOOK_R;
  PLANETS.forEach((q, i) => {
    g.circle(SUN.x, SUN.y, R[i], { color: '#5d6d99', width: p.scale ? 0.7 : 1 });
    const a = -planetAngle(i, s.years);
    const [x, y] = [SUN.x + R[i] * Math.cos(a), SUN.y + R[i] * Math.sin(a)];
    if (p.scale) return void g.circle(x, y, 1.1, { fill: q.color });
    if (q.id === 'saturn') g.ellipse(x, y, 11, 3.6, { color: '#c9b27a', width: 2 }, -0.4);
    g.circle(x, y, BOOK_SIZE[i], { fill: q.color });
    // The number trails behind the planet along its path.
    const out = BOOK_SIZE[i] + (q.id === 'saturn' ? 11 : 6);
    g.text(x - out * Math.sin(a), y + out * Math.cos(a), String(i + 1), { size: 10, align: 'center', weight: 'bold', color: C.paper });
  });
  if (!p.scale) {
    radialGlow(g, SUN.x, SUN.y, 26, 'rgba(255,195,49,.7)');
    g.circle(SUN.x, SUN.y, 9, { fill: C.sun });
    g.text(8, 14, t('book'), { size: 12, color: C.paper, weight: 'bold', wrap: 84, base: 'top' });
    drawRounds(g, s, v);
    return;
  }
  // True distances
  g.circle(SUN.x, SUN.y, 0.8, { fill: C.sun });
  g.text(8, 14, t('true'), { size: 12, color: C.paper, weight: 'bold', wrap: 84, base: 'top' });
  [4, 5, 6, 7].forEach((i) => {
    const a = rad(i === 4 ? 62 : -128);
    g.text(SUN.x + (R[i] + (i === 4 ? 9 : 0)) * Math.cos(a), SUN.y + (R[i] + (i === 4 ? 9 : 0)) * Math.sin(a), t(PLANETS[i].id), { size: 10, align: 'center', color: PALE, bg: SPACE });
  });
  g.line(SUN.x - 4, SUN.y + 5, 104, 190, { color: PALE, width: 0.9 });
  g.text(8, 196, t('inner'), { size: 10.5, color: PALE, wrap: 92 });
  const wx = SUN.x + (s.walk / FLAGS[7]) * 110;
  g.line(SUN.x, SUN.y, wx, SUN.y, { color: C.orange, width: 1.6 });
  g.circle(wx, SUN.y, 3.5, { fill: C.orange, color: C.paper, width: 1 });
  drawWalk(g, s, v);
}

/** How many times each planet has gone round so far. */
function drawRounds(g: Pen, s: S, v: ViewInfo): void {
  const t = v.t;
  g.rect(0, SPLIT, g.w, g.h - SPLIT, { fill: C.paper });
  g.text(8, SPLIT + 14, t('rounds', { n: fmt(Math.floor(s.years + 1e-6), 0) }), { size: 12, weight: 'bold' });
  PLANETS.forEach((q, i) => {
    const x = 19 + (i % 4) * 89;
    const y = SPLIT + 48 + Math.floor(i / 4) * 50;
    const laps = s.years / q.years + 1e-6;
    g.circle(x, y, 12, { fill: C.wash, color: C.line, width: 4 });
    g.arc(x, y, 12, -Math.PI / 2, -Math.PI / 2 - TAU * (laps % 1), { color: mix(q.color, C.ink, 0.15), width: 4, ccw: true });
    g.text(x, y, fmt(Math.floor(laps), 0), { size: 11, align: 'center', weight: 'bold' });
    g.text(x + 17, y - 6, `${i + 1} ${t(q.id)}`, { size: 10.5, weight: 'bold' });
    g.text(x + 17, y + 8, q.years < 1 ? t('days', { n: fmt(q.years * 365.25, 0) }) : q.years === 1 ? t('year') : t('years', { n: fmt(q.years, q.years < 20 ? 1 : 0) }), { size: 10, color: C.soft });
  });
}

/** The walk: 30 pixels to a metre, so the person and the gaps are drawn to one scale. */
function drawWalk(g: Pen, s: S, v: ViewInfo): void {
  const t = v.t;
  const base = 336;
  const X = (m: number) => 180 + (m - s.walk) * 30;
  g.rect(0, SPLIT, g.w, g.h - SPLIT, { fill: C.day });
  g.rect(0, base, g.w, g.h - base, { fill: C.grass });
  g.text(8, SPLIT + 14, t('walked', { n: fmt(s.walk, s.walk < 20 ? 1 : 0) }), { size: 12.5, weight: 'bold' });
  for (let m = Math.floor(s.walk - 7); m <= s.walk + 7; m++) {
    if (m < 0) continue;
    g.line(X(m), base, X(m), base + (m % 5 ? 4 : 8), { color: C.ink, width: 1 });
    if (m % 5 === 0) g.text(X(m), base + 16, `${m} m`, { size: 10, align: 'center' });
  }
  const flag = (m: number, name: string, color: string, tall: number) => {
    g.line(X(m), base, X(m), base - tall, { width: 1.6 });
    g.rect(X(m), base - tall, g.measure(name, 10.5, 'bold') + 8, 15, { fill: color, r: 2 });
    g.text(X(m) + 4, base - tall + 8, name, { size: 10.5, weight: 'bold' });
  };
  if (X(0) > -80) {
    flag(0, t('sun'), C.sun, 60);
    g.circle(X(0), base - 2, 2, { fill: C.red });
  }
  let near = -1;
  PLANETS.forEach((q, i) => {
    if (Math.abs(FLAGS[i] - s.walk) < 9) flag(FLAGS[i], t(q.id), mix(q.color, '#ffffff', 0.35), 42);
    if (Math.abs(FLAGS[i] - s.walk) < 0.8) near = i;
  });
  person(g, 168, base, 45, { shirt: C.orange });
  if (near < 0) {
    const empty = s.walk > 1 && FLAGS.every((d) => Math.abs(d - s.walk) > 6.5);
    if (empty) g.text(180, 272, t('empty'), { size: 13, align: 'center', color: C.soft, weight: 'bold' });
    return;
  }
  // Under the lens: 4 pixels to a millimetre
  const q = PLANETS[near];
  const mm = modelSizeMm(q.size);
  g.circle(326, 262, 27, { fill: C.paper, color: C.ink, width: 2.5 });
  g.line(345, 281, 356, 292, { color: C.woodDark, width: 5 });
  if (q.id === 'saturn') g.ellipse(326, 262, mm * 2 * 1.9, mm * 0.55, { color: '#a98f55', width: 2 });
  g.circle(326, 262, Math.max(0.6, mm * 2), { fill: mix(q.color, C.ink, 0.15) });
  g.text(292, SPLIT + 14, t('lens', { name: t(q.id), mm: mm < 0.95 ? fmt(mm, 1) : fmt(mm, 0) }), { size: 11, align: 'right' });
}

// ── Sky ───────────────────────────────────────────────────────────────────

const K = 3.55; // pixels per degree near the middle
const MID = { x: 180, y: 160 };
const FLOOR = 306;
export const place = (q: [number, number] | null): [number, number] | null => (q ? [MID.x + K * q[0], MID.y - K * q[1]] : null);
const inFrame = (q: [number, number] | null): q is [number, number] => !!q && q[0] > -30 && q[0] < 390 && q[1] > -30 && q[1] < FLOOR + 10;
const WARM = new Set(['betelgeuse', 'antares', 'aldebaran', 'arcturus', 'dubhe', 'kochab']);
export const starXY = (id: string, s: S, p: P) => place(look(p.facing)(starAt(id, s.hours)));

/** Named stars that can be tapped now: above the horizon, in the picture and not crowded. */
export function tappable(s: S, p: P): { id: string; x: number; y: number }[] {
  const out: { id: string; x: number; y: number }[] = [];
  if (!p.dark && darkness(s.hours) < 0.35) return out;
  for (const id of NAMED) {
    const v = starAt(id, s.hours);
    const q = starXY(id, s, p);
    if (altitude(v) < 2 || !q || q[0] < 14 || q[0] > 346 || q[1] < 30 || q[1] > FLOOR - 20) continue;
    if (out.every((o) => Math.hypot(o.x - q[0], o.y - q[1]) > 40)) out.push({ id, x: q[0], y: q[1] });
  }
  return out;
}

function drawSky(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const cam = look(p.facing);
  const night = darkness(s.hours);
  const seen = p.dark ? 1 : night;
  g.bg(mix('#8fc4ee', '#0a1230', seen), mix('#d8ecfb', '#26376a', seen));
  const at = (id: string) => starXY(id, s, p);

  if (seen > 0.02) {
    g.fade(seen, () => {
      if (p.trails) {
        for (const [id, [, , mag]] of Object.entries(STARS)) {
          if (mag > 3) continue;
          let run: [number, number][] = [];
          for (let i = 0; i <= 20; i++) {
            const q = place(cam(starAt(id, s.hours - i * 0.25)));
            if (inFrame(q)) run.push(q);
            else if (run.length) {
              g.path(run, { color: '#a9c1ff', width: 1, alpha: 0.5 });
              run = [];
            }
          }
          g.path(run, { color: '#a9c1ff', width: 1, alpha: 0.5 });
        }
      }
      const boxes: [number, number, number][] = [];
      for (const [name, lines] of p.lines ? Object.entries(FIGURES) : []) {
        const pts = lines.map((l) => l.map(at));
        const flat = pts.flat();
        if (!flat.some(inFrame)) continue;
        for (const l of pts) for (let i = 1; i < l.length; i++) if (l[i] && l[i - 1]) g.line(...l[i - 1]!, ...l[i]!, { color: '#7fa0e8', width: 1.1, alpha: 0.75 });
        // Name under the pattern, if there is room
        const xs = flat.map((q) => q?.[0] ?? 0);
        const x = (Math.min(...xs) + Math.max(...xs)) / 2;
        const ys = flat.map((q) => q?.[1] ?? 0);
        const y = p.pointers && name === 'saptarishi' ? Math.min(...ys) - 14 : Math.max(...ys) + 13;
        const label = t(`fig.${name}`);
        const w = g.measure(label, 10.5) / 2 + 4;
        if (x - w < 6 || x + w > 354 || y < 34 || y > 268 || boxes.some(([bx, by, bw]) => Math.abs(bx - x) < bw + w && Math.abs(by - y) < 15)) continue;
        boxes.push([x, y, w]);
        g.text(x, y, label, { size: 10.5, align: 'center', color: '#a9c1ff' });
      }
      for (const [id, [, , mag]] of Object.entries(STARS)) {
        const q = at(id);
        if (!inFrame(q)) continue;
        const twinkle = 1 + 0.12 * Math.sin(v.clock * 5 + q[0] * 3);
        const r = clamp(2.9 - 0.55 * mag, 0.7, 3.5) * twinkle;
        g.circle(q[0], q[1], r, { fill: WARM.has(id) ? '#ffd2a0' : '#ffffff' });
        if (id === 'krittika') for (const [dx, dy] of [[4, -2], [-3, -3], [2, 4], [-4, 2], [6, 2]]) g.circle(q[0] + dx, q[1] + dy, 0.9, { fill: '#cfe0ff' });
      }
      if (p.pointers) {
        const a = at('merak');
        const line = [0, 1, 2, 3, 4, 5].map((n) => place(cam(pointerAt(n, s.hours))));
        const good = [a, ...line].filter(inFrame);
        if (good.length > 1) {
          g.path(good, { color: C.orange, width: 1.8, dash: [5, 4] });
          line.slice(1).forEach((q, i) => inFrame(q) && g.text(q[0] + 9, q[1], String(i + 1), { size: 10, color: C.orange, weight: 'bold', align: 'center' }));
          for (const q of [a, line[0]]) if (inFrame(q)) g.circle(q[0], q[1], 6, { color: C.orange, width: 1.8 });
        }
      }
    });
  }
  const sq = place(cam(sunAt(s.hours)));
  if (inFrame(sq) && altitude(sunAt(s.hours)) > -3) {
    if (!p.dark) radialGlow(g, sq[0], sq[1], 90, 'rgba(255,240,190,.9)');
    sun(g, sq[0], sq[1], 9);
  }
  if (s.tapped) {
    const q = at(s.tapped);
    if (inFrame(q) && seen > 0.3) g.circle(q[0], q[1], 9, { color: C.yellow, width: 2 });
  }
  // Ground, following the true horizon
  const edge: [number, number][] = [];
  for (let a = -80; a <= 80; a += 8) {
    const q = rad(azOf(p.facing) + a);
    const e = place(cam([Math.sin(q), Math.cos(q), 0]));
    if (e) edge.push(e);
  }
  g.path([[-40, FLOOR + 60], ...edge, [400, FLOOR + 60]], { fill: mix(C.grass, '#0b1226', 0.35 + 0.5 * Math.max(night, p.dark ? 0.6 : 0)), closed: true });
  const side = { north: ['west', 'east'], east: ['north', 'south'], south: ['east', 'west'], west: ['south', 'north'] }[p.facing]!;
  g.text(180, FLOOR - 8, t(`c.facing.${p.facing}`), { size: 12, align: 'center', color: C.paper, weight: 'bold' });
  g.text(6, FLOOR - 8, `← ${t(`c.facing.${side[0]}`)}`, { size: 11, color: C.paper });
  g.text(354, FLOOR - 8, `${t(`c.facing.${side[1]}`)} →`, { size: 11, color: C.paper, align: 'right' });

  g.text(8, 15, clock(t, s.hours), { size: 15, weight: 'bold', color: seen > 0.45 ? C.paper : C.ink });
  if (p.dark && night < 0.9) g.text(352, 15, t('off'), { size: 11, align: 'right', color: C.yellow, weight: 'bold' });
  g.rect(0, FLOOR + 6, g.w, g.h, { fill: C.paper });
  const text = s.tapped ? t(`star.${s.tapped}`) : seen < 0.3 ? t('glare') : t(p.pointers && p.facing === 'north' ? 'follow' : 'tap');
  g.text(10, (FLOOR + 6 + g.h) / 2, text, { size: 12, wrap: 340, weight: s.tapped ? 'bold' : 'normal' });
}
