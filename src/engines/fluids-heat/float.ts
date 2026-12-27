/**
 * Floating and sinking in a tank. Lengths in cm, volumes in cm³, masses in g.
 * Buoyant force = weight of the liquid pushed aside.
 */
export const DENSITY: Record<string, number> = {
  // liquids, g/cm³
  water: 1,
  salt: 1.15,
  oil: 0.9,
  // solids
  wood: 0.6,
  ice: 0.92,
  egg: 1.08,
  brick: 1.9,
  steel: 7.8,
  clay: 1.6,
};

/** Share of a body's volume that is under water when its base is `h` below the surface; `round` for an egg. */
export function under(h: number, tall: number, round = false): number {
  const k = Math.max(0, Math.min(1, h / tall));
  return round ? k * k * (3 - 2 * k) : k;
}

/** Depth of the base below the surface when the body floats at rest, or null if it sinks. */
export function floatDepth(mass: number, volume: number, tall: number, liquid: number, round = false): number | null {
  const share = mass / (volume * liquid);
  if (share > 1) return null;
  let lo = 0;
  let hi = tall;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (under(m, tall, round) < share) lo = m;
    else hi = m;
  }
  return lo;
}

export interface Body {
  /** Height of the base above the floor of the tank, cm. */
  y: number;
  v: number;
}

/**
 * One step of a body moving up and down in a tank of floor area `area` filled to `fill`.
 * The surface rises as the body pushes liquid aside. Returns the surface height and the share under water.
 */
export function bob(b: Body, o: { mass: number; volume: number; tall: number; round?: boolean; liquid: number; area: number; fill: number; g: number }, dt: number): { surface: number; share: number } {
  let share = under(o.fill - b.y, o.tall, o.round);
  let surface = o.fill;
  for (let i = 0; i < 6; i++) {
    surface = o.fill + (share * o.volume) / o.area;
    share = under(surface - b.y, o.tall, o.round);
  }
  const g = o.g * 100; // cm/s²
  const lift = share * o.volume * o.liquid;
  // Moving through a liquid drags some of it along (half the volume) and rubs against it.
  const inertia = o.mass + 0.5 * lift;
  const a = (g * (o.mass - lift)) / -inertia;
  const rub = share * 3.2;
  b.v = (b.v + a * dt) / (1 + rub * dt + share * 0.03 * Math.abs(b.v) * dt);
  b.y += b.v * dt;
  if (b.y < 0) {
    b.y = 0;
    b.v = Math.abs(b.v) < 8 ? 0 : -b.v * 0.15;
  }
  return { surface, share };
}
