import { clamp, fmt } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { magnifier, thermometer } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { bowlTemp, BOWLS, CUPS, dipped, fahrenheit, feels, HIDDEN, inBowl, kelvin, settled, type Hand, type P, type S, type Side, type Word } from './model';

export const H = 340;
const WORD: Record<Word, string> = { cold: C.cold, cool: C.cold, neither: C.ink, warm: C.hot, hot: C.hot, air: C.soft };
/** Water tint: strong blue when cold, pale when lukewarm, rosy when warm. */
const tint = (T: number) => (T < 25 ? mix('#3f93dc', '#a9daf0', clamp((T - 10) / 15, 0, 1)) : mix('#a9daf0', '#f58f76', clamp((T - 25) / 15, 0, 1)));

/** A hand reaching down; (x, y) is the middle of the palm. */
function hand(g: Pen, h: Hand, side: Side): void {
  const skin = h.used < 33 ? mix('#b97b52', '#8f93b8', clamp((33 - h.used) / 30, 0, 1)) : mix('#b97b52', '#d9694a', clamp((h.used - 33) / 12, 0, 1));
  const o = { fill: skin, color: C.woodDark, width: 1.4 };
  const m = side === 'left' ? 1 : -1;
  g.at(h.x, h.y, () => {
    g.rect(-8, -62, 16, 54, { ...o, r: 3 });
    g.rect(-12, -92, 24, 40, { fill: side === 'left' ? C.blue : C.green, color: C.ink, width: 1.4, r: 4 });
    for (const [i, len] of [[-10, 15], [-3.6, 20], [2.8, 19], [9, 14]] as const) g.rect(i * m - 3, 0, 6, len, { ...o, r: 3 });
    g.path([[8 * m, -10], [19 * m, 0], [20 * m, 9], [15 * m, 9], [8 * m, 2]], { ...o, closed: true });
    g.rect(-12, -16, 24, 22, { ...o, r: 7 });
    g.rect(-10.5, -12, 21, 16, { fill: skin, r: 5 });
  });
}

function hands(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  g.rect(0, 278, 360, 62, { fill: C.wood });
  const bowl = (x: number) => [[x - 52, 206], [x - 46, 246], [x - 30, 274], [x + 30, 274], [x + 46, 246], [x + 52, 206]] as const;
  BOWLS.forEach((x) => g.path(bowl(x), { fill: '#eef6fc', closed: true }));
  for (const side of ['left', 'right'] as const) hand(g, s.hands[side], side);
  BOWLS.forEach((x, i) => {
    const T = bowlTemp(p, i);
    g.fade(0.62, () => g.path([[x - 50.6, 216], [x - 46, 246], [x - 30, 274], [x + 30, 274], [x + 46, 246], [x + 50.6, 216]], { fill: tint(T), closed: true }));
    g.line(x - 50, 216, x + 50, 216, { color: C.paper, width: 2, alpha: 0.8 });
    g.path(bowl(x), { color: C.metalDark, width: 3 });
    // Ice in the cold bowl, a curl of steam over the warm one
    if (i === 0) for (const dx of [-34, 26]) g.rect(x + dx, 210, 12, 12, { fill: '#f4fbff', color: C.sky, width: 1.2, r: 3 });
    if (i === 2) for (const dx of [-38, 38]) g.path([[x + dx, 202], [x + dx + 4 * Math.sin(v.clock * 2), 192], [x + dx - 3, 182]], { color: C.soft, width: 2.5, alpha: 0.5 });
    g.text(x, 293, t(`bowl.${i}`), { size: 13, align: 'center', weight: 'bold', color: C.paper });
    if (p.thermo) {
      thermometer(g, x + 42 - i * 42, 268, 96, T, { min: 0, max: 50, every: 10, w: 9 });
      g.text(x, 318, `${fmt(T, 0)} °C`, { size: 16, align: 'center', weight: 'bold', bg: C.paper });
    }
  });
  (['left', 'right'] as const).forEach((side, i) => {
    const h = s.hands[side];
    const w = feels(h, p);
    const x = 8 + i * 176;
    g.rect(x, 6, 168, 42, { fill: C.paper, color: side === 'left' ? C.blue : C.green, width: 2, r: 8 });
    g.text(x + 10, 17, t(`${side}.feels`), { size: 11, color: C.soft });
    g.text(x + 10, 35, t(`w.${w}`), { size: 16, weight: 'bold', color: WORD[w] });
    const b = inBowl(h);
    if (b >= 0) {
      const used = 1 - clamp(Math.abs(bowlTemp(p, b) - h.used) / 24, 0, 1);
      g.text(x + 158, 23, t('used'), { size: 10, align: 'right', color: C.soft });
      g.rect(x + 98, 32, 60, 6, { fill: C.line, r: 3 });
      g.rect(x + 98, 32, 60 * used, 6, { fill: C.purple, r: 3 });
    }
  });
}

