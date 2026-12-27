import { css, VIBGYOR, type V2 } from '../../engines/rays/optics';
import { clamp, deg, fmt, rng } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bars } from '../../kit/plot';
import { person, sun } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { AIR, bands, DROP, drop, dropIndex, fan, FILTER_X, glow, LAYERS, prisms, recombined, SCREEN, sky, starPath, tint, WAVES, type P, type S } from './model';

export const H = 330;
const DARK = '#0d1428';
const label = { size: 11, weight: 'bold', align: 'center' } as const;
/** Colours for things that must be seen on a dark ground. */
const HUE: Record<string, string> = { violet: '#b48cff', indigo: '#8f9bff', blue: '#6fb6ff', green: '#57e07c', yellow: '#ffe14a', orange: '#ffab3d', red: '#ff6a5a' };
/** Strengthens thin colours, as a longer exposure would. White stays white. */
const GAIN = 3.6;

/** Draw with light that adds up: all colours on one spot make white. */
function adding(g: Pen, fn: () => void): void {
  g.ctx.save();
  g.ctx.globalCompositeOperation = 'lighter';
  fn();
  g.ctx.restore();
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(DARK);
  if (p.view === 'prism') glass(g, p, v);
  else if (p.view === 'drop') raindrop(g, p, v);
  else if (p.view === 'sky') air(g, s, p, v);
  else star(g, s, p, v);
}

function glass(g: Pen, p: P, { t }: ViewInfo): void {
  const all = bands(p);
  const gain = p.filter === 'all' ? GAIN : 11; // one colour alone is a small part of the light
  const tris = prisms(p);
  g.rect(SCREEN.x, 6, 6, SCREEN.y - 6, { fill: '#d9dde8' });
  g.rect(8, SCREEN.y, SCREEN.x - 2, 5, { fill: '#d9dde8' });
  for (const tri of tris) g.path(tri, { fill: '#28406a', closed: true, alpha: 0.75 });
  adding(g, () => {
    for (const q of all) {
      const n = Math.min(q.a.length, q.b.length);
      for (let k = 1; k < n; k++) g.path([q.a[k - 1], q.a[k], q.b[k], q.b[k - 1]], { fill: css(tint(q.i, gain)), closed: true });
    }
  });
  tris.forEach((tri) => g.path([...tri, tri[0]], { color: '#bfe3f5', width: 1.8 }));
  g.text(12, 176, t('white'), { size: 11, weight: 'bold', color: C.paper });
  g.line(30, 166, 20, 133, { color: C.faint, width: 1 });
  if (p.filter !== 'all') {
    g.rect(FILTER_X - 3, 60, 6, 88, { fill: HUE[p.filter], color: C.paper, width: 1.2, r: 1 });
    g.text(FILTER_X, 50, t('filter'), { ...label, color: C.paper });
  }
  g.text(338, 16, t('screen'), { ...label, align: 'right', color: C.paper });

  // The light that lands on the screen, magnified
  g.rect(0, SCREEN.y + 12, g.w, H, { fill: '#1a2442' });
  g.text(12, 233, t('strip'), { size: 12, weight: 'bold', color: C.paper });
  const lit = all.filter((q) => q.at);
  const ends = lit.flatMap((q) => q.at!);
  const mid = lit.length ? (Math.min(...ends) + Math.max(...ends)) / 2 : 0;
  const zoom = Math.min(4, 320 / Math.max(1, Math.max(...ends) - Math.min(...ends)));
  const X = (at: number) => 180 + (at - mid) * zoom;
  g.rect(12, 246, 336, 34, { fill: '#05080f', color: C.faint, width: 1 });
  g.clip(12, 246, 336, 34, () => adding(g, () => {
    for (const q of lit) {
      const [a, b] = [X(q.at![0]), X(q.at![1])].sort((m, n) => m - n);
      g.rect(a, 246, b - a, 34, { fill: css(tint(q.i, gain)) });
    }
  }));
  const wide = fan(all);
  if (p.filter !== 'all') g.text(180, 291, t(`c.filter.${p.filter}`), { ...label, color: HUE[p.filter] });
  else if (wide > 3) {
    const last = [999, 999]; // middle of the last label in each row: crowded names are left out
    VIBGYOR.forEach((c, i) => {
      const q = lit.find((z) => Math.abs(WAVES[z.i] - c.nm) <= 5);
      if (!q) return;
      const x = X((q.at![0] + q.at![1]) / 2);
      const name = t(`hue.${c.id}`);
      const half = name.length * 3 + 2;
      if (x < 20 || x > 340 || Math.abs(x - last[i % 2]) < half + 16) return;
      last[i % 2] = x;
      g.text(x, 290 + (i % 2) * 12, name, { size: 10, align: 'center', weight: 'bold', color: HUE[c.id] });
    });
  }
  const say = p.filter !== 'all' ? (p.second === 'none' ? 'say.one' : 'say.still') : recombined(p) ? 'say.white' : p.second === 'over' ? 'say.closer' : wide < 1 ? 'say.edges' : p.second === 'again' ? 'say.more' : 'say.split';
  g.text(180, 318, t(say), { size: 12, weight: 'bold', align: 'center', color: say === 'say.white' ? '#8ff0c2' : C.paper });
}

