import { fmt } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { bulb } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import type { V3 } from '../../engines/fields/field';
import { camera, drawParts, flemingHand } from '../../engines/fields/hands';
import { amps, APPS, currentDir, draws, fieldDir, GUESSES, HANG, push, RATING, total, type P, type S } from './model';

export const H = 344;
const [YAW, PITCH] = [-0.62, 0.36];
const cam = camera(128, 172, 1, YAW, PITCH);
const PX = 1300; // pixels per metre of hanging length
const L = HANG * PX;
const FIELD = '#7a4fa3';
export const guessAt = (i: number) => ({ x: 92 + i * 42, y: 320 });

type Pt = [number, number];
const on = (x: number, y: number, z: number): Pt => {
  const q = cam([x, y, z]);
  return [q[0], q[1]];
};
/** Box seen from the front, right and above. */
function box(g: Pen, [x0, x1]: Pt, [y0, y1]: Pt, [z0, z1]: Pt, color: string): void {
  const o = { color: C.ink, width: 1.2, closed: true };
  g.path([on(x0, y1, z0), on(x1, y1, z0), on(x1, y1, z1), on(x0, y1, z1)], { ...o, fill: mix(color, '#ffffff', 0.35) });
  g.path([on(x1, y0, z0), on(x1, y1, z0), on(x1, y1, z1), on(x1, y0, z1)], { ...o, fill: mix(color, '#16254a', 0.25) });
  g.path([on(x0, y0, z1), on(x1, y0, z1), on(x1, y1, z1), on(x0, y1, z1)], { ...o, fill: color });
}

function flow(g: Pen, pts: Pt[], I: number, clock: number, gap = 22, r = 2.8): void {
  if (!I) return;
  const path = I > 0 ? pts : [...pts].reverse();
  let left = (clock * 14 * Math.min(9, Math.abs(I))) % gap;
  for (let i = 1; i < path.length; i++) {
    const [[x1, y1], [x2, y2]] = [path[i - 1], path[i]];
    const len = Math.hypot(x2 - x1, y2 - y1);
    for (; left < len; left += gap) g.circle(x1 + ((x2 - x1) * left) / len, y1 + ((y2 - y1) * left) / len, r, { fill: C.sun, color: C.ink, width: 0.7 });
    left -= len;
  }
}

