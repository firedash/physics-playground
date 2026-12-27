import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { barMagnet, compass } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { turnsAt, type V3 } from '../../engines/fields/field';
import { camera, drawParts, gripHand } from '../../engines/fields/hands';
import { amps, answers, body, coilOf, CX, CY, PPM, type P, type S } from './model';

export const H = 336;
const LINE = '#7a4fa3';
/** Camera for the card: 20 px to a centimetre. */
const PITCH = 0.62;
export const CARD = { x: 180, y: 206, k: 20, sq: Math.sin(PITCH) };
const cam = camera(CARD.x, CARD.y, CARD.k, 0, PITCH);
export const onCard = (x: number, y: number) => [CARD.x + x * CARD.k, CARD.y - y * CARD.k * CARD.sq] as const;
export const offCard = (px: number, py: number) => [(px - CARD.x) / CARD.k, (CARD.y - py) / (CARD.k * CARD.sq)] as const;

const flat = (g: Pen, x: number, y: number, fn: () => void) => g.at(...onCard(x, y), fn, 0, 1, CARD.sq);
/** Small needle only, for the grid. */
function tiny(g: Pen, x: number, y: number, a: number, alpha: number): void {
  const [c, n] = [Math.cos(a), Math.sin(a)];
  const half = (k: number, color: string) => g.path([[x + c * 9 * k, y + n * 9 * k], [x - n * 2.4, y + c * 2.4], [x + n * 2.4, y - c * 2.4]], { fill: color, closed: true, alpha });
  half(-1, C.faint);
  half(1, C.north);
}
/** Dots of charge drifting along the near side of a turn, from top to bottom for positive current. */
function drift(g: Pen, x: number, rx: number, ry: number, I: number, clock: number, r = 2.6): void {
  if (!I) return;
  const u = (clock * 0.22 * Math.abs(I)) % (1 / 3);
  for (let i = 0; i < 3; i++) {
    const a = (I > 0 ? u + i / 3 : 1 - u - i / 3) * Math.PI;
    g.circle(x - Math.sin(a) * rx, CY - Math.cos(a) * ry, r, { fill: C.sun, color: C.ink, width: 0.7 });
  }
}

function handBox(g: Pen, I: number, v: ViewInfo): void {
  const x = 246;
  g.rect(x, 232, 110, 100, { fill: C.paper, color: C.line, width: 1, r: 6 });
  if (!I) return void g.text(x + 55, 280, v.t('noCurrent'), { size: 11, align: 'center', color: C.soft });
  const d = Math.sign(I);
  const c = camera(x + 53 - d * 4, 272, 1, 0.15, 0.3);
  const parts = gripHand(c, 4, [0, 0, 0], [d, 0, 0], [0, d, 0], [-0.35 * d, 0.45 * d, -0.82]);
  const [a, b] = [c([-46, 0, 0]), c([46, 0, 0])];
  parts.push({ depth: 0, draw: (q) => q.line(a[0], a[1], b[0], b[1], { color: C.metal, width: 13 }) });
  g.clip(x, 233, 110, 98, () => drawParts(g, parts));
  g.text(x + 55 + d * 46, 270, 'N', { size: 14, weight: 'bold', align: 'center', color: C.north, bg: C.paper });
  g.text(x + 55, 315, v.t('handCoil'), { size: 10.5, align: 'center', wrap: 100 });
}

