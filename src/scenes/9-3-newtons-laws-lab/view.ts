import { strip } from '../../engines/mechanics/strip';
import { clamp, fmt } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { crate, ground, person, tree } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { momentum, PUSH_TIME, RUN, type P, type S } from './model';

export const H = 340;
const M = C.blue;
const N = C.orange;
/** Guess scales: skaters outward from the middle, sticky carts along one line. */
export const GUESS_Y = 262;
export const guessX = { a: (v: number) => 166 - v * 72, b: (v: number) => 194 + v * 72, v: (v: number) => 180 + v * 32 };
export const guessOf = { a: (x: number) => (166 - x) / 72, b: (x: number) => (x - 194) / 72, v: (x: number) => (x - 180) / 32 };
export const STICKY_Y = 176;
export const START = { x: 180, y: 28 };

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  ({ first: p.demo === 'bus' ? bus : puck, second: cart, third: skaters, momentum: carts })[p.view]!(g, s, p, v);
}

const say = (g: Pen, y: number, text: string, color: string = C.ink) => g.text(180, y, text, { size: 12, align: 'center', weight: 'bold', color });
const LOWER = { x: 34, y: 214, w: 302, h: 102 };
/** Ten-second window that follows the run. */
const span = (t: number): [number, number] => (t <= 10 ? [0, 10] : [t - 10, t]);

function button(g: Pen, text: string): void {
  const w = g.measure(text, 12, 'bold') + 24;
  g.rect(START.x - w / 2, START.y - 13, w, 26, { fill: C.sun, color: C.ink, width: 1.4, r: 13 });
  g.text(START.x, START.y, text, { size: 12, align: 'center', weight: 'bold' });
}

function marker(g: Pen, x: number, y: number, label: string, base: number): void {
  g.line(x, base, x, y - 6, { color: C.purple, width: 2, dash: [4, 3] });
  g.path([[x, y - 8], [x - 8, y + 5], [x + 8, y + 5]], { fill: C.purple, closed: true });
  g.text(x, y + 14, label, { size: 11, align: 'center', weight: 'bold', color: C.purple });
}

// ── First law ─────────────────────────────────────────────────────────────

function puck(g: Pen, s: S, p: P, v: ViewInfo): void {
  const PX = 13;
  const cam = Math.max(0, s.car.x - 11);
  const X = (x: number) => 76 + (x - cam) * PX;
  const rough = p.mu / 0.3;
  g.rect(0, 122, g.w, 42, { fill: mix('#d7ecf7', '#b98d5b', rough) });
  g.line(0, 122, g.w, 122, { color: mix('#8fc0da', '#7d5a30', rough), width: 2 });
  // Rubbing surface: more and bigger grains as friction rises.
  if (p.mu > 0) {
    for (let i = Math.floor(cam / 0.5) - 12; i < cam / 0.5 + 46; i++) {
      const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      g.circle(X(i * 0.5), 125 + r * 12, 0.8 + 2 * rough * (0.4 + r), { fill: '#6d4c26', alpha: 0.25 + 0.6 * rough });
    }
  } else for (let i = Math.floor(cam / 3) - 2; i < cam / 3 + 9; i++) g.line(X(i * 3), 134, X(i * 3) + 16, 130, { color: C.paper, width: 1.5 });
  for (let m = Math.ceil(cam / 5) * 5; X(m) < 350; m += 5) {
    if (X(m) < 10) continue;
    g.line(X(m), 142, X(m), 147, { color: C.ink, width: 1.2 });
    g.text(X(m), 155, `${m}`, { size: 10, align: 'center' });
  }
  // Flags where earlier slides stopped.
  [...s.slides].sort((a, b) => a.d - b.d).forEach((q, i) => {
    if (X(q.d) < -20 || X(q.d) > 380) return;
    const top = 66 + (i % 3) * 15;
    g.line(X(q.d), 122, X(q.d), top, { color: C.soft, width: 1.5 });
    g.text(X(q.d) + 4, top + 5, v.numbers ? `μ ${fmt(q.mu, 2)}` : v.t('flag'), { size: 10, weight: 'bold', bg: '#fdf3c4' });
  });
  person(g, X(-2.6), 122, 50, { shirt: C.green, arms: s.t < 0.4 ? 'push' : 'down' });
  const x = X(s.car.x);
  g.rect(x - 15, 112, 30, 10, { fill: C.ink, r: 3 });
  g.rect(x - 15, 109, 30, 5, { fill: '#2f4377', r: 2.5 });
  g.arrow(x + 16, 112, s.car.v * 9, 0, { color: C.velocity, width: 4 });
  if (s.car.v > 0) g.arrow(x - 16, 119, -p.mu * 170, 0, { color: C.friction, width: 4 });
  const key = s.car.v === 0 ? 'puck.stop' : p.mu > 0 ? 'puck.rub' : 'puck.free';
  say(g, 17, v.t(key), p.mu > 0 ? C.friction : C.velocity);
  g.text(10, 38, v.t('arrow.v'), { size: 11, weight: 'bold', color: C.velocity });
  g.text(10 + g.measure(v.t('arrow.v'), 11, 'bold') + 12, 38, v.t('arrow.fr'), { size: 11, weight: 'bold', color: C.friction });
  g.text(g.w - 10, 38, `${v.t('gone')} ${fmt(s.car.x, 1)} m`, { size: 11, weight: 'bold', align: 'right' });
  graph(g, s, v, { t: span(s.t), y: [0, 10.5], yTicks: [0, 5, 10], tTick: 2 }, [[C.velocity]]);
}