function pushView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.day, C.dayLow);
  const I = amps(p);
  const top = L; // height of the support above the hanging rod
  const [rx, ry] = [Math.sin(s.rod.th) * L, L - Math.cos(s.rod.th) * L];
  const [zf, zb] = [66, -66];
  // Support and the wire at the back
  g.line(...on(0, top, zb), ...on(rx, ry, zb), { color: C.copper, width: 2.2 });
  box(g, [-96, -66], [-58, 58], [-30, 30], C.metal);
  const N = p.flip ? C.south : C.north;
  const Sth = p.flip ? C.north : C.south;
  box(g, [-66, 58], [-58, -32], [-30, 30], N);
  const lines = (z: number) => {
    if (!p.field) return;
    for (const x of [-40, 0, 40]) {
      const [a, b] = [on(x, -31, z), on(x, 31, z)];
      const [q0, q1] = p.flip ? [b, a] : [a, b];
      g.arrow(q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1], { color: FIELD, width: 1.8, head: 8, alpha: 0.85 });
    }
  };
  lines(-14);
  g.line(...on(rx, ry, zb - 6), ...on(rx, ry, zf + 6), { color: C.ink, width: 9 });
  g.line(...on(rx, ry, zb - 6), ...on(rx, ry, zf + 6), { color: '#c3ccd8', width: 6.5 });
  lines(22);
  box(g, [-66, 58], [32, 58], [-30, 30], Sth);
  for (const [y, k] of [[-45, p.flip ? 'S' : 'N'], [45, p.flip ? 'N' : 'S']] as const) g.text(...on(-4, y, 30), k, { size: 17, weight: 'bold', color: C.paper, align: 'center' });
  // Support bar and the wire in front
  g.line(...on(0, top, zb - 10), ...on(0, top, zf + 10), { color: C.woodDark, width: 8 });
  g.line(...on(0, top, zf), ...on(rx, ry, zf), { color: C.copper, width: 2.2 });
  const path = [on(0, top, zf), on(rx, ry, zf), on(rx, ry, zb), on(0, top, zb)];
  flow(g, path.slice(0, 2), p.reverse ? -I : I, v.clock);
  flow(g, [path[1], on(rx, ry, 31)], p.reverse ? -I : I, v.clock);
  const rest = on(0, 0, zf + 6);
  g.line(rest[0], rest[1] - 14, rest[0], rest[1] + 14, { color: C.soft, width: 1.4, dash: [3, 3] });
  const F = push(p)[0];
  if (I) {
    const a = on(rx, ry, 48);
    const k = Math.sign(F) * (26 + 900 * Math.abs(F));
    const b = on(rx + k, ry, 48);
    g.arrow(a[0], a[1], b[0] - a[0], b[1] - a[1], { color: C.force, width: 5 });
    g.text(Math.max(22, b[0]), b[1] + 17, t('push'), { size: 12, weight: 'bold', color: C.force, align: 'center', bg: 'rgba(255,255,255,.8)' });
  }
  // Which way the current flows in the front wire, or will flow once it is switched on
  const c = on(-20, L * 0.98, zf);
  const d = p.reverse ? -1 : 1;
  g.arrow(c[0], c[1] - d * 16, 0, d * 32, { color: C.current, width: 3.5, alpha: I ? 1 : 0.6 });
  g.text(c[0] - 6, c[1], t(I ? 'current' : 'willFlow'), { size: 11.5, weight: 'bold', align: 'right', wrap: 62 });
  if (p.hand && !I) g.text(290, 150, t('ownHand'), { size: 12.5, align: 'center', wrap: 118, weight: 'bold', color: C.soft });
  else if (p.hand) {
    // Leave room on the side the fingers point to.
    const hc = camera(292 - 10 * (Math.sign(F) - currentDir(p)[2]), 168, 1, -0.85, 0.42);
    const hand = flemingHand(hc, 6.4, [0, 0, 0], fieldDir(p), currentDir(p));
    g.text(290, 14, t('leftHand'), { size: 12, weight: 'bold', align: 'center' });
    drawParts(g, hand.parts);
    const mid = hc([0, 0, 0]);
    const tags = ([['field', FIELD], ['current', '#9a6a00'], ['push', C.force]] as const).map(([k, color]) => {
      const q = hc(hand.tips[k]);
      const [dx, dy] = [q[0] - mid[0], q[1] - mid[1]];
      const n = Math.hypot(dx, dy) || 1;
      return { k, color, x: Math.min(332, Math.max(236, q[0] + (dx / n) * 26)), y: q[1] + (dy / n) * 15 };
    });
    // Two fingers can point almost the same way on the screen: keep their names apart.
    tags.sort((a, b) => a.y - b.y).forEach((q, i) => {
      if (i && q.y - tags[i - 1].y < 17 && Math.abs(q.x - tags[i - 1].x) < 52) q.y = tags[i - 1].y + 17;
      g.text(q.x, q.y, t(q.k), { size: 12, weight: 'bold', color: q.color, align: 'center', bg: 'rgba(255,255,255,.88)' });
    });
  }
  // Guess strip
  g.rect(0, 294, 360, 50, { fill: C.paper });
  g.line(0, 294, 360, 294, { color: C.line, width: 1 });
  g.text(8, 320, t(p.on ? 'guessWas' : 'guess'), { size: 11, wrap: 62, weight: 'bold' });
  GUESSES.forEach((k, i) => {
    const { x, y } = guessAt(i);
    const mine = (p.on ? s.trial?.guess : s.guess) === k;
    const done = p.on && mine && s.result !== null;
    g.rect(x - 19, y - 19, 38, 38, { fill: done ? (s.result ? '#c9ecdf' : '#fbdccb') : mine ? '#fff0b8' : C.wash, color: mine ? C.ink : C.line, width: mine ? 2 : 1, r: 8 });
    const [dx, dy] = k === 'left' ? [-1, 0] : k === 'right' ? [1, 0] : k === 'up' ? [0, -1] : [0.68, -0.52];
    g.arrow(x - dx * 12, y - dy * 12 - (k === 'along' ? 2 : 0), dx * 24, dy * 24, { color: p.on && !mine ? C.faint : C.ink, width: 3 });
    if (done) g.text(x + 13, y + 13, s.result ? '✓' : '✗', { size: 13, weight: 'bold', color: s.result ? '#00664b' : C.red, align: 'center' });
  });
  const n = Object.keys(s.right).length;
  g.text(302, 310, t('setups'), { size: 10.5, align: 'center' });
  for (let i = 0; i < 4; i++) g.circle(275 + i * 18, 328, 6, { fill: i < n ? C.green : C.wash, color: C.soft, width: 1.2 });
}

/* ---- House ---- */
const LIVE = C.red;
const EARTH = C.green;
const ROWS = [{ live: 32, neutral: 112, earth: 122 }, { live: 156, neutral: 236, earth: 246 }];
const COL = [130, 215, 300];
const TINT = ['#f0c832', '#56b4e9', '#a8488a', '#0072b2', '#e69f00', '#d55e00'];
export const appAt = (i: number) => ({ x: COL[i % 3], y: ROWS[APPS[i].circuit].live + 34 });

