import { altitude, azimuth, elongation, LUNAR_YEAR, mod, skyVector, SOLAR_YEAR, SYNODIC, tangent, type V3 } from '../../engines/sky/astro';

export type P = {
  view: string;
  /** Days since amavasya, set by the student. */
  day: number;
  time: string;
  shadow: boolean;
  festival: string;
  years: number;
  /** Day marker on the calendar strip. */
  mark: number;
};
export interface S {
  /** Days since amavasya now. The same as `p.day` unless a month is running. */
  day: number;
  /** Days still to run after "Let a month pass". */
  run: number;
}

/** India, near the middle of the country. */
export const LAT = 23;
export const HOURS: Record<string, number> = { evening: 19, midnight: 0, dawn: 5 };
const DAYS_PER_SECOND = 2.5;

export const init = (p: P): S => ({ day: p.day, run: 0 });

export function step(s: S, p: P, dt: number): void {
  if (s.run <= 0) return;
  s.run -= DAYS_PER_SECOND * dt;
  if (s.run <= 0) {
    s.run = 0;
    s.day = p.day;
  } else s.day = mod(p.day - s.run, SYNODIC);
}

/** Where the Moon and the Sun stand over the terrace, and which way the Moon's lit edge points. */
export function terrace(s: S, p: P) {
  const elong = elongation(s.day);
  const sunH = (HOURS[p.time] - 12) * 15;
  // Both are placed on the celestial equator: an average day of the year.
  const moon: V3 = skyVector(sunH - elong, 0, LAT);
  const sun: V3 = skyVector(sunH, 0, LAT);
  const alt = altitude(moon);
  const [right, up] = tangent(moon, sun);
  const usual = elong < 180 ? 0 : Math.PI;
  return { elong, alt, az: azimuth(moon), up: alt > 0, toSun: alt > 0 && Math.hypot(right, up) > 1e-6 ? Math.atan2(-up, right) : usual };
}

// ── Calendars ─────────────────────────────────────────────────────────────

export const FIRST_YEAR = 2026;
/** Day of the year 2026 of Diwali (8 November) and Eid-ul-Fitr (21 March). */
const START: Record<string, number> = { diwali: 312, eid: 80 };
/** Diwali's new moon never comes before about 17 October: an extra month is put in first. */
const EARLIEST = 290;

/** Day of the year on which the festival falls each year, and whether an extra month came before it. */
export function festivalDays(festival: string, years: number): { day: number; extra: boolean }[] {
  let day = START[festival];
  const out = [{ day, extra: false }];
  for (let k = 1; k <= years; k++) {
    day += LUNAR_YEAR - SOLAR_YEAR;
    const extra = festival === 'diwali' && day < EARLIEST;
    if (extra) day += SYNODIC;
    out.push({ day, extra });
  }
  return out;
}
