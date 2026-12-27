import { Flow } from '../../engines/fluids-heat/convection';
import { cyclone, g, jetReach, jetSpeed, KMH, roofLift, warmColumn } from '../../engines/fluids-heat/pressure';
import { rng, TAU } from '../../kit/format';

export type P = {
  view: string;
  face: string;
  force: number;
  level: number;
  tap: boolean;
  cup: number;
  scale: string;
  warm: number;
  drop: number;
  wind: number;
  bags: number;
  hooks: boolean;
  arrows: boolean;
};

/** Brick 20 × 10 × 5 cm: width, height and depth as it stands, in cm. */
export const FACES: Record<string, { w: number; h: number; d: number }> = {
  wide: { w: 20, h: 5, d: 10 },
  side: { w: 20, h: 10, d: 5 },
  end: { w: 5, h: 20, d: 10 },
};
/** Contact area in cm². */
export const area = (face: string) => FACES[face].w * FACES[face].d;
/** Pressure on the clay in pascals. */
export const press = (face: string, force: number) => force / (area(face) * 1e-4);
/** Soft clay gives way by 1 cm for every 1800 Pa. */
export const dent = (face: string, force: number) => press(face, force) / 1800;

/** Bottle on a table: heights in cm above the bottle's base, top hole first. */
export const HOLES = [25, 15, 5];
export const TABLE = 40;
export const CUP = { w: 12, h: 4 };
export const landing = (level: number, hole: number) => jetReach((level - hole) / 100, (TABLE + hole - CUP.h) / 100) * 100;

export const ROOF = { area: 12, weight: 120 * g, nails: 1500, bag: 50 * g, hooks: 15000 };
export const lift = (p: P) => roofLift(p.wind * KMH, ROOF.area);
export const hold = (p: P) => ROOF.weight + ROOF.nails + p.bags * ROOF.bag + (p.hooks ? ROOF.hooks : 0);
/** Wind of the storm in the roof challenge, km/h. */
export const STORM = 100;

/** Radius of strongest wind and edge of the map, km. */
export const EYE = 70;
export const EDGE = 330;
/** Wind (km/h) and pressure (hPa) at a distance from the centre in km. */
export function weather(r: number, p: P) {
  const c = cyclone(r * 1000, EYE * 1000, p.drop * 100);
  return { wind: c.wind / KMH, hpa: 1008 - c.fall / 100 };
}

export interface Run { face: string; force: number }
export interface S {
  t: number;
  /** How far the brick has sunk in, cm. */
  depth: number;
  before: Run | null;
  level: number;
  caught: number;
  flow: Flow;
  specks: { x: number; y: number; tail: [number, number][] }[];
  /** Specks over the cyclone map: distance from the centre in km, angle, age. */
  swirl: { r: number; a: number; age: number }[];
  turn: number;
  /** Wind meter on the map, km from the centre. */
  meter: { x: number; y: number };
  roof: { x: number; y: number; vx: number; vy: number; a: number; off: boolean };
  held: number;
  rand: () => number;
}

export const GRID = { nx: 60, ny: 24 };

export function init(p: P, mem: Record<string, any>): S {
  const rand = rng(8);
  const last = mem.last as Run | undefined;
  if (last && (last.face !== p.face || last.force !== p.force)) mem.before = last;
  const s: S = {
    t: 0,
    depth: 0,
    before: mem.before ?? null,
    level: p.level,
    caught: 0,
    flow: new Flow({ ...GRID, floor: () => null, cooling: 0.1 }),
    specks: Array.from({ length: 70 }, () => ({ x: 1 + rand() * (GRID.nx - 3), y: 1 + rand() * (GRID.ny - 3), tail: [] })),
    swirl: Array.from({ length: 130 }, () => ({ r: EYE + rand() * (EDGE - EYE), a: rand() * TAU, age: rand() * 7 })),
    turn: 0,
    meter: { x: 150, y: -60 },
    roof: { x: 0, y: 0, vx: 0, vy: 0, a: 0, off: false },
    held: 0,
    rand,
  };
  heatGround(s, p);
  if (p.view === 'wind' && p.scale === 'breeze') for (let i = 0; i < 90; i++) s.flow.step(1 / 60);
  return s;
}

