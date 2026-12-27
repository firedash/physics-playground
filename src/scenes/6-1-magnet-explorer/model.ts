import { clamp, rng } from '../../kit/format';
import { barPoles, ironPull, poleField, stepNeedle, turn, type Needle, type Pole } from '../../engines/fields/field';

export type P = { view: string; layer: string; arrow: boolean; filings: boolean };

export const ITEMS = ['nail', 'foil', 'key', 'eraser', 'clip', 'copper', 'pencil', 'needle', 'marble', 'scale'] as const;
export const IRON = new Set(['nail', 'clip', 'needle']);
export const LEN = 116; // bar magnet on the tray
export const WID = 28;
export const HOME = (i: number) => ({ x: 44 + 68 * (i % 5), y: i < 5 ? 142 : 246 });
const SOFT = 8;
/** An iron thing starts to slide when a pole is this close (scene pixels). */
const REACH = 50;
const GRIP = 4 / REACH ** 5; // pull of one pole at that distance, ∝ ∇B²

// "Through" view, side on
export const TABLE = 300;
export const UNDER = 232; // underside of the sheet
export const THICK: Record<string, number> = { air: 0, paper: 3, glass: 9, water: 20 };
export const BAR = 84;
/** The clip's weight equals the pull when the near pole is this far above it. */
const LIFT = 96;

// "Cut" view
export const CUT_Y = 104;
export const CUT_LEN = 240;
export const CUT_W = 32;
export const GAP = 24;

interface Item { id: string; x: number; y: number; rot: number; slot: number | null; tested: boolean }
interface Piece { x: number; len: number }
export interface S {
  mag: { x: number; y: number; rot: number; to: number };
  items: Item[];
  /** Magnet above the sheet: where it is and where the student wants it. `y` is its lower end. */
  over: { x: number; y: number; tx: number; ty: number; northDown: boolean };
  clip: { x: number; y: number; vy: number; held: boolean; t: number; pull: number };
  /** Distance from magnet to clip at the moment it jumped, for each material. */
  jumps: Record<string, number>;
  pieces: Piece[];
  cuts: number;
  flipped: boolean;
  dust: { x: number; y: number; a: number; k: number }[];
  shake: number;
  seed: number;
  comp: { x: number; y: number; n: Needle };
  tick: number;
}

/** Six holding places in the magnet's own frame: three round each pole. */
const SLOTS = [1, -1].flatMap((e) => [
  { x: e * (LEN / 2 + 20), y: 0, r: 0 },
  { x: e * (LEN / 2 - 6), y: -WID / 2 - 17, r: -Math.PI / 2 },
  { x: e * (LEN / 2 - 6), y: WID / 2 + 17, r: Math.PI / 2 },
]);
const toWorld = (m: S['mag'], x: number, y: number) => ({ x: m.x + x * Math.cos(m.rot) - y * Math.sin(m.rot), y: m.y + x * Math.sin(m.rot) + y * Math.cos(m.rot) });
export const trayPoles = (s: S) => barPoles(s.mag.x, s.mag.y, LEN, s.mag.rot, 1, 6);

export function init(): S {
  const s: S = {
    mag: { x: 180, y: 44, rot: 0, to: 0 },
    items: ITEMS.map((id, i) => ({ id, ...HOME(i), rot: 0, slot: null, tested: false })),
    over: { x: 180, y: 108, tx: 180, ty: 108, northDown: true },
    clip: { x: 180, y: TABLE - 5, vy: 0, held: false, t: 0, pull: 0 },
    jumps: {},
    pieces: [{ x: 180, len: CUT_LEN }],
    cuts: 0,
    flipped: false,
    dust: [],
    shake: 0,
    seed: 1,
    comp: { x: 58, y: 264, n: { a: -Math.PI / 2, w: 0 } },
    tick: 0,
  };
  sprinkle(s);
  return s;
}

const slotAt = (x: number, n: number, lens: number[]) => {
  const total = lens.reduce((a, b) => a + b, 0) + GAP * (n - 1);
  let left = 180 - total / 2;
  return lens.map((len) => {
    const c = left + len / 2;
    left += len + GAP;
    return c;
  });
};
export function cutPiece(s: S, i: number): void {
  if (s.cuts >= 4) return;
  const len = s.pieces[i].len / 2;
  const x = s.pieces[i].x;
  s.pieces.splice(i, 1, { x: x - len / 2, len }, { x: x + len / 2, len });
  s.cuts++;
  sprinkle(s);
}
/** Every piece is a whole magnet: each cut face carries a pole as strong as the ends. */
export function cutPoles(s: S): Pole[] {
  return s.pieces.flatMap((q) => barPoles(q.x, CUT_Y, q.len, s.flipped ? Math.PI : 0, 1, 3));
}
export function sprinkle(s: S): void {
  const r = rng(s.seed++);
  const inside = (x: number, y: number) => Math.abs(y - CUT_Y) < CUT_W / 2 + 3 && Math.abs(x - 180) < CUT_LEN / 2 + 40;
  s.dust = [];
  while (s.dust.length < 600) {
    const x = r() * 356 + 2;
    const y = r() * 214 + 4;
    if (!inside(x, y)) s.dust.push({ x, y, a: r() * Math.PI, k: 0 });
  }
  s.shake = 1.6;
}