function raindrop(g: Pen, p: P, v: ViewInfo): void {
  const { t } = v;
  const { x, y, r } = DROP;
  g.bg('#26365f', '#3d5180');
  const floor = 222;
  g.clip(0, 0, g.w, floor, () => {
    g.circle(x, y, r, { fill: '#5b86b8', color: '#cfeaff', width: 2, alpha: 0.75 });
    if (p.many)
      for (let b = 6; b < 100; b += 6) g.path(drop(b, dropIndex(p, 580)).pts, { color: '#fff3c4', width: 0.9, alpha: 0.45 });
    adding(g, () => {
      for (let i = 0; i < WAVES.length; i++) {
        const pts = drop(p.b, dropIndex(p, WAVES[i])).pts;
        g.path(pts, { color: css(tint(i, 4)), width: 3 });
      }
    });
    const ends = ([['red', 655], ['violet', 415]] as const).map(([id, nm]) => ({ id, pts: drop(p.b, dropIndex(p, nm)).pts }));
    for (const { id, pts } of ends) {
      const [, , , a, b] = pts;
      if (!b) continue;
      const k = Math.min((floor - 18 - a[1]) / Math.max(1e-6, b[1] - a[1]), (a[0] - 62) / Math.max(1e-6, a[0] - b[0]));
      if (k > 0) g.text(a[0] + (b[0] - a[0]) * k + (id === 'red' ? 26 : -24), a[1] + (b[1] - a[1]) * k + (id === 'red' ? 6 : -4), t(`hue.${id}`), { ...label, color: HUE[id], bg: 'rgba(20,30,60,.7)' });
    }
    const step = drop(p.b, dropIndex(p, 580)).hits;
    step.forEach((h, k) => {
      g.circle(h.p[0], h.p[1], 9, { fill: C.paper, color: C.ink, width: 1.2 });
      g.text(h.p[0], h.p[1] + 0.5, String(k + 1), { size: 11, align: 'center', weight: 'bold' });
    });
  });
  g.text(8, 14, t('sunlight'), { size: 11, weight: 'bold', color: C.paper });
  g.text(352, 14, t('drop'), { size: 11, weight: 'bold', align: 'right', color: C.paper });
  g.rect(0, floor, g.w, H - floor, { fill: C.paper });
  ['one', 'two', 'three'].forEach((k, i) => g.text(12, floor + 15 + i * 17, `${i + 1}  ${t(`step.${k}`)}`, { size: 11.5, weight: 'bold' }));

  // Which drop sends which colour to the eye
  const ex = 200;
  const ey = 318;
  g.rect(178, floor + 6, 174, 98, { fill: '#dbe9f7', r: 6 });
  g.rect(178, ey, 174, 6, { fill: C.grass });
  person(g, ex - 6, ey + 2, 26, { shirt: C.green });
  const eye: V2 = [ex, ey - 21];
  for (const [ang, id, nm] of [[43.5, 'red', '#e0402a'], [36.5, 'violet', '#7a45c8']] as const) {
    const a = (ang * Math.PI) / 180;
    const d: V2 = [eye[0] + Math.cos(a) * 82, eye[1] - Math.sin(a) * 82];
    g.ray([d, eye], { color: nm, width: 2, clock: v.clock });
    g.circle(d[0], d[1], 5.5, { fill: '#a9d3ef', color: nm, width: 1.8 });
    g.text(d[0] + 10, d[1] + (id === 'red' ? -4 : 4), t(`hue.${id}`), { size: 10, weight: 'bold', color: nm });
  }
  g.text(12, floor + 82, t('eye.say'), { size: 11, wrap: 160, color: C.soft });
}