function wireView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.dayLow);
  const I = amps(p);
  const edge = ([[-8.4, 6.2], [8.4, 6.2], [8.4, -7.2], [-8.4, -7.2]] as const).map(([x, y]) => onCard(x, y));
  const bottom = cam([0, -5.4, 0]);
  const top = [CARD.x, 6];
  g.line(CARD.x, CARD.y, bottom[0], bottom[1] + 40, { color: C.copper, width: 6 });
  g.path(edge, { fill: '#fbf6ea', color: C.woodDark, width: 1.5, closed: true });
  if (p.lines) {
    [1, 1.6, 2.55, 4, 6.2].forEach((r, i) => {
      const a = p.current && p.on ? 0.95 : 0.15;
      flat(g, 0, 0, () => g.circle(0, 0, r * CARD.k, { color: LINE, width: 1 + 0.18 * Math.abs(I), alpha: a }));
      if (!I) return;
      for (let k = 0; k < (i < 2 ? 2 : 4); k++) {
        const w = Math.PI * (0.27 + (i % 2) * 0.23) + (k * 2 * Math.PI) / (i < 2 ? 2 : 4);
        const at = (e: number) => onCard(r * Math.cos(w + (e * 0.25 * Math.sign(I)) / r), r * Math.sin(w + (e * 0.25 * Math.sign(I)) / r));
        const [q0, q1] = [at(-1), at(1)];
        g.arrow(q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1], { color: LINE, width: 1, head: 9 });
      }
    });
  }
  const good = answers(p);
  s.marks.forEach((q, i) => {
    flat(g, q.x, q.y, () => compass(g, 0, 0, 20, -q.n.a));
    const [x, y] = onCard(q.x, q.y);
    g.text(x + (i === 3 ? -29 : i === 1 ? 29 : -29), y + (i === 0 ? 6 : i === 2 ? -4 : 0), 'ABCD'[i], { size: 13, weight: 'bold', align: 'center', bg: 'rgba(251,246,234,.9)' });
    const shown = p.on ? s.checked?.[i] : s.guess[i];
    if (shown === undefined) return;
    const w = (shown * Math.PI) / 2;
    const color = !p.on ? C.blue : shown === good[i] ? C.green : C.red;
    const [dx, dy] = [Math.cos(w) * 30, -Math.sin(w) * 30 * CARD.sq];
    g.arrow(x - dx * 0.2, y - dy * 0.2, dx * 1.2, dy * 1.2, { color, width: 3.5 });
    if (p.on) g.text(x + (i === 3 ? -29 : i === 1 ? 29 : -29), y + (i === 0 ? 21 : i === 2 ? -19 : 15), shown === good[i] ? '✓' : '✗', { size: 13, weight: 'bold', color, align: 'center' });
  });
  flat(g, s.probe.x, s.probe.y, () => compass(g, 0, 0, 22, -s.probe.n.a, { face: '#fff6d6' }));
  // Wire above the card, with the hand round it
  const up = p.reverse ? -1 : 1;
  const wire = () => {
    g.line(CARD.x, CARD.y, top[0], top[1], { color: C.copper, width: 6 });
    if (I) {
      const u = (v.clock * 16 * p.current) % 30;
      for (let y = CARD.y - (up > 0 ? u : 30 - u); y > 0; y -= 30) g.circle(CARD.x, y, 3.2, { fill: C.sun, color: C.ink, width: 0.7 });
    }
  };
  if (p.hand) {
    const c = camera(CARD.x, 74, 1, 0.1, 0.35);
    const d = up as 1 | -1;
    const arm: V3 = [-0.86 * d, -0.1, -0.5];
    drawParts(g, [...gripHand(c, 6.4, [0, 0, 0], [0, d, 0], [-d, 0, 0], arm), { depth: 0, draw: wire }]);
  } else wire();
  g.arrow(CARD.x + up * 36, 81 + up * 19, 0, -up * 38, { color: C.current, width: 4 });
  g.text(CARD.x + up * 46, 81, t('current'), { size: 12, weight: 'bold', align: up > 0 ? 'left' : 'right' });
  if (p.hand) g.text(350, 12, t('handWire'), { size: 11, align: 'right', wrap: 124, base: 'top', color: C.soft });
  if (!p.on) g.text(180, 322, t('guessHint'), { size: 11.5, align: 'center', bg: 'rgba(255,255,255,.92)', weight: 'bold' });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  if (p.view === 'wire') return wireView(g, s, p, v);
  const t = v.t;
  const mag = p.view === 'magnet';
  g.bg(C.dayLow);
  const I = mag ? (p.flip ? -1 : 1) : amps(p);
  const { a, b } = body(p);
  if (p.map) for (const q of s.grid) tiny(g, q.x, q.y, q.n.a, 0.85);

  const rx = p.view === 'loop' ? 17 : 6;
  const xs = p.view === 'solenoid' ? turnsAt(coilOf(p)).map((x) => CX + x * PPM) : [CX];
  const coil = (near: boolean) => {
    for (const x of xs) g.path(Array.from({ length: 19 }, (_, i) => [x + (near ? -1 : 1) * Math.sin((i * Math.PI) / 18) * rx, CY - Math.cos((i * Math.PI) / 18) * b] as const), { color: near ? C.copper : '#9c6a48', width: p.view === 'loop' ? Math.min(8, 3.4 + p.turns * 0.45) : 3 });
  };
  if (!mag) coil(false);
  if (p.core && p.view === 'solenoid') g.rect(CX - a - 12, CY - 13, 2 * a + 24, 26, { fill: C.metal, color: C.metalDark, width: 1.2, r: 4 });

  const run = (pts: (readonly [number, number])[], o: { color: string; width: number; alpha?: number }) => g.ray(I < 0 ? [...pts].reverse() : pts, { ...o, arrows: true });
  if (p.lines && I) for (const l of s.map) run(l, { color: LINE, width: mag ? 1.4 : 0.9 + 0.25 * p.current, alpha: 0.8 });
  if (mag) {
    for (const l of s.kept) g.ray(l, { color: LINE, width: 1.8, arrows: true });
    g.ray(s.trace, { color: C.green, width: 3, arrows: true });
    // The magnet covers the lines unless the student looks inside.
    g.fade(p.inside ? 0.45 : 1, () => barMagnet(g, CX, CY, 2 * a, 2 * b, p.flip ? Math.PI : 0));
    if (p.inside) {
      g.clip(CX - a, CY - b, 2 * a, 2 * b, () => {
        for (const l of [...s.kept, s.trace]) g.ray(l, { color: C.ink, width: 2.4, arrows: true });
      });
      for (const e of [1, -1]) g.text(CX + e * (a - 11), CY, e * I > 0 ? 'N' : 'S', { size: 15, weight: 'bold', align: 'center', color: C.paper, bg: e * I > 0 ? C.north : C.south });
    }
    g.text(180, 318, t(p.inside ? 'inside' : 'dragHint'), { size: 11.5, align: 'center', bg: 'rgba(255,255,255,.92)', weight: 'bold' });
  } else {
    coil(true);
    for (const x of p.view === 'loop' ? xs : xs.filter((_, i) => i % 2 === 0)) drift(g, x, rx, b, I, v.clock, p.view === 'loop' ? 4 : 2.6);
    if (p.view === 'loop') {
      for (const e of [1, -1]) {
        const y = CY - e * b;
        g.circle(CX, y, 8, { fill: C.paper, color: C.copper, width: 2.5 });
        if (e * I > 0) g.circle(CX, y, 3, { fill: C.ink });
        else if (I) {
          g.line(CX - 4, y - 4, CX + 4, y + 4, { width: 2 });
          g.line(CX - 4, y + 4, CX + 4, y - 4, { width: 2 });
        }
      }
      g.text(8, 270, t('dotCross'), { size: 11, wrap: 220, bg: 'rgba(255,255,255,.88)' });
    }
    if (p.poles && I) {
      for (const e of [1, -1]) g.text(CX + e * (a + (p.view === 'loop' ? 22 : 24)), CY - (p.view === 'loop' ? 20 : 0), e * I > 0 ? 'N' : 'S', { size: 17, weight: 'bold', align: 'center', color: e * I > 0 ? C.north : C.south, bg: C.paper });
    }
    for (const q of s.spots) {
      const ok = q.change < 0.05;
      g.line(q.x, q.y, q.x, q.y - 17, { width: 1.6 });
      g.path([[q.x, q.y - 17], [q.x + 11, q.y - 13], [q.x, q.y - 9]], { fill: ok ? C.green : C.red, closed: true });
      g.text(q.x + 14, q.y - 13, `${fmt(q.change * 100, 0)}% ${ok ? '✓' : ''}`, { size: 11, weight: 'bold', color: ok ? '#00664b' : C.red, bg: C.paper });
    }
    if (s.spots.length) g.text(8, 270, t('spotKey'), { size: 11, wrap: 220, bg: 'rgba(255,255,255,.88)' });
    if (p.hand) handBox(g, I, v);
  }
  compass(g, s.probe.x, s.probe.y, 17, s.probe.n.a, { face: '#fff6d6' });
}
