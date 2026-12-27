import { clamp, deg, rad, TAU } from '../../kit/format';

/* Sun, Earth and Moon geometry. Angles in degrees at the edges, radians inside.
   Horizontal frame: azimuth from north through east; altitude above the horizon. */

export const TILT = 23.44;
export const SYNODIC = 29.53;
export const SOLAR_YEAR = 365.24;
export const LUNAR_YEAR = 12 * SYNODIC;
export type V3 = readonly [number, number, number];

export const mod = (x: number, m: number) => ((x % m) + m) % m;
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ── Earth's year ──────────────────────────────────────────────────────────

/** Days since J2000 at noon (IST is near enough) on day `d` of 2026; d = 1 is 1 January. */
const j2000 = (d: number) => 9496.5 + d - 0.73;

/** Ecliptic longitude of the Sun in degrees: 0 at the March equinox, 90 at the June solstice. */
export function sunLongitude(d: number): number {
  const n = j2000(d);
  const g = rad(357.528 + 0.9856003 * n);
  return mod(280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g), 360);
}

/** Sun–Earth distance in million km: least in early January, greatest in early July. */
export function sunDistance(d: number): number {
  const g = rad(357.528 + 0.9856003 * j2000(d));
  return 149.6 * (1.00014 - 0.01671 * Math.cos(g) - 0.00014 * Math.cos(2 * g));
}

/** Latitude at which the Sun is overhead at noon, for an axis tilted by `tilt` degrees. */
export const declination = (d: number, tilt = TILT) => deg(Math.asin(Math.sin(rad(tilt)) * Math.sin(rad(sunLongitude(d)))));

/** Half the time the Sun's centre spends above a flat horizon, as an hour angle in degrees. */
export function halfDay(lat: number, dec: number): number {
  const c = -Math.tan(rad(lat)) * Math.tan(rad(dec));
  return deg(Math.acos(clamp(c, -1, 1)));
}
export const dayLength = (lat: number, dec: number) => (2 * halfDay(lat, dec)) / 15;
export const noonAltitude = (lat: number, dec: number) => 90 - Math.abs(lat - dec);

const CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
/** Day of an ordinary year (1–365) → month 0–11 and date. */
export function calendar(d: number): { month: number; date: number } {
  const n = mod(Math.floor(d) - 1, 365);
  let month = 11;
  while (CUM[month] > n) month--;
  return { month, date: n - CUM[month] + 1 };
}
export const dayOf = (month: number, date: number) => CUM[month] + date;

// ── The sky at a place ────────────────────────────────────────────────────

/** Unit vector (east, north, up) to something at hour angle `H` (° west of south) and declination `dec`. */
export function skyVector(H: number, dec: number, lat: number): V3 {
  const [h, d, f] = [rad(H), rad(dec), rad(lat)];
  return [
    -Math.cos(d) * Math.sin(h),
    Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(h) * Math.sin(f),
    Math.sin(d) * Math.sin(f) + Math.cos(d) * Math.cos(h) * Math.cos(f),
  ];
}
export const altitude = (v: V3) => deg(Math.asin(clamp(v[2], -1, 1)));
export const azimuth = (v: V3) => mod(deg(Math.atan2(v[0], v[1])), 360);

/** Local sidereal time in hours when it is `hour` by the Sun on day `d`. */
export function siderealTime(d: number, hour: number): number {
  const l = rad(sunLongitude(d));
  const ra = deg(Math.atan2(Math.cos(rad(TILT)) * Math.sin(l), Math.cos(l))) / 15;
  return mod(ra + hour - 12, 24);
}

/** Angle between two directions given as right ascension (hours) and declination (°). */
export function separation(ra1: number, d1: number, ra2: number, d2: number): number {
  const c = Math.sin(rad(d1)) * Math.sin(rad(d2)) + Math.cos(rad(d1)) * Math.cos(rad(d2)) * Math.cos(rad((ra1 - ra2) * 15));
  return deg(Math.acos(clamp(c, -1, 1)));
}

/**
 * Stereographic view of the sky, as a wide camera sees it. `az` and `alt` aim
 * the camera; returns x to the right and y up, in degrees near the middle, or
 * null for anything too far behind.
 */
