import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { cell } from '../../kit/sprites';
import { halo } from './flow';

/* Two pictures of each part: `symbol` for circuit diagrams, `part` for the bench.
   Both lie along +x, centred at (x, y), and reach from −len/2 to +len/2. */

export type Kind = 'wire' | 'cell' | 'bulb' | 'led' | 'switch' | 'gap' | 'resistor' | 'ammeter' | 'voltmeter';
export interface PartOpt {
  rot?: number;
  /** Cell: positive end on the left. LED: lets current through from right to left. */
  flip?: boolean;
  /** Switch closed, or gap bridged. */
  closed?: boolean;
  /** 0 to 1 */
  glow?: number;
  /** Cells in a battery symbol. */
  cells?: number;
  color?: string;
  width?: number;
}

export function symbol(g: Pen, kind: Kind, x: number, y: number, len: number, o: PartOpt = {}): void {
  const s = { color: o.color ?? C.ink, width: o.width ?? 1.8 };
  const thick = { ...s, width: s.width + 2.4 };
  const h = len / 2;
  const leads = (r: number) => {
    g.line(-h, 0, -r, 0, s);
    g.line(r, 0, h, 0, s);
  };
  g.at(x, y, () => {
    if (kind === 'wire') g.line(-h, 0, h, 0, s);
    else if (kind === 'cell') {
      // Long thin line: positive. Short thick line: negative.
      const n = o.cells ?? 1;
      const w = 6 * n + 5 * (n - 1);
      leads(w / 2);
      for (let k = 0; k < n; k++) {
        const x0 = -w / 2 + k * 11;
        g.line(x0, -4.5, x0, 4.5, thick);
        g.line(x0 + 6, -10, x0 + 6, 10, s);
        if (k < n - 1) g.line(x0 + 6, 0, x0 + 11, 0, s);
      }
    } else if (kind === 'bulb') {
      leads(9);
      g.circle(0, 0, 9, { ...s, fill: (o.glow ?? 0) > 0.02 ? mix('#fff3c4', '#ffd23f', o.glow!) : C.paper });
      g.path([[-9, 0], [-4, 0]], s);
      g.arc(0, 0, 4, Math.PI, 2 * Math.PI, s);
      g.path([[4, 0], [9, 0]], s);
    } else if (kind === 'led') {
      leads(7);
      g.path([[-6, -7], [-6, 7], [6, 0]], { ...s, closed: true, fill: (o.glow ?? 0) > 0.02 ? '#ff8a75' : C.paper });
      g.line(6, -7, 6, 7, s);
      for (const k of [0, 6]) g.arrow(-1 + k, -9, 5, -7, { color: s.color, width: 1.2, head: 4 });
    } else if (kind === 'switch') {
      leads(9);
      if (o.closed) g.line(-9, 0, 9, 0, s);
      else g.line(-9, 0, 7, -10, s);
      g.circle(-9, 0, 2.4, { fill: C.paper, ...s, width: 1.4 });
      g.circle(9, 0, 2.4, { fill: C.paper, ...s, width: 1.4 });
    } else if (kind === 'gap') {
      leads(9);
      if (o.closed) g.line(-9, 0, 9, 0, s);
      g.rect(-9, -6, 18, 12, { color: s.color, width: 1.2, dash: [3, 2] });
    } else if (kind === 'resistor') {
      const n = 6;
      const w = Math.min(34, len * 0.7);
      leads(w / 2);
      const pts: [number, number][] = [[-w / 2, 0]];
      for (let k = 0; k < n; k++) pts.push([-w / 2 + ((k + 0.5) * w) / n, k % 2 ? 7 : -7]);
      g.path([...pts, [w / 2, 0]], s);
    } else {
      leads(10);
      g.circle(0, 0, 10, { ...s, fill: C.paper });
      g.at(0, 0, () => g.text(0, 0.5, kind === 'ammeter' ? 'A' : 'V', { size: 11, align: 'center', weight: 'bold' }), -(o.rot ?? 0));
    }
  }, o.rot ?? 0, o.flip ? -1 : 1, 1);
}

