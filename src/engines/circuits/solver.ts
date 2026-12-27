/**
 * Nodal analysis for resistive DC circuits.
 *
 * A branch joins node `a` to node `b`. Its current is positive from a to b and obeys
 *   I = (V_a − V_b + emf) / r
 * so a cell has its negative end at `a` and its positive end at `b`.
 * An LED conducts only from a to b, once the voltage across it passes `led`:
 *   I = (V_a − V_b − led) / r, or nothing at all.
 */
export interface Branch {
  id: string;
  a: string;
  b: string;
  /** Resistance in ohms (internal resistance for a cell). Zero is allowed: it counts as a perfect wire. */
  r: number;
  emf?: number;
  /** Turn-on voltage. Makes the branch a one-way device. */
  led?: number;
  /** An open switch, a gap or a fused bulb. */
  open?: boolean;
}

export interface Solution {
  /** Node voltages. Each separate piece of the circuit has its own zero. */
  v: Record<string, number>;
  /** Branch currents in amperes, positive from a to b. */
  i: Record<string, number>;
  /** V_a − V_b for each branch; 0 when its two ends are not joined by anything else. */
  drop: Record<string, number>;
}

/** Stands in for zero ohms. */
const LINK = 1e-6;
/** Currents below a microampere are rounding error left by near-zero resistances. */
const DUST = 1e-6;

function solveLinear(A: number[][], y: number[]): number[] {
  const n = y.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    [y[c], y[p]] = [y[p], y[c]];
    for (let r = c + 1; r < n; r++) {
      const k = A[r][c] / A[c][c];
      if (k === 0) continue;
      for (let j = c; j < n; j++) A[r][j] -= k * A[c][j];
      y[r] -= k * y[c];
    }
  }
  for (let c = n - 1; c >= 0; c--) {
    for (let j = c + 1; j < n; j++) y[c] -= A[c][j] * y[j];
    y[c] /= A[c][c];
  }
  return y;
}

function solveOnce(branches: Branch[], lit: Set<string>): Solution & { piece: Record<string, string> } {
  const live = branches.filter((b) => !b.open && (b.led === undefined || lit.has(b.id)));
  const nodes = [...new Set(branches.flatMap((b) => [b.a, b.b]))];
  // Join nodes into pieces; the first node of each piece is its zero of potential.
  const piece: Record<string, string> = Object.fromEntries(nodes.map((n) => [n, n]));
  for (const b of live) {
    const [from, to] = [piece[b.b], piece[b.a]];
    if (from !== to) for (const n of nodes) if (piece[n] === from) piece[n] = to;
  }
  const free = nodes.filter((n) => piece[n] !== n);
  const at = new Map(free.map((n, k) => [n, k]));
  const A = free.map(() => free.map(() => 0));
  const y = free.map(() => 0);
  const push = (b: Branch) => (b.led !== undefined ? -b.led : (b.emf ?? 0));
  for (const b of live) {
    const G = 1 / Math.max(b.r, LINK);
    const [ka, kb] = [at.get(b.a), at.get(b.b)];
    if (ka !== undefined) {
      A[ka][ka] += G;
      y[ka] -= G * push(b);
    }
    if (kb !== undefined) {
      A[kb][kb] += G;
      y[kb] += G * push(b);
    }
    if (ka !== undefined && kb !== undefined) {
      A[ka][kb] -= G;
      A[kb][ka] -= G;
    }
  }
  const x = solveLinear(A, y);
  const v: Record<string, number> = {};
  for (const n of nodes) v[n] = at.has(n) ? x[at.get(n)!] : 0;
  const i: Record<string, number> = {};
  const drop: Record<string, number> = {};
  const on = new Set(live);
  for (const b of branches) {
    drop[b.id] = piece[b.a] === piece[b.b] ? v[b.a] - v[b.b] : 0;
    const now = on.has(b) ? (drop[b.id] + push(b)) / Math.max(b.r, LINK) : 0;
    i[b.id] = Math.abs(now) < DUST ? 0 : now;
  }
  return { v, i, drop, piece };
}

export function solve(branches: Branch[]): Solution {
  const leds = branches.filter((b) => b.led !== undefined && !b.open);
  const lit = new Set<string>();
  let out = solveOnce(branches, lit);
  // Switch the LED that is most wrong, one at a time, until every LED agrees with its own rule.
  for (let k = 0; k < 4 * leds.length + 4; k++) {
    let worst: Branch | null = null;
    let by = 1e-7;
    for (const d of leds) {
      const wrong = lit.has(d.id) ? -out.i[d.id] * Math.max(d.r, LINK) : out.drop[d.id] - d.led!;
      if (wrong > by) [worst, by] = [d, wrong];
    }
    if (!worst) break;
    if (!lit.delete(worst.id)) lit.add(worst.id);
    out = solveOnce(branches, lit);
  }
  return { v: out.v, i: out.i, drop: out.drop };
}

/** Resistance of a uniform wire. ρ in Ω m, length in m, area in m². */
export const wireR = (rho: number, length: number, area: number) => (rho * length) / area;

/** Resistivity near 20 °C, in Ω m. */
export const RHO = { copper: 1.62e-8, aluminium: 2.63e-8, iron: 1.0e-7, nichrome: 1.0e-6 } as const;