/** Zoomed part of a scale, centred on the liquid level. `per` is pixels for one unit. */
function lens(g: Pen, x: number, y: number, r: number, value: number, unit: string, o: { per: number; label: number; min: number; max: number; mark?: number }): void {
  magnifier(g, x, y, r, () => {
    g.rect(x - r, y - r, 2 * r, 2 * r, { fill: C.paper });
    g.rect(x - 46, y - r, 26, 2 * r, { fill: '#eef2f7', color: C.metalDark, width: 1.5 });
    g.rect(x - 39, y, 12, r, { fill: C.red });
    const n = Math.ceil(r / o.per);
    for (let q = Math.floor(value) - n; q <= value + n; q++) {
      if (q < o.min || q > o.max) continue;
      const yy = y - (q - value) * o.per;
      const big = q % o.label === 0;
      const mid = q % 5 === 0;
      g.line(x - 20, yy, x - 20 + (big ? 24 : mid ? 18 : 11), yy, { color: C.ink, width: big || mid ? 2 : 1.2 });
      if (big && Math.abs(yy - y) < r - 8) g.text(x + 9, yy, fmt(q, 0), { size: 15, weight: 'bold' });
    }
    if (o.mark !== undefined) {
      const yy = y - (o.mark - value) * o.per;
      g.line(x - 58, yy, x - 20, yy, { color: C.blue, width: 2, dash: [4, 3] });
      g.path([[x - 58, yy - 5], [x - 50, yy], [x - 58, yy + 5]], { fill: C.blue, closed: true });
    }
  });
  g.text(x - r * 0.86, y - r * 0.86, unit, { size: 14, weight: 'bold', align: 'center', color: C.blue });
}

export const BULB = 296;
export const CUP_X = (i: number) => 186 + i * 36;

function reading(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const [x, top, w, bottom] = [84, 200, 112, 316];
  g.rect(0, bottom, 360, 24, { fill: C.wood });
  g.rect(x - w / 2, top, w, bottom - top, { fill: '#e8f3fb' });
  thermometer(g, x, BULB - s.lift, 160, s.shows, { min: -10, max: 110, every: 10, w: 13 });
  g.fade(0.5, () => g.rect(x - w / 2, top + 4, w, bottom - top - 4, { fill: C.sky }));
  g.path([[x - w / 2, top - 10], [x - w / 2, bottom], [x + w / 2, bottom], [x + w / 2, top - 10]], { color: C.metalDark, width: 3.5 });
  g.text(x - w / 2 + 16, bottom - 16, p.cup.toUpperCase(), { size: 20, weight: 'bold', align: 'center', color: C.ink });
  // Lens on the top of the red column
  const [lx, ly, r] = [262, 100, 80];
  const y0 = BULB - s.lift - 13 * 1.6;
  const tip = y0 - ((s.shows + 10) / 120) * (y0 - (BULB - s.lift - 160) - 13);
  g.line(x + 14, tip, lx - r, ly, { color: C.ink, width: 1, dash: [4, 3] });
  lens(g, lx, ly, r, s.shows, '°C', { per: 13, label: 10, min: -10, max: 110, mark: p.guess });
  const state = !dipped(s) ? 'state.out' : settled(s, p) ? 'state.steady' : 'state.moving';
  g.text(262, 201, t(state), { size: 12, align: 'center', weight: 'bold', wrap: 180, color: state === 'state.steady' ? C.green : C.hot });
  CUPS.forEach((c, i) => {
    const cx = CUP_X(i);
    const on = c === p.cup;
    g.path([[cx - 13, 232], [cx - 11, 262], [cx + 11, 262], [cx + 13, 232]], { fill: s.read[c] ? '#cfeedd' : on ? '#dcecfa' : C.paper, color: on ? C.blue : C.metalDark, width: on ? 3 : 1.6, closed: true });
    g.text(cx, 247, c.toUpperCase(), { size: 13, align: 'center', weight: 'bold' });
    if (s.read[c]) g.text(cx, 275, `✓ ${HIDDEN[c]}`, { size: 11, align: 'center', weight: 'bold', color: C.green });
  });
  if (s.verdict) g.text(256, 299, t(`verdict.${s.verdict}`), { size: 12, align: 'center', weight: 'bold', wrap: 200, color: s.verdict === 'right' ? C.green : C.hot });
}