function appliance(g: Pen, id: string, x: number, y: number, live: boolean, clock: number): void {
  const off = C.metal;
  if (id === 'lamp') bulb(g, x, y - 3, 10, live ? 1 : 0);
  else if (id === 'fan') {
    const a = live ? clock * 9 : 0.4;
    for (let i = 0; i < 3; i++) g.ellipse(x + Math.cos(a + i * 2.094) * 9, y + Math.sin(a + i * 2.094) * 9, 9, 4, { fill: live ? C.wood : off, color: C.ink, width: 0.8 }, a + i * 2.094);
    g.circle(x, y, 4, { fill: C.ink });
  } else if (id === 'tv') {
    g.rect(x - 17, y - 12, 34, 22, { fill: C.ink, r: 2 });
    g.rect(x - 14, y - 9, 28, 16, { fill: live ? mix(C.sky, C.green, 0.5 + 0.5 * Math.sin(clock * 3)) : '#3a4660' });
  } else if (id === 'geyser') {
    g.rect(x - 11, y - 16, 22, 30, { fill: C.paper, color: C.ink, width: 1.4, r: 6 });
    g.circle(x, y + 7, 3, { fill: live ? C.hot : off });
    if (live) for (let i = -1; i <= 1; i++) g.line(x + i * 6, y - 4 + Math.sin(clock * 5 + i) * 2, x + i * 6, y - 11, { color: C.hot, width: 1.8 });
  } else if (id === 'iron') {
    g.path([[x - 17, y + 9], [x + 18, y + 9], [x + 6, y - 3], [x - 13, y - 3]], { fill: live ? '#e58a5a' : off, color: C.ink, width: 1.2, closed: true });
    g.path([[x - 11, y - 4], [x - 9, y - 13], [x + 4, y - 13], [x + 4, y - 4]], { color: C.ink, width: 3 });
  } else {
    g.rect(x - 17, y - 13, 34, 25, { fill: C.metalDark, color: C.ink, width: 1.2, r: 3 });
    for (let i = 0; i < 3; i++) g.line(x - 12, y - 7 + i * 7, x + 12, y - 7 + i * 7, { color: live ? '#ff9a3c' : '#3a4660', width: 3 });
  }
}

