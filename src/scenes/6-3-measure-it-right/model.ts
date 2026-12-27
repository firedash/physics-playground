import { clamp } from '../../kit/format';

export type P = {
  view: string;
  who: string;
  tool: string;
  thing: string;
  broken: boolean;
  /** The lengths the student has read, in cm: on the bench, and of the river. */
  reading: number;
  along: number;
};
export type Pt = [number, number];

// ── Table ──
export const TABLE = 126; // cm
export const SPAN: Record<string, number> = { anu: 14, ravi: 18, dada: 21 };
export const WHO = Object.keys(SPAN);
/** Seconds for one handspan, and for laying the metre scale once. */
const BEAT = { hand: 0.55, scale: 1.2 };

// ── Ruler bench: scene pixels, 20 to the centimetre ──
export const CM = 20;
/** Plain wood between the end of the ruler and its zero mark. */
export const EDGE = 0.5;
/** The broken ruler starts here, cm. */
export const SNAP = 2.4;
export const Y = { eye: 40, thing: 104, rule: 124 };
export const THINGS: Record<string, { cm: number; x: number }> = {
  pencil: { cm: 11.4, x: 40 },
  key: { cm: 5.7, x: 92 },
  leaf: { cm: 7.9, x: 66 },
  eraser: { cm: 4.3, x: 118 },
  spoon: { cm: 9.6, x: 52 },
};

// ── Map ──
export const RIVER: Pt[] = [[62, 70], [104, 54], [140, 86], [176, 124], [218, 106], [248, 74], [290, 124]];
export const PINS = RIVER.length - 2;
/** Scene pixels to the centimetre on the map and on the ruler under it. */
export const MAP_CM = 16;

/** Smooth curve through points (Catmull–Rom), as a fine polyline. */
export function curve(p: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let j = 0; j < 16; j++) {
      const t = j / 16;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}
export const lengthOf = (c: Pt[]) => c.reduce((sum, q, i) => (i ? sum + Math.hypot(q[0] - c[i - 1][0], q[1] - c[i - 1][1]) : 0), 0) / MAP_CM;
export const river = curve(RIVER);
export const RIVER_CM = lengthOf(river);
/** Furthest the thread strays from the river, in scene pixels. */
export const stray = (thread: Pt[]) => Math.max(...thread.map(([x, y]) => Math.min(...river.map(([a, b]) => Math.hypot(a - x, b - y)))));

export interface Log {
  /** Finished table measurements, such as "anu-hand" → 9. */
  table: Record<string, number>;
  things: Record<string, number>;
  brokenPencil: boolean;
  river: number;
}
export interface S {
  t: number;
  log: Log;
  /** Set by a “Show me” button, so that watching the answer earns no star. */
  demo: boolean;
  /** Where the zero mark of the ruler is, in scene pixels. */
  zero: number;
  /** Where the eye is, in scene pixels to the right of the end of the object. */
  eye: number;
  pins: Pt[];
  /** What the scene says after "Write it down". */
  say: '' | 'ok' | 'zero' | 'eye' | 'again' | 'thread';
}

export function init(p: P, mem: Record<string, any>): S {
  const log: Log = (mem.log ??= { table: {}, things: {}, brokenPencil: false, river: 0 });
  const a = RIVER[0];
  const b = RIVER[RIVER.length - 1];
  const pins = Array.from({ length: PINS }, (_, i): Pt => [a[0] + ((b[0] - a[0]) * (i + 1)) / (PINS + 1), a[1] + ((b[1] - a[1]) * (i + 1)) / (PINS + 1)]);
  // The ruler starts where many students put it: its wooden edge level with the pencil.
  return { t: 0, log, demo: false, zero: THINGS.pencil.x + (p.broken ? -SNAP : EDGE) * CM, eye: 0, pins, say: '' };
}

/** How far the table measurement has got: pieces laid, and whether it is finished. */
export function table(s: S, p: P) {
  const hand = p.tool === 'hand';
  const each = hand ? SPAN[p.who] : 100;
  const pieces = Math.ceil(TABLE / each - 1e-9);
  const n = Math.min(pieces, Math.floor(s.t / (hand ? BEAT.hand : BEAT.scale)) + 1);
  return { each, pieces, n, done: s.t >= pieces * (hand ? BEAT.hand : BEAT.scale), result: hand ? TABLE / each : TABLE };
}

export function step(s: S, p: P, dt: number): void {
  s.t += dt;
  if (p.view !== 'table' || s.demo) return;
  const q = table(s, p);
  if (q.done) s.log.table[`${p.who}-${p.tool}`] = q.result;
}

export const thread = (s: S) => curve([RIVER[0], ...s.pins, RIVER[RIVER.length - 1]]);

/** Ends of the object, and the mark the eye sees level with its right end. */
export function sight(s: S, p: P) {
  const o = THINGS[p.thing];
  const start = o.x;
  const end = o.x + o.cm * CM;
  // The eye, the end of the object and the mark it covers lie on one straight line.
  const mark = end - (s.eye * (Y.rule - Y.thing)) / (Y.thing - Y.eye);
  return { start, end, mark, from: (start - s.zero) / CM, seen: (mark - s.zero) / CM };
}

export function slideRuler(s: S, p: P, x: number): void {
  s.say = '';
  const start = THINGS[p.thing].x;
  let z = clamp(x, start - (p.broken ? 8 : 4) * CM, start + 2 * CM);
  // A whole-centimetre mark close to the start of the object clicks into place.
  const off = (start - z) / CM;
  if (Math.round(off) >= (p.broken ? 3 : 0) && Math.abs(off - Math.round(off)) < 0.16) z = start - Math.round(off) * CM;
  s.zero = z;
}
export const moveEye = (s: S, p: P, x: number) => {
  s.say = '';
  const o = sight(s, p);
  const d = clamp(x - o.end, -80, Math.min(80, 340 - o.end));
  s.eye = Math.abs(d) < 5 ? 0 : d;
};
export const movePin = (s: S, i: number, x: number, y: number) => {
  s.say = '';
  s.pins[i] = [clamp(x, 16, 344), clamp(y, 34, 186)];
};

/** "Write it down": compare the student's number with the true length and say what to look at next. */
export function check(s: S, p: P): void {
  const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol + 1e-9;
  if (p.view === 'map') {
    if (stray(thread(s)) > 9) s.say = 'thread';
    else if (near(p.along, RIVER_CM, 0.5)) {
      s.say = 'ok';
      if (!s.demo) s.log.river = p.along;
    } else s.say = 'again';
    return;
  }
  const o = sight(s, p);
  if (near(p.reading, THINGS[p.thing].cm, 0.1)) {
    s.say = 'ok';
    if (s.demo) return;
    s.log.things[p.thing] = p.reading;
    if (p.broken && p.thing === 'pencil') s.log.brokenPencil = true;
  } else if (Math.abs(s.eye) > 5 && near(p.reading, o.seen - Math.round(o.from), 0.15)) s.say = 'eye';
  else if (Math.abs(o.from - Math.round(o.from)) > 0.04 || near(p.reading, o.seen, 0.15)) s.say = 'zero';
  else s.say = 'again';
}
