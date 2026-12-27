import { calendar, LUNAR_YEAR, moonRise, paksha, phaseName, SOLAR_YEAR, SYNODIC, litFraction } from '../../engines/sky/astro';
import { dust, halfLit, LIT, moonDisc, PALE, radialGlow, SPACE, sunlight } from '../../engines/sky/art';
import { fmt, rad } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { person, sun } from '../../kit/sprites';
import type { T, ViewInfo } from '../../kit/types';
import { festivalDays, FIRST_YEAR, HOURS, terrace, type P, type S } from './model';

export const H = 366;
export const EARTH = { x: 226, y: 94, r: 17 };
export const ORBIT = 68;
const SPLIT = 192;
const HORIZON = 336;

export const moonAt = (elong: number): [number, number] => [EARTH.x + ORBIT * Math.cos(rad(elong)), EARTH.y - ORBIT * Math.sin(rad(elong))];
/** "6 pm" style clock text. */
export function clock(t: T, hour: number): string {
  const q = Math.round(hour) % 24;
  return q % 12 === 0 ? t(q ? 'noon' : 'midnight') : t(q < 12 ? 'am' : 'pm', { h: q % 12 });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  if (p.view === 'calendar') drawCalendar(g, p, v);
  else drawMoon(g, s, p, v);
}

