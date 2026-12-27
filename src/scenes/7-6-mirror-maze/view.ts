import type { V2 } from '../../engines/rays/optics';
import { clamp, deg, fmt, rad } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import type { ViewInfo } from '../../kit/types';
import { FIELD, HALF, light, solved, STAGES, stageOf, turns, type P, type S } from './model';

export const H = 330;
const BEAM = '#ff5a4d';

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  if (p.view === 'me') return child(g, p, v);
  const { t } = v;
  const st = STAGES[stageOf(p)];
  const l = light(s, p);
  const ok = solved(s, p);
  if (p.view === 'maze') {
    g.bg('#1c2746');
    for (let k = 0; k <= 360; k += 30) {
      g.line(k, 0, k, FIELD.h, { color: '#33416a', width: 0.8 });
      if (k < FIELD.h) g.line(0, k, 360, k, { color: '#33416a', width: 0.8 });
    }
    for (const [x, y, w, h] of st.walls) g.rect(x, y, w, h, { fill: '#b7674a', hatch: '#e0a58c', r: 1 });
    // Target
    const [x, y] = st.goal;
    g.circle(x, y, st.r, { fill: ok ? C.yellow : C.paper, color: C.paper, width: 1.5 });
    g.circle(x, y, st.r * 0.64, { fill: C.red });
    g.circle(x, y, st.r * 0.3, { fill: C.paper });
    if (ok) for (let i = 0; i < 8; i++) g.line(x + Math.cos(i * 0.785) * 18, y + Math.sin(i * 0.785) * 18, x + Math.cos(i * 0.785) * 25, y + Math.sin(i * 0.785) * 25, { color: C.yellow, width: 2.5 });
  } else garden(g, p, v, ok);

  s.mirrors.forEach((m, i) => mirror(g, m.x, m.y, turns(p)[i], i + 1, p.view === 'maze', l.hits.find((h) => h.id === `m${i}`)?.n));
  const beam = p.view === 'maze' ? BEAM : C.ray;
  g.ray(l.pts, { color: beam, width: 2.6, clock: v.clock });
  if (p.dial) for (const h of l.hits) if (h.out !== null) angles(g, h.p, h.n, h.dir, h.in, p.view === 'maze');
  if (p.view === 'maze') {
    g.rect(0, st.from[1] - 9, 24, 18, { fill: C.metal, color: C.paper, width: 1, r: 3 });
    g.rect(20, st.from[1] - 4, 6, 8, { fill: BEAM });
    // Which mazes are done
    g.rect(0, FIELD.h, g.w, H - FIELD.h, { fill: C.paper });
    ['one', 'two', 'three'].forEach((k, i) => g.text(12 + i * 27, FIELD.h + 17, s.won[k] || (ok && k === p.level) ? '★' : '☆', { size: 20, color: s.won[k] || (ok && k === p.level) ? C.orange : C.faint }));
    g.text(100, FIELD.h + 17, t(ok ? (['one', 'two', 'three'].every((k) => s.won[k] || k === p.level) ? 'maze.all' : 'maze.hit') : l.bounces === 0 ? 'maze.start' : l.hit ? 'maze.fewer' : 'maze.miss'), { size: 12, weight: 'bold', wrap: 252, color: ok ? C.green : C.ink });
  }
}

/** Plane mirror seen edge on: shiny on both sides here, with its number beside it. */
function mirror(g: Pen, x: number, y: number, a: number, n: number, dark: boolean, lit?: V2): void {
  g.at(x, y, () => {
    g.rect(-HALF, -3, HALF * 2, 6, { fill: '#dff1fa', color: dark ? C.paper : C.ink, width: 1.3, r: 1.5 });
    g.line(-HALF + 3, 0, HALF - 3, 0, { color: C.sky, width: 1.6 });
  }, -rad(a));
  // The number goes behind the mirror, away from the light
  const q = lit ? Math.atan2(-lit[1], -lit[0]) : -rad(a) + Math.PI / 2;
  g.text(x + Math.cos(q) * 15, y + Math.sin(q) * 15, String(n), { size: 11, weight: 'bold', align: 'center', color: dark ? C.paper : C.ink });
}

