/**
 * A simple machine moving at steady speed. `ratio` is how many metres the
 * effort moves for each metre the load rises; `effort` is the force needed.
 */
export interface Machine {
  ratio: number;
  effort: number;
}

/** Lever with the effort and the load both acting straight up and down. `loss` is the share of work lost at the fulcrum. */
export function lever(weight: number, loadArm: number, effortArm: number, loss = 0): Machine {
  const ratio = effortArm / loadArm;
  return { ratio, effort: weight / ratio / (1 - loss) };
}

/**
 * One rope run over pulleys so that `ropes` strands hold up the load. Each wheel
 * passes on only `keep` of the pull. `first` is the number of wheels between
 * the hand and the first strand: 1 when pulling down over a fixed pulley, 0
 * when pulling straight up.
 */
export function pulleys(weight: number, ropes: number, keep = 1, first = 1): Machine {
  let held = 0;
  for (let i = 0; i < ropes; i++) held += keep ** (first + i);
  return { ratio: ropes, effort: weight / held };
}

/** Pushing up a ramp of length L to a height h, along the slope, with friction coefficient `mu`. */
export function ramp(weight: number, L: number, h: number, mu = 0): Machine {
  const sin = h / L;
  return { ratio: L / h, effort: weight * (sin + mu * Math.sqrt(1 - sin * sin)) };
}