function graph(g: Pen, s: S, v: ViewInfo, o: { t: [number, number]; y: [number, number]; yTicks: number[]; tTick: number }, lines: [string, number[]?][]) {
  g.rect(0, 164, g.w, H - 164, { fill: C.wash });
  const f = strip(g, LOWER, { ...o, title: v.t('g.v'), color: C.ink, tLabels: true });
  f.inside(() => lines.forEach(([color, dash], i) => g.path(s.log.map((q) => [f.X(q[0]), f.Y(q[i + 1])] as const), { color, dash, width: 3 })));
  lines.forEach(([color], i) => g.circle(f.X(s.t), f.Y(i ? s.ball.v : s.car.v), 4, { fill: color, color: C.paper }));
  return f;
}

function bus(g: Pen, s: S, p: P, v: ViewInfo): void {
  const PX = 44;
  const cx = 176;
  // The street slides past; the camera rides beside the bus.
  for (let i = Math.floor(s.car.x / 8) - 1; i < s.car.x / 8 + 3; i++) tree(g, cx + (i * 8 - s.car.x) * 22, 141, 74);
  g.rect(0, 140, g.w, 24, { fill: C.road });
  for (let i = Math.floor(s.car.x / 3) - 2; i < s.car.x / 3 + 4; i++) g.line(cx + (i * 3 - s.car.x) * PX, 156, cx + (i * 3 - s.car.x) * PX + 50, 156, { color: C.paper, width: 2 });
  g.rect(cx - 146, 44, 292, 96, { fill: C.red, r: 10 });
  g.rect(cx - 136, 54, 266, 72, { fill: '#eef6fc', r: 5 });
  g.line(cx - 130, 60, cx + 124, 60, { color: C.metalDark, width: 2.5 });
  for (const wx of [-92, 92]) {
    g.circle(cx + wx, 142, 14, { fill: C.ink });
    const q = (s.car.x * PX) / 14;
    g.line(cx + wx - Math.cos(q) * 9, 142 - Math.sin(q) * 9, cx + wx + Math.cos(q) * 9, 142 + Math.sin(q) * 9, { color: C.metal, width: 3 });
  }
  [-92, -30, 40].forEach((x, i) => {
    g.at(cx + x, 125, () => person(g, 0, 0, 54, { shirt: [C.blue, C.green, C.purple][i], arms: 'up', hair: i === 1 }), s.lean.th);
  });
  const bx = cx + s.ball.r * PX;
  g.circle(bx, 119, 7, { fill: N, color: C.ink, width: 1.2 });
  const roll = (s.ball.r * PX) / 7;
  g.line(bx - Math.cos(roll) * 6, 119 - Math.sin(roll) * 6, bx + Math.cos(roll) * 6, 119 + Math.sin(roll) * 6, { color: C.ink, width: 1.2 });
  g.arrow(cx - 10, 32, s.car.v * 8, 0, { color: C.red, width: 4 });
  g.arrow(bx + 8, 119, s.ball.v * 5, 0, { color: C.velocity, width: 3 });
  say(g, 14, v.t(s.mode === 'brake' ? 'bus.brake' : s.mode === 'go' ? 'bus.go' : s.car.v > 0 ? 'bus.cruise' : 'bus.rest'));
  g.text(cx - 18, 32, v.t('bus.v'), { size: 11, weight: 'bold', color: C.red, align: 'right' });
  graph(g, s, v, { t: span(s.t), y: [0, 13], yTicks: [0, 5, 10], tTick: 2 }, [[C.red], [C.velocity, [6, 4]]]);
  g.text(LOWER.x + LOWER.w, LOWER.y - 4, v.t('bus.key'), { size: 10.5, align: 'right', base: 'bottom', weight: 'bold', color: C.velocity });
  g.text(LOWER.x + LOWER.w - g.measure(v.t('bus.key'), 10.5, 'bold') - 12, LOWER.y - 4, v.t('bus.key0'), { size: 10.5, align: 'right', base: 'bottom', weight: 'bold', color: C.red });
}