/** Normal and the two equal angles at a bounce. */
function angles(g: Pen, p: V2, n: V2, dir: V2, a: number, dark: boolean): void {
  const ink = dark ? C.paper : C.ink;
  g.line(p[0], p[1], p[0] + n[0] * 52, p[1] + n[1] * 52, { color: ink, width: 1.3, dash: [4, 4] });
  const mid = Math.atan2(n[1], n[0]);
  const from = Math.atan2(-dir[1], -dir[0]);
  const side = Math.sign(Math.sin(from - mid)) || 1;
  if (a < 0.03) return;
  for (const k of [side, -side]) {
    const end = mid + k * a;
    g.arc(p[0], p[1], 24, mid, end, { color: k === side ? C.yellow : C.sky, width: 2.4, ccw: end < mid });
    const at = mid + k * Math.max(a / 2, 0.33);
    g.text(p[0] + Math.cos(at) * 41, p[1] + Math.sin(at) * 41, `${fmt(deg(a), 0)}°`, { size: 11, weight: 'bold', align: 'center', color: k === side ? C.yellow : C.sky, bg: dark ? 'rgba(28,39,70,.85)' : C.ink });
  }
}

function giraffe(g: Pen, x: number, y: number, k = 1): void {
  g.at(x, y, () => {
    const hide = '#e3b04b';
    for (const q of [0, 10, 40, 50]) g.line(q, 150, q, 222, { color: hide, width: 6 });
    g.rect(-6, 120, 64, 42, { fill: hide, r: 16 });
    g.path([[-4, 140], [-8, 12], [6, 8], [22, 128]], { fill: hide, closed: true });
    g.rect(-28, -6, 34, 17, { fill: hide, r: 8 });
    g.line(-2, -6, -3, -16, { color: hide, width: 3 });
    g.line(4, -6, 4, -16, { color: hide, width: 3 });
    g.circle(-3, -16, 2.6, { fill: C.woodDark });
    g.circle(4, -16, 2.6, { fill: C.woodDark });
    g.circle(-10, -1, 2, { fill: C.ink });
    g.line(-27, 6, -18, 6, { color: C.woodDark, width: 1.4 });
    for (const [a, b, r] of [[-1, 34, 4], [3, 58, 5], [2, 84, 5], [10, 106, 5], [10, 136, 7], [30, 134, 7], [46, 142, 6], [28, 152, 4]]) g.circle(a, b, r, { fill: '#a9692a' });
  }, 0, k);
}

function garden(g: Pen, _p: P, { t }: ViewInfo, ok: boolean): void {
  g.bg(C.day, C.dayLow);
  g.rect(0, 282, g.w, H - 282, { fill: C.grass });
  giraffe(g, 304, 60);
  const [wx, wy, ww, wh] = STAGES.scope.walls[0];
  g.rect(wx, wy, ww, wh, { fill: '#b7674a', hatch: '#d99a80', color: C.ink, width: 1 });
  const [ex, ey] = STAGES.scope.goal;
  // Child looking to the right, eye at the goal
  g.line(48, 262, 46, 282, { color: C.ink, width: 6 });
  g.line(56, 262, 60, 282, { color: C.ink, width: 6 });
  g.rect(42, 241, 20, 26, { fill: C.green, r: 6 });
  g.circle(52, 231, 11, { fill: C.skin });
  g.wedge(51, 229, 11.6, Math.PI * 0.75, Math.PI * 1.95, { fill: '#2a1a12' });
  g.circle(ex - 3, ey - 2, 2, { fill: C.ink });
  // What reaches the eye
  g.text(236, 180, t('scope.sees'), { size: 11, align: 'center', weight: 'bold', wrap: 92 });
  g.clip(200, 200, 72, 72, () => {
    if (ok) {
      g.rect(200, 200, 72, 72, { fill: C.day });
      giraffe(g, 246, 236, 1.5);
    } else {
      g.rect(200, 200, 72, 72, { fill: '#b7674a' });
      for (let r = 0; r < 6; r++) {
        g.line(200, 200 + r * 13, 272, 200 + r * 13, { color: '#e0b7a6', width: 1.6 });
        for (let c = 0; c < 4; c++) g.line(206 + c * 24 + (r % 2) * 12, 200 + r * 13, 206 + c * 24 + (r % 2) * 12, 213 + r * 13, { color: '#e0b7a6', width: 1.6 });
      }
    }
  }, 36);
  g.circle(236, 236, 36, { color: C.ink, width: 2.5 });
  g.text(180, 307, t(ok ? 'scope.hit' : 'scope.miss'), { size: 13, weight: 'bold', align: 'center', wrap: 340 });
}

