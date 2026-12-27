import { deg, rad, rng, TAU } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';

/* Drawings shared by the sky scenes. Only shapes: the sizes and angles come from the models. */

export const SPACE = '#0b1330';
export const LIT = '#f3efe0';
export const DARK = '#39415c';
export const PALE = '#c9d4ee';

/** Faint background stars inside a box, the same every time. */
export function dust(g: Pen, x: number, y: number, w: number, h: number, n: number, seed = 3): void {
  const r = rng(seed);
  for (let i = 0; i < n; i++) g.circle(x + r() * w, y + r() * h, 0.4 + r() * 0.6, { fill: '#ffffff', alpha: 0.25 + r() * 0.4 });
}

/**
 * The Moon's disc as seen from Earth. `elong` is its angle from the Sun (0–360);
 * `toSun` is the screen direction in which the Sun lies, so the lit edge faces it.
 */
export function moonDisc(g: Pen, x: number, y: number, r: number, elong: number, toSun: number, dark: string = DARK): void {
  g.circle(x, y, r, { fill: dark });
  const k = Math.cos(rad(elong));
  g.at(x, y, () => {
    const pts: [number, number][] = [];
    const n = 28;
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / n;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    for (let i = n; i >= 0; i--) {
      const a = -Math.PI / 2 + (Math.PI * i) / n;
      pts.push([k * r * Math.cos(a), r * Math.sin(a)]);
    }
    g.path(pts, { fill: LIT, closed: true });
  }, toSun);
}

/** Ball lit from one side, seen from the side: half bright, half dark. `toSun` is the screen direction of the Sun. */
export function halfLit(g: Pen, x: number, y: number, r: number, toSun: number, lit: string = LIT, dark: string = DARK): void {
  g.circle(x, y, r, { fill: dark });
  g.wedge(x, y, r, toSun - Math.PI / 2, toSun + Math.PI / 2, { fill: lit });
}

