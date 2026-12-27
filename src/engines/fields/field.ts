/**
 * Magnetic fields of poles, wires, loops and solenoids.
 *
 * Frames. Pole functions use only distances, so they work in any flat frame, y up or y down.
 * Everything with a current uses a right-handed frame (x right, y up, z towards the reader),
 * because direction then follows the right-hand thumb rule. SI units throughout.
 */
export type V2 = [number, number];
export type V3 = [number, number, number];
export const MU0 = 4e-7 * Math.PI;

export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Push on a straight wire of length L: F = L I × B. This is what Fleming's left hand shows. */
export const wireForce = (I: V3, B: V3, L = 1): V3 => cross(I, B).map((q) => q * L) as V3;

/* ---- Poles ---- */

/** A magnetic pole. q > 0 is a north pole. */
export interface Pole {
  x: number;
  y: number;
  q: number;
}
/** A bar magnet as two poles. `rot` is the direction its north end points; `inset` moves the poles in from the ends. */
export function barPoles(x: number, y: number, len: number, rot = 0, q = 1, inset = 0): Pole[] {
  const h = len / 2 - inset;
  const c = Math.cos(rot) * h;
  const s = Math.sin(rot) * h;
  return [{ x: x + c, y: y + s, q }, { x: x - c, y: y - s, q: -q }];
}
/** Sum of q r / r³: away from north poles, towards south poles. `soft` stops it blowing up at a pole. */
export function poleField(poles: readonly Pole[], x: number, y: number, soft = 1): V2 {
  let bx = 0;
  let by = 0;
  for (const p of poles) {
    const dx = x - p.x;
    const dy = y - p.y;
    const k = p.q / (dx * dx + dy * dy + soft * soft) ** 1.5;
    bx += k * dx;
    by += k * dy;
  }
  return [bx, by];
}
/** Pull on a small piece of soft iron, ∝ ∇B². It always points to stronger field, whichever pole is near. */
export function ironPull(poles: readonly Pole[], x: number, y: number, soft = 1, h = 0.5): V2 {
  const b2 = (px: number, py: number) => {
    const [u, v] = poleField(poles, px, py, soft);
    return u * u + v * v;
  };
  return [(b2(x + h, y) - b2(x - h, y)) / (2 * h), (b2(x, y + h) - b2(x, y - h)) / (2 * h)];
}

/* ---- Currents ---- */

/** Long straight wire through the origin along the unit vector `dir`. B = μ₀I/2πr, by the right-hand thumb rule. */
export function wireField(I: number, dir: V3, at: V3): V3 {
  const along = dot(at, dir);
  const r: V3 = [at[0] - along * dir[0], at[1] - along * dir[1], at[2] - along * dir[2]];
  const r2 = dot(r, r);
  if (r2 === 0) return [0, 0, 0];
  const k = (MU0 * I) / (2 * Math.PI * r2);
  return cross(dir, r).map((q) => q * k) as V3;
}

/** Complete elliptic integrals K(m), E(m) by the arithmetic–geometric mean. */
export function ellipticKE(m: number): V2 {
  let a = 1;
  let b = Math.sqrt(1 - m);
  let c2 = m;
  let sum = c2 / 2;
  let pow = 0.5;
  for (let i = 0; i < 12 && Math.abs(c2) > 1e-15; i++) {
    const an = (a + b) / 2;
    const c = (a - b) / 2;
    b = Math.sqrt(a * b);
    a = an;
    c2 = c * c;
    pow *= 2;
    sum += pow * c2;
  }
  const K = Math.PI / (2 * a);
  return [K, K * (1 - sum)];
}

/**
 * Circular loop of radius R centred on the origin with its axis along x; the exact field at (x, y) in the
 * plane z = 0. Current I > 0 runs with the right-hand rule about +x: towards the reader at the top
 * (y = +R), down the near side, away at the bottom. Its north face is then on the +x side.
 */
export function loopField(I: number, R: number, x: number, y: number): V2 {
  const r = Math.abs(y);
  const s = R * R + r * r + x * x;
  const a2 = Math.max(s - 2 * R * r, 1e-14);
  const b2 = s + 2 * R * r;
  const b = Math.sqrt(b2);
  const [K, E] = ellipticKE(Math.min(1 - a2 / b2, 1 - 1e-12));
  const k = (MU0 * I) / Math.PI / (2 * a2 * b);
  const bx = k * ((R * R - r * r - x * x) * E + a2 * K);
  if (r < 1e-9 * R) return [bx, 0];
  return [bx, ((Math.sign(y) * k * x) / r) * (s * E - a2 * K)];
}

