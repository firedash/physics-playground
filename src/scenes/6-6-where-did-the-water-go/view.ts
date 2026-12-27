import { flame } from '../../engines/fluids-heat/sprites';
import { clamp, fmt, rng } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { plot } from '../../kit/plot';
import { cloud, sun } from '../../kit/sprites';
import { magnifier, thermometer } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { phase, SHIRT, TUMBLER, type P, type S } from './model';

export const H = 340;
const ORANGE = '#f2a03d';
const CLEAR = '#cfe8f8';

/** Streaks of moving air. */
function breeze(g: Pen, wind: number, clock: number, y0: number, y1: number, color: string = C.paper): void {
  if (wind < 0.2) return;
  for (let i = 0; i < 9; i++) {
    const x = ((i * 97 + clock * (20 + wind * 45)) % 440) - 60;
    const y = y0 + ((i * 37) % (y1 - y0));
    g.line(x, y, x + 12 + wind * 5, y, { color, width: 2, alpha: 0.75 });
  }
}

export const clockText = (mins: number) => (mins < 60 ? `${fmt(mins, 0)} min` : `${Math.floor(mins / 60)} h ${String(Math.floor(mins % 60)).padStart(2, '0')} min`);

function shirt(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const grey = clamp((p.hum - 55) / 45, 0, 1) * (1 - p.sun / 130);
  g.bg(mix('#cfe6fa', '#aab6c6', grey), mix('#f4f9fe', '#d9dfe8', grey));
  if (p.sun > 0) g.fade(0.35 + 0.65 * (p.sun / 100), () => sun(g, 40, 40, 9 + p.sun * 0.1));
  if (p.hum > 50) for (const [x, y, w] of [[112, 26, 60], [214, 20, 74]]) g.fade((p.hum - 50) / 50, () => cloud(g, x, y, w, mix('#ffffff', '#8b97a8', grey)));
  breeze(g, p.wind, v.clock, 40, 200);
  // Line and shirt
  g.line(0, 62, 196, 62, { color: C.ink, width: 2 });
  const sway = Math.sin(v.clock * (1 + p.wind * 0.6)) * p.wind * 0.012 - p.wind * 0.03;
  const fill = mix('#ffffff', '#86b8dc', s.wet * 0.85);
  const edge = { color: C.metalDark, width: 1.8 };
  g.at(98, 62, () => {
    if (p.lay === 'spread') {
      g.path([[-26, 0], [26, 0], [66, 26], [54, 52], [36, 42], [36, 124], [-36, 124], [-36, 42], [-54, 52], [-66, 26]], { fill, ...edge, closed: true });
      g.path([[-14, 0], [0, 14], [14, 0]], { ...edge });
      g.line(0, 14, 0, 122, { color: C.metalDark, width: 1 });
      for (const y of [34, 58, 82, 106]) g.circle(4, y, 1.8, { fill: C.metalDark });
      g.rect(-28, 40, 18, 18, { ...edge, width: 1.2 });
    } else {
      g.rect(-24, -4, 48, 66, { fill, ...edge, r: 5 });
      for (const x of [-12, 0, 12]) g.line(x, 0, x, 58, { color: C.metalDark, width: 1, alpha: 0.6 });
      g.rect(-24, -5, 48, 10, { fill: mix('#ffffff', '#6fa6cf', s.wet * 0.85), ...edge, r: 4 });
    }
    // Drips while it is soaking
    if (s.wet > 0.7) for (const x of [-20, 8]) g.circle(x, (p.lay === 'spread' ? 126 : 66) + ((v.clock * 40 + x * 3) % 34), 2.2, { fill: C.waterDeep });
  }, sway);
  for (const x of p.lay === 'spread' ? [78, 118] : [98]) g.rect(x - 2, 55, 4, 12, { fill: C.red, r: 1 });

  // Magnifier on the cloth
  const [mx, my, r] = [272, 128, 72];
  const spot = p.lay === 'spread' ? { x: 131, y: 122 } : { x: 112, y: 96 };
  g.path([[spot.x - 3, spot.y - 4], [mx - 58, my - 42]], { color: C.ink, width: 1, dash: [4, 3] });
  g.path([[spot.x - 3, spot.y + 4], [mx - 58, my + 42]], { color: C.ink, width: 1, dash: [4, 3] });
  g.circle(spot.x, spot.y, 6, { color: C.ink, width: 1.8 });
  magnifier(g, mx, my, r, () => {
    g.rect(mx - r, my - r, 2 * r, 2 * r, { fill: '#eef6fd' });
    const base = my + 30;
    g.rect(mx - r, base, 2 * r, r, { fill: '#f6f1e4' });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) g.ellipse(mx - 68 + i * 17 + (j % 2) * 8, base + 6 + j * 12, 9, 4.6, { fill: '#e5dcc6', color: '#b9ad90', width: 1 });
    // Water still between the threads
    const rand = rng(3);
    const n = Math.round(s.wet * 60);
    for (let i = 0; i < 60; i++) {
      const [a, b] = [rand(), rand()];
      if (i < n) g.circle(mx - 66 + a * 132, base + 2 + b * 40, 2.8, { fill: C.blue });
    }
    for (const q of s.bits) g.circle(mx - r + q.x * 2 * r, base - q.y * (r + 30), 2.8, q.home ? { fill: C.paper, color: C.blue, width: 1.5 } : { fill: C.blue });
  });
  g.text(mx, 212, t('bits'), { size: 11, align: 'center', weight: 'bold' });

  // Water left, time and the two temperatures
  g.rect(0, 232, 360, 108, { fill: C.paper });
  g.text(14, 248, t('left'), { size: 12, weight: 'bold' });
  g.rect(14, 258, 150, 16, { fill: C.line, r: 4 });
  g.rect(14, 258, 150 * s.wet, 16, { fill: C.blue, r: 4 });
  g.text(14, 296, t('time'), { size: 12, weight: 'bold' });
  g.text(14, 319, clockText(s.mins), { size: 22, weight: 'bold', color: s.dry ? C.green : C.ink });
  if (s.dry) g.text(164, 318, `✓ ${t('dry')}`, { size: 14, weight: 'bold', color: C.green, align: 'right' });
  const o = { min: 10, max: 50, every: 10, w: 9 };
  for (const [x, T, name] of [[216, SHIRT.air, 'air'], [298, s.cloth, 'cloth']] as const) {
    thermometer(g, x, 314, 66, T, o);
    g.text(x + 14, 262, t(name), { size: 11, weight: 'bold' });
    g.text(x + 14, 280, `${fmt(T, 0)} °C`, { size: 14, weight: 'bold' });
  }
}

