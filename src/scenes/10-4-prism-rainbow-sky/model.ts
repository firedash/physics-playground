import { clamp, deg, rad, rng } from '../../kit/format';
import { crown, rgb, spread, trace, water, type Surface, type V2 } from '../../engines/rays/optics';

export type P = {
  view: string;
  /** Second prism: none, turned to bend the light further, or upside down. */
  second: string;
  filter: string;
  /** Centre of the second prism, scene pixels. */
  px: number;
  real: boolean;
  /** Where the ray enters the raindrop: height above the centre, per cent of the radius. */
  b: number;
  many: boolean;
  /** Particle diameter as a power of ten, µm. */
  size: number;
  land: string;
  what: string;
  /** Height of the star above the horizon, degrees, and how restless the air is, per cent. */
  alt: number;
  stir: number;
};
export interface Photon {
  c: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hit: boolean;
}
export interface S {
  t: number;
  photons: Photon[];
  rand: () => number;
  wasBlue: boolean;
  /** Brightness of the star over the last seconds. */
  glow: [number, number][];
}

/** Wavelengths that stand for white light, nm, evenly spaced. */
export const WAVES = Array.from({ length: 27 }, (_, i) => 405 + i * 10);
/** Each wavelength's colour, scaled so that all of them together make white. */
const RAW = WAVES.map(rgb);
const SUM = [0, 1, 2].map((k) => RAW.reduce((a, c) => a + c[k], 0));
export const tint = (i: number, gain = 1) => RAW[i].map((x, k) => (x / SUM[k]) * gain);
const PASS: Record<string, number> = { red: 655, green: 535, violet: 415 };
export const passes = (p: P, nm: number) => p.filter === 'all' || PASS[p.filter] === nm;

// ── Prisms ────────────────────────────────────────────────────────────────

export const SCREEN = { x: 346, y: 208 };
export const BEAM = 12;
/** Colours are fanned out this many times wider than in real crown glass. */
export const WIDER = 8;
const SIDE = 92;
const HIGH = SIDE * 0.866;
type Tri = [V2, V2, V2];
export const TILT = rad(19.5);
const FIRST: V2 = [92, 100];
const glass = (p: P, nm: number) => spread(crown, nm, p.real ? 1 : WIDER);

function prism([x, y]: V2, turn: number): Tri {
  return [-90, 150, 30].map((a): V2 => [x + (Math.cos(rad(a + turn)) * HIGH * 2) / 3, y + (Math.sin(rad(a + turn)) * HIGH * 2) / 3]) as unknown as Tri;
}
export const FILTER_X = 152;
/** Room for the first prism and the filter, and for the light to leave by the far face. */
export const secondX = (p: P) => clamp(p.px, p.filter !== 'all' ? 210 : p.second === 'again' ? 184 : 164, p.second === 'again' ? 222 : 290);
/** The second prism slides along the middle of the coloured fan. */
export function prisms(p: P): Tri[] {
  const out = [prism(FIRST, 0)];
  if (p.second === 'none') return out;
  const x = secondX(p);
  const y = 88 + (x - 116) * 0.365;
  out.push(p.second === 'over' ? prism([x, y - 9], 180) : prism([x - 4, y + 16], 40));
  return out;
}
const inside = (t: Tri, q: V2) => {
  const s = t.map((a, i) => Math.sign((t[(i + 1) % 3][0] - a[0]) * (q[1] - a[1]) - (t[(i + 1) % 3][1] - a[1]) * (q[0] - a[0])));
  return s[0] === s[1] && s[1] === s[2];
};
export interface Band {
  i: number;
  /** The two edges of the beam. */
  a: V2[];
  b: V2[];
  /** Where it lands, as a length along the screen: down the right side, then left along the floor. Null if stopped. */
  at: [number, number] | null;
}
const along = ([x, y]: V2) => (y < SCREEN.y - 0.01 ? y : SCREEN.y + SCREEN.x - x);

/** Follow every colour of a white beam through the prisms. */
export function bands(p: P): Band[] {
  const tris = prisms(p);
  const d: V2 = [Math.cos(TILT), -Math.sin(TILT)];
  const mid: V2 = [FIRST[0] - 23, FIRST[1] - 13]; // middle of the first face
  return WAVES.map((nm, i) => {
    const surfaces: Surface[] = tris.flatMap((t) => t.map((a, k): Surface => ({ id: 'g', kind: 'glass', a, b: t[(k + 1) % 3] })));
    surfaces.push({ id: 'screen', kind: 'block', a: [SCREEN.x, -200], b: [SCREEN.x, SCREEN.y] }, { id: 'screen', kind: 'block', a: [-100, SCREEN.y], b: [SCREEN.x, SCREEN.y] });
    if (!passes(p, nm)) surfaces.push({ id: 'filter', kind: 'block', a: [FILTER_X, 20], b: [FILTER_X, 180] });
    const n = glass(p, nm);
    const run = (off: number) =>
      trace([mid[0] - d[0] * 90 - d[1] * off, mid[1] - d[1] * 90 + d[0] * off], d, surfaces, { index: (q) => (tris.some((t) => inside(t, q)) ? n : 1), max: 8 });
    const [a, b] = [run(-BEAM / 2), run(BEAM / 2)];
    const [ea, eb] = [a, b].map((t) => t.hits[t.hits.length - 1]);
    return { i, a: a.pts, b: b.pts, at: ea?.id === 'screen' && eb?.id === 'screen' ? [along(ea.p), along(eb.p)] : null };
  });
}
/** Distance between the outermost colours on the screen, in beam widths. */
export function fan(all: Band[]): number {
  const at = all.filter((q) => q.at !== null).map((q) => (q.at![0] + q.at![1]) / 2);
  return at.length ? (Math.max(...at) - Math.min(...at)) / BEAM : 0;
}
export const recombined = (p: P) => p.second === 'over' && p.filter === 'all' && fan(bands(p)) < 0.95;