// ── Second law ────────────────────────────────────────────────────────────

function cart(g: Pen, s: S, p: P, v: ViewInfo): void {
  const PX = 16;
  const cam = Math.max(0, s.car.x - 5);
  const X = (x: number) => 70 + (x - cam) * PX;
  ground(g, 132, '#d3d9e2');
  g.rect(0, 132, g.w, 4, { fill: C.metalDark });
  for (let m = Math.ceil((cam - 4) / 5) * 5; X(m) < 356; m += 5) {
    if (m < 0 || X(m) < 8) continue;
    g.line(X(m), 137, X(m), 143, { color: C.ink, width: 1.2 });
    g.text(X(m), 152, `${m}`, { size: 10, align: 'center' });
  }
  const x = X(s.car.x);
  g.rect(x - 32, 114, 64, 9, { fill: C.blue, r: 2 });
  g.circle(x - 20, 126, 6, { fill: C.ink });
  g.circle(x + 20, 126, 6, { fill: C.ink });
  for (let i = 0; i < p.m - 1; i++) crate(g, x - 19 + (i % 3) * 19, 114 - Math.floor(i / 3) * 19, 18);
  g.arrow(x + 33, 118, p.F * 11, 0, { color: C.force, width: 5 });
  if (p.F > 0) g.arrow(x - 4, 44, (p.F / p.m) * 13 + 4, 0, { color: C.accel, width: 4 });
  g.text(10, 14, v.numbers ? `${v.t('arrow.F')} ${fmt(p.F, 1)} N` : v.t('arrow.F'), { size: 12, weight: 'bold', color: C.force });
  g.text(g.w - 10, 14, v.numbers ? `${v.t('arrow.a')} ${fmt(p.F / p.m, 2)} m/s²` : v.t('arrow.a'), { size: 12, weight: 'bold', color: C.accel, align: 'right' });
  g.text(180, 30, v.numbers ? `${v.t('mass')} ${p.m} kg` : v.t('mass'), { size: 11, align: 'center', color: C.soft });
  const top = [8, 20, 40, 80].find((y) => s.car.v <= y) ?? 80;
  const f = graph(g, s, v, { t: [0, RUN], y: [0, top * 1.05], yTicks: [0, top / 4, top / 2, (top * 3) / 4, top].filter((y) => Number.isInteger(y)), tTick: 1 }, [[C.velocity]]);
  if (top === 8) {
    g.circle(f.X(3), f.Y(6), 7, { color: C.red, width: 2 });
    g.text(f.X(3) + 9, f.Y(6) + 12, v.t('goal'), { size: 10.5, color: C.red, weight: 'bold' });
  }
  if (p.F === 0 && s.car.v > 0) say(g, 178, v.t('cart.free'), C.velocity);
  else if (s.over) say(g, 178, v.t('cart.over'), C.soft);
  else if (s.car.v > 0) say(g, 178, v.t('cart.slope'), C.velocity);
}

// ── Third law ─────────────────────────────────────────────────────────────