/** Bulb seen from above with its filament running from one contact to the other. */
export function lamp(g: Pen, x: number, y: number, r: number, glow: number, rot = 0, o: { fused?: boolean; halo?: number } = {}): void {
  halo(g, x, y, r * (1.6 + 1.6 * glow) * (o.halo ?? 1), glow > 0.02 ? 0.35 + 0.65 * glow : 0);
  g.at(x, y, () => {
    for (const s of [-1, 1]) g.rect(s * (r + 2) - 4, -4.5, 8, 9, { fill: C.brass, color: C.woodDark, width: 0.8, r: 1.5 });
    g.circle(0, 0, r, { fill: mix('#e7edf5', '#fff0a8', glow * 1.4), color: C.soft, width: 1.5 });
    const f = { color: mix('#69758c', '#e25b00', glow * 1.5), width: 1.6 };
    const k = r / 15;
    const coil: [number, number][] = [-6, -3, 0, 3, 6].map((q, i) => [q * k, (i % 2 ? 5 : -5) * k]);
    if (o.fused) {
      g.path([[-r, 0], [-8 * k, 0], ...coil.slice(0, 2)], f);
      g.path([coil[4], [9 * k, 2 * k], [r, 0]], f);
      g.ellipse(0, 0, r * 0.62, r * 0.5, { fill: '#59606e', alpha: 0.35 });
    } else g.path([[-r, 0], [-9 * k, 0], ...coil, [9 * k, 0], [r, 0]], f);
  }, rot);
}

/** Bench picture of a part. Gaps are drawn by the scene that needs them. */
export function part(g: Pen, kind: Kind, x: number, y: number, len: number, o: PartOpt = {}): void {
  const h = len / 2;
  const lead = { color: '#5b6680', width: 4 };
  const rot = o.rot ?? 0;
  if (kind === 'bulb') {
    g.at(x, y, () => {
      g.line(-h, 0, -18, 0, lead);
      g.line(18, 0, h, 0, lead);
    }, rot);
    lamp(g, x, y, 15, o.glow ?? 0, rot);
    return;
  }
  if (kind === 'led') halo(g, x, y, 34, (o.glow ?? 0) * 1.2, '255,70,40');
  g.at(x, y, () => {
    if (kind === 'wire') g.line(-h, 0, h, 0, lead);
    else if (kind === 'cell') {
      g.line(-h, 0, h, 0, lead);
      cell(g, 0, 0, 52);
    } else if (kind === 'led') {
      g.line(-h, 0, h, 0, { ...lead, width: 2.5 });
      const lit = (o.glow ?? 0) > 0.02;
      // Round front, flat back: the flat side is the negative leg.
      g.path([[-9, -10], [5, -10], [9, -10], [9, 10], [5, 10], [-9, 10], [-13, 6], [-15, 0], [-13, -6]], { fill: lit ? '#ff5a3c' : '#d98d80', color: '#7c2a1b', width: 1.4, closed: true });
      g.path([[-7, -6], [-7, 6], [4, 0]], { fill: C.paper, closed: true });
      g.line(5, -6, 5, 6, { color: C.paper, width: 2 });
    } else if (kind === 'switch') {
      g.line(-h, 0, -15, 0, lead);
      g.line(15, 0, h, 0, lead);
      g.rect(-20, -7, 40, 14, { fill: '#e8dcc6', color: C.woodDark, width: 1, r: 3 });
      if (o.closed) g.line(-13, 0, 13, 0, { color: C.brass, width: 5 });
      else g.line(-13, 0, 9, -17, { color: C.brass, width: 5 });
      g.circle(-13, 0, 3.6, { fill: C.metalDark });
      g.circle(13, 0, 3.6, { fill: C.metalDark });
    } else if (kind === 'resistor') {
      g.line(-h, 0, h, 0, lead);
      g.rect(-18, -8, 36, 16, { fill: '#e6cfa3', color: C.woodDark, width: 1.2, r: 6 });
      for (const [k, c] of [[-9, C.woodDark], [-2, C.ink], [5, C.red], [12, C.brass]] as const) g.rect(k - 1.5, -8, 3, 16, { fill: c });
    }
  }, rot, o.flip ? -1 : 1, 1);
}