// ── Raindrop ──────────────────────────────────────────────────────────────

export const DROP = { x: 246, y: 84, r: 58 };
export const WIDER_DROP = 4;
export function drop(b: number, n: number) {
  return trace([-20, DROP.y - (DROP.r * b) / 100], [1, 0], [{ id: 'd', kind: 'glass', c: [DROP.x, DROP.y], r: DROP.r }], {
    index: (q) => (Math.hypot(q[0] - DROP.x, q[1] - DROP.y) < DROP.r ? n : 1), bounce: (_, k) => k === 2, far: 420, max: 3,
  });
}
export const dropIndex = (p: P, nm: number) => spread(water, nm, p.real ? 1 : WIDER_DROP);
/** Angle in degrees between the ray that comes out and the line back to the Sun. */
export function rainbowAngle(b: number, n: number): number {
  const { dir } = drop(b, n);
  return deg(Math.atan2(dir[1], -dir[0]));
}

// ── Scattering ────────────────────────────────────────────────────────────

/** Red, green and blue light, µm. */
export const RGB = [0.61, 0.545, 0.465];
/** How well a droplet scatters: as 1/λ⁴ when tiny, the same for all colours when large. */
export function scatter(um: number, wave: number): number {
  const small = (8 / 3) * ((Math.PI * um) / wave) ** 4 * 0.0416;
  return (2 * small) / (2 + small);
}
/** Relative strength of red, green, blue in the scattered light, largest = 1. */
export function sky(p: P): number[] {
  const q = RGB.map((w) => scatter(10 ** p.size, w));
  const top = Math.max(...q);
  return q.map((x) => x / top);
}

// ── Star through layers of air ────────────────────────────────────────────

export const LAYERS = 5;
/** Index of layer k, counted from the top. Real air reaches only 1.0003; here it is much stronger. */
const layer = (k: number) => 1 + 0.3 * ((k + 1) / LAYERS) ** 1.6;
const wobble = (t: number, k: number) => Math.sin(t * (5.1 + k * 1.7) + k * 2.3) * 0.5 + Math.sin(t * (9.7 + k * 2.9) + k * 4.1) * 0.35 + Math.sin(t * (2.3 + k) + k) * 0.3;
/** The light's path from the eye up, and the directions (from straight up, radians). */
export function starPath(p: P, t: number, h: number): { pts: V2[]; real: number; seems: number } {
  const real = rad(90 - p.alt);
  let x = 0;
  const pts: V2[] = [[0, 0]];
  let seems = real;
  for (let k = LAYERS - 1; k >= 0; k--) {
    const n = layer(k) + (0.05 * p.stir * wobble(t, k)) / 100;
    const a = Math.asin(clamp(Math.sin(real) / n, -1, 0.999));
    if (k === LAYERS - 1) seems = a;
    x += Math.tan(a) * h;
    pts.push([x, (LAYERS - k) * h]);
  }
  return { pts, real, seems };
}
/** A star is one point of light. A planet is a disc: many points whose flickers average out. */
export function glow(p: P, t: number): number {
  const n = p.what === 'star' ? 1 : 40;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += wobble(t + i * 13.37, i % 5);
  return 1 + (0.75 * p.stir * sum) / n / 100;
}

// ── Running ───────────────────────────────────────────────────────────────

export const AIR = { w: 360, h: 118 };
function fresh(s: S, x: number): Photon {
  return { c: Math.floor(s.rand() * 3), x, y: 34 + s.rand() * 50, vx: 120, vy: 0, hit: false };
}
export function init(p: P): S {
  const s: S = { t: 0, photons: [], rand: rng(5), wasBlue: sky(p)[0] < 0.45, glow: [] };
  for (let i = 0; i < 54; i++) s.photons.push(fresh(s, s.rand() * AIR.w));
  return s;
}
export function step(s: S, p: P, dt: number): void {
  s.t += dt;
  if (p.view === 'sky') {
    const share = sky(p);
    s.wasBlue ||= share[0] < 0.45;
    s.photons.forEach((q, i) => {
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (!q.hit && q.x > 30 && s.rand() < 0.62 * share[q.c] * dt) {
        const a = s.rand() * Math.PI * 2;
        q.hit = true;
        q.vx = Math.cos(a) * 95;
        q.vy = Math.sin(a) * 95;
      }
      if (q.x < -6 || q.x > AIR.w + 6 || q.y < -6 || q.y > AIR.h + 6) s.photons[i] = fresh(s, -4);
    });
  } else if (p.view === 'star') {
    s.glow.push([s.t, glow(p, s.t)]);
    if (s.glow.length > 240) s.glow.shift();
  }
}