const DOTS = (() => {
  const r = rng(11);
  return Array.from({ length: 34 }, () => [r() * AIR.w, 26 + r() * (AIR.h - 32)] as V2);
})();
const PH = ['#ff6a5a', '#57e07c', '#5aa9ff'];
function air(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const rel = sky(p);
  // Close-up of the air
  g.rect(0, 0, g.w, AIR.h, { fill: DARK });
  g.rect(0, 34, g.w, 50, { fill: '#fff6d0', alpha: 0.13 });
  g.clip(0, 0, g.w, AIR.h, () => {
    const r = 1.1 + (p.size + 2) * 2.3;
    for (const [x, y] of DOTS) g.circle(x, y, r, { fill: '#c9d3e6', alpha: 0.55 });
    for (const q of s.photons) {
      if (q.hit) g.line(q.x - q.vx * 0.12, q.y - q.vy * 0.12, q.x, q.y, { color: PH[q.c], width: 2.4 });
      g.circle(q.x, q.y, q.hit ? 3.6 : 2.4, { fill: PH[q.c], alpha: q.hit ? 1 : 0.8 });
    }
  });
  g.text(8, 12, t('air.title'), { size: 11, weight: 'bold', color: C.paper, bg: 'rgba(13,20,40,.8)' });
  g.text(352, 12, t(p.size < -1.2 ? 'part.fine' : p.size < -0.3 ? 'part.smoke' : p.size < 0.5 ? 'part.mist' : 'part.cloud'), { size: 11, weight: 'bold', align: 'right', color: C.yellow, bg: 'rgba(13,20,40,.8)' });

  g.rect(0, AIR.h, g.w, H - AIR.h, { fill: C.paper });
  // The sky that this scattered light makes
  const look = css(rel.map((x) => x ** (1 / 2.2) * 0.97));
  g.text(10, AIR.h + 14, t('sky.title'), { size: 12, weight: 'bold' });
  const [bx, by, bw, bh] = [10, AIR.h + 25, 196, 178];
  g.clip(bx, by, bw, bh, () => {
    g.rect(bx, by, bw, bh, { fill: look });
    const y = by + 124;
    if (p.land === 'sea') {
      g.rect(bx, y, bw, 60, { fill: '#2f78a8' });
      for (let i = 0; i < 9; i++) g.line(bx + 8 + ((i * 53) % 180), y + 9 + (i % 3) * 13, bx + 24 + ((i * 53) % 180), y + 9 + (i % 3) * 13, { color: '#9cc9e4', width: 1.6 });
    } else if (p.land === 'desert') {
      g.rect(bx, y, bw, 60, { fill: '#d8b06a' });
      g.ellipse(bx + 50, y + 8, 80, 18, { fill: '#e3c07f' });
      g.ellipse(bx + 160, y + 14, 70, 20, { fill: '#cfa35a' });
    } else {
      g.rect(bx, y, bw, 60, { fill: '#6f9c57' });
      for (let i = 0; i < 9; i++) g.circle(bx + 8 + i * 23, y + 2, 13 + (i % 3) * 3, { fill: i % 2 ? '#4f8145' : '#5d9150' });
    }
    person(g, bx + 98, by + 172, 40, { shirt: C.orange });
  }, 8);
  g.rect(bx, by, bw, bh, { color: C.ink, width: 1.5, r: 8 });
  g.text(bx + 98, by + 16, t(rel[0] < 0.45 ? 'sky.blue' : rel[0] < 0.9 ? 'sky.pale' : 'sky.white'), { size: 13, weight: 'bold', align: 'center', bg: 'rgba(255,255,255,.75)' });

  g.text(220, AIR.h + 14, t('share'), { size: 12, weight: 'bold' });
  const num = (x: number) => (v.numbers ? fmt(x * 100, 0) : undefined);
  bars(g, { x: 216, y: AIR.h + 34, w: 136, h: 166 }, [
    { label: t('hue.red'), value: rel[0], color: '#c8442f', text: num(rel[0]) },
    { label: t('hue.green'), value: rel[1], color: '#1f8f4d', text: num(rel[1]), hatch: 'rgba(255,255,255,.4)' },
    { label: t('hue.blue'), value: rel[2], color: '#2c6fc4', text: num(rel[2]) },
  ], 1.12, { size: 11 });
}