function heating(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const b = s.batch;
  const ph = phase(s, p);
  const [x, y, w] = [34, 176, 116];
  g.rect(x, 92, w, y - 92, { fill: C.glass, alpha: 0.45 });
  const deep = (b.water / 0.3) * 60;
  if (deep > 0.5) {
    g.rect(x + 2, y - deep, w - 4, deep, { fill: C.waterDeep });
    if (ph === 'boiling') for (let i = 0; i < 12; i++) {
      const q = (v.clock * (0.7 + (i % 4) * 0.2) + i * 0.31) % 1;
      g.circle(x + 12 + ((i * 41) % (w - 24)), y - 4 - q * Math.max(0, deep - 6), 2 + q * 3, { color: C.paper, width: 1.4 });
    }
  }
  // Ice floats, with a tenth of it out of the water
  const cube = Math.sqrt(b.ice / 0.3) * 31;
  if (cube > 1) for (let i = 0; i < 3; i++) g.rect(x + 8 + i * 35 + (31 - cube) / 2, deep > 6 ? y - Math.max(deep + cube * 0.1, cube) : y - cube, cube, cube, { fill: '#eaf7ff', color: C.sky, width: 1.8, r: 4 });
  g.path([[x, 88], [x, y], [x + w, y], [x + w, 88]], { color: C.metalDark, width: 3.5 });
  // Vapour itself cannot be seen: bits leaving, then a cloud of tiny drops higher up
  const steam = ph === 'boiling' ? 1 : b.water > 1e-6 && b.T > 30 ? (b.T - 20) / 260 : 0;
  for (let i = 0; i < 16; i++) {
    const q = (v.clock * 0.4 + i / 16) % 1;
    if (i / 16 < steam) g.circle(x + 12 + ((i * 29) % (w - 24)) + Math.sin(q * 6 + i) * 5, y - deep - q * 74, 2.4, { fill: C.blue, alpha: 1 - q });
  }
  thermometer(g, x + w + 26, y + 2, 108, b.T, { min: -20, max: 110, every: 20, w: 11 });
  g.text(x + w + 42, 84, `${fmt(b.T, 0)} °C`, { size: 15, weight: 'bold' });
  // Plate
  g.rect(x - 10, y + 3, w + 20, 7, { fill: C.metalDark, r: 2 });
  if (p.plate > 0) for (const q of [30, 58, 86]) flame(g, x + q, y + 40, 8 + p.plate * 0.2);
  else if (p.plate < 0) for (let i = 0; i < 6; i++) g.rect(x + i * 20, y + 13, 15, 13, { fill: '#eaf7ff', color: C.sky, width: 1.4, r: 3 });
  g.text(92, 24, t(`phase.${ph}`), { size: 17, align: 'center', weight: 'bold' });
  g.text(92, 50, t(ph === 'gone' || !p.plate ? 'neither' : p.plate > 0 ? 'gains' : 'loses'), { size: 12, align: 'center', weight: 'bold', color: ph === 'gone' || !p.plate ? C.soft : p.plate > 0 ? C.hot : C.cold });
  // How much is in each state
  const total = 0.3;
  (['ice', 'water', 'vapour'] as const).forEach((k, i) => {
    const yy = 122 + i * 31;
    g.text(224, yy - 9, t(k), { size: 11, weight: 'bold' });
    g.rect(224, yy, 122, 11, { fill: C.line, r: 3 });
    g.rect(224, yy, (122 * b[k]) / total, 11, { fill: k === 'ice' ? '#a9dcf5' : k === 'water' ? C.blue : C.purple, r: 3, hatch: k === 'vapour' ? 'rgba(255,255,255,.5)' : undefined });
  });
  const last = s.t;
  const from = Math.max(0, last - 60);
  const pl = plot(g, { x: 4, y: 222, w: 350, h: 116 }, { x: [from, from + 64], y: [-20, 120], yTick: 20, xTick: 1000, yLabel: t('graph.y'), xLabel: t('graph.x'), series: [{ pts: s.trace, color: C.red }] });
  for (const [T, k] of [[0, 'melts'], [100, 'boils']] as const) {
    g.line(pl.inner.x, pl.Y(T), pl.inner.x + pl.inner.w, pl.Y(T), { color: C.blue, width: 1, dash: [4, 3] });
    g.text(pl.inner.x + pl.inner.w - 4, pl.Y(T) - 7, t(k), { size: 10, align: 'right', color: C.blue });
  }
  const end = s.trace[s.trace.length - 1];
  if (end) g.circle(pl.X(end[0]), pl.Y(end[1]), 4, { fill: C.red });
}

