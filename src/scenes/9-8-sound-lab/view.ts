import { clamp, fmt, rng, TAU } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { person } from '../../kit/sprites';
import { stopwatch } from '../../kit/tools';
import type { ViewInfo } from '../../kit/types';
import { echoTime, LONG, MERGE, pressure, SPEED, target, type P, type S } from './model';

export const H = 340;
const X0 = 48;
const PX = 150; // scene pixels per metre
const TOP = 32;
const TALL = 118;
const MARK = 0.8; // metres from the cone

/** Home positions of the particles: 25 loose columns of 8. */
const home = (() => {
  const r = rng(11);
  return Array.from({ length: 200 }, (_, i) => [((Math.floor(i / 8) + 0.5 + (r() - 0.5) * 0.7) / 25) * LONG, TOP + ((i % 8) + 0.5 + (r() - 0.5) * 0.6) * (TALL / 8)] as const);
})();

function ear(g: Pen, x: number, y: number, s = 1): void {
  g.at(x, y, () => {
    g.circle(8, 0, 17, { fill: C.skin });
    g.wedge(8, -2, 18, Math.PI, TAU, { fill: '#2a1a12' });
    g.ellipse(-2, 3, 4.5, 7, { fill: C.skin, color: '#7a4a2c', width: 1.6 });
  }, 0, s);
}

function level(g: Pen, x: number, y: number, w: number, k: number, label: string, lo: string, hi: string, color: string): void {
  g.text(x, y, label, { size: 11, weight: 'bold' });
  g.rect(x, y + 9, w, 8, { fill: C.line, r: 4 });
  g.rect(x, y + 9, Math.max(5, w * clamp(k, 0, 1)), 8, { fill: color, r: 4 });
  g.text(x, y + 26, lo, { size: 10, color: C.soft });
  g.text(x + w, y + 26, hi, { size: 10, color: C.soft, align: 'right' });
}