function house(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg('#f7f1e6');
  const box = { x: 6, w: 34 };
  g.rect(box.x, 18, box.w, 236, { fill: '#e2e8f1', color: C.ink, width: 1.2, r: 4 });
  g.text(box.x + box.w / 2, 136, t('mains'), { size: 12, weight: 'bold', align: 'center', rotate: -Math.PI / 2 });
  ROWS.forEach((r, c) => {
    const f = s.fuses[c];
    const I = total(s, p, c);
    const end = 344;
    g.line(box.x + box.w, r.earth, end, r.earth, { color: EARTH, width: 3 });
    g.line(box.x + box.w, r.neutral, end, r.neutral, { color: C.ink, width: 3 });
    g.line(box.x + box.w, r.live, end, r.live, { color: f.blown ? mix(LIVE, '#ffffff', 0.6) : LIVE, width: 3 });
    g.text(end, r.live - 9, t('live'), { size: 10, align: 'right', color: LIVE, weight: 'bold' });
    g.text(46, r.neutral - 9, t('neutral'), { size: 10, weight: 'bold' });
    g.text(46, r.earth + 9, t('earth'), { size: 10, color: '#00664b', weight: 'bold' });
    // Fuse
    const k = Math.min(1, f.heat / 1.2);
    g.rect(52, r.live - 11, 40, 22, { fill: C.paper, color: C.ink, width: 1.4, r: 4 });
    if (f.blown) {
      g.line(56, r.live, 66, r.live + 2, { color: C.metalDark, width: 2 });
      g.line(78, r.live + 2, 88, r.live, { color: C.metalDark, width: 2 });
      if (f.since < 0.5) for (let i = 0; i < 8; i++) g.line(72 + Math.cos(i * 0.785) * 5, r.live + Math.sin(i * 0.785) * 5, 72 + Math.cos(i * 0.785) * 18, r.live + Math.sin(i * 0.785) * 18, { color: C.sun, width: 2.5 });
    } else g.path([[56, r.live], [64, r.live - 4], [72, r.live + 3], [80, r.live - 4], [88, r.live]], { color: mix(C.metalDark, '#ff5a1f', k), width: 1.6 + k });
    g.text(72, r.live + 20, t(f.blown ? 'melted' : 'fuse', { n: RATING[c] }), { size: 10.5, align: 'center', weight: 'bold', color: f.blown ? C.red : C.ink });
    // The live wire carries the sum: less is left after each appliance.
    let left = I;
    [box.x + box.w, ...COL].forEach((x, i, xs) => {
      if (i) flow(g, [[i === 1 ? 92 : xs[i - 1], r.live], [x, r.live]], left > 0.01 ? 1 + Math.min(left, 30) / 3 : 0, v.clock, 17, 2.4);
      if (i) left -= draws(s, APPS.findIndex((a) => a.circuit === c) + i - 1);
    });
  });
  APPS.forEach((a, i) => {
    const r = ROWS[a.circuit];
    const { x, y } = appAt(i);
    const I = draws(s, i);
    const plugged = s.plugged[a.id];
    g.line(x, r.live, x, y - 21, { color: LIVE, width: 2.4 });
    if (!plugged) g.line(x, y - 21, x - 9, y - 13, { color: C.metalDark, width: 3 });
    else g.line(x, y - 21, x, y - 12, { color: C.metalDark, width: 3 });
    g.line(x, y + 12, x, r.neutral, { color: C.ink, width: 2.4 });
    if (i !== 0 && i !== 2) g.path([[x + 14, y + 6], [x + 24, y + 6], [x + 24, r.earth]], { color: EARTH, width: 1.6 });
    appliance(g, a.id, x, y, I > 0, v.clock);
    flow(g, [[x, r.live], [x, y - 14]], I ? 1 + I / 3 : 0, v.clock, 13, 2.2);
    flow(g, [[x, y + 14], [x, r.neutral]], I ? 1 + I / 3 : 0, v.clock, 13, 2.2);
    g.text(x - 5, y + 21, t(`app.${a.id}`), { size: 10.5, align: 'right', weight: 'bold' });
    g.text(x - 5, y + 33, v.numbers && I ? `${fmt(I, I < 1 ? 2 : 1)} A` : `${a.watts} W`, { size: 10, align: 'right', color: I ? C.ink : C.soft });
  });
  // Fault on the power circuit
  const r = ROWS[1];
  if (p.fault === 'short') {
    g.path([[340, r.live], [346, r.live + 24], [336, r.live + 48], [342, r.neutral]], { color: C.red, width: 3.5 });
    g.text(46, r.live + 41, t('short'), { size: 10, weight: 'bold', color: C.red, wrap: 42 });
  } else if (p.fault === 'earth') {
    const q = appAt(4);
    g.path([[q.x, q.y - 16], [q.x + 10, q.y - 12], [q.x + 14, q.y + 2]], { color: C.red, width: 3 });
    g.path([[q.x + 14, q.y + 6], [q.x + 24, q.y + 6], [q.x + 24, r.earth]], { color: C.sun, width: 3.5, dash: [4, 3] });
    g.text(46, r.live + 41, t('leak'), { size: 10, weight: 'bold', color: C.red, wrap: 42 });
  }
  // Stacked bars of current
  g.rect(0, 262, 360, H - 262, { fill: C.paper });
  g.line(0, 262, 360, 262, { color: C.line, width: 1 });
  ROWS.forEach((_, c) => {
    const y = 270 + c * 28;
    const f = s.fuses[c];
    const scale = 150 / RATING[c];
    g.text(6, y + 9, t(c ? 'power' : 'lighting'), { size: 11.5, weight: 'bold' });
    g.rect(74, y, 210, 18, { fill: C.wash, r: 2 });
    const I = total(s, p, c);
    let x = 74;
    APPS.forEach((a, i) => {
      if (a.circuit !== c) return;
      const w = Math.min(draws(s, i) * scale, 284 - x);
      if (w > 0.2) g.rect(x, y, w, 18, { fill: TINT[i], color: C.ink, width: 0.8, hatch: i % 2 ? 'rgba(255,255,255,.55)' : undefined });
      x += w;
    });
    if (I > 60) g.rect(74, y, 210, 18, { fill: C.red, hatch: C.sun });
    g.line(224, y - 4, 224, y + 22, { color: C.ink, width: 2, dash: [4, 2] });
    g.text(290, y + 9, f.blown ? t('cut') : I > 60 ? `${fmt(I, 0)} A` : `${fmt(I, 1)} A`, { size: 13, weight: 'bold', color: I > RATING[c] || f.blown ? C.red : C.ink });
  });
  const f = s.fuses.find((q) => q.blown);
  const msg = f ? t(`why.${f.cause}`, { a: f.amps > 60 ? Math.round(f.amps / 10) * 10 : fmt(f.amps, 1) }) : t('limit');
  g.text(6, 333, msg, { size: 11, weight: f ? 'bold' : 'normal', color: f ? C.red : C.soft });
}

export const draw = (g: Pen, s: S, p: P, v: ViewInfo): void => (p.view === 'push' ? pushView : house)(g, s, p, v);