const DROPS = (() => {
  const r = rng(21);
  return Array.from({ length: 70 }, () => ({ x: r(), y: r(), s: 0.5 + r() * 0.8 }));
})();

function tumbler(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const [x, top, w, h] = [116, 62, 104, 156];
  const taper = 10;
  // Steel tumbler with a window cut in the front, so the coloured drink can be seen
  g.path([[x, top], [x + w, top], [x + w - taper, top + h], [x + taper, top + h]], { fill: '#c3ccd8', color: C.metalDark, width: 2.5, closed: true });
  g.rect(x + 30, top + 16, w - 60, h - 34, { fill: ORANGE, color: C.metalDark, width: 1.5, r: 8 });
  if (p.drink < 8) for (const [a, b] of [[38, 30], [52, 46], [40, 62]]) g.rect(x + a, top + b, 14, 14, { fill: '#fdf0dc', color: '#c98a2f', width: 1, r: 3 });
  g.ellipse(x + w / 2, top, w / 2, 8, { fill: '#aab5c4', color: C.metalDark, width: 2 });
  g.ellipse(x + w / 2, top + 1, w / 2 - 6, 5, { fill: ORANGE });
  // Dew grows with the mass that has settled, runs down and gathers on the pan
  const size = Math.cbrt(s.dew) * 3.4;
  if (size > 0.4) DROPS.forEach((d) => {
    const r = Math.min(5.2, size * d.s);
    const run = r > 4.2 ? ((v.clock * 9 * d.s + d.x * 60) % 60) : 0;
    const yy = top + 14 + d.y * (h - 26) + run;
    if (yy > top + h - 5) return;
    const side = d.x < 0.5 ? d.x * 2 * 0.24 : 0.76 + (d.x - 0.5) * 2 * 0.24;
    const lean = taper * ((yy - top) / h);
    const xx = x + lean + 4 + side * (w - 2 * lean - 8);
    g.ellipse(xx, yy, r * 0.85, r, { fill: CLEAR, color: C.blue, width: 1.1 });
    g.circle(xx - r * 0.25, yy - r * 0.35, r * 0.25, { fill: C.paper });
  });
  // Vapour in the room air; more of it when the air is damp
  const n = Math.round(p.hum * 0.4);
  const settling = s.dew > 0.01 || size > 0;
  DROPS.slice(0, n).forEach((d, i) => {
    const left = i % 2 === 0;
    const q = (v.clock * 0.12 + d.y) % 1;
    const far = left ? 8 + d.x * 88 : 352 - d.x * 88;
    const near = left ? x + 4 : x + w - 4;
    const xx = settling && i % 3 === 0 ? far + (near - far) * q : far + Math.sin(v.clock + i) * 5;
    g.circle(xx, 34 + ((d.y * 190 + i * 23) % 176), 2.2, { fill: C.blue, alpha: 0.65 });
  });
  g.text(52, 18, t('vapour-air'), { size: 11, weight: 'bold', align: 'center' });
  g.text(168, 18, t('drink-at', { n: fmt(p.drink, 0) }), { size: 13, align: 'center', weight: 'bold' });
  // Balance
  g.rect(x - 14, top + h + 2, w + 28, 7, { fill: C.metal, color: C.metalDark, width: 1.2, r: 3 });
  g.path([[x - 24, top + h + 48], [x - 6, top + h + 10], [x + w + 6, top + h + 10], [x + w + 24, top + h + 48]], { fill: '#33415f', closed: true });
  g.rect(x + 12, top + h + 17, w - 24, 24, { fill: '#cfe6b8', r: 3 });
  g.text(x + w / 2, top + h + 29, `${fmt(TUMBLER.start + s.dew, 1)} g`, { size: 15, align: 'center', weight: 'bold' });
  g.text(300, 248, t('started', { n: TUMBLER.start }), { size: 11, align: 'center', color: C.soft, wrap: 88 });
  g.rect(16, 280, 328, 50, { fill: C.paper, color: C.line, width: 1.5, r: 8 });
  g.text(180, 305, t(s.dew > 0.15 ? 'dew.yes' : 'dew.no'), { size: 13, align: 'center', weight: 'bold', wrap: 306 });
}