export interface Coil {
  I: number;
  R: number;
  /** End-to-end length; 0 for a flat coil. */
  L: number;
  turns: number;
}
/** Positions of the turns along the axis. */
export const turnsAt = (c: Coil) => Array.from({ length: c.turns }, (_, i) => (c.turns === 1 ? 0 : c.L * ((i + 0.5) / c.turns - 0.5)));
/** Solenoid (or flat coil) as the sum of its turns, axis along x, centred on the origin. */
export function coilField(c: Coil, x: number, y: number): V2 {
  if (c.L === 0) return loopField(c.I * c.turns, c.R, x, y);
  let bx = 0;
  let by = 0;
  for (const x0 of turnsAt(c)) {
    const [u, v] = loopField(c.I, c.R, x - x0, y);
    bx += u;
    by += v;
  }
  return [bx, by];
}
/** The end of a coil that acts as a north pole: +1 for the +x end. Anticlockwise current seen face-on means north. */
export const northEnd = (I: number): 1 | -1 | 0 => (I > 0 ? 1 : I < 0 ? -1 : 0);

/**
 * A bar magnet of length L and radius R is, for its field, a solenoid: magnetised iron acts as a current sheet
 * around its side. So B runs from S to N inside and N to S outside, and every line closes. North end at +x.
 */
export const barAsCoil = (L: number, R: number, strength = 1): Coil => ({ I: strength / 40, R, L, turns: 40 });

/* ---- Field lines ---- */

export interface TraceOpt {
  /** Longest step, in the frame's units. */
  step: number;
  /** Give up after this many steps. */
  max?: number;
  /** Stop when this is true. */
  stop?: (x: number, y: number) => boolean;
  dir?: 1 | -1;
}
/** Follow the field from a point (midpoint rule). `closed` is true if the line came back to where it began. */
export function traceLine(field: (x: number, y: number) => V2, x0: number, y0: number, o: TraceOpt): { pts: V2[]; closed: boolean } {
  const pts: V2[] = [[x0, y0]];
  const d = o.dir ?? 1;
  const unit = (x: number, y: number): V2 | null => {
    const [u, v] = field(x, y);
    const n = Math.hypot(u, v);
    return n > 0 && Number.isFinite(n) ? [(u / n) * d, (v / n) * d] : null;
  };
  let x = x0;
  let y = y0;
  let away = false;
  for (let i = 0; i < (o.max ?? 1500); i++) {
    const a = unit(x, y);
    if (!a) break;
    const m = unit(x + (a[0] * o.step) / 2, y + (a[1] * o.step) / 2);
    if (!m) break;
    x += m[0] * o.step;
    y += m[1] * o.step;
    pts.push([x, y]);
    const back = Math.hypot(x - x0, y - y0);
    if (back > 3 * o.step) away = true;
    else if (away && back < 0.8 * o.step) {
      pts.push([x0, y0]);
      return { pts, closed: true };
    }
    if (o.stop?.(x, y)) break;
  }
  return { pts, closed: false };
}

/* ---- Compass needle ---- */

export interface Needle {
  /** Direction the north end points, radians. */
  a: number;
  w: number;
}
/** Shortest turn from one direction to another, −π to π. */
export const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/**
 * A needle swinging in a field: θ″ = k B sin(φ − θ) − c (ω − ω_water). `kB` is in 1/s². `drift` is the turning
 * speed of the liquid it floats in. Pointing exactly backwards, the twist would be zero. A real needle never
 * balances there, because the smallest shake tips it over, so within about 12° of backwards the twist is kept
 * at the size it has 12° away.
 */
export function stepNeedle(n: Needle, bx: number, by: number, kB: number, damp: number, dt: number, drift = 0): void {
  const B = Math.hypot(bx, by);
  if (B > 0) {
    const d = turn(n.a, Math.atan2(by, bx));
    n.w += kB * B * (Math.cos(d) < -0.98 ? (d < 0 ? -0.2 : 0.2) : Math.sin(d)) * dt;
  }
  n.w = (n.w + damp * drift * dt) / (1 + damp * dt);
  n.a += n.w * dt;
}
/** True when the needle has settled to within `tol` radians of a direction. */
export const settledAt = (n: Needle, dir: number, tol = 0.12) => Math.abs(turn(n.a, dir)) < tol && Math.abs(n.w) < 0.3;