function skaters(g: Pen, s: S, p: P, v: ViewInfo): void {
  const X = (x: number) => 180 + x * 40;
  g.rect(0, 146, g.w, 34, { fill: '#d7ecf7' });
  g.line(0, 146, g.w, 146, { color: '#8fc0da', width: 2 });
  const pushing = s.go && s.t <= PUSH_TIME;
  const one = (x: number, m: number, dir: 1 | -1, shirt: string, name: string) => {
    const wide = 0.82 + (m - 40) / 110;
    g.at(X(x), 144, () => {
      g.line(-11, 1, 11, 1, { color: C.metalDark, width: 2.5 });
      person(g, 0, 0, 68, { shirt, dir, arms: s.t <= PUSH_TIME ? 'push' : 'down' });
    }, 0, wide, 1);
    // Arms stretch until the hands part.
    if (s.t <= PUSH_TIME) for (const y of [103, 109]) g.line(X(x) + dir * 14, y, X((s.a.x + s.b.x) / 2), y - 1, { color: C.skin, width: 4 });
    // Badge on the shirt: which skater, and how heavy.
    g.text(name === 'A' ? clamp(X(x), 32, 148) : clamp(X(x), 212, 328), 158, v.numbers ? `${name}  ${m} kg` : name, { size: 11.5, align: 'center', weight: 'bold', color: shirt });
  };
  one(s.a.x, p.ma, 1, M, 'A');
  one(s.b.x, p.mb, -1, '#9a5f00', 'B');
  if (s.go) {
    const len = p.push * 0.42;
    const o = { color: C.force, width: 5, alpha: pushing ? 1 : 0.35 };
    const ax = clamp(X(s.a.x) - 12, len + 6, 180);
    const bx = clamp(X(s.b.x) + 12, 180, 354 - len);
    g.arrow(ax, 66, -len, 0, o);
    g.arrow(bx, 66, len, 0, o);
    const F = v.numbers ? ` ${p.push} N` : '';
    const ink = pushing ? C.force : '#d9a489';
    g.text(ax - len / 2, 51, `${v.t('on.a')}${F}`, { size: 11, align: 'center', weight: 'bold', color: ink });
    g.text(bx + len / 2, 51, `${v.t('on.b')}${F}`, { size: 11, align: 'center', weight: 'bold', color: ink });
    say(g, 16, v.t(pushing ? 'sk.push' : 'sk.glide'), pushing ? C.force : C.velocity);
  } else button(g, v.t('c.off'));

  // Speed scale growing outward from the middle, with the student's guesses.
  g.rect(0, 180, g.w, H - 180, { fill: C.wash });
  g.text(180, 194, v.t('sk.speeds'), { size: 11, align: 'center', weight: 'bold' });
  for (const side of ['a', 'b'] as const) {
    const at = guessX[side];
    const sp = Math.abs(s[side].v);
    g.rect(Math.min(at(0), at(2)), 216, 144, 20, { fill: C.paper, color: C.line, width: 1 });
    if (sp > 0) g.rect(Math.min(at(0), at(sp)), 216, sp * 72, 20, { fill: side === 'a' ? M : N, hatch: side === 'b' ? 'rgba(255,255,255,.45)' : undefined });
    for (const q of [0, 1, 2]) g.text(at(q), 209, `${q}`, { size: 10, align: 'center', color: C.soft });
    if (s.go && s.t > PUSH_TIME) g.text(at(2) + (side === 'a' ? 4 : -4), 226, `${fmt(sp, 2)} m/s`, { size: 11, weight: 'bold', align: side === 'a' ? 'left' : 'right', bg: 'rgba(255,255,255,.85)' });
    marker(g, at(p[side === 'a' ? 'ga' : 'gb']), GUESS_Y, `${fmt(p[side === 'a' ? 'ga' : 'gb'], 2)}`, 214);
  }
  g.text(180, 226, 'A | B', { size: 10, align: 'center', weight: 'bold' });
  g.text(180, 296, v.t('sk.guess'), { size: 11, align: 'center', color: C.purple, weight: 'bold' });
  say(g, 322, v.t(!s.go ? 'sk.ready' : p.ma === p.mb ? 'sk.same' : 'sk.lighter'), C.soft);
}

// ── Momentum ──────────────────────────────────────────────────────────────

