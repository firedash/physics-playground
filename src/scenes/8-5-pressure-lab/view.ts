import { depthPressure, jetSpeed } from '../../engines/fluids-heat/pressure';
import { clamp, fmt, TAU } from '../../kit/format';
import { C, heat, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { cloud, sun, tree } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { area, CUP, dent, EDGE, EYE, FACES, GRID, hold, HOLES, landing, lift, lowBy, press, TABLE, weather, type P, type S } from './model';

export const H = 340;

/** One labelled horizontal bar, with an optional mark for an earlier or needed value. */
function row(g: Pen, y: number, label: string, k: number, color: string, o: { text?: string; mark?: number; hatch?: string } = {}): void {
  g.text(14, y, label, { size: 11, weight: 'bold' });
  g.rect(110, y - 6, 176, 12, { fill: C.line, r: 3 });
  g.rect(110, y - 6, Math.max(2, 176 * clamp(k, 0, 1)), 12, { fill: color, hatch: o.hatch, r: 3 });
  if (o.mark !== undefined) g.line(110 + 176 * clamp(o.mark, 0, 1), y - 10, 110 + 176 * clamp(o.mark, 0, 1), y + 10, { color: C.ink, width: 2.5 });
  if (o.text) g.text(346, y, o.text, { size: 11, align: 'right', weight: 'bold' });
}

// ── Brick on clay ──────────────────────────────────────────────────────────

function tray(g: Pen, cx: number, title: string, face: string, force: number, depth: number, p: P, v: ViewInfo, now: boolean): void {
  const k = 5;
  const top = 186;
  const { w, h, d } = FACES[face];
  const [W, T, D] = [w * k, h * k, d * k * 0.4];
  const y = top + depth * k;
  g.text(cx, 18, title, { size: 13, align: 'center', weight: 'bold' });
  g.path([[cx - 78, top], [cx - 58, top - 20], [cx + 80, top - 20], [cx + 80, top]], { fill: '#cf9468', closed: true });
  g.rect(cx - 78, top, 158, 68, { fill: '#b06a45' });
  const x = cx - W / 2 - D / 2;
  // The dent, then the brick standing in it
  if (depth > 0.05) g.rect(x, top - 1, W, depth * k + 1, { fill: '#7c452a' });
  const fill = '#c4643c';
  g.path([[x, y - T], [x + D, y - T - D], [x + W + D, y - T - D], [x + W, y - T]], { fill: mix(fill, '#ffffff', 0.3), color: '#7c3a20', closed: true, width: 1.2 });
  const side = Math.min(y, top);
  g.path([[x + W, y - T], [x + W + D, y - T - D], [x + W + D, side - D], [x + W, side]], { fill: mix(fill, '#000000', 0.25), color: '#7c3a20', closed: true, width: 1.2 });
  g.rect(x, y - T, W, T, { fill, color: '#7c3a20', width: 1.4 });
  if (p.arrows) {
    // The same force shared over the contact: many short arrows or a few long ones
    const n = Math.max(2, Math.round(w / 3));
    const len = 4 + press(face, force) / 1000;
    for (let i = 0; i < n; i++) g.arrow(x + ((i + 0.5) * W) / n, y + 2, 0, len, { color: C.purple, width: 2, head: 5 });
  }
  const a = 8 + force * 0.5;
  const ay = y - T - D / 2 - a - 3;
  g.arrow(x + (W + D) / 2, ay, 0, a, { color: C.force, width: 6 });
  g.text(x + (W + D) / 2 + 13, ay + 5, v.numbers ? `${force} N` : v.t('force'), { size: 12, weight: 'bold', color: C.force });
  if (now) g.line(cx - 78, top + dent(face, force) * k, cx + 80, top + dent(face, force) * k, { color: C.paper, width: 1, dash: [4, 4], alpha: 0.8 });
}

function brick(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const b = s.before;
  if (b) tray(g, 92, t('before'), b.face, b.force, dent(b.face, b.force), p, v, false);
  else {
    g.text(92, 18, t('before'), { size: 13, align: 'center', weight: 'bold', color: C.soft });
    g.rect(16, 60, 152, 188, { color: C.faint, width: 1.5, dash: [5, 4], r: 8 });
    g.text(92, 150, t('nothing-yet'), { size: 12, align: 'center', color: C.soft, wrap: 124 });
  }
  tray(g, 268, t('now'), p.face, p.force, s.depth, p, v, true);
  const n = (x: string) => (v.numbers ? x : undefined);
  row(g, 268, t('force'), p.force / 80, C.force, { text: n(`${p.force} N`), mark: b ? b.force / 80 : undefined });
  row(g, 294, t('area'), area(p.face) / 200, C.sky, { text: n(`${area(p.face)} cm²`), mark: b ? area(b.face) / 200 : undefined, hatch: 'rgba(255,255,255,.5)' });
  row(g, 320, t('pressure'), press(p.face, p.force) / 16000, C.purple, { text: n(`${fmt(press(p.face, p.force), 0)} Pa`), mark: b ? press(b.face, b.force) / 16000 : undefined });
}

// ── Bottle with three holes ────────────────────────────────────────────────

const K = 3.05; // pixels per cm
const GY = 304;
const BX = 66; // right-hand wall of the bottle
export const CX = (cm: number) => BX + cm * K;
export const cm = (x: number) => (x - BX) / K;

function bottle(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const base = GY - TABLE * K;
  g.rect(0, GY, 360, 36, { fill: C.ground });
  g.rect(0, base, BX, 7, { fill: C.wood, color: C.woodDark, width: 1 });
  g.rect(8, base + 7, 8, TABLE * K - 7, { fill: C.woodDark });
  g.rect(BX - 14, base + 7, 8, TABLE * K - 7, { fill: C.woodDark });
  const bl = 16;
  const top = base - 34 * K;
  const surface = base - s.level * K;
  g.rect(bl, surface, BX - bl, base - surface, { fill: C.waterDeep, alpha: 0.75 });
  g.path([[bl, top], [bl, base], [BX, base], [BX, top]], { color: C.metalDark, width: 3 });
  if (p.tap) {
    g.rect(0, 14, 40, 9, { fill: C.metal, color: C.metalDark, width: 1.2, r: 2 });
    g.rect(32, 14, 9, 17, { fill: C.metal, color: C.metalDark, width: 1.2, r: 2 });
    g.line(36.5, 32, 36.5, surface, { color: C.waterDeep, width: 4, alpha: 0.8 });
  }
  g.line(bl - 10, surface, BX + 12, surface, { color: C.blue, width: 1.5, dash: [4, 3] });
  HOLES.forEach((hole, i) => {
    const h = s.level - hole;
    const y0 = base - hole * K;
    g.circle(BX, y0, 3.2, { fill: C.ink });
    if (h < 0.3) return;
    const v0 = jetSpeed(h / 100) * 100; // cm/s
    const fall = TABLE + hole;
    const pts: [number, number][] = [];
    const T = Math.sqrt((2 * fall) / 980);
    for (let q = 0; q <= 1.0001; q += 0.04) pts.push([BX + v0 * T * q * K, y0 + 490 * (T * q) ** 2 * K]);
    g.path(pts, { color: C.waterDeep, width: 4.5 });
    for (let q = (v.clock * 1.6 + i * 0.3) % 0.25; q < 1; q += 0.25) g.circle(BX + v0 * T * q * K, y0 + 490 * (T * q) ** 2 * K, 2.2, { fill: C.paper });
    if (p.arrows) {
      const len = 6 + depthPressure(h / 100) / 95;
      g.arrow(BX - 4 - len, y0, len, 0, { color: C.purple, width: 4 });
    }
  });
  const x = CX(p.cup);
  const w = (CUP.w / 2) * K;
  g.path([[x - w, GY - CUP.h * K], [x - w * 0.72, GY], [x + w * 0.72, GY], [x + w, GY - CUP.h * K]], { fill: s.caught > 0 ? '#bfe6d6' : C.paper, color: C.ink, width: 2, closed: true });
  g.text(210, 30, t(s.level < HOLES[2] + 0.5 ? 'empty' : p.tap ? 'deep-fast' : 'draining'), { size: 13, align: 'center', weight: 'bold', wrap: 260 });
  g.text(BX + 14, surface - 9, t('surface'), { size: 10, color: C.blue });
  if (s.caught > 0) g.text(x, GY - 26, '✓', { size: 16, align: 'center', weight: 'bold', color: C.green });
}

// ── Wind and cyclones ──────────────────────────────────────────────────────

const W = { x: 10, y: 32, w: 340, h: 176 };
const cellX = (x: number) => W.x + (x / (GRID.nx - 1)) * W.w;
const cellY = (y: number) => W.y + W.h - (y / (GRID.ny - 1)) * W.h;

function gauge(g: Pen, x: number, label: string, k: number, color: string, text?: string): void {
  g.text(x, 268, label, { size: 12, align: 'center', weight: 'bold' });
  g.rect(x - 58, 280, 116, 13, { fill: C.line, r: 4 });
  g.rect(x - 58, 280, 116 * clamp(k, 0.03, 1), 13, { fill: color, r: 4 });
  if (text) g.text(x, 305, text, { size: 11, align: 'center' });
}

function breeze(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  g.rect(W.x, W.y, W.w, W.h, { fill: '#eaf4fc', r: 6 });
  const cw = W.w / 30;
  const ch = W.h / 12;
  g.clip(W.x, W.y, W.w, W.h, () => {
    for (let i = 0; i < 30; i++) for (let j = 0; j < 12; j++) {
      const T = s.flow.temp(i * 2 + 0.5, j * 2 + 0.5);
      if (T > 0.015) g.rect(W.x + i * cw, W.y + W.h - (j + 1) * ch, cw + 0.5, ch + 0.5, { fill: heat(0.5 + T * 0.5), alpha: Math.min(0.75, T * 1.8) });
    }
    for (const q of s.specks) if (q.tail.length > 1) {
      g.path(q.tail.map(([x, y]) => [cellX(x), cellY(y)] as const), { color: C.ink, width: 1.6, alpha: 0.35 });
      g.circle(cellX(q.x), cellY(q.y), 2, { fill: C.ink, alpha: 0.75 });
    }
  }, 6);
  g.rect(W.x, W.y + W.h, W.w * 0.45, 20, { fill: '#d6b06a' });
  g.rect(W.x + W.w * 0.45, W.y + W.h, W.w * 0.55, 20, { fill: C.waterDeep });
  g.text(W.x + W.w * 0.22, W.y + W.h + 10, t('field'), { size: 11, align: 'center', weight: 'bold' });
  g.text(W.x + W.w * 0.73, W.y + W.h + 10, t('lake'), { size: 11, align: 'center', weight: 'bold' });
  sun(g, 34, 14, 9);
  const u = -s.flow.velocity(27, 1.5)[0];
  const low = lowBy(s);
  const on = u > 0.5 && low > 0.05;
  if (on) {
    g.arrow(cellX(40), cellY(2.6), -Math.min(130, 14 * u), 0, { color: C.velocity, width: 6 });
    g.text(cellX(41), cellY(2.6), t('wind'), { size: 13, weight: 'bold', color: C.velocity, bg: 'rgba(255,255,255,.85)' });
    g.text(cellX(24), cellY(20.5), t('rises'), { size: 12, align: 'center', weight: 'bold', color: C.red, bg: 'rgba(255,255,255,.85)' });
  }
  g.text(200, 15, t(on ? 'blows' : 'still-air'), { size: 13, align: 'center', weight: 'bold' });
  g.text(180, 246, t('ground-pressure'), { size: 11, align: 'center', color: C.soft });
  gauge(g, 84, t(low > 0.15 ? 'low' : 'same'), 0.85 - low * 0.13, C.red, v.numbers ? `${fmt(1008 - low, 1)} hPa` : undefined);
  gauge(g, 276, t(low > 0.15 ? 'high' : 'same'), 0.85, C.blue, v.numbers ? '1008.0 hPa' : undefined);
  if (low > 0.15) g.arrow(214, 286, -66, 0, { color: C.velocity, width: 5 });
}

export const MAP = { x: 180, y: 138, k: 0.4 }; // pixels per km

function storm(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  g.rect(0, 0, 360, 276, { fill: '#7fb6d9' });
  g.path([[0, 0], [150, 0], [118, 34], [96, 62], [74, 112], [66, 160], [40, 206], [18, 250], [0, 262]], { fill: '#b9c98f', color: '#7d9158', width: 1.5, closed: true });
  g.text(30, 128, t('land'), { size: 12, align: 'center', color: C.ink });
  const { x, y, k } = MAP;
  // Bands of cloud follow the air: anticlockwise in the northern half of the world, like every cyclone near India
  const strong = p.drop / 70;
  for (let arm = 0; arm < 4; arm++) {
    const pts: [number, number][] = [];
    for (let q = 0; q <= 1; q += 0.05) {
      const r = (EYE * 0.85 + q * (EDGE - EYE)) * k;
      const a = s.turn + (arm * TAU) / 4 - Math.log(r / (EYE * k)) / 0.32;
      pts.push([x + Math.cos(a) * r, y - Math.sin(a) * r]);
    }
    g.path(pts, { color: C.paper, width: 14 + 10 * strong, alpha: 0.28 + 0.2 * strong });
  }
  g.circle(x, y, EYE * k * 1.35, { color: C.paper, width: EYE * k * 0.8, alpha: 0.45 + 0.4 * strong });
  for (const q of s.swirl) {
    const w = weather(q.r, p).wind;
    const px = x + Math.cos(q.a) * q.r * k;
    const py = y - Math.sin(q.a) * q.r * k;
    if (py > 274 || q.r > EDGE) continue;
    const len = 2 + w * 0.1;
    // Direction of motion: round the centre, turned 17° inwards outside the eye wall
    const d = q.a + Math.PI / 2 + (q.r > EYE ? 0.29 : 0);
    g.line(px, py, px - Math.cos(d) * len, py + Math.sin(d) * len, { color: C.ink, width: 1.6, alpha: 0.75 * Math.min(1, q.age * 2, (7 - q.age) * 2) });
  }
  g.text(x, y, t('eye'), { size: 11, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.8)' });
  // Wind meter
  const m = s.meter;
  const here = weather(Math.hypot(m.x, m.y), p);
  const mx = x + m.x * k;
  const my = y - m.y * k;
  g.circle(mx, my, 9, { fill: C.yellow, color: C.ink, width: 2 });
  const a = v.clock * (0.5 + here.wind * 0.08);
  for (let i = 0; i < 3; i++) g.line(mx, my, mx + Math.cos(a + (i * TAU) / 3) * 8, my + Math.sin(a + (i * TAU) / 3) * 8, { width: 2 });
  g.rect(0, 276, 360, 64, { fill: C.paper });
  const name = here.wind < 20 ? 'w.calm' : here.wind < 62 ? 'w.breeze' : here.wind < 118 ? 'w.gale' : 'w.fierce';
  row(g, 294, t('meter.wind'), here.wind / 215, C.velocity, { text: v.numbers ? `${fmt(here.wind, 0)} km/h` : t(name) });
  row(g, 322, t('meter.pressure'), (here.hpa - 930) / 80, C.purple, { text: v.numbers ? `${fmt(here.hpa, 0)} hPa` : undefined });
}

// ── Tin roof ───────────────────────────────────────────────────────────────

function roof(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const dark = clamp((p.wind - 40) / 100, 0, 1);
  g.bg(mix('#dcecfa', '#8795ab', dark), mix('#f4f9fe', '#c3ccd9', dark));
  cloud(g, 70, 34, 70, mix('#ffffff', '#6c788c', dark));
  cloud(g, 280, 26, 90, mix('#ffffff', '#6c788c', dark));
  g.rect(0, 250, 360, 90, { fill: C.grass });
  g.at(330, 250, () => tree(g, 0, 0, 92), clamp(p.wind / 200, 0, 1) * 0.35);
  const x0 = 98;
  const x1 = 246;
  const wall = 176;
  // Streaks of wind: squeezed together and faster over the roof
  const flow = p.wind / 200;
  if (flow > 0.01) for (let i = 0; i < 16; i++) {
    const y = 52 + ((i * 61) % 178);
    const x = ((i * 83 + v.clock * (30 + 420 * flow)) % 460) - 60;
    const over = y < wall ? 1 : 0;
    if (!over && x > x0 - 50 && x < x1 + 6) continue;
    const near = over * Math.exp(-(((x - 172) / 80) ** 2));
    const yy = y - near * (y - 40) * 0.12;
    const len = (14 + 46 * flow) * (1 + near * 0.6);
    g.line(x, yy, x + len, yy, { color: C.paper, width: 2.2, alpha: 0.85 });
  }
  g.rect(x0 + 6, wall, x1 - x0 - 12, 74, { fill: '#e8c79a', color: C.woodDark, width: 1.5 });
  g.rect(x0 + 18, wall + 32, 24, 42, { fill: C.woodDark, r: 1 });
  const r = s.roof;
  const K = 20;
  const rx = (x0 + x1) / 2 + r.x * K;
  const ry = wall - r.y * K;
  if (p.hooks) for (const x of [x0 + 10, x1 - 10]) {
    g.line(x, wall - 2, x, wall + (r.off ? 14 : 24), { color: C.ink, width: 3 });
    g.circle(x, wall + 24, 3, { fill: C.ink });
  }
  if (rx < 460) g.at(rx, ry, () => {
    const w = (x1 - x0) / 2 + 10;
    const zig: [number, number][] = [];
    for (let i = 0; i <= 28; i++) zig.push([-w + (i * w) / 14, i % 2 ? -9 : -4]);
    g.path([...zig, [w, 0], [-w, 0]], { fill: '#8fa1b8', color: C.metalDark, width: 1.6, closed: true });
    for (let i = 0; i < p.bags; i++) g.ellipse(-56 + i * 16, -13, 9, 6, { fill: '#c9ad7a', color: C.woodDark, width: 1.2 });
  }, r.off ? r.a : 0);
  if (p.arrows && !r.off) {
    const down = 44 * (1 - 0.85 * clamp(lift(p) / 12000, 0, 1));
    for (const x of [152, 188, 224]) {
      g.arrow(x, wall + 48, 0, -44, { color: C.blue, width: 5 });
      g.arrow(x, wall - 18 - down, 0, down, { color: C.purple, width: 5 });
    }
    g.text(188, wall + 60, t('inside'), { size: 11, align: 'center', weight: 'bold', color: C.blue, bg: 'rgba(255,255,255,.85)' });
    g.text(188, wall - 30 - down, t('outside'), { size: 11, align: 'center', weight: 'bold', color: C.purple, bg: 'rgba(255,255,255,.85)' });
  }
  g.text(180, 72, t(r.off ? 'gone' : 'holds'), { size: 16, align: 'center', weight: 'bold', color: r.off ? C.red : C.ink, bg: 'rgba(255,255,255,.7)' });
  g.rect(0, 270, 360, 70, { fill: C.paper });
  const max = 23000;
  row(g, 290, t('lift'), lift(p) / max, C.blue, { text: v.numbers ? `${fmt(lift(p) / 1000, 1)} kN` : undefined });
  row(g, 318, t('hold'), hold(p) / max, C.friction, { text: v.numbers ? `${fmt(hold(p) / 1000, 1)} kN` : undefined, hatch: 'rgba(255,255,255,.35)' });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'bottle') bottle(g, s, p, v);
  else if (p.view === 'wind') (p.scale === 'breeze' ? breeze : storm)(g, s, p, v);
  else if (p.view === 'roof') roof(g, s, p, v);
  else brick(g, s, p, v);
}