// ── A child in front of a mirror ──────────────────────────────────────────

export const GLASS = 180;
export const M = 48; // scene pixels per metre
const FLOOR = 158;

/** Side view, facing right. `up` lifts one arm, `card` is held in front. */
function sideways(g: Pen, x: number, dir: 1 | -1, p: P): void {
  g.at(x, FLOOR, () => {
    g.line(-3, -28, -5, -2, { color: C.ink, width: 6 });
    g.line(3, -28, 5, -2, { color: C.ink, width: 6 });
    g.line(5, -1, 10, -1, { color: C.ink, width: 4 });
    g.rect(-8, -52, 16, 28, { fill: C.green, r: 6 });
    g.circle(0, -60, 9, { fill: C.skin });
    g.wedge(-1, -61.5, 9.6, Math.PI * 0.75, Math.PI * 1.95, { fill: '#2a1a12' });
    g.circle(6, -61, 1.6, { fill: C.ink });
    if (p.hand !== 'none') g.line(1, -48, 5, -82, { color: '#0b6e52', width: 5 });
    if (p.card !== 'none') {
      g.line(0, -46, 14, -38, { color: '#0b6e52', width: 5 });
      g.rect(14, -47, 3, 20, { fill: C.paper, color: C.ink, width: 1 });
    } else g.line(0, -47, -2, -28, { color: '#0b6e52', width: 5 });
  }, 0, dir, 1);
}

/** Front view as a friend facing the child sees it: the child's right hand is on the friend's left. */
function facing(g: Pen, x: number, y: number, p: P, t: ViewInfo['t'], flip: boolean): void {
  g.at(x, y, () => {
    const arm = '#0b6e52';
    g.rect(-17, -8, 34, 54, { fill: C.green, r: 11 });
    g.circle(0, -25, 14, { fill: C.skin });
    g.wedge(0, -27, 14.6, Math.PI, Math.PI * 2, { fill: '#2a1a12' });
    g.circle(-5, -23, 1.7, { fill: C.ink });
    g.circle(5, -23, 1.7, { fill: C.ink });
    g.arc(0, -20, 5, 0.3, Math.PI - 0.3, { width: 1.5 });
    for (const [side, name] of [[-1, 'right'], [1, 'left']] as const) {
      if (p.hand === name) {
        g.line(side * 16, -1, side * 29, -30, { color: arm, width: 8 });
        g.circle(side * 30, -36, 5.5, { fill: C.skin });
      } else {
        g.line(side * 16, 0, side * 26, 19, { color: arm, width: 8 });
        g.circle(side * 27, 23, 5, { fill: C.skin });
      }
    }
    if (p.card !== 'none') {
      g.rect(-46, 9, 92, 21, { fill: C.paper, color: C.ink, width: 1.4, r: 2 });
      g.at(0, 20, () => g.text(0, 0, t('word'), { size: 12.5, weight: 'bold', align: 'center', color: C.red }), 0, p.card === 'flipped' ? -1 : 1, 1);
    }
  }, 0, flip ? -1 : 1, 1);
}