/** Sun on dry ground at the left, a cool lake at the right. */
export function heatGround(s: S, p: P): void {
  s.flow.o.floor = (x) => (x < 0.4 ? p.warm / 20 : x > 0.5 ? 0 : null);
}

/** Fall in pressure (hPa) under the warm air on the left, from the temperatures the flow has now. */
export function lowBy(s: S): number {
  let sum = 0;
  let n = 0;
  for (let i = 4; i < 22; i += 3) for (let j = 1; j < GRID.ny; j += 2) {
    sum += s.flow.temp(i, j) - s.flow.temp(GRID.nx - 1 - i, j);
    n++;
  }
  return warmColumn((sum / n) * 20, 1000) / 100;
}

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  s.t += dt;
  if (p.view === 'brick') {
    const goal = dent(p.face, p.force);
    s.depth += (goal - s.depth) * dt * 5;
    if (s.t > 1) {
      mem.last = { face: p.face, force: p.force };
      const runs = (mem.runs ??= []) as Run[];
      if (!runs.some((q) => q.face === p.face && q.force === p.force)) runs.push({ ...mem.last });
    }
  } else if (p.view === 'bottle') {
    if (p.tap) s.level += (p.level - s.level) * dt * 4;
    // Each hole empties the bottle at its own jet speed.
    else for (const h of HOLES) s.level -= jetSpeed((s.level - h) / 100) * 0.55 * dt;
    const x = landing(s.level, HOLES[2]);
    s.caught = p.tap && Math.abs(x - p.cup) < CUP.w / 2 - 1 && Math.abs(s.level - p.level) < 0.2 ? s.caught + dt : 0;
  } else if (p.view === 'wind') {
    if (p.scale === 'breeze') {
      s.flow.step(dt);
      for (const q of s.specks) {
        s.flow.drift(q, dt);
        const t = q.tail[q.tail.length - 1];
        if (!t || Math.hypot(t[0] - q.x, t[1] - q.y) > 0.35) q.tail.push([q.x, q.y]);
        if (q.tail.length > 7) q.tail.shift();
      }
    } else {
      // An hour or so passes each second. Air spirals in, then rises in the ring round the eye.
      const speed = 2200;
      s.turn += (weather(EYE * 1.6, p).wind * KMH * speed * dt) / (EYE * 1600);
      for (const q of s.swirl) {
        const v = (weather(q.r, p).wind * KMH * speed) / 1000;
        q.a += (v / q.r) * dt;
        q.r -= v * 0.3 * dt * Math.min(1, Math.max(0, q.r / EYE - 0.95));
        q.age += dt;
        if (q.age > 7) Object.assign(q, { r: EYE * 0.3 + s.rand() * (EDGE - EYE * 0.3), a: s.rand() * TAU, age: 0 });
      }
    }
  } else {
    const r = s.roof;
    if (!r.off && lift(p) > hold(p) && s.t > 0.6) {
      r.off = true;
      if (p.wind >= STORM && !p.bags && !p.hooks) mem.lost = true;
    }
    if (r.off && r.x < 14) {
      // Once loose, only its own weight pulls it down; the wind carries it off.
      const m = ROOF.weight / g;
      r.vy += (Math.min(18, lift(p) / m) - g) * dt * (r.y > 3 ? 0.2 : 1);
      r.vx += (p.wind * KMH - r.vx) * dt * 0.35;
      r.y = Math.max(0, r.y + r.vy * dt);
      r.x += r.vx * dt;
      r.a += dt * (0.5 + r.x * 0.12);
    }
    s.held = r.off ? 0 : s.held + dt;
  }
}

/** Two settled dents just as deep, one made with half the force of the other. */
export function halfForce(runs: Run[] = []): boolean {
  return runs.some((a) => runs.some((b) => a.force === 2 * b.force && Math.abs(dent(a.face, a.force) - dent(b.face, b.force)) < 0.01));
}