function drawMoon(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const m = terrace(s, p);
  const E = m.elong;

  // ── From space ──
  g.bg(SPACE);
  dust(g, 0, 0, g.w, SPLIT, 60);
  sunlight(g, 360, 312, [34, 64, 94, 124, 154], v.clock);
  g.text(354, 14, t('sunlight'), { size: 11, color: C.sun, align: 'right', weight: 'bold' });
  if (p.shadow) {
    g.path([[EARTH.x, EARTH.y - EARTH.r], [EARTH.x - 98, EARTH.y], [EARTH.x, EARTH.y + EARTH.r]], { fill: '#000000', hatch: 'rgba(255,255,255,.28)', closed: true, color: PALE, width: 0.8, dash: [3, 3] });
  }
  g.circle(EARTH.x, EARTH.y, ORBIT, { color: '#6f7fa8', width: 1, dash: [4, 4] });
  const [mx, my] = moonAt(E);
  // Line of sight from the watcher to the Moon
  const you = rad((HOURS[p.time] - 12) * 15);
  const [yx, yy] = [EARTH.x + EARTH.r * Math.cos(you), EARTH.y - EARTH.r * Math.sin(you)];
  if (m.up) g.line(yx, yy, mx, my, { color: C.sky, width: 1.2, dash: [2, 3] });
  halfLit(g, EARTH.x, EARTH.y, EARTH.r, 0, '#58a5e6', '#16305c');
  g.circle(yx, yy, 3.6, { fill: C.red, color: C.paper, width: 1.2 });
  g.text(EARTH.x, EARTH.y + EARTH.r + 9, t('earth'), { size: 10.5, color: PALE, align: 'center' });
  halfLit(g, mx, my, 11, 0);
  // The half of the Moon that faces us
  const toEarth = Math.atan2(EARTH.y - my, EARTH.x - mx);
  g.arc(mx, my, 14, toEarth - Math.PI / 2, toEarth + Math.PI / 2, { color: C.sky, width: 2.6 });

  // ── Close-up ──
  moonDisc(g, 68, 50, 32, E, m.toSun);
  g.circle(68, 50, 34.5, { color: C.sky, width: 2 });
  const name = phaseName(E);
  g.text(68, 100, t(`ph.${name}`), { size: 12, color: C.paper, align: 'center', weight: 'bold' });
  const turning = name === 'new' || name === 'full';
  if (!turning) g.text(68, 117, t(`pk.${paksha(E)}`), { size: 11, color: PALE, align: 'center' });
  g.text(68, turning ? 117 : 132, t(v.numbers ? 'lit' : 'day', { n: s.run > 0 ? Math.floor(s.day) : fmt(s.day, s.day % 1 ? 1 : 0), k: fmt(litFraction(E) * 100, 0) }), { size: 11, color: PALE, align: 'center' });
  if (p.shadow) {
    g.text(8, 180, t(Math.abs(E - 180) < 14 ? 'shadow.near' : 'shadow.away'), { size: 10.5, color: C.paper, weight: 'bold' });
  } else {
    g.arc(14, 180, 5, -Math.PI / 2, Math.PI / 2, { color: C.sky, width: 2.6 });
    g.text(25, 180, t('weSee'), { size: 10.5, color: PALE });
  }

  // ── From the terrace ──
  const hour = HOURS[p.time];
  g.clip(0, SPLIT, g.w, g.h - SPLIT, () => {
    const c = g.ctx;
    const q = c.createLinearGradient(0, SPLIT, 0, HORIZON);
    q.addColorStop(0, '#101c3e');
    q.addColorStop(1, hour === 0 ? '#1d2b55' : '#3b4676');
    c.fillStyle = q;
    c.fillRect(0, SPLIT, g.w, g.h - SPLIT);
    dust(g, 0, SPLIT, g.w, 110, 45, 9);
    if (hour === 19) radialGlow(g, 372, HORIZON + 14, 130, 'rgba(255,150,70,.95)');
    if (hour === 5) radialGlow(g, -12, HORIZON + 14, 130, 'rgba(255,170,90,.95)');
    if (m.up) {
      const x = 180 + ((m.az - 180) / 90) * 158;
      const y = HORIZON - m.alt * 1.42;
      if (E > 20 && E < 340) radialGlow(g, x, y, 44, `rgba(243,239,224,${0.32 * litFraction(E)})`);
      moonDisc(g, x, y, 14, E, m.toSun, '#2c3659');
    }
    // Rooftops
    const roofs: [number, number, number][] = [[0, 40, 6], [40, 26, 10], [66, 52, 7], [118, 30, 17], [214, 42, 10], [256, 24, 24], [280, 44, 12], [324, 36, 18]];
    for (const [x, w, h] of roofs) g.rect(x, HORIZON - h, w, h + 40, { fill: '#0a1027' });
    g.rect(262, HORIZON - 34, 12, 11, { fill: '#0a1027', r: 2 });
    g.rect(0, HORIZON, g.w, 40, { fill: '#0a1027' });
    g.rect(148, HORIZON - 4, 66, 40, { fill: '#26304f' });
    person(g, 170, HORIZON - 3, 25, { shirt: C.orange });
    person(g, 189, HORIZON - 3, 19, { shirt: C.green, hair: true });
  });
  g.line(0, SPLIT, g.w, SPLIT, { color: C.faint, width: 1.5 });
  g.text(8, SPLIT + 13, t('terrace', { time: clock(t, hour) }), { size: 11.5, color: C.paper, weight: 'bold' });
  if (!m.up || E < 6 || E > 354) {
    const dark = E < 6 || E > 354;
    g.text(180, 256, dark ? t('noMoon') : t('below', { time: clock(t, moonRise(E)) }), { size: 12, color: C.paper, align: 'center', wrap: 250, bg: 'rgba(10,16,39,.7)' });
  }
  for (const [x, k] of [[12, 'E'], [180, 'S'], [348, 'W']] as const) g.text(x, 356, t(`dir.${k}`), { size: 11, color: PALE, align: x === 12 ? 'left' : x === 348 ? 'right' : 'center' });
}

// ── Calendar strip ────────────────────────────────────────────────────────

