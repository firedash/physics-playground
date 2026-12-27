/** Evaporation, condensation and the heat water takes in as it changes state. */

/** Vapour pressure of water in air that can hold no more, kPa (Magnus formula, T in °C). */
export const full = (T: number) => 0.61094 * Math.exp((17.625 * T) / (T + 243.04));
/** Heat to evaporate 1 kg near room temperature, J. */
export const L = 2.43e6;

/**
 * Heat carried off by evaporation from a wet surface, W/m² (Carrier's formula).
 * Negative when vapour from the air settles on the surface instead. `hum` runs from 0 to 1.
 */
export const evaporation = (surface: number, air: number, hum: number, wind: number) => (89 + 78.2 * wind) * (full(surface) - hum * full(air));
/** Heat gained from still or moving air and from the surroundings, W/(m² K). */
export const warming = (wind: number) => 5.9 + 5.2 * wind + 5;

/** Temperature at which a wet surface settles: heat from sun and air equals heat carried off by evaporation. */
export function wetTemp(air: number, hum: number, wind: number, sun = 0): number {
  let lo = 0;
  let hi = 90;
  for (let i = 0; i < 30; i++) {
    const T = (lo + hi) / 2;
    if (sun + warming(wind) * (air - T) > evaporation(T, air, hum, wind)) lo = T;
    else hi = T;
  }
  return lo;
}

/** Temperature below which dew forms. */
export function dewPoint(air: number, hum: number): number {
  const q = Math.log(hum) + (17.625 * air) / (air + 243.04);
  return (243.04 * q) / (17.625 - q);
}

const ICE = 2100;
const WATER = 4190;
const MELT = 334e3;
const BOIL = 2.26e6;

/** Water in all its states, keeping count of every joule and gram. */
export interface Batch {
  T: number;
  ice: number;
  water: number;
  vapour: number;
}

/** Add (or take away) q joules. The temperature waits at 0 °C and 100 °C while the state changes. */
export function addHeat(b: Batch, q: number): void {
  for (let guard = 0; guard < 6 && Math.abs(q) > 1e-9; guard++) {
    const m = b.ice + b.water;
    if (m <= 1e-9) return;
    if (q > 0) {
      if (b.ice > 1e-9 && b.T >= 0) {
        const d = Math.min(b.ice, q / MELT);
        b.ice -= d;
        b.water += d;
        q -= d * MELT;
      } else if (b.ice > 1e-9) {
        const c = b.ice * ICE + b.water * WATER;
        const d = Math.min(-b.T, q / c);
        b.T += d;
        q -= d * c;
      } else if (b.T >= 100) {
        const d = Math.min(b.water, q / BOIL);
        b.water -= d;
        b.vapour += d;
        q -= d * BOIL;
      } else {
        const d = Math.min(100 - b.T, q / (b.water * WATER));
        b.T += d;
        q -= d * b.water * WATER;
      }
    } else if (b.water > 1e-9 && b.T <= 0) {
      const d = Math.min(b.water, -q / MELT);
      b.water -= d;
      b.ice += d;
      q += d * MELT;
    } else {
      const c = b.ice * ICE + b.water * WATER;
      const floor = b.T > 0 ? 0 : -18;
      const d = Math.min(b.T - floor, -q / c);
      b.T -= d;
      q += d * c;
      if (b.T <= -18) return;
    }
  }
}
