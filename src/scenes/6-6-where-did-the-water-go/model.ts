import { addHeat, evaporation, full, L, warming, wetTemp, type Batch } from '../../engines/fluids-heat/water';
import { rng } from '../../kit/format';

export type P = {
  view: string;
  sun: number;
  wind: number;
  hum: number;
  lay: string;
  plate: number;
  drink: number;
  air: number;
};

/** Minutes that pass in one second on screen. */
export const FAST = { shirt: 4, tumbler: 1, pots: 10 };
export const SHIRT = { water: 0.2, spread: 1.2, folded: 0.35, air: 30 };
/** Tumbler: outside area in m², weight at the start in g, room at 30 °C. */
export const TUMBLER = { area: 0.025, start: 420, air: 30 };
const POT = { water: 8, area: 0.24, wet: 0.85 };

/** One tiny bit of water in the magnifier; x and y from 0 to 1, y up from the cloth. */
export interface Bit { x: number; y: number; vx: number; vy: number; home: boolean }

export interface S {
  t: number;
  /** Minutes since the shirt was hung up, stopped when it is dry. */
  mins: number;
  /** Water in the shirt, 1 to 0. */
  wet: number;
  dry: boolean;
  cloth: number;
  bits: Bit[];
  due: number;
  dueBack: number;
  batch: Batch;
  trace: [number, number][];
  /** Dew on the tumbler, g. */
  dew: number;
  matka: number;
  steel: number;
  hours: number;
  rand: () => number;
}

export function init(p: P): S {
  return {
    t: 0, mins: 0, wet: 1, dry: false, cloth: SHIRT.air, bits: [], due: 0, dueBack: 0,
    batch: { T: -10, ice: 0.3, water: 0, vapour: 0 }, trace: [], dew: 0,
    matka: p.air, steel: p.air, hours: 0, rand: rng(9),
  };
}

/** Sunlight soaked up for each square metre of wet cloth, counting both sides, W/m². */
const soaked = (p: P) => (p.sun / 100) * 900 * 0.25;
/** Temperature the wet cloth settles at. */
export const wetCloth = (p: P) => wetTemp(SHIRT.air, p.hum / 100, p.wind, soaked(p));

export function step(s: S, p: P, dt: number): void {
  s.t += dt;
  if (p.view === 'shirt') {
    const T = s.dry ? SHIRT.air + soaked(p) / warming(p.wind) : wetCloth(p);
    s.cloth += (T - s.cloth) * Math.min(1, dt * 3);
    if (!s.dry) {
      // The last of the water hides deep in the threads and leaves more slowly.
      const slow = Math.min(1, 0.35 + s.wet / 0.2);
      const area = p.lay === 'spread' ? SHIRT.spread : SHIRT.folded;
      s.wet -= ((Math.max(0, evaporation(s.cloth, SHIRT.air, p.hum / 100, p.wind)) * area * slow) / L / SHIRT.water) * dt * FAST.shirt * 60;
      s.mins += dt * FAST.shirt;
      if (s.wet <= 0.02) {
        s.wet = 0;
        s.dry = true;
      }
    }
    magnify(s, p, dt);
  } else if (p.view === 'heat') {
    addHeat(s.batch, (p.plate / 100) * 1800 * 20 * dt);
    if (!s.trace.length || s.t - s.trace[s.trace.length - 1][0] > 0.25) {
      s.trace.push([s.t, s.batch.T]);
      if (s.trace.length > 320) s.trace.shift();
    }
  } else if (p.view === 'tumbler') {
    const settle = -evaporation(p.drink, TUMBLER.air, p.hum / 100, 0.2);
    s.dew = Math.max(0, s.dew + ((settle * TUMBLER.area) / L) * 1000 * 60 * FAST.tumbler * dt);
  } else {
    const h = dt * FAST.pots * 60;
    const c = POT.water * 4190;
    const gain = (T: number) => warming(p.wind) * (p.air - T) * POT.area;
    s.matka += ((gain(s.matka) - POT.wet * POT.area * evaporation(s.matka, p.air, p.hum / 100, p.wind)) / c) * h;
    s.steel += (gain(s.steel) / c) * h;
    s.hours += h / 3600;
  }
}

/** Bits of water leave the cloth and some come back from damp air, in the true proportion. */
function magnify(s: S, p: P, dt: number): void {
  const out = s.dry ? 0 : 3.2 * (1 + p.wind * 0.35) * (full(s.cloth) / full(30));
  const back = 3.2 * (1 + p.wind * 0.35) * (p.hum / 100);
  s.due += out * dt;
  s.dueBack += back * dt;
  const push = 0.05 + p.wind * 0.09;
  while (s.due > 1) {
    s.due--;
    s.bits.push({ x: 0.05 + s.rand() * 0.8, y: 0.02, vx: push * (0.6 + s.rand() * 0.8), vy: 0.2 + s.rand() * 0.18, home: false });
  }
  while (s.dueBack > 1) {
    s.dueBack--;
    s.bits.push({ x: s.rand() * 0.8 - 0.1, y: 1, vx: push * (0.6 + s.rand() * 0.8), vy: -0.2 - s.rand() * 0.18, home: true });
  }
  for (const b of s.bits) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }
  s.bits = s.bits.filter((b) => b.y > 0 && b.y <= 1 && b.x < 1.1).slice(-120);
}

export type Phase = 'frozen' | 'melting' | 'water' | 'boiling' | 'gone' | 'freezing';
export function phase(s: S, p: P): Phase {
  const { ice, water, T } = s.batch;
  if (ice + water < 1e-6) return 'gone';
  if (ice > 1e-6 && water > 1e-6) return p.plate < 0 ? 'freezing' : 'melting';
  if (ice > 1e-6) return 'frozen';
  return T >= 99.99 && p.plate > 0 ? 'boiling' : 'water';
}