function child(g: Pen, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  const x = GLASS - p.d * M;
  const xi = GLASS + p.d * M;
  g.bg(C.dayLow);
  g.rect(GLASS, 0, 180, FLOOR, { fill: '#e4ebf5' });
  // Floor tiles, half a metre each, carried on behind the mirror
  for (let k = -8; k < 8; k++) g.rect(GLASS + k * 24, FLOOR, 24, 12, { fill: (k + 8) % 2 ? '#d9c3a0' : '#b99a6d', alpha: k < 0 ? 1 : 0.45 });
  sideways(g, x, 1, p);
  g.fade(0.42, () => sideways(g, xi, -1, p));
  g.rect(GLASS - 3, 34, 6, FLOOR - 34, { fill: '#dff1fa', color: C.ink, width: 1.4 });
  g.text(GLASS, 24, t('mirror'), { size: 11, align: 'center', weight: 'bold' });
  // Light from a high point and from the toes, by way of the mirror, to the eye
  const eye: V2 = [x + 8, FLOOR - 61];
  const top = p.hand === 'none' ? FLOOR - 70 : FLOOR - 82;
  for (const [y, color] of [[top, C.ray], [FLOOR - 3, C.blue]] as const) {
    const x0 = x + (y === top ? (p.hand === 'none' ? 0 : 5) : 8);
    const k = (GLASS - x0) / (GLASS - x0 + GLASS - eye[0]);
    const hit: V2 = [GLASS - 3, y + (eye[1] - y) * k];
    g.ray([[x0, y], hit, eye], { color, width: 1.8, clock });
    g.path([hit, [2 * GLASS - x0, y]], { color, width: 1.5, dash: [5, 4] });
    if (p.dial && y !== top) g.line(GLASS - 3, hit[1], GLASS - 46, hit[1], { color: C.ink, width: 1.1, dash: [3, 3] });
  }
  const n = p.d * 2;
  const count = fmt(n, n % 1 ? 1 : 0);
  const say = v.numbers ? `${fmt(p.d, 1)} m` : p.d < 1.2 ? count : t('tiles', { n: count });
  for (const [a, b] of [[x, GLASS], [GLASS, xi]]) {
    g.line(a + 2, FLOOR + 21, b - 2, FLOOR + 21, { color: C.ink, width: 1.2 });
    for (const q of [a + 2, b - 2]) g.line(q, FLOOR + 17, q, FLOOR + 25, { color: C.ink, width: 1.2 });
    g.text(clamp((a + b) / 2, 26, 334), FLOOR + 21, say, { size: 11, align: 'center', weight: 'bold', bg: C.dayLow });
  }
  g.text(clamp(x, 18, 330), 62 - (p.hand === 'none' ? 0 : 6), t('child'), { size: 11, align: 'center', weight: 'bold', color: C.green });
  g.text(clamp(xi, 30, 332), 62 - (p.hand === 'none' ? 0 : 6), t('image'), { size: 11, align: 'center', weight: 'bold', color: C.red });

  // Two pictures of the same child
  g.rect(0, 190, g.w, H - 190, { fill: C.paper });
  for (const [bx, name, flip] of [[8, 'friend', false], [186, 'inmirror', true]] as const) {
    g.text(bx + 83, 201, t(name), { size: 11, align: 'center', weight: 'bold' });
    g.rect(bx, 211, 166, 112, { fill: flip ? '#eaf6fc' : C.wash, color: flip ? C.metalDark : C.line, width: flip ? 4 : 1.2, r: 5 });
    g.clip(bx + 2, 213, 162, 108, () => facing(g, bx + 83, 268, p, t, flip), 4);
  }
}
