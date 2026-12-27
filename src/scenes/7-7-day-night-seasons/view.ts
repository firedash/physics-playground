import { altitude, calendar, declination, eclipse, halfDay, mod, MOON_R, skyVector, SUN_R, sunLongitude, UMBRA_R, dayOf, type V3 } from '../../engines/sky/astro';
import { DARK, dust, globe, globeView, halfLit, LIT, PALE, radialGlow, SPACE, sunlight } from '../../engines/sky/art';
import { fmt, rad } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { person, sun } from '../../kit/sprites';
import type { T, ViewInfo } from '../../kit/types';
import { axisOf, CITIES, sunNow, type P, type S } from './model';

export const H = 366;
const SPLIT = 186;
export const DAY_GLOBE = { x: 104, y: 94, r: 70 };
const SEASON_GLOBE = { x: 70, y: 98, r: 50 };
export const TOPV = { x: 150, y: 76, R: 54, r: 9 };
export const SIDE = { x: 150, y: 206, k: 9.5 };

export const dateText = (t: T, day: number) => {
  const c = calendar(day);
  return t('date', { d: c.date, m: t(`m${c.month}`) });
};
/** Local time to the nearest half hour, such as "6:30 am". */
export function timeText(t: T, hour: number): string {
  const q = mod(Math.round(hour * 2) / 2, 24);
  const h = Math.floor(q);
  return t(q < 12 ? 'am' : 'pm', { h: `${h % 12 || 12}${q % 1 ? ':30' : ''}` });
}
const viewOf = (s: S, p: P) => {
  const b = p.view === 'day' ? DAY_GLOBE : SEASON_GLOBE;
  return globeView(b.x, b.y, b.r, axisOf(s, p), sunNow(s, p).noonLon);
};
export const pinAt = (s: S, p: P) => viewOf(s, p).at(CITIES[p.city].lon, CITIES[p.city].lat);

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  if (p.view === 'eclipse') return drawEclipse(g, p, v);
  const t = v.t;
  const n = sunNow(s, p);
  g.bg(SPACE);
  dust(g, 0, 0, g.w, SPLIT, 60);
  const b = p.view === 'day' ? DAY_GLOBE : SEASON_GLOBE;
  if (p.view === 'day') {
    sunlight(g, 360, 206, [34, 64, 94, 124, 154], v.clock);
    g.text(350, 14, t('sunlight'), { size: 11.5, color: C.sun, align: 'right', weight: 'bold' });
    g.text(8, 14, t('night'), { size: 11.5, color: PALE, weight: 'bold' });
    g.text(178, 14, t('day'), { size: 11.5, color: C.paper, weight: 'bold' });
    g.text(352, 176, t(p.look === 'top' ? 'fromTop' : 'fromSide'), { size: 10.5, color: PALE, align: 'right' });
  } else {
    sunlight(g, 182, 132, [68, 88, 108, 128], v.clock);
    drawOrbit(g, s, p, v);
  }
  globe(g, b.x, b.y, b.r, viewOf(s, p), { lat: n.lat, axis: true });
  const [px, py, pz] = pinAt(s, p);
  g.circle(px, py, pz > 0 ? 5 : 3.5, pz > 0 ? { fill: C.red, color: C.paper, width: 1.6 } : { color: C.paper, width: 1.2, alpha: 0.7 });

  // ── On the ground ──
  g.rect(0, SPLIT, g.w, g.h - SPLIT, { fill: C.paper });
  g.line(0, SPLIT, g.w, SPLIT, { color: C.faint, width: 1.5 });
  const name = t(`city.${p.city}`);
  if (p.view === 'day') {
    g.text(8, SPLIT + 14, t('sunOver', { city: name }), { size: 12, weight: 'bold' });
    dome(g, 122, 330, 104, n.lat, n.dec, s.hour, t);
    const alt = altitude(skyVector((s.hour - 12) * 15, n.dec, n.lat));
    g.text(296, 224, timeText(t, s.hour), { size: 21, weight: 'bold', align: 'center' });
    const where = alt < 0 ? 'sun.down' : s.hour < 11 ? 'sun.east' : s.hour > 13 ? 'sun.west' : 'sun.high';
    g.text(296, 243, t(where), { size: 12, align: 'center', wrap: 112, base: 'top' });
    g.text(296, 306, t('turning'), { size: 11, align: 'center', wrap: 112, base: 'top', color: C.soft });
    return;
  }
  g.text(8, SPLIT + 14, t('sunOver', { city: name }), { size: 12, weight: 'bold' });
  dome(g, 96, 334, 80, n.lat, n.dec, s.hour, t, p.tilt);
  const X = 196;
  const W = 158;
  const gauge = (y: number, label: string, k: number, color: string, text: string, hatch?: string) => {
    g.text(X, y, label, { size: 11 });
    if (v.numbers) g.text(X + W, y, text, { size: 10, align: 'right' });
    g.rect(X, y + 8, W, 9, { fill: '#dfe5f0', r: 2 });
    g.rect(X, y + 8, W * k, 9, { fill: color, hatch, r: 2 });
  };
  gauge(200, t('g.day'), n.hours / 24, C.sun, t('hours', { h: fmt(n.hours, 1) }));
  gauge(229, t('g.strength'), n.strength, C.red, `${fmt(n.strength * 100, 0)}%`, 'rgba(255,255,255,.45)');
  gauge(258, t('g.distance'), n.distance / 152.1, C.blue, t('mkm', { d: fmt(n.distance, 0) }));
  if (p.patch) drawPatch(g, n.alt, t);
}