const LEFT = 20;
export const PER_DAY = 320 / SOLAR_YEAR;
export const dayX = (d: number) => LEFT + d * PER_DAY;
export const xDay = (x: number) => (x - LEFT) / PER_DAY;
export const MARK_Y = 126;
const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function drawCalendar(g: Pen, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.wash);
  g.text(LEFT, 14, t('solarYear'), { size: 12, weight: 'bold' });
  let x = LEFT;
  MONTHS.forEach((n, i) => {
    const w = i === 11 ? dayX(SOLAR_YEAR) - x : n * PER_DAY;
    g.rect(x, 25, w, 22, { fill: i % 2 ? '#ffdf8c' : '#ffefc4', color: C.woodDark, width: 0.6 });
    g.text(x + w / 2, 36.5, t(`m${i}`).slice(0, 1), { size: 11, align: 'center' });
    x += w;
  });
  g.text(LEFT, 62, t('lunarYear'), { size: 12, weight: 'bold' });
  for (let i = 0; i < 12; i++) {
    const a = dayX(i * SYNODIC);
    g.rect(a, 73, SYNODIC * PER_DAY, 26, { fill: i % 2 ? '#2a3a68' : '#1a274c' });
    g.circle(a + (SYNODIC * PER_DAY) / 2, 86, 7, { fill: LIT });
    g.text(a + (SYNODIC * PER_DAY) / 2, 86.5, String(i + 1), { size: 9, align: 'center', weight: 'bold' });
  }
  const end = dayX(LUNAR_YEAR);
  g.rect(end, 73, dayX(SOLAR_YEAR) - end, 26, { fill: '#ffd9c7', hatch: C.red, color: C.red, width: 1 });
  // Day marker
  const mx = dayX(p.mark);
  g.line(mx, 22, mx, 50, { color: C.purple, width: 2 });
  g.line(mx, 70, mx, MARK_Y - 10, { color: C.purple, width: 2 });
  g.circle(mx, MARK_Y, 11, { fill: C.purple, color: C.paper, width: 2 });
  g.path([[mx - 6, MARK_Y], [mx - 2, MARK_Y - 4], [mx - 2, MARK_Y + 4]], { fill: C.paper, closed: true });
  g.path([[mx + 6, MARK_Y], [mx + 2, MARK_Y - 4], [mx + 2, MARK_Y + 4]], { fill: C.paper, closed: true });
  g.text(mx > 180 ? mx - 17 : mx + 17, MARK_Y, t('markDay', { n: fmt(p.mark, 0) }), { size: 13, weight: 'bold', color: C.purple, align: mx > 180 ? 'right' : 'left' });

  // The same festival, year after year
  const top = 176;
  const rowH = 26;
  g.line(0, 148, g.w, 148, { color: C.line, width: 1.5 });
  g.text(LEFT, 162, t(`title.${p.festival}`), { size: 12, weight: 'bold' });
  const rows = festivalDays(p.festival, p.years);
  const LX = 48; // year labels need room here
  const X = (d: number) => LX + (d / 365) * (346 - LX);
  let d0 = 0;
  MONTHS.forEach((n, i) => {
    g.rect(X(d0), top, X(d0 + n) - X(d0), rowH * 6, { fill: i % 2 ? '#fff6dc' : C.paper });
    g.text(X(d0 + n / 2), top + rowH * 6 + 9, t(`m${i}`).slice(0, 1), { size: 11, align: 'center', color: C.soft });
    d0 += n;
  });
  for (let k = 0; k < 6; k++) {
    const y = top + rowH * (k + 0.5);
    g.text(8, y, String(FIRST_YEAR + k), { size: 11, color: k < rows.length ? C.ink : C.faint });
    g.line(LX, y + rowH / 2, 346, y + rowH / 2, { color: C.line, width: 0.8 });
  }
  g.line(X(rows[0].day), top, X(rows[0].day), top + rowH * 6, { color: C.soft, width: 1, dash: [3, 3] });
  rows.forEach((r, k) => {
    const y = top + rowH * (k + 0.5);
    const c = calendar(r.day);
    const fx = X(r.day);
    if (k > 0) g.line(X(rows[k - 1].day), y - rowH, fx, y, { color: C.faint, width: 1.2 });
    if (p.festival === 'diwali') {
      g.wedge(fx, y + 1, 7, 0, Math.PI, { fill: C.red });
      g.ellipse(fx, y - 4, 2.6, 5, { fill: C.orange });
    } else {
      g.circle(fx, y, 9.5, { fill: '#1a274c' });
      moonDisc(g, fx, y, 7, 62, 0.5, '#1a274c');
    }
    const left = r.day > 180;
    g.text(fx + (left ? -13 : 13), y, `${t('about', { d: c.date, m: t(`m${c.month}`) })}${r.extra ? ` · ${t('extra')}` : ''}`, { size: 11, align: left ? 'right' : 'left', weight: r.extra ? 'bold' : 'normal', bg: 'rgba(255,255,255,.8)' });
  });
}
