import { altitude, camera, dayOf, declination, mod, siderealTime, skyVector, type V3 } from '../../engines/sky/astro';
import { modelDistance, PLANETS } from '../../engines/sky/planets';
import { STARS } from '../../engines/sky/stars';
import { clamp } from '../../kit/format';

export type P = {
  view: string;
  /** Earth years per second. */
  speed: number;
  scale: boolean;
  /** Metres walked from the cricket ball. */
  walk: number;
  /** Hours after 6 pm. */
  hours: number;
  facing: string;
  /** Pretend the daylight is switched off. */
  dark: boolean;
  lines: boolean;
  pointers: boolean;
  trails: boolean;
};
export interface S {
  years: number;
  walk: number;
  hours: number;
  /** Hours still to run after "Let the night pass". */
  run: number;
  tapped: string;
}

export const LAT = 28.6; // Delhi
export const DATE = dayOf(3, 15); // 15 April
const DEC = declination(DATE);
export const FLAGS = PLANETS.map((q) => modelDistance(q.dist));
export const WALK_MAX = 235;

export const init = (p: P): S => ({ years: 0, walk: p.walk, hours: p.hours, run: 0, tapped: '' });

export function step(s: S, p: P, dt: number): void {
  if (p.view === 'planets') {
    s.years += p.speed * dt;
    // After "next planet" the walker catches up with the slider, faster over the long gaps.
    const gap = p.walk - s.walk;
    s.walk = Math.abs(gap) < 0.02 ? p.walk : s.walk + Math.sign(gap) * Math.min(Math.abs(gap), (2 + Math.abs(gap) * 0.9) * dt);
  } else if (s.run > 0) {
    s.run = Math.max(0, s.run - 1.6 * dt);
    s.hours = s.run === 0 ? p.hours : mod(p.hours - s.run, 24);
  }
}
/** The next planet's distance beyond the walker, or the ball again after Neptune. */
export const nextFlag = (walk: number) => FLAGS.find((d) => d > walk + 0.3) ?? 0;

// ── Sky ───────────────────────────────────────────────────────────────────

const AZ: Record<string, number> = { north: 0, east: 90, south: 180, west: 270 };
const cameras: Record<string, (v: V3) => [number, number] | null> = {};
/** The camera looking 35° above the horizon in the chosen direction. */
export const look = (facing: string) => (cameras[facing] ??= camera(AZ[facing], 35));
export const azOf = (facing: string) => AZ[facing];

export const starAt = (id: string, hours: number): V3 => {
  const [ra, dec] = STARS[id];
  return skyVector((siderealTime(DATE, 0) + 18 + hours - ra) * 15, dec, LAT);
};
export const sunAt = (hours: number): V3 => skyVector((6 + hours) * 15, DEC, LAT);
/** How dark the sky is: 0 by day, 1 at night. Stars show once the Sun is well below the horizon. */
export const darkness = (hours: number) => clamp((-altitude(sunAt(hours)) - 1) / 11, 0, 1);

/** Direction `n` pointer gaps beyond Dubhe, along the line from Merak through Dubhe. */
export function pointerAt(n: number, hours: number): V3 {
  const a = starAt('merak', hours);
  const b = starAt('dubhe', hours);
  const c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const w = Math.acos(c);
  const u = [0, 1, 2].map((i) => (b[i] - c * a[i]) / Math.sin(w));
  const q = w * (n + 1);
  return [0, 1, 2].map((i) => a[i] * Math.cos(q) + u[i] * Math.sin(q)) as unknown as V3;
}