export function camera(az: number, alt: number): (v: V3) => [number, number] | null {
  const [a, h] = [rad(az), rad(alt)];
  const f: V3 = [Math.sin(a) * Math.cos(h), Math.cos(a) * Math.cos(h), Math.sin(h)];
  const r: V3 = [Math.cos(a), -Math.sin(a), 0];
  const u: V3 = [-Math.sin(a) * Math.sin(h), -Math.cos(a) * Math.sin(h), Math.cos(h)];
  return (v) => {
    const c = dot(v, f);
    if (c < -0.4) return null;
    const k = deg(2 / (1 + c));
    return [k * dot(v, r), k * dot(v, u)];
  };
}

// ── The Moon ──────────────────────────────────────────────────────────────

/** Angle from the Sun to the Moon, eastward, `day` days after amavasya. */
export const elongation = (day: number) => mod((day / SYNODIC) * 360, 360);
/** Part of the disc that is lit, 0 to 1. */
export const litFraction = (elong: number) => (1 - Math.cos(rad(elong))) / 2;
/** Local solar time (hours) when the Moon is highest, for an average day of the year. */
export const moonNoon = (elong: number) => mod(12 + elong / 15, 24);
export const moonRise = (elong: number) => mod(6 + elong / 15, 24);
export const moonSet = (elong: number) => mod(18 + elong / 15, 24);

export type Phase = 'new' | 'waxCrescent' | 'firstHalf' | 'waxGibbous' | 'full' | 'wanGibbous' | 'lastHalf' | 'wanCrescent';
/** Name of the phase. The four turning points are each given about a day and a half. */
export function phaseName(elong: number): Phase {
  const near = (a: number) => Math.abs(mod(elong - a + 180, 360) - 180) < 9;
  if (near(0)) return 'new';
  if (near(90)) return 'firstHalf';
  if (near(180)) return 'full';
  if (near(270)) return 'lastHalf';
  return elong < 90 ? 'waxCrescent' : elong < 180 ? 'waxGibbous' : elong < 270 ? 'wanGibbous' : 'wanCrescent';
}
/** Shukla paksha runs from amavasya to purnima, krishna paksha from purnima to amavasya. */
export const paksha = (elong: number): 'shukla' | 'krishna' => (elong < 180 ? 'shukla' : 'krishna');

/** Direction along the sky from `from` toward `to`, as (right, up) for someone facing `from`. */
export function tangent(from: V3, to: V3): [number, number] {
  const k = dot(from, to);
  const t: V3 = [to[0] - k * from[0], to[1] - k * from[1], to[2] - k * from[2]];
  const h = Math.hypot(from[0], from[1]) || 1e-9;
  const right: V3 = [from[1] / h, -from[0] / h, 0];
  const up: V3 = [-(from[0] * from[2]) / h, -(from[1] * from[2]) / h, h];
  return [dot(t, right), dot(t, up)];
}

// ── Eclipses ──────────────────────────────────────────────────────────────

/** Angular radii in degrees, for a Moon on the near side of its orbit so that a total solar eclipse can happen. */
export const SUN_R = 0.267;
export const MOON_R = 0.275;
/** Earth's radius seen from the Moon: how far the view of the Moon shifts across the Earth. */
export const PARALLAX = 0.95;
/** Radius of Earth's full shadow at the Moon. */
export const UMBRA_R = PARALLAX - SUN_R;

/** `elong` from the Sun and `height` above the Earth–Sun line, in degrees. */
export function eclipse(elong: number, height: number) {
  const dNew = mod(elong + 180, 360) - 180;
  const dFull = elong - 180;
  const near = Math.abs(dNew) < 90;
  const x = near ? dNew : dFull;
  const off = Math.hypot(x, height);
  // The best-placed watcher on Earth sees the Moon shifted by up to the parallax.
  const sep = near ? Math.max(0, off - PARALLAX) : off;
  const kind = near
    ? sep <= MOON_R - SUN_R ? 'solarTotal' : sep < MOON_R + SUN_R ? 'solarPartial' : 'none'
    : sep <= UMBRA_R - MOON_R ? 'lunarTotal' : sep < UMBRA_R + MOON_R ? 'lunarPartial' : 'none';
  const k = off > 0 ? sep / off : 0;
  return { near, kind: kind as 'solarTotal' | 'solarPartial' | 'lunarTotal' | 'lunarPartial' | 'none', dx: x * k, dy: height * k };
}

export { TAU };
