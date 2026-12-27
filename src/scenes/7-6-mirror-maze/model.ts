import { rad } from '../../kit/format';
import { trace, type Surface, type Trace, type V2 } from '../../engines/rays/optics';

export type P = {
  view: string;
  level: string;
  /** Turn of each mirror, degrees from lying flat. */
  a1: number;
  a2: number;
  a3: number;
  dial: boolean;
  /** Child to mirror, metres. */
  d: number;
  hand: string;
  card: string;
};
export interface Stage {
  /** Where the light starts, and its direction. */
  from: V2;
  dir: V2;
  goal: V2;
  r: number;
  walls: [number, number, number, number][];
  mirrors: V2[];
}
export interface S {
  mirrors: { x: number; y: number }[];
  /** Mazes solved so far, kept across resets. */
  won: Record<string, boolean>;
}

export const HALF = 23;
export const FIELD = { w: 360, h: 296 };
const W = 10;
/** Walls are x, y, width, height. Each maze needs exactly as many mirrors as it offers. */
export const STAGES: Record<string, Stage> = {
  one: { from: [16, 225], dir: [1, 0], goal: [300, 60], r: 14, walls: [[235, 130, W, 166]], mirrors: [[105, 90]] },
  two: { from: [16, 255], dir: [1, 0], goal: [90, 75], r: 14, walls: [[30, 165, 255, W]], mirrors: [[180, 45], [240, 105]] },
  three: { from: [16, 255], dir: [1, 0], goal: [38, 36], r: 14, walls: [[0, 200, 280, W], [80, 96, 280, W]], mirrors: [[150, 45], [225, 45], [300, 45]] },
  // The light comes level from the giraffe's head; the goal is the child's eye.
  scope: { from: [292, 62], dir: [-1, 0], goal: [62, 232], r: 10, walls: [[168, 112, 14, 170], [0, 282, 360, 14]], mirrors: [[32, 110], [32, 165]] },
};
export const stageOf = (p: P) => (p.view === 'scope' ? 'scope' : p.level);
export const turns = (p: P) => [p.a1, p.a2, p.a3];

export const init = (p: P, mem: Record<string, any>): S => ({ mirrors: STAGES[stageOf(p)].mirrors.map(([x, y]) => ({ x, y })), won: (mem.won ??= {}) });

export function light(s: S, p: P): Trace & { hit: boolean; bounces: number } {
  const g = STAGES[stageOf(p)];
  const surfaces: Surface[] = [{ id: 'goal', kind: 'block', c: g.goal, r: g.r }];
  for (const [x, y, w, h] of [...g.walls, [0, 0, FIELD.w, FIELD.h]]) {
    const c: V2[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    c.forEach((a, i) => surfaces.push({ id: 'wall', kind: 'block', a, b: c[(i + 1) % 4] }));
  }
  s.mirrors.forEach((m, i) => {
    const a = -rad(turns(p)[i]);
    const e: V2 = [Math.cos(a) * HALF, Math.sin(a) * HALF];
    surfaces.push({ id: `m${i}`, kind: 'mirror', a: [m.x - e[0], m.y - e[1]], b: [m.x + e[0], m.y + e[1]] });
  });
  const t = trace(g.from, g.dir, surfaces, { far: 10, max: 14 });
  return { ...t, hit: t.hits[t.hits.length - 1]?.id === 'goal', bounces: new Set(t.hits.filter((h) => h.id[0] === 'm').map((h) => h.id)).size };
}
/** The light reaches the goal and used every mirror on the table. */
export const solved = (s: S, p: P) => {
  const l = light(s, p);
  return l.hit && l.bounces === s.mirrors.length;
};
/** Records a solved maze; true once all three are done. */
export function mazes(s: S, p: P): boolean {
  if (p.view === 'maze' && solved(s, p)) s.won[p.level] = true;
  return ['one', 'two', 'three'].every((k) => s.won[k]);
}