function wave(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const mid = TOP + TALL / 2;
  g.text(X0, 15, t(`c.medium.${p.medium}`), { size: 13, weight: 'bold' });
  g.text(354, 15, t('slowed', { n: 500 }), { size: 10, align: 'right', color: C.soft });
  g.rect(X0 - 26, TOP, LONG * PX + 30, TALL, { fill: p.medium === 'air' ? C.paper : p.medium === 'water' ? '#e2f1fb' : '#e6eaf0', r: 4 });
  // Particles, each at home plus its own displacement
  const fill = p.medium === 'air' ? '#5a86b5' : p.medium === 'water' ? C.blue : C.metalDark;
  for (const [x, y] of home) if (Math.abs(x - MARK) > 0.03 || Math.abs(y - mid) > 14) g.circle(X0 + (x + s.line.at(x)) * PX, y, 2.6, { fill });
  // Speaker
  const cone = X0 + s.line.u[0] * PX;
  g.rect(4, mid - 30, 16, 60, { fill: C.ink, r: 3 });
  g.path([[20, mid - 14], [cone - 5, mid - 44], [cone - 5, mid + 44], [20, mid + 14]], { fill: C.metal, color: C.ink, width: 1.5, closed: true });
  ear(g, 338, mid);
  // The marked particle and its home
  const hx = X0 + MARK * PX;
  g.line(hx, mid - 17, hx, mid + 17, { color: C.ink, width: 1.4, dash: [3, 3] });
  g.text(hx, mid + 25, t('home'), { size: 11, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.85)' });
  g.circle(hx + s.line.at(MARK) * PX, mid, 6, { fill: C.orange, color: C.ink, width: 1.6 });

  // Pressure graph, lined up with the picture above it
  const y0 = 208;
  const A = 30;
  g.rect(X0, y0 - A - 6, LONG * PX, 2 * A + 12, { fill: C.paper });
  g.line(X0, y0, X0 + LONG * PX, y0, { color: C.soft, width: 1, dash: [4, 3] });
  const pts = Array.from({ length: s.line.n }, (_, i) => [X0 + i * s.line.dx * PX, y0 - A * clamp(pressure(s, p, i), -1.15, 1.15)] as const);
  g.path(pts, { color: C.red, width: 2.4 });
  g.text(X0 - 5, y0 - A + 4, t('high'), { size: 10, align: 'right', color: C.soft });
  g.text(X0 - 5, y0 + A - 4, t('low'), { size: 10, align: 'right', color: C.soft });
  g.text(X0 - 5, y0, t('normal'), { size: 10, align: 'right', color: C.soft });
  g.text(X0 + LONG * PX, y0 + A + 14, t('pressure'), { size: 11, align: 'right', weight: 'bold', color: C.red });
  // Label one squeeze and one stretch
  const tag = (sign: 1 | -1, text: string) => {
    for (let i = s.line.n - 6; i > 5; i--) {
      const q = sign * pressure(s, p, i);
      if (q > 0.6 * p.amp && q >= sign * pressure(s, p, i - 1) && q > sign * pressure(s, p, i + 1)) {
        const x = X0 + i * s.line.dx * PX;
        g.line(x, TOP + TALL + 2, x, y0 - sign * A * q, { color: C.red, width: 1, alpha: 0.5 });
        g.text(x, TOP + 9, text, { size: 11, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.88)' });
        return x;
      }
    }
    return null;
  };
  tag(1, 'C');
  tag(-1, 'R');
  g.text(X0, y0 + A + 14, t('key'), { size: 10, color: C.soft });

  // Arrival times collected so far
  g.text(12, 272, t('arrival'), { size: 11, weight: 'bold' });
  ['air', 'water', 'steel'].forEach((m, i) => {
    const y = 288 + i * 16;
    const known = s.times[m] * 1000;
    g.text(12, y, t(`c.medium.${m}`), { size: 11, weight: m === p.medium ? 'bold' : 'normal' });
    g.rect(52, y - 4, 74, 8, { fill: C.line, r: 3 });
    if (known) g.rect(52, y - 4, Math.max(3, (74 * known) / 5.6), 8, { fill: C.velocity, r: 3 });
    g.text(132, y, known ? `${fmt(known, 1)} ms` : '?', { size: 11, weight: 'bold' });
  });
  level(g, 194, 272, 68, (p.freq - 200) / 600, t('pitch'), t('pitch.lo'), t('pitch.hi'), C.purple);
  level(g, 280, 272, 68, p.amp, t('loud'), t('loud.lo'), t('loud.hi'), C.orange);
  if (v.numbers) g.text(194, 322, `λ = ${fmt(SPEED[p.medium] / p.freq, 2)} m`, { size: 13, weight: 'bold' });
}
function jar(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const cx = 118;
  const beat = s.t % 0.5;
  const swingBy = Math.sin(beat * TAU * 2) * 0.12;
  // Sound leaves the bell as rings; how dark they are shows how strong they are
  for (let i = 0; i < 7; i++) {
    const r = ((s.t * 60 + i * 34) % 238) + 14;
    if (s.air > 0.004) g.arc(cx, 150, r, -0.5, 0.5, { color: C.red, width: 3.2, alpha: s.air * (1 - r / 270) });
    if (s.air > 0.004) g.arc(cx, 150, Math.min(r, 72), Math.PI - 0.5, Math.PI + 0.5, { color: C.red, width: 3, alpha: r < 72 ? s.air * 0.8 : 0 });
  }
  // Jar on its plate, with a pump
  g.rect(24, 246, 190, 12, { fill: C.metalDark, r: 3 });
  g.path([[118, 258], [118, 284], [250, 284]], { color: C.metalDark, width: 7 });
  g.rect(250, 262, 58, 38, { fill: C.metal, color: C.metalDark, width: 2, r: 5 });
  g.text(279, 281, t('pump'), { size: 12, align: 'center', weight: 'bold' });
  const n = Math.round(150 * s.air);
  const r = rng(4);
  for (let i = 0; i < 150; i++) {
    const a = r() * TAU;
    const q = Math.sqrt(r()) * 76;
    const x = cx + Math.cos(a) * q + Math.sin(s.t * (1 + r()) + i) * 3;
    const y = 150 + Math.sin(a) * q * 1.12 + Math.cos(s.t * (1 + r()) + i * 2) * 3;
    if (i < n && y < 242) g.circle(x, y, 1.8, { fill: '#5a86b5' });
  }
  const c = g.ctx;
  c.beginPath();
  c.moveTo(34, 246);
  c.lineTo(34, 144);
  c.arc(cx, 144, 84, Math.PI, 0);
  c.lineTo(202, 246);
  c.strokeStyle = C.metalDark;
  c.lineWidth = 3;
  c.stroke();
  // Electric bell
  g.line(cx, 62, cx, 108, { color: C.ink, width: 1.6 });
  g.at(cx, 108, () => {
    g.wedge(0, 26, 30, Math.PI, TAU, { fill: C.brass, color: C.woodDark, width: 1.5 });
    g.rect(-34, 24, 68, 6, { fill: C.brass, color: C.woodDark, width: 1.2, r: 3 });
    g.circle(0, 36, 5, { fill: C.ink });
  }, swingBy);
  ear(g, 330, 150, 1.05);
  g.text(cx, 20, t('jar.air', { n: fmt(s.air * 100, 0) }), { size: 13, align: 'center', weight: 'bold' });
  level(g, 262, 196, 88, s.air, t('heard'), t('loud.none'), t('loud.hi'), C.red);
  g.text(180, 324, t(s.air < 0.02 ? 'jar.silent' : 'jar.ringing'), { size: 12, align: 'center', weight: 'bold' });
}

/** Bracket-shaped sound front heading left or right. */
function front(g: Pen, x: number, y: number, dir: 1 | -1, r: number, alpha: number): void {
  for (let i = 0; i < 3; i++) g.arc(x - dir * (r + i * 7), y, r, dir > 0 ? -0.6 : Math.PI - 0.6, dir > 0 ? 0.6 : Math.PI + 0.6, { color: C.red, width: 3.2 - i * 0.8, alpha });
}
export const CLIFF = (d: number) => 34 + d * 4.7;
export const metres = (x: number) => (x - 34) / 4.7;
export const BED = (d: number) => 66 + d * 0.038;
export const deep = (y: number) => (y - 66) / 0.038;

function timeline(g: Pen, y: number, now: number, echo: number, max: number, tick: number, v: ViewInfo, merge: number): void {
  const x = (q: number) => 26 + (q / max) * 308;
  g.rect(26, y - 13, 308, 26, { fill: C.paper, r: 3 });
  if (merge) {
    g.rect(26, y - 13, x(merge) - 26, 26, { fill: '#fbe3c4', hatch: 'rgba(230,159,0,.35)', r: 3 });
    g.text(x(merge) / 2 + 13, y - 22, v.t('ringing'), { size: 10, align: 'center', color: C.soft });
  }
  for (let q = 0; q <= max + 1e-9; q += tick) {
    g.line(x(q), y + 13, x(q), y + 17, { color: C.soft, width: 1 });
    g.text(x(q), y + 25, fmt(q, tick < 1 ? 1 : 0), { size: 10, align: 'center', color: C.soft });
  }
  g.text(354, y + 25, 's', { size: 10, align: 'right', color: C.soft });
  g.line(26, y, x(clamp(now, 0, max)), y, { color: C.faint, width: 2 });
  g.circle(26, y, 7, { fill: C.red });
  if (now >= echo) {
    g.circle(x(echo), y, 7, { fill: C.paper, color: C.red, width: 3 });
    g.text(x(echo), y - (echo < merge + 0.03 ? 38 : 22), v.t('echo'), { size: 11, align: x(echo) > 300 ? 'right' : 'center', weight: 'bold', color: C.red, bg: 'rgba(255,255,255,.8)' });
  }
}

function echo(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const te = echoTime(p);
  const k = s.clock / te;
  if (p.place === 'cliff') {
    const wall = CLIFF(p.dist);
    g.rect(0, 206, 360, 14, { fill: C.grass });
    g.path([[wall, 206], [wall + 3, 150], [wall - 1, 110], [wall + 6, 62], [wall + 24, 48], [364, 40], [364, 206]], { fill: '#a98f6d', color: '#7d6748', width: 2, closed: true });
    person(g, 22, 207, 58, { arms: s.t < 0.35 ? 'push' : 'down', shirt: C.green });
    const y = 160;
    if (k < 1) front(g, k < 0.5 ? 34 + (wall - 34) * 2 * k : wall - (wall - 34) * (2 * k - 1), y, k < 0.5 ? 1 : -1, 22, k < 0.5 ? 1 : 0.7);
    if (wall > 90) g.arrow(30, 228, wall - 30, 0, { color: C.ink, width: 1.5 });
    g.text(clamp((34 + wall) / 2, 60, 300), 228, `${fmt(p.dist, 1)} m`, { size: 12, align: 'center', weight: 'bold', bg: C.paper });
    g.text(12, 18, t('slowed', { n: 10 }), { size: 10, color: C.soft });
    timeline(g, 284, s.clock, te, 0.36, 0.1, v, MERGE);
    const done = s.clock >= te;
    g.text(180, 328, done ? t(te >= MERGE ? 'clear' : 'merged') : t('listening'), { size: 13, align: 'center', weight: 'bold', color: done && te < MERGE ? C.red : C.ink });
    return;
  }
  const bed = BED(p.depth);
  g.rect(0, 58, 360, 340 - 58, { fill: C.water });
  g.rect(0, 58, 360, 190, { fill: C.waterDeep, alpha: 0.35 });
  g.path([[-4, bed + 8], [50, bed + 3], [120, bed], [240, bed], [310, bed + 5], [364, bed + 2], [364, 252], [-4, 252]], { fill: C.ground, color: C.woodDark, width: 2, closed: true });
  g.path([[134, 44], [226, 44], [212, 66], [146, 66]], { fill: C.red, color: C.ink, width: 1.5, closed: true });
  g.rect(164, 24, 30, 20, { fill: C.paper, color: C.ink, width: 1.5 });
  g.rect(174, 12, 8, 12, { fill: C.ink });
  if (k < 1) {
    const y = k < 0.5 ? 68 + (bed - 68) * 2 * k : bed - (bed - 68) * (2 * k - 1);
    g.at(180, y, () => front(g, 0, 0, 1, 24, k < 0.5 ? 1 : 0.7), k < 0.5 ? Math.PI / 2 : -Math.PI / 2);
  }
  g.arrow(316, 60, 0, bed - 60, { color: C.ink, width: 1.5 });
  g.text(316, (60 + bed) / 2, `${fmt(p.depth, 0)} m`, { size: 12, align: 'center', weight: 'bold', bg: C.paper });
  stopwatch(g, 44, 36, 24, Math.min(s.clock, te), 2);
  g.rect(0, 252, 360, 88, { fill: C.dayLow });
  timeline(g, 284, s.clock, te, 6.2, 1, v, 0);
  g.text(180, 328, s.clock >= te ? t('sea.done', { s: fmt(te, 2) }) : t('listening'), { size: 13, align: 'center', weight: 'bold' });
}

function tone(g: Pen, s: S, p: P, v: ViewInfo): void {
  const { t } = v;
  const span = 0.01; // seconds across the screen
  const trace = (y: number, f: number, color: string, label: string, on: boolean, hide: boolean) => {
    g.rect(12, y, 336, 92, { fill: '#10203f', r: 6 });
    g.rect(12, y, 336, 92, { color: on ? C.yellow : C.metalDark, width: on ? 3 : 1.5, r: 6 });
    g.line(12, y + 46, 348, y + 46, { color: '#46597f', width: 1 });
    if (hide) g.text(180, y + 46, t('hidden'), { size: 13, align: 'center', color: '#c8d4ea', bg: '#10203f' });
    else {
      const pts: [number, number][] = [];
      for (let x = 0; x <= 332; x += 2) pts.push([14 + x, y + 48 - 27 * Math.sin((x / 332) * span * f * TAU)]);
      g.path(pts, { color, width: 2.4 });
    }
    g.text(20, y + 12, label, { size: 12, color: C.paper, weight: 'bold' });
    if (on && p.sound) g.text(340, y + 12, '♪', { size: 16, color: C.yellow, align: 'right' });
  };
  trace(12, target(s), '#ffb3a0', t('c.play.mystery'), p.play === 'mystery', p.blind);
  trace(116, p.tune, '#8fd0ff', t('c.play.mine'), p.play === 'mine', p.blind);
  g.text(180, 220, t('span'), { size: 11, align: 'center', color: C.soft });
  if (v.numbers) g.text(180, 246, `${fmt(p.tune, 0)} Hz`, { size: 22, align: 'center', weight: 'bold' });
  const say = s.verdict ? t(`verdict.${s.verdict}`) : t(p.sound ? 'tone.how' : 'tone.off');
  const won = s.verdict === 'match';
  g.rect(24, 270, 312, 54, { fill: won ? '#d9f2e6' : C.paper, color: won ? C.green : C.line, width: 1.5, r: 8 });
  g.text(180, 297, won ? `✓ ${say}` : say, { size: 13, align: 'center', weight: 'bold', wrap: 290 });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  if (p.view === 'jar') jar(g, s, p, v);
  else if (p.view === 'echo') echo(g, s, p, v);
  else if (p.view === 'tone') tone(g, s, p, v);
  else wave(g, s, p, v);
}
