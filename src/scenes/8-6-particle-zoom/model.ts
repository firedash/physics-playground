import { Discs, packed, scattered } from '../../engines/particles/discs';

export type P = {
  view: string;
  heat: number;
  push: number;
  medium: string;
  warm: number;
  trail: boolean;
  gaps: boolean;
};

/** Physics steps of the disc engine in one scene step: 5 time units each second. */
const SUB = 2;
/** Push of ordinary air on the plunger, in engine units. */
const AIR = 0.028;
export const ROOM = { w: 30, h: 20 };
export const TUBE = { h: 11, gas: 23.5, liquid: 23.4 };
export const TANK: Record<string, { w: number; h: number; n: number }> = {
  water: { w: 18, h: 14, n: 150 },
  air: { w: 26, h: 17, n: 70 },
};
/** Share of the way from "one drop" to "evenly spread" that counts as fully spread. */
export const SPREAD = 0.85;

export type State = 'solid' | 'liquid' | 'gas';
export interface S {
  t: number;
  a: Discs;
  /** The water syringe; unused in other views. */
  b: Discs;
  /** The particle that is followed, and where it has been. */
  mark: number;
  trail: [number, number][];
  /** Close neighbours, averaged over about a second. */
  near: number;
  speed: number;
  seen: Set<State>;
  /** Which particles are ink or smoke. */
  ink: boolean[];
  spread: number;
  spread0: number;
  /** Seconds the ink took to spread out, or null while it is still spreading. */
  done: number | null;
  /** Smoothed syringe volumes, as a share of the starting volume. */
  vGas: number;
  vWater: number;
  held: number;
}

export function init(p: P): S {
  const temp = p.heat / 100;
  let a: Discs;
  let b = new Discs([[1, 1]], { w: 3, h: 3, temp: 0.01 });
  let ink: boolean[] = [];
  let mark = 44;
  if (p.view === 'squeeze') {
    a = new Discs(scattered(20, TUBE.gas, TUBE.h, 5), { w: TUBE.gas, h: TUBE.h, temp: 0.35, attract: 0 });
    b = new Discs(scattered(150, TUBE.liquid, TUBE.h), { w: TUBE.liquid, h: TUBE.h, temp: 0.36 });
    a.push = b.push = AIR * p.push;
    // Water starts settled, so that only the push can move its plunger.
    b.tau = 0.2;
    b.drag = 12;
    a.drag = 0.8;
    for (let i = 0; i < 700; i++) b.step();
    mark = 9;
  } else if (p.view === 'ink') {
    const k = TANK[p.medium];
    a = new Discs(scattered(k.n, k.w, k.h), { w: k.w, h: k.h, temp: p.warm / 100, attract: 0 });
    for (let i = 0; i < 300; i++) a.step();
    // The drop is the third of the particles nearest the tip of the dropper, in the middle.
    const far = Array.from({ length: k.n }, (_, i) => Math.hypot(a.x[i] - k.w / 2, a.y[i] - k.h / 2));
    const edge = [...far].sort((m, n) => m - n)[Math.round(k.n * 0.3)];
    ink = far.map((d) => d < edge);
    mark = far.indexOf(Math.min(...far));
  } else {
    a = new Discs(packed(90, 10, 9.5, 0.6), { ...ROOM, temp: Math.min(temp, 0.3), gravity: 0.05 });
    a.temp = temp;
  }
  const s: S = { t: 0, a, b, mark, trail: [], near: a.neighbours(), speed: a.speed(), seen: new Set(), ink, spread: 0, spread0: 0, done: null, vGas: 1, vWater: 1, held: 0 };
  s.spread0 = spreadOf(s, p);
  return s;
}

export function stateOf(s: S): State {
  return s.near > 4.65 ? 'solid' : s.near > 2.75 ? 'liquid' : 'gas';
}

/** 0 for a drop in the middle, 1 when the coloured particles are as scattered as an even mix. */
function spreadOf(s: S, p: P): number {
  if (!s.ink.length) return 0;
  const { w, h } = TANK[p.medium];
  let sum = 0;
  let n = 0;
  s.ink.forEach((on, i) => {
    if (!on) return;
    n++;
    sum += (s.a.x[i] - w / 2) ** 2 + (s.a.y[i] - h / 2) ** 2;
  });
  const wide = Math.sqrt(sum / n / ((w * w + h * h) / 12));
  return Math.max(0, Math.min(1, (wide - s.spread0) / (1 - s.spread0)));
}

export function step(s: S, p: P, dt: number): void {
  s.t += dt;
  for (let i = 0; i < SUB; i++) {
    s.a.step();
    if (p.view === 'squeeze') s.b.step();
  }
  const k = dt / 0.8;
  s.speed += (s.a.speed() - s.speed) * k;
  if (p.view === 'states') {
    s.near += (s.a.neighbours() - s.near) * k;
    if (s.t > 1) s.seen.add(stateOf(s));
  } else if (p.view === 'squeeze') {
    s.vGas += (s.a.w / TUBE.gas - s.vGas) * k;
    s.vWater += (s.b.w / TUBE.liquid - s.vWater) * k;
    s.held = s.vGas <= 0.5 ? s.held + dt : 0;
  } else {
    s.spread += (spreadOf(s, p) - s.spread) * k * 0.5;
    if (s.done === null && s.spread >= SPREAD) s.done = s.t;
  }
  const last = s.trail[s.trail.length - 1];
  const x = s.a.x[s.mark];
  const y = s.a.y[s.mark];
  if (!last || Math.hypot(last[0] - x, last[1] - y) > 0.12) {
    s.trail.push([x, y]);
    if (s.trail.length > 160) s.trail.shift();
  }
}

/** Average distance from a particle to its nearest neighbour, in particle widths. */
export function spacing(d: Discs): number {
  let sum = 0;
  for (let i = 0; i < d.n; i++) {
    let best = 1e9;
    for (let j = 0; j < d.n; j++) if (j !== i) best = Math.min(best, (d.x[i] - d.x[j]) ** 2 + (d.y[i] - d.y[j]) ** 2);
    sum += Math.sqrt(best);
  }
  return sum / d.n;
}

export const pushOf = (p: P) => AIR * p.push;
