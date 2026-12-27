import { RHO } from './solver';

/** A long bare wire in still air, heated by its own current. Temperatures in °C. */
export interface Metal {
  /** Ω m */
  rho: number;
  /** Heat needed per cubic metre per degree: density × specific heat. */
  cv: number;
  emissivity: number;
}
export const METALS: Record<string, Metal> = {
  nichrome: { rho: RHO.nichrome, cv: 8400 * 450, emissivity: 0.8 },
  iron: { rho: RHO.iron, cv: 7870 * 450, emissivity: 0.7 },
  copper: { rho: RHO.copper, cv: 8960 * 385, emissivity: 0.4 },
  /** Tin–lead alloy for fuse wire. */
  solder: { rho: 2.0e-7, cv: 8500 * 170, emissivity: 0.4 },
};
export const ROOM = 25;
export const SOLDER_MELTS = 200;
const SIGMA = 5.67e-8;
const area = (d: number) => (Math.PI * d * d) / 4;

/** Heat gained each second per metre of wire of diameter d (metres). */
export const gain = (m: Metal, d: number, I: number) => (I * I * m.rho) / area(d);
/** Heat lost each second per metre. Thin wires lose heat to the air more readily for their surface. */
export function loss(m: Metal, d: number, T: number): number {
  const h = 10 + 0.015 / d;
  return Math.PI * d * (h * (T - ROOM) + m.emissivity * SIGMA * ((T + 273) ** 4 - (ROOM + 273) ** 4));
}
export function warm(m: Metal, d: number, I: number, T: number, dt: number): number {
  return Math.max(ROOM, T + ((gain(m, d, I) - loss(m, d, T)) * dt) / (m.cv * area(d)));
}
/** Temperature the wire settles at. */
export function steady(m: Metal, d: number, I: number): number {
  let [lo, hi] = [ROOM, 4000];
  const g = gain(m, d, I);
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (loss(m, d, mid) < g) lo = mid;
    else hi = mid;
  }
  return lo;
}