function stepTray(s: S, dt: number): void {
  const m = s.mag;
  m.rot += clamp(m.to - m.rot, -8 * dt, 8 * dt);
  const poles = trayPoles(s);
  for (const it of s.items) {
    if (!it.tested && poles.some((q) => Math.hypot(q.x - it.x, q.y - it.y) < 34)) it.tested = true;
    if (!IRON.has(it.id)) continue;
    if (it.slot !== null) {
      const q = SLOTS[it.slot];
      const w = toWorld(m, q.x, q.y);
      it.x = w.x;
      it.y = w.y;
      it.rot += turn(it.rot, m.rot + q.r) * Math.min(1, 14 * dt);
      continue;
    }
    const [fx, fy] = ironPull(poles, it.x, it.y, SOFT);
    const f = Math.hypot(fx, fy);
    if (f <= GRIP) continue;
    const v = clamp(40 + 90 * (f / GRIP - 1), 0, 420);
    it.x += (fx / f) * v * dt;
    it.y += (fy / f) * v * dt;
    const [bx, by] = poleField(poles, it.x, it.y, SOFT);
    // A piece of iron lines up with the field either way round.
    const a = Math.atan2(by, bx);
    it.rot += turn(it.rot * 2, a * 2) * 0.5 * Math.min(1, 10 * dt);
    // Touching the magnet: hold on at the nearest free place round that pole.
    const c = Math.cos(m.rot);
    const n = Math.sin(m.rot);
    const lx = (it.x - m.x) * c + (it.y - m.y) * n;
    const ly = -(it.x - m.x) * n + (it.y - m.y) * c;
    if (Math.abs(lx) < LEN / 2 + 14 && Math.abs(ly) < WID / 2 + 12) {
      const free = SLOTS.map((q, i) => ({ i, d: Math.hypot(q.x - lx, q.y - ly) })).filter((q) => !s.items.some((o) => o.slot === q.i));
      it.slot = free.sort((a1, b1) => a1.d - b1.d)[0].i;
      it.tested = true;
    }
  }
}

export const overPoles = (s: S) => barPoles(s.over.x, s.over.y - BAR / 2, BAR, s.over.northDown ? Math.PI / 2 : -Math.PI / 2, 1, 4);
const WEIGHT = -ironPull(barPoles(0, -BAR / 2, BAR, Math.PI / 2, 1, 4), 0, LIFT, SOFT)[1];
/** Lowest place the magnet can go: resting on the sheet. */
export const lowest = (p: P) => UNDER - THICK[p.layer];

function stepThrough(s: S, p: P, dt: number): void {
  const o = s.over;
  const go = 420 * dt;
  o.x += clamp(o.tx - o.x, -go, go);
  o.y += clamp(Math.min(o.ty, lowest(p)) - o.y, -go, go);
  const c = s.clip;
  const [fx, fy] = ironPull(overPoles(s), c.x, c.y, SOFT);
  const up = -fy / WEIGHT;
  c.pull = up;
  const floor = TABLE - 5;
  const roof = p.layer === 'air' ? o.y + 6 : UNDER + 5;
  const jumping = up > 1;
  if (c.y >= floor - 0.01 && jumping && s.jumps[p.layer] === undefined) s.jumps[p.layer] = c.y - o.y;
  c.vy = clamp(c.vy - 900 * clamp(up - 1, -1, 6) * dt, -900, 900);
  c.y += c.vy * dt;
  c.held = false;
  if (c.y >= floor) {
    c.y = floor;
    c.vy = Math.min(0, c.vy);
  }
  const under = p.layer !== 'air' || Math.abs(c.x - o.x) < 20;
  if (under && c.y <= roof && jumping) {
    c.y = roof;
    c.vy = 0;
    c.held = true;
  }
  // Sideways the clip slides along the sheet, and only slides on the table when the pull beats friction.
  const side = fx / WEIGHT;
  if (c.held || (c.y < floor - 1 && jumping)) c.x += clamp(o.x - c.x, -300 * dt, 300 * dt);
  else if (Math.abs(side) > 0.6) c.x += clamp(o.x - c.x, -80 * dt, 80 * dt);
  c.t = c.held ? c.t + dt : 0;
}

function stepCut(s: S, dt: number): void {
  const at = slotAt(180, s.pieces.length, s.pieces.map((q) => q.len));
  s.pieces.forEach((q, i) => (q.x += (at[i] - q.x) * Math.min(1, 9 * dt)));
  const poles = cutPoles(s);
  const [bx, by] = poleField(poles, s.comp.x, s.comp.y, SOFT);
  const b = Math.hypot(bx, by) || 1;
  // Near a magnet the needle swings fast; far off it still turns, only slowly.
  const k = 40 + 5e5 * b;
  stepNeedle(s.comp.n, bx / b, by / b, Math.min(k, 160), 5, dt);
  if (s.shake <= 0 || s.tick++ % 4) return;
  s.shake -= 4 * dt;
  for (const d of s.dust) {
    const [u, v] = poleField(poles, d.x, d.y, SOFT);
    const B = Math.hypot(u, v);
    const want = B / (B + 6e-5);
    d.k += (want - d.k) * 0.08;
    d.a += turn(d.a * 2, Math.atan2(v, u) * 2) * 0.5 * 0.16 * want;
    const [fx, fy] = ironPull(poles, d.x, d.y, SOFT);
    const f = Math.hypot(fx, fy);
    if (f < 4e-10) continue;
    const go = Math.min(2.2, 0.12 + f * 6e6);
    const nx = d.x + (fx / f) * go;
    const ny = d.y + (fy / f) * go;
    const hit = s.pieces.some((q) => Math.abs(nx - q.x) < q.len / 2 + 2 && Math.abs(ny - CUT_Y) < CUT_W / 2 + 2);
    if (!hit) {
      d.x = nx;
      d.y = ny;
    }
  }
}

export function step(s: S, p: P, dt: number): void {
  if (p.view === 'tray') stepTray(s, dt);
  else if (p.view === 'through') stepThrough(s, p, dt);
  else stepCut(s, dt);
}