/** Earth's path seen at a slant. The axis leans the same way all year. */
function drawOrbit(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const [cx, cy, rx, ry] = [274, 92, 66, 36];
  const at = (day: number): [number, number] => {
    const l = rad(sunLongitude(day));
    return [cx - rx * Math.sin(l), cy - ry * Math.cos(l)];
  };
  g.text(8, 14, dateText(t, s.day), { size: 14, color: C.paper, weight: 'bold' });
  g.text(8, 31, t(`season.${sunNow(s, p).season}`, { city: t(`city.${p.city}`) }), { size: 11.5, color: C.sun });
  g.text(8, 175, t('closeUp'), { size: 10.5, color: PALE });
  g.text(cx, 14, t('path'), { size: 11.5, color: PALE, align: 'center' });
  g.ellipse(cx, cy, rx, ry, { color: '#7f8db4', width: 1.2 });
  radialGlow(g, cx, cy, 30, 'rgba(255,195,49,.7)');
  g.circle(cx, cy, 9, { fill: C.sun });
  const marks: [number, number, number, number][] = [[2, 20, 0, -23], [5, 21, 25, 0], [8, 23, 0, 22], [11, 21, -25, 0]];
  for (const [m, d, dx, dy] of marks) {
    const [x, y] = at(dayOf(m, d));
    g.circle(x, y, 2, { fill: PALE });
    g.text(x + dx, y + dy, t(`m${m}`).slice(0, 3), { size: 10.5, color: PALE, align: 'center' });
  }
  const [x, y] = at(s.day);
  const e = rad(p.tilt);
  g.line(x - 14 * Math.sin(e), y + 14 * Math.cos(e), x + 14 * Math.sin(e), y - 14 * Math.cos(e), { color: C.yellow, width: 1.8 });
  halfLit(g, x, y, 7, Math.atan2(cy - y, cx - x), '#58a5e6', '#16305c');
  const near = s.day < 14 || s.day > 355 ? 'nearest' : Math.abs(s.day - 186) < 12 ? 'farthest' : '';
  if (near) g.text(cx, 164, t(near), { size: 11.5, color: C.paper, align: 'center', weight: 'bold' });
}