const SCALES = [
  { id: 'celsius', unit: '°C', of: (c: number) => c, back: (q: number) => q, first: 0, every: 20 },
  { id: 'fahrenheit', unit: '°F', of: fahrenheit, back: (q: number) => (q - 32) / 1.8, first: 20, every: 20 },
  { id: 'kelvin', unit: 'K', of: kelvin, back: (q: number) => q - 273.15, first: 280, every: 20 },
];

function scales(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const [y0, y1] = [296, 44];
  const Y = (c: number) => y0 + ((c + 10) / 120) * (y1 - y0);
  for (const [c, k] of [[0, 'mark.ice'], [37, 'mark.body'], [100, 'mark.boil']] as const) {
    g.line(8, Y(c), 214, Y(c), { color: C.blue, width: 1, dash: [4, 3], alpha: 0.8 });
    g.text(218, Y(c), t(k), { size: 11, color: C.blue, weight: 'bold' });
  }
  SCALES.forEach((q, i) => {
    const x = 26 + i * 70;
    const on = q.id === p.scale;
    g.rect(x - 7, y1 - 14, 14, y0 - y1 + 24, { fill: C.paper, color: on ? C.blue : C.metalDark, width: on ? 2.5 : 1.3, r: 7 });
    g.circle(x, y0 + 14, 11, { fill: C.red, color: on ? C.blue : C.metalDark, width: on ? 2.5 : 1.3 });
    g.rect(x - 3, Y(s.column), 6, y0 + 12 - Y(s.column), { fill: C.red });
    const lo = q.of(-10);
    for (let n = q.first - q.every; n <= q.of(110); n += q.every / 2) {
      if (n < lo) continue;
      const big = (n - q.first) % q.every === 0;
      g.line(x + 7, Y(q.back(n)), x + (big ? 14 : 11), Y(q.back(n)), { color: C.ink, width: 1.2 });
      if (big) g.text(x + 17, Y(q.back(n)), fmt(n, 0), { size: 11, bg: C.day });
    }
    g.text(x + 8, 15, t(`c.scale.${q.id}`), { size: 11, align: 'center', weight: 'bold', color: on ? C.blue : C.ink });
    g.text(x + 8, y0 + 35, v.numbers ? `${fmt(q.of(s.column), q.id === 'kelvin' ? 2 : 1)} ${q.unit}` : q.unit, { size: 13, align: 'center', weight: 'bold' });
  });
  const q = SCALES.find((k) => k.id === p.scale)!;
  lens(g, 292, 130, 54, q.of(s.column), q.unit, { per: 7.5, label: 10, min: Math.ceil(q.of(-10)), max: Math.floor(q.of(110)) });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'read') reading(g, s, p, v);
  else if (p.view === 'scales') scales(g, s, p, v);
  else hands(g, s, p, v);
}