function pots(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  breeze(g, p.wind, v.clock, 36, 190);
  g.rect(0, 212, 360, 30, { fill: C.wood });
  const [a, b] = [98, 262];
  // Matka: round, with a wet, dark skin
  g.circle(a, 150, 60, { fill: '#b9623a', color: '#7c3a20', width: 2.5 });
  g.rect(a - 24, 76, 48, 18, { fill: '#b9623a', color: '#7c3a20', width: 2.5, r: 5 });
  g.circle(a, 150, 57, { fill: '#8e4526', alpha: 0.35 });
  // Bits of water leaving the skin of the matka
  const rate = clamp((p.air - s.matka + 3) / 14, 0.1, 1);
  for (let i = 0; i < 26; i++) {
    if (i / 26 > rate) continue;
    const ang = (i * 2.4) % (Math.PI * 2);
    const q = (v.clock * 0.35 + i * 0.37) % 1;
    const r = 62 + q * 34;
    const [xx, yy] = [a + Math.cos(ang) * r + q * p.wind * 10, 150 + Math.sin(ang) * r * 0.95 - q * 8];
    if (yy < 208) g.circle(xx, yy, 2.4, { fill: C.blue, alpha: 1 - q * 0.8 });
  }
  g.path([[b - 50, 88], [b - 58, 206], [b + 58, 206], [b + 50, 88]], { fill: '#c3ccd8', color: C.metalDark, width: 2.5, closed: true });
  g.rect(b - 55, 80, 110, 10, { fill: '#aab5c4', color: C.metalDark, width: 2, r: 4 });
  for (const [x, T] of [[a, s.matka], [b, s.steel]] as const) thermometer(g, x, 188, 122, T, { min: 10, max: 45, every: 5, w: 11 });
  g.text(a, 226, t('matka'), { size: 13, align: 'center', weight: 'bold', bg: '#fff' });
  g.text(b, 226, t('steel'), { size: 13, align: 'center', weight: 'bold', bg: '#fff' });
  g.text(a, 264, `${fmt(s.matka, 1)} °C`, { size: 20, align: 'center', weight: 'bold' });
  g.text(b, 264, `${fmt(s.steel, 1)} °C`, { size: 20, align: 'center', weight: 'bold' });
  const d = s.steel - s.matka;
  g.text(180, 292, t('cooler-by', { n: fmt(d, 1) }), { size: 14, align: 'center', weight: 'bold', color: C.cold });
  g.rect(60, 304, 240, 10, { fill: C.line, r: 4 });
  g.rect(60, 304, 240 * clamp(d / 15, 0, 1), 10, { fill: C.cold, r: 4 });
  g.line(60 + 80, 300, 60 + 80, 318, { color: C.red, width: 2.5 });
  g.text(140, 328, '5 °C', { size: 11, align: 'center', color: C.red, weight: 'bold' });
  g.text(180, 18, t('room', { t: fmt(p.air, 0), h: fmt(s.hours, 1) }), { size: 13, align: 'center', weight: 'bold' });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'heat') heating(g, s, p, v);
  else if (p.view === 'tumbler') tumbler(g, s, p, v);
  else if (p.view === 'pots') pots(g, s, p, v);
  else shirt(g, s, p, v);
}