// Rough coastlines as [longitude, latitude], good enough for a globe 100 px across.
const LAND: [number, number][][] = [
  // Europe and Asia
  [[-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [9, 57], [11, 54], [20, 55], [23, 59], [30, 60], [22, 63], [25, 65], [18, 61], [16, 56], [12, 56], [6, 59], [5, 62], [14, 68], [26, 71], [41, 67], [44, 68], [60, 69], [70, 73], [85, 74], [104, 78], [113, 74], [140, 73], [160, 70], [180, 69], [178, 63], [163, 60], [157, 51], [155, 59], [142, 59], [135, 54], [141, 52], [135, 44], [129, 41], [129, 35], [126, 35], [125, 40], [118, 39], [122, 37], [119, 35], [122, 30], [117, 23], [110, 21], [106, 19], [109, 12], [105, 9], [100, 13], [103, 2], [98, 8], [98, 16], [94, 16], [91, 22], [87, 21], [80, 15], [80, 12], [77.5, 8], [74, 14], [72.7, 20], [70, 21], [67, 25], [57, 26], [51, 30], [48, 30], [51, 25], [56, 26], [59, 22], [52, 16], [43, 12.6], [39, 21], [35, 28], [35, 32], [36, 36], [27, 37], [27, 40], [40, 41], [38, 47], [31, 46], [28, 42], [23, 38], [19, 42], [13, 45], [18, 40], [16, 38], [9, 44], [3, 42], [0, 39], [-5, 36]],
  // Africa
  [[-6, 36], [10, 37], [11, 33], [20, 31], [32, 31], [35, 28], [37, 21], [43, 12], [51, 12], [40, -3], [40, -15], [35, -20], [33, -28], [26, -34], [18, -34], [12, -18], [13, -7], [9, 1], [8, 4.5], [-4, 5], [-8, 4.5], [-17, 14], [-16, 24], [-10, 31]],
  // The Americas
  [[-168, 66], [-156, 71], [-128, 70], [-95, 72], [-82, 69], [-94, 60], [-82, 53], [-79, 60], [-65, 60], [-56, 52], [-66, 45], [-75, 38], [-81, 31], [-80, 25], [-84, 30], [-97, 27], [-95, 18], [-87, 21], [-88, 15], [-83, 10], [-77, 9], [-72, 12], [-60, 9], [-50, 0], [-35, -6], [-39, -16], [-48, -26], [-58, -36], [-65, -42], [-69, -54], [-75, -48], [-71, -20], [-81, -5], [-78, 3], [-84, 9], [-95, 15], [-105, 20], [-113, 29], [-124, 40], [-124, 49], [-135, 58], [-152, 59], [-164, 60]],
  // Greenland, Australia, Madagascar, islands
  [[-45, 60], [-22, 70], [-18, 80], [-60, 82], [-70, 77], [-52, 68]],
  [[114, -22], [122, -17], [130, -12], [136, -12], [140, -17], [142, -11], [146, -19], [153, -27], [150, -37], [140, -38], [131, -31], [116, -35]],
  [[44, -25], [47, -25], [50, -15], [44, -18]],
  [[95, 5], [105, -6], [103, -1]], [[109, 0], [117, 7], [116, -4], [110, -3]], [[131, -1], [141, -3], [150, -10], [138, -8]],
  [[130, 32], [140, 36], [141, 41], [137, 37]], [[80, 9.5], [82, 7], [80, 6]], [[-5, 50], [1, 52], [-3, 58], [-5, 56]],
];
const ANT: [number, number][] = Array.from({ length: 37 }, (_, i) => [-180 + i * 10, -70 + 2.5 * Math.sin(i * 0.9)] as [number, number]);

type Spot = [number, number, number];
export interface GlobeView {
  /** Screen position of a place: x right, y down, and depth (positive = facing us). */
  at: (lon: number, lat: number) => Spot;
  /** Longitude and latitude of the hidden point straight behind the centre. */
  back: [number, number];
}
/**
 * Earth seen from far away with sunlight from the right.
 * `axis` is the unit vector of the north pole (right, up, toward us); `noon` is the longitude facing the Sun.
 */
export function globeView(x: number, y: number, r: number, axis: Spot, noon: number): GlobeView {
  // Sunward direction with the part along the axis removed: longitude `noon` lies that way.
  const n = axis;
  const k = n[0];
  let a: Spot = [1 - k * n[0], -k * n[1], -k * n[2]];
  const l = Math.hypot(...a) || 1;
  a = [a[0] / l, a[1] / l, a[2] / l];
  const b: Spot = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
  return {
    back: [deg(Math.atan2(-b[2], -a[2])) + noon, deg(Math.asin(-n[2]))],
    at(lon, lat) {
      const q = rad(lon - noon);
      const c = Math.cos(rad(lat));
      const s = Math.sin(rad(lat));
      const [ca, cb] = [c * Math.cos(q), c * Math.sin(q)];
      const v = [0, 1, 2].map((i) => ca * a[i] + cb * b[i] + s * n[i]);
      return [x + r * v[0], y - r * v[1], v[2]];
    },
  };
}

function inside(poly: readonly (readonly [number, number])[], [lon, lat]: [number, number]): boolean {
  const x = ((((lon + 180) % 360) + 360) % 360) - 180;
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && x < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Draws the globe: sea, land, latitude lines, and the night half shaded. */
export function globe(g: Pen, x: number, y: number, r: number, view: GlobeView, o: { lat?: number; axis?: boolean; night?: boolean } = {}): void {
  const pole = view.at(0, 90);
  const south = view.at(0, -90);
  const ax = (p: Spot) => [x + (p[0] - x) * 1.28, y + (p[1] - y) * 1.28] as const;
  const stick = (p: Spot) => g.line(x + (p[0] - x), y + (p[1] - y), ...ax(p), { color: C.yellow, width: 2.4 });
  if (o.axis) for (const p of [pole, south]) if (p[2] < 0) stick(p);
  g.circle(x, y, r, { fill: '#3f86c6' });
  const shape = (pts: readonly (readonly [number, number])[], fill: string) => {
    const out: [number, number][] = [];
    let seen = false;
    for (let i = 0; i < pts.length; i++) {
      const [l0, a0] = pts[i];
      const [l1, a1] = pts[(i + 1) % pts.length];
      for (let j = 0; j < 4; j++) {
        const p = view.at(l0 + ((l1 - l0) * j) / 4, a0 + ((a1 - a0) * j) / 4);
        if (p[2] >= 0) {
          seen = true;
          out.push([p[0], p[1]]);
        } else {
          // Behind: slide out to the rim so the outline closes along the edge.
          const d = Math.hypot(p[0] - x, p[1] - y) || 1;
          out.push([x + ((p[0] - x) / d) * r, y + ((p[1] - y) / d) * r]);
        }
      }
    }
    if (!seen) return;
    const c = g.ctx;
    c.beginPath();
    // If the hidden centre lies inside this land, the outline along the rim runs the long way round.
    if (inside(pts, view.back)) c.arc(x, y, r, 0, TAU);
    out.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
    c.fillStyle = fill;
    c.fill('evenodd');
  };
  g.clipCircle(x, y, r, () => {
    for (const land of LAND) shape(land, '#7fb069');
    if (south[2] > 0) {
      const ring = ANT.map(([l, a]) => view.at(l, a)).map((p) => [p[0], p[1]] as const);
      g.path(ring, { fill: '#eef3f7', closed: true });
    } else {
      const ring = ANT.map(([l, a]) => view.at(l, a)).filter((p) => p[2] > 0);
      if (ring.length > 2) shape(ANT, '#eef3f7');
    }
    const parallel = (lat: number, color: string, width: number, dash?: number[]) => {
      let run: [number, number][] = [];
      for (let i = 0; i <= 72; i++) {
        const p = view.at(i * 5, lat);
        if (p[2] >= -0.02) run.push([p[0], p[1]]);
        else {
          g.path(run, { color, width, dash });
          run = [];
        }
      }
      g.path(run, { color, width, dash });
    };
    parallel(0, 'rgba(255,255,255,.65)', 1, [4, 3]);
    if (o.lat !== undefined) parallel(o.lat, '#ffd34d', 1.6);
    // Night: the half turned away from the Sun, which is always on the right.
    if (o.night !== false) g.rect(x - r, y - r, r, 2 * r, { fill: '#060b20', alpha: 0.62 });
  });
  g.circle(x, y, r, { color: 'rgba(160,200,255,.55)', width: 1.2 });
  if (o.axis) for (const p of [pole, south]) if (p[2] >= 0) stick(p);
}

/** Parallel light from the right: evenly spaced arrows that drift with the clock. */
export function sunlight(g: Pen, x0: number, x1: number, ys: number[], clock: number): void {
  for (const y of ys) g.ray([[x0, y], [x1, y]], { color: C.sun, width: 1.4, clock, alpha: 0.85 });
}

export function radialGlow(g: Pen, x: number, y: number, r: number, color: string, inner = 0.15): void {
  const c = g.ctx;
  const q = c.createRadialGradient(x, y, r * inner, x, y, r);
  q.addColorStop(0, color);
  q.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = q;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

export { TAU };
