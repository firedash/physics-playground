import { dayLength, declination, eclipse, mod, noonAltitude, sunDistance, sunLongitude } from '../../engines/sky/astro';
import { rad } from '../../kit/format';

export type P = {
  view: string;
  /** Day of the year, 1 to 365. */
  day: number;
  tilt: number;
  city: string;
  patch: boolean;
  /** Spin speed in hours of Earth time per second. */
  speed: number;
  look: string;
  /** Moon's angle round the Earth from the Sun's direction, and its height above the Earth–Sun line (°). */
  angle: number;
  lift: number;
};
export interface S {
  /** Local time in the chosen city, by the Sun: 12 is midday. */
  hour: number;
  /** Day of the year now; the same as `p.day` unless a year is running. */
  day: number;
  run: number;
  /** True while a finger holds the pin. */
  held: boolean;
  /** Earliest and latest day looked at with no tilt. */
  flat: [number, number] | null;
}

export const CITIES: Record<string, { lat: number; lon: number }> = {
  delhi: { lat: 28.6, lon: 77.2 },
  chennai: { lat: 13.1, lon: 80.3 },
  sydney: { lat: -33.9, lon: 151.2 },
};
const DAYS_PER_SECOND = 28;

export const init = (p: P): S => ({ hour: 9, day: p.day, run: 0, held: false, flat: null });

function note(s: S, p: P): void {
  if (p.tilt > 0 || p.view !== 'seasons') s.flat = null;
  else s.flat = s.flat ? [Math.min(s.flat[0], s.day), Math.max(s.flat[1], s.day)] : [s.day, s.day];
}

export function step(s: S, p: P, dt: number): void {
  if (p.view === 'eclipse') return;
  if (!s.held) s.hour = mod(s.hour + (p.view === 'day' ? p.speed : 2.5) * dt, 24);
  if (s.run <= 0) return;
  s.run = Math.max(0, s.run - DAYS_PER_SECOND * dt);
  s.day = s.run === 0 ? p.day : mod(p.day - s.run - 1, 365) + 1;
  note(s, p);
}

export function change(s: S, p: P, key: string, mem: Record<string, any>): boolean {
  if (key === 'day') {
    s.day = p.day;
    s.run = 0;
  }
  if (key === 'day' || key === 'tilt') note(s, p);
  if (key === 'angle' || key === 'lift') {
    const kind = eclipse(p.angle, p.lift).kind;
    if (kind === 'solarTotal') mem.solar = true;
    if (kind === 'lunarTotal' && mem.solar) mem.both = true;
  }
  return key !== 'view';
}

/** Everything about the Sun for the chosen city on this day. */
export function sunNow(s: S, p: P) {
  const { lat, lon } = CITIES[p.city];
  const dec = declination(s.day, p.tilt);
  const alt = noonAltitude(lat, dec);
  // How far the Sun leans toward this half of the Earth decides the season.
  const lean = dec * Math.sign(lat);
  return {
    lat,
    dec,
    noonLon: lon - (s.hour - 12) * 15,
    hours: dayLength(lat, dec),
    alt,
    /** Sunlight on flat ground at midday, as a part of what an overhead Sun gives. */
    strength: Math.max(0, Math.sin(rad(alt))),
    distance: sunDistance(s.day),
    season: p.tilt === 0 ? 'none' : lean > 12 * (p.tilt / 23.5) ? 'summer' : lean < -12 * (p.tilt / 23.5) ? 'winter' : 'between',
  };
}

/** North pole direction for the globe picture: right = toward the Sun, then up, then toward the viewer. */
export function axisOf(s: S, p: P): [number, number, number] {
  const l = rad(sunLongitude(s.day));
  const e = rad(p.tilt);
  if (p.view === 'day' && p.look === 'top') return [Math.sin(e) * Math.sin(l), Math.sin(e) * Math.cos(l), Math.cos(e)];
  return [Math.sin(e) * Math.sin(l), Math.cos(e), -Math.sin(e) * Math.cos(l)];
}