/** The sky as a bowl over the watcher, seen from the south: west on the left, east on the right. */
function dome(g: Pen, cx: number, cy: number, R: number, lat: number, dec: number, hour: number, t: T, tilt?: number): void {
  const e = rad(16);
  const at = (q: V3): [number, number] => [cx + R * q[0], cy - R * (q[1] * Math.sin(e) + q[2] * Math.cos(e))];
  const now = skyVector((hour - 12) * 15, dec, lat);
  const up = now[2] > 0;
  const ry = R * Math.sin(e);
  const fill = up ? '#d3e8fa' : '#25345f';
  g.wedge(cx, cy, R, Math.PI, 2 * Math.PI, { fill });
  g.ellipse(cx, cy, R, ry, { fill: up ? C.grass : '#3d5647', color: C.soft, width: 1 });
  const path = (d: number, color: string, width: number, dash?: number[]) => {
    const h = halfDay(lat, d);
    const pts: [number, number][] = [];
    for (let i = 0; i <= 40; i++) pts.push(at(skyVector(-h + (2 * h * i) / 40, d, lat)));
    g.path(pts, { color, width, dash });
    return pts;
  };
  if (tilt) {
    for (const m of [5, 11]) {
      const pts = path(declination(dayOf(m, 21), tilt), up ? C.soft : C.faint, 1.1, [3, 3]);
      // On the solstice itself the thick line is this path: no second label.
      if (Math.abs(declination(dayOf(m, 21), tilt) - dec) < tilt / 8) continue;
      // A low path passes close to the watcher, so its label goes to the side.
      const q = cy - pts[20][1] < 36 ? pts[6] : pts[20];
      g.text(q[0], q[1] - 8, t(`m${m}`).slice(0, 3), { size: 10, align: 'center', color: up ? C.ink : PALE });
    }
  }
  path(dec, C.orange, 3);
  person(g, cx, cy + 3, 20, { shirt: C.red });
  g.text(cx - R - 3, cy + 1, t('W'), { size: 11, align: 'right', weight: 'bold' });
  g.text(cx + R + 3, cy + 1, t('E'), { size: 11, weight: 'bold' });
  g.text(cx, cy + ry - 6, t('S'), { size: 10.5, align: 'center', weight: 'bold', color: up ? C.ink : C.paper });
  if (up) {
    const [x, y] = at(now);
    sun(g, x, y, 6.5);
  }
}

/** One beam of midday sunlight, always the same width, landing on flat ground. */
function drawPatch(g: Pen, alt: number, t: T): void {
  const y = 351;
  const w = 20;
  const a = rad(Math.max(alt, 6));
  const half = w / Math.sin(a) / 2;
  const cx = 275 - Math.min(30, (half - 10) * 0.6);
  g.clip(196, 279, 158, 87, () => {
    const L = 160;
    const [dx, dy] = [L * Math.cos(a), -L * Math.sin(a)];
    g.path([[cx - half, y], [cx + half, y], [cx + half + dx, y + dy], [cx - half + dx, y + dy]], { fill: C.sun, closed: true, alpha: 0.45 });
    g.rect(196, y, 158, 16, { fill: C.grass });
    g.rect(cx - half, y - 2, 2 * half, 6, { fill: C.sun, color: C.woodDark, width: 1 });
  });
  g.text(200, 290, t('patch'), { size: 11, bg: 'rgba(255,255,255,.8)' });
}

// ── Eclipses ──────────────────────────────────────────────────────────────

export const moonTop = (p: P): [number, number] => [TOPV.x + TOPV.R * Math.cos(rad(p.angle)), TOPV.y - TOPV.R * Math.sin(rad(p.angle))];
export const moonSide = (p: P): [number, number] => [SIDE.x + TOPV.R * Math.cos(rad(p.angle)), SIDE.y - p.lift * SIDE.k];