function carts(g: Pen, s: S, p: P, v: ViewInfo): void {
  const X = (x: number) => 180 + x * 40;
  g.rect(0, 128, g.w, 6, { fill: C.metalDark });
  g.rect(0, 134, g.w, H - 134, { fill: C.wash });
  const one = (x: number, m: number, vel: number, color: string, name: string, side: 1 | -1) => {
    g.rect(X(x) - 18, 104, 36, 14, { fill: color, r: 2, hatch: side < 0 ? 'rgba(255,255,255,.35)' : undefined });
    g.circle(X(x) - 11, 122, 6, { fill: C.ink });
    g.circle(X(x) + 11, 122, 6, { fill: C.ink });
    for (let i = 0; i < m; i++) g.rect(X(x) - 14, 96 - i * 8, 28, 7, { fill: C.metal, color: C.metalDark, width: 0.8, r: 1 });
    if (p.kind === 'sticky') g.rect(X(x) + side * 18 - (side < 0 ? 2 : 0), 105, 2, 12, { fill: C.purple });
    else g.path(Array.from({ length: 5 }, (_, i) => [X(x) + side * 18, 106 + i * 2.5] as const), { color: C.green, width: 4 });
    const stuck = s.hit && p.kind === 'sticky';
    if (!stuck || side > 0) g.arrow(X(x) + (stuck ? 18 : 0), stuck ? 52 : 96 - m * 8 - 8, vel * 13, 0, { color: C.velocity, width: 4 });
    g.text(X(x), 111, name, { size: 11, weight: 'bold', align: 'center', color: C.paper });
  };
  one(s.a.x, p.m1, s.a.v, M, '1', 1);
  one(s.b.x, p.m2, s.b.v, '#9a5f00', '2', -1);
  if (!s.go) button(g, v.t('c.crash'));
  else say(g, 16, v.t(s.hit ? (p.kind === 'sticky' ? 'ca.stuck' : 'ca.apart') : s.over ? 'ca.miss' : 'ca.before'));
  if (p.kind === 'sticky') {
    for (let q = -5; q <= 5; q++) {
      g.line(guessX.v(q), 148, guessX.v(q), 153, { color: C.soft, width: 1 });
      g.text(guessX.v(q), 142, fmt(q, 0), { size: 10, align: 'center', color: C.soft });
    }
    g.line(guessX.v(-5), 153, guessX.v(5), 153, { color: C.soft, width: 1.2 });
    if (s.hit) g.circle(guessX.v(s.a.v), 153, 5, { fill: C.velocity, color: C.paper });
    marker(g, guessX.v(p.gv), STICKY_Y - 4, `${v.t('ca.guess')} ${fmt(p.gv, 1)} m/s`, 153);
  }
  // Momentum arrows laid tip to tail, before and after.
  const q = momentum(s, p);
  const rows = [
    { y: p.kind === 'sticky' ? 212 : 172, a: q.a0, b: q.b0, title: 'ca.pBefore', on: true },
    { y: p.kind === 'sticky' ? 282 : 262, a: q.a, b: q.b, title: 'ca.pAfter', on: s.hit },
  ];
  const big = Math.max(4, ...rows.flatMap((r) => (r.on ? [Math.abs(r.a), Math.abs(r.b), Math.abs(r.a + r.b)] : [])));
  const k = 118 / big;
  const gap = p.kind === 'sticky' ? 14 : 18;
  for (const r of rows) {
    g.line(150, r.y + 6, 150, r.y + 8 + gap * 3, { color: C.faint, width: 1, dash: [3, 3] });
    g.text(10, r.y - 4, v.t(r.title), { size: 11.5, weight: 'bold' });
    if (!r.on) {
      g.text(150, r.y + 8 + gap * 1.5, '?', { size: 20, align: 'center', color: C.faint, weight: 'bold', bg: C.wash });
      continue;
    }
    [[0, r.a, M, 'cart1'], [r.a, r.b, '#9a5f00', 'cart2'], [0, r.a + r.b, C.total, 'total']].forEach(([from, len, color, key], i) => {
      const y = r.y + 12 + i * gap;
      const shift = 150 + (from as number) * k;
      if (Math.abs(len as number) * k < 1.5) g.circle(shift, y, 3, { fill: color as string });
      else g.arrow(shift, y, (len as number) * k, 0, { color: color as string, width: i === 2 ? 6 : 4.5 });
      g.text(g.w - 8, y, `${v.t(key as string)}${v.numbers ? `: ${fmt(len as number, 1)}` : ''}`, { size: 11, align: 'right', color: color as string, weight: 'bold' });
    });
  }
}
