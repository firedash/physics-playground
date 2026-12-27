import { Flow, GENTLE } from '../../engines/fluids-heat/convection';
import { clothRest, MATERIALS, Rod, touch } from '../../engines/fluids-heat/rod';
import { rng } from '../../kit/format';

export type P = {
  view: string;
  burner: boolean;
  hot: number;
  colours: boolean;
  flow: boolean;
  where: string;
  flame: number;
  corner: string;
  time: string;
  sun: number;
  shade: boolean;
  space: boolean;
};

export const NAMES = ['copper', 'aluminium', 'iron', 'glass', 'wood'];
/** Pins stuck on with wax, metres from the hot end. */
export const PINS = [0.025, 0.075, 0.125, 0.175];
/** Pixels a pin falls before it lies on its shelf. */
export const SHELF = 14;
export const ROOM = 25;
export const MELT = 55;
/** Real seconds in one second on screen. */
const FAST = { rods: 15, cloth: 60 };

/** Share of sunlight taken in, and how fast the cloth loses heat, W/(m² K). */
export const SOAK = { black: 0.92, white: 0.28 };
export const LOSS = { air: 22, space: 13 };
const SHADE_AIR = 30;

export const GRIDS: Record<string, { nx: number; ny: number }> = { beaker: { nx: 36, ny: 28 }, coast: { nx: 60, ny: 24 } };
/** Sea temperature on the 0 to 1 scale between night land and midday land: water hardly changes from day to night. */
export const SEA = 0.43;
export const degrees = (T: number) => 22 + 14 * T;
export const SHORE = 0.45;

export interface S {
  t: number;
  rods: Rod[];
  /** Drop of each pin below the rod in pixels, −1 while it is still stuck. */
  fallen: number[][];
  /** Rod being touched, or −1. */
  touching: number;
  fluid: Flow;
  specks: { x: number; y: number; tail: [number, number][] }[];
  land: number;
  cloth: { black: number; white: number };
  rand: () => number;
}

export function init(p: P): S {
  const s: S = {
    t: 0,
    rods: NAMES.map((n) => new Rod(MATERIALS[n], ROOM)),
    fallen: NAMES.map(() => PINS.map(() => -1)),
    touching: -1,
    fluid: new Flow({ ...GRIDS[p.where], ...(p.where === 'beaker' ? GENTLE : { drag: 0.1 }), floor: () => null }),
    specks: [],
    land: p.time === 'day' ? 1 : 0,
    cloth: { black: SHADE_AIR, white: SHADE_AIR },
    rand: rng(5),
  };
  setFloor(s, p);
  if (p.view === 'convection' && p.where === 'coast') {
    for (let i = 0; i < 120; i++) s.fluid.step(1 / 60);
    for (let i = 0; i < 80; i++) s.specks.push({ x: 1 + s.rand() * 57, y: 1 + s.rand() * 21, tail: [] });
  }
  return s;
}

export function setFloor(s: S, p: P): void {
  if (p.where === 'coast') s.fluid.o.floor = (x) => (x < SHORE - 0.02 ? s.land : x > SHORE + 0.02 ? SEA : null);
  else s.fluid.o.floor = (x) => ((p.corner === 'left' ? x : 1 - x) < 0.15 && p.flame > 0 ? p.flame / 100 : null);
}

/** Wind along the ground at the shore, cells per second; positive from land to sea. */
export const breeze = (s: S) => (s.fluid.velocity(GRIDS.coast.nx * SHORE - 3, 2)[0] + s.fluid.velocity(GRIDS.coast.nx * SHORE + 3, 2)[0]) / 2;

export const pinsDown = (s: S, i: number) => s.fallen[i].filter((q) => q >= 0).length;
/** Skin temperature when a finger touches the cool end of rod i. */
export const feel = (s: S, i: number) => touch(MATERIALS[NAMES[i]], s.rods[i].at(0.2));

export function step(s: S, p: P, dt: number): void {
  s.t += dt;
  if (p.view === 'conduction') {
    s.rods.forEach((r, i) => {
      r.step(dt * FAST.rods, p.burner ? p.hot : ROOM);
      PINS.forEach((x, j) => {
        const f = s.fallen[i];
        if (f[j] < 0 && r.at(x) >= MELT) f[j] = 0;
        else if (f[j] >= 0) f[j] = Math.min(SHELF, f[j] + dt * (20 + f[j] * 8));
      });
    });
  } else if (p.view === 'convection') {
    if (p.where === 'coast') s.land += ((p.time === 'day' ? 1 : 0) - s.land) * dt * 1.2;
    s.fluid.step(dt);
    if (p.where === 'beaker' && s.specks.length < 170 && s.t > s.specks.length * 0.06) {
      const x = 2 + s.rand() * 2;
      s.specks.push({ x: p.corner === 'left' ? x : GRIDS.beaker.nx - 1 - x, y: 0.6 + s.rand() * 0.8, tail: [] });
    }
    for (const q of s.specks) {
      s.fluid.drift(q, dt);
      if (p.where === 'beaker') continue;
      const t = q.tail[q.tail.length - 1];
      if (!t || Math.hypot(t[0] - q.x, t[1] - q.y) > 0.35) q.tail.push([q.x, q.y]);
      if (q.tail.length > 7) q.tail.shift();
    }
  } else {
    const loss = p.space ? LOSS.space : LOSS.air;
    for (const c of ['black', 'white'] as const) {
      const rest = clothRest(p.shade ? 0 : p.sun * 10, SOAK[c], loss, SHADE_AIR);
      // Cloth and thermometer together hold about 3000 J per m² for each degree.
      s.cloth[c] += ((rest - s.cloth[c]) * loss * FAST.cloth * dt) / 3000;
    }
  }
}