function drawEclipse(g: Pen, p: P, v: ViewInfo): void {
  const t = v.t;
  const e = eclipse(p.angle, p.lift);
  g.bg(SPACE);
  dust(g, 0, 0, g.w, 272, 70);
  const shadow = (x: number, y: number, r: number, len: number) => g.path([[x, y - r], [x - len, y], [x, y + r]], { fill: '#000000', hatch: 'rgba(255,255,255,.35)', closed: true, color: PALE, width: 0.6 });
  const scene = (y: number, moon: [number, number], ring: boolean) => {
    radialGlow(g, 366, y, 70, 'rgba(255,195,49,.6)');
    g.circle(372, y, 34, { fill: C.sun });
    g.ray([[334, y], [TOPV.x + 70, y]], { color: C.sun, width: 1, clock: v.clock, alpha: 0.7 });
    g.line(TOPV.x + 70, y, 20, y, { color: '#6f7fa8', width: 1, dash: [2, 4] });
    if (ring) g.circle(TOPV.x, y, TOPV.R, { color: '#6f7fa8', width: 1, dash: [4, 4] });
    shadow(TOPV.x, y, TOPV.r, 118);
    // The Moon's shadow just reaches the Earth when the three are in line.
    if (!e.kind.startsWith('lunar')) shadow(moon[0], moon[1], 4, 50);
    halfLit(g, TOPV.x, y, TOPV.r, 0, '#58a5e6', '#16305c');
    halfLit(g, moon[0], moon[1], 4.5, 0, e.kind.startsWith('lunar') ? '#c0603a' : LIT, DARK);
  };
  g.text(8, 13, t('above'), { size: 11.5, color: C.paper, weight: 'bold' });
  scene(TOPV.y, moonTop(p), true);
  g.line(0, 146, g.w, 146, { color: '#52618c', width: 1 });
  g.text(8, 159, t('side'), { size: 11.5, color: C.paper, weight: 'bold' });
  scene(SIDE.y, moonSide(p), false);
  g.text(TOPV.x, SIDE.y + 18, t('earth'), { size: 10.5, color: PALE, align: 'center' });
  g.text(354, 159, t('sun'), { size: 11, color: C.sun, align: 'right', weight: 'bold' });

  // What people on Earth see
  const y0 = 268;
  const [cx, cy] = [58, 318];
  const K = 92; // pixels per degree
  const total = e.kind === 'solarTotal';
  g.rect(0, y0, g.w, g.h - y0, { fill: C.paper });
  g.clip(8, y0 + 7, 100, 84, () => {
    const day = e.near && Math.abs(e.dx) < 5;
    g.rect(0, y0, 120, 100, { fill: day && !total ? '#9ccdf0' : '#0c1531' });
    if (day) {
      if (total) radialGlow(g, cx, cy, 48, 'rgba(255,255,255,.95)', 0.45);
      g.circle(cx, cy, SUN_R * K, { fill: C.sun });
      g.circle(cx - e.dx * K, cy - e.dy * K, MOON_R * K, { fill: total ? '#05070f' : '#34405f' });
    } else if (!e.near && Math.abs(e.dx) < 5) {
      g.circle(cx, cy, MOON_R * K, { fill: LIT });
      g.clipCircle(cx, cy, MOON_R * K, () => g.circle(cx + e.dx * K, cy + e.dy * K, UMBRA_R * K, { fill: '#a4482a', alpha: 0.88 }));
      g.circle(cx + e.dx * K, cy + e.dy * K, UMBRA_R * K, { color: PALE, width: 1, dash: [3, 3] });
    } else {
      g.text(cx, cy, '?', { size: 30, color: PALE, align: 'center' });
    }
  }, 6);
  const inLine = Math.abs(e.dx) < 5;
  const key = e.kind !== 'none' ? e.kind : !inLine ? 'notInLine' : `${e.near ? 'solar' : 'lunar'}Miss`;
  g.text(120, y0 + 18, t(`e.${key}`), { size: 13, weight: 'bold' });
  g.text(120, y0 + 34, t(`w.${key}`, { side: t(p.lift > 0 ? 'over' : 'under') }), { size: 11.5, wrap: 230, base: 'top', color: C.soft });
}