function spark(g: Pen, x: number, y: number, r: number, color: string): void {
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    const k = i % 2 ? 0.55 : 1;
    g.line(x - Math.cos(a) * r * k, y - Math.sin(a) * r * k, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, { color, width: Math.max(1, r * 0.16) });
  }
  g.circle(x, y, r * 0.42, { fill: color });
}
function star(g: Pen, s: S, p: P, { t }: ViewInfo): void {
  const ground = 214;
  const h = 34;
  const eye: V2 = [52, ground - 8];
  const path = starPath(p, s.t, h);
  const at = ([x, y]: V2): V2 => [eye[0] + x, eye[1] - y];
  g.bg('#0b1330', '#1b2a55');
  for (let k = 0; k < LAYERS; k++) {
    const y = eye[1] - (LAYERS - k) * h;
    g.rect(0, y, g.w, h, { fill: '#7fb2e6', alpha: 0.05 + k * 0.06 });
    g.line(0, y, g.w, y, { color: '#8fb0dd', width: 0.8, alpha: 0.6, dash: [3, 4] });
  }
  g.rect(0, ground, g.w, H, { fill: '#26402f' });
  person(g, 46, ground + 6, 32, { shirt: C.orange });
  const top = at(path.pts[LAYERS]);
  const up = eye[1] - LAYERS * h - 14;
  const from: V2 = [top[0] + Math.tan(path.real) * up, top[1] - up];
  const bright = glow(p, s.t);
  g.ray([from, ...[...path.pts].reverse().map(at)], { color: '#ffe9a8', width: 1.4 + 0.8 * clamp(bright, 0, 2), clock: s.t });
  const len = eye[1] - 14;
  const seen: V2 = [eye[0] + Math.tan(path.seems) * len, 14];
  g.line(eye[0], eye[1], seen[0], seen[1], { color: '#ff9f8f', width: 1.4, dash: [5, 4] });
  const mark = (x: number, y: number, size: number, c: string) => (p.what === 'star' ? spark(g, x, y, size, c) : g.circle(x, y, size * 0.75, { fill: c }));
  mark(from[0], from[1], 8, '#ffe9a8');
  g.fade(0.9, () => mark(seen[0], seen[1], 8, '#ff9f8f'));
  g.text(Math.min(from[0] + 13, 300), 14, t('star.real'), { size: 11, weight: 'bold', color: '#ffe9a8' });
  g.text(seen[0] - 13, 14, t('star.seems'), { size: 11, weight: 'bold', align: 'right', color: '#ffb3a6' });
  g.text(352, eye[1] - LAYERS * h + 12, t('air.thin'), { size: 10, align: 'right', color: '#c7d6f0' });
  g.text(352, eye[1] - 12, t('air.dense'), { size: 10, align: 'right', color: '#e4edfb' });

  // Brightness over the last seconds, and the point of light itself
  g.rect(0, 228, g.w, H - 228, { fill: '#0b1020' });
  g.text(12, 241, t('bright'), { size: 11, weight: 'bold', color: C.paper });
  g.rect(12, 250, 220, 70, { fill: '#141d38', color: '#3a4a75', width: 1 });
  const span = 4;
  const pts = s.glow.map(([a, b]): V2 => [232 - ((s.t - a) / span) * 220, 320 - clamp(b / 2, 0.02, 0.98) * 70]).filter((q) => q[0] >= 12);
  g.path(pts, { color: '#ffe14a', width: 2 });
  g.text(296, 241, t('looks'), { ...label, color: C.paper });
  g.circle(296, 285, 34, { fill: '#05080f', color: '#3a4a75', width: 1.5 });
  const j = deg(path.seems - starPath({ ...p, stir: 0 }, 0, h).seems) * (p.what === 'star' ? 1.6 : 0.3);
  if (p.what === 'star') spark(g, 296 + clamp(j, -9, 9), 285, 7 + 9 * clamp(bright, 0, 2), css([1, 0.95, 0.8], clamp(0.35 + bright * 0.45, 0.2, 1)));
  else g.circle(296 + j, 285, 12, { fill: css([1, 0.87, 0.62], clamp(0.3 + bright * 0.6, 0.2, 1)) });
}
