import { rad } from '../../kit/format';

export type P = {
  view: string;
  /** What the cut-out is made of. */
  stuff: string;
  /** Lamp, cut-out and screen, scene pixels. */
  lx: number;
  ly: number;
  ox: number;
  sx: number;
  rays: boolean;
  /** Where the Sun is on its path: 0° rising in the east, 90° overhead, 180° setting. */
  sun: number;
  who: string;
  day: boolean;
  /** Pinhole camera, mm: hole width, box length, candle to hole. */
  hole: number;
  len: number;
  far: number;
};
export type S = Record<string, never>;

/** Cut-out: middle height and half its size, scene pixels. */
export const CUT = { y: 108, half: 22 };
/** Share of the light each material stops. */
export const STOPS: Record<string, number> = { opaque: 1, translucent: 0.5, transparent: 0.08 };

/** How many times taller the shadow is than the cut-out. */
export const times = (p: P) => (p.sx - p.lx) / (p.ox - p.lx);
/** Where light from the lamp past height y at the cut-out lands on the screen. */
export const lands = (p: P, y: number) => p.ly + (y - p.ly) * times(p);

// ── Sun ───────────────────────────────────────────────────────────────────
export const LOW = 16;
export const TALL: Record<string, number> = { child: 34, adult: 50 };
/** Shadow length on level ground, + towards the west (morning), scene pixels. */
export const shadow = (p: P, sun = p.sun) => TALL[p.who] / Math.tan(rad(sun));
export function step(_s: S, p: P, dt: number): void {
  if (p.view === 'sun' && p.day) p.sun = p.sun + dt * 14 > 180 - LOW ? LOW : p.sun + dt * 14;
}

// ── Pinhole camera ────────────────────────────────────────────────────────
export const CANDLE = 60;
export function pinhole(p: P) {
  const size = (CANDLE * p.len) / p.far;
  /** Each point of the flame paints a disc this wide on the screen. */
  const smear = (p.hole * (p.far + p.len)) / p.far;
  const rough = smear / size / 0.085;
  const light = p.hole / p.len / 0.018;
  // Both meters read one half at the pass mark.
  return { size, smear, sharp: 1 / (1 + rough ** 1.5), bright: light ** 2 / (1 + light ** 2) };
}
