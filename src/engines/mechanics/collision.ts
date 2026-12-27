/**
 * Head-on collision on a line. Momentum is always kept; `e` is the bounce:
 * 1 = perfectly bouncy (kinetic energy kept too), 0 = they stick together.
 */
export function collide(m1: number, u1: number, m2: number, u2: number, e: number): [number, number] {
  const p = m1 * u1 + m2 * u2;
  const M = m1 + m2;
  return [(p - m2 * e * (u1 - u2)) / M, (p + m1 * e * (u1 - u2)) / M];
}
