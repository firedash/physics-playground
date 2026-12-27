import { C } from './palette';
import { TAU } from './format';

export interface Stroke {
  color?: string;
  width?: number;
  dash?: number[];
  /** 0 to 1 */
  alpha?: number;
}
export interface Paint extends Stroke {
  fill?: string;
  /** Diagonal hatching over the fill, so areas differ by more than colour. */
  hatch?: string;
}
export interface TextOpt {
  size?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  weight?: 'normal' | 'bold';
  /** Vertical anchor. Default 'middle'. */
  base?: 'top' | 'middle' | 'bottom';
  /** Backing colour, to keep a label readable over a busy scene. */
  bg?: string;
  rotate?: number;
  /** Wrap at this width; lines are 1.25 × size apart. */
  wrap?: number;
  italic?: boolean;
}

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", sans-serif';

/** Thin layer over Canvas 2D. All coordinates are scene pixels, y down. */
export class Pen {
  constructor(readonly ctx: CanvasRenderingContext2D, public w: number, public h: number) {}

  private paint(o: Paint, closed = true): void {
    const c = this.ctx;
    const a = c.globalAlpha;
    if (o.alpha !== undefined) c.globalAlpha = a * o.alpha;
    if (closed && o.fill) {
      c.fillStyle = o.fill;
      c.fill();
    }
    if (o.color) {
      c.strokeStyle = o.color;
      c.lineWidth = o.width ?? 1.5;
      c.setLineDash(o.dash ?? []);
      c.stroke();
      c.setLineDash([]);
    }
    // Hatching comes last: it replaces the current path.
    if (closed && o.hatch) {
      c.save();
      c.clip();
      c.strokeStyle = o.hatch;
      c.lineWidth = 1.2;
      c.beginPath();
      for (let x = -this.h; x < this.w; x += 6) {
        c.moveTo(x, this.h);
        c.lineTo(x + this.h, 0);
      }
      c.stroke();
      c.restore();
    }
    c.globalAlpha = a;
  }

  /** Fill the whole scene, optionally as a top-to-bottom gradient. */
  bg(top: string, bottom = top): void {
    const g = this.ctx.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0, 0, this.w, this.h);
  }

  line(x1: number, y1: number, x2: number, y2: number, o: Stroke = {}): void {
    const c = this.ctx;
    c.lineCap = o.dash ? 'butt' : 'round';
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    this.paint({ color: C.ink, ...o }, false);
  }

  /** Open line through points, or a closed shape if `closed` is set. */
  path(pts: readonly (readonly [number, number])[], o: Paint & { closed?: boolean } = {}): void {
    if (pts.length < 2) return;
    const c = this.ctx;
    c.lineJoin = 'round';
    c.lineCap = o.dash ? 'butt' : 'round';
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    if (o.closed) c.closePath();
    this.paint(o.fill || o.hatch ? o : { color: C.ink, ...o }, !!(o.closed || o.fill || o.hatch));
  }

  circle(x: number, y: number, r: number, o: Paint = { fill: C.ink }): void {
    this.ctx.beginPath();
    this.ctx.arc(x, y, Math.max(0, r), 0, TAU);
    this.paint(o);
  }

  ellipse(x: number, y: number, rx: number, ry: number, o: Paint = { fill: C.ink }, rot = 0): void {
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
    this.paint(o);
  }

  /** Angles in radians, clockwise from +x as on screen. */
  arc(x: number, y: number, r: number, a0: number, a1: number, o: Stroke & { ccw?: boolean } = {}): void {
    this.ctx.beginPath();
    this.ctx.arc(x, y, Math.max(0, r), a0, a1, o.ccw);
    this.paint({ color: C.ink, ...o }, false);
  }

  wedge(x: number, y: number, r: number, a0: number, a1: number, o: Paint = { fill: C.sky }): void {
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
    this.ctx.arc(x, y, Math.max(0, r), a0, a1);
    this.ctx.closePath();
    this.paint(o);
  }

  rect(x: number, y: number, w: number, h: number, o: Paint & { r?: number } = { fill: C.ink }): void {
    const c = this.ctx;
    c.beginPath();
    if (o.r) c.roundRect(x, y, w, h, Math.min(o.r, Math.abs(w) / 2, Math.abs(h) / 2));
    else c.rect(x, y, w, h);
    this.paint(o);
  }

  text(x: number, y: number, str: string, o: TextOpt = {}): void {
    const c = this.ctx;
    const size = o.size ?? 12;
    c.font = `${o.italic ? 'italic ' : ''}${o.weight === 'bold' ? '700' : '500'} ${size}px ${FONT}`;
    c.textAlign = o.align ?? 'left';
    c.textBaseline = o.base ?? 'middle';
    const lines: string[] = [];
    if (o.wrap) {
      let cur = '';
      for (const word of str.split(' ')) {
        const next = cur ? `${cur} ${word}` : word;
        if (cur && c.measureText(next).width > o.wrap) {
          lines.push(cur);
          cur = word;
        } else cur = next;
      }
      lines.push(cur);
    } else lines.push(str);
    c.save();
    c.translate(x, y);
    if (o.rotate) c.rotate(o.rotate);
    const lh = size * 1.25;
    const total = (lines.length - 1) * lh;
    const y0 = o.base === 'top' ? 0 : o.base === 'bottom' ? -total : -total / 2;
    if (o.bg) {
      const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 8;
      const h = total + size + 6;
      const bx = c.textAlign === 'center' ? -w / 2 : c.textAlign === 'right' ? -w + 4 : -4;
      const by = o.base === 'top' ? -3 : o.base === 'bottom' ? -h + 3 : -h / 2;
      c.fillStyle = o.bg;
      c.beginPath();
      c.roundRect(bx, by, w, h, 4);
      c.fill();
    }
    c.fillStyle = o.color ?? C.ink;
    lines.forEach((l, i) => c.fillText(l, 0, y0 + i * lh));
    c.restore();
  }

  /** Width of a string in scene pixels. */
  measure(str: string, size = 12, weight: 'normal' | 'bold' = 'normal'): number {
    this.ctx.font = `${weight === 'bold' ? '700' : '500'} ${size}px ${FONT}`;
    return this.ctx.measureText(str).width;
  }

  /** Vector arrow from a point. Nothing is drawn for a zero vector. */
  arrow(
    x: number,
    y: number,
    dx: number,
    dy: number,
    o: Stroke & { label?: string; labelAt?: 'tip' | 'mid'; head?: number; size?: number } = {},
  ): void {
    const len = Math.hypot(dx, dy);
    if (len < 1.5) return;
    const c = this.ctx;
    const color = o.color ?? C.force;
    const width = o.width ?? 3;
    const head = Math.min(o.head ?? 5 + width * 1.7, len);
    const ux = dx / len;
    const uy = dy / len;
    const bx = x + dx - ux * head;
    const by = y + dy - uy * head;
    if (len > head) this.line(x, y, bx, by, { ...o, color, width });
    c.beginPath();
    c.moveTo(x + dx, y + dy);
    c.lineTo(bx - uy * head * 0.55, by + ux * head * 0.55);
    c.lineTo(bx + uy * head * 0.55, by - ux * head * 0.55);
    c.closePath();
    this.paint({ fill: color, alpha: o.alpha });
    if (o.label) {
      const size = o.size ?? 11;
      if (o.labelAt === 'mid') {
        this.text(x + dx / 2 - uy * 12, y + dy / 2 + ux * 12, o.label, { size, color, align: 'center', weight: 'bold' });
      } else {
        const align = ux > 0.4 ? 'left' : ux < -0.4 ? 'right' : 'center';
        this.text(x + dx + ux * 5, y + dy + uy * 11, o.label, { size, color, align, weight: 'bold' });
      }
    }
  }

  /** Light ray with small moving ticks that show which way the light goes. */
  ray(
    pts: readonly (readonly [number, number])[],
    o: Stroke & { clock?: number; arrows?: boolean } = {},
  ): void {
    const color = o.color ?? C.ray;
    this.path(pts, { width: 2, ...o, color });
    if (o.clock === undefined && !o.arrows) return;
    const gap = 46;
    let left = o.clock !== undefined ? ((o.clock * 42) % gap) : gap / 2;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1];
      const [x2, y2] = pts[i];
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 1e-6) continue;
      const ux = (x2 - x1) / len;
      const uy = (y2 - y1) / len;
      for (; left < len; left += gap) {
        const x = x1 + ux * left;
        const y = y1 + uy * left;
        this.path(
          [
            [x + ux * 5, y + uy * 5],
            [x - ux * 4 - uy * 4, y - uy * 4 + ux * 4],
            [x - ux * 4 + uy * 4, y - uy * 4 - ux * 4],
          ],
          { fill: color, closed: true, alpha: o.alpha },
        );
      }
      left -= len;
    }
  }

  /** Draw inside a moved, rotated and scaled frame. */
  at(x: number, y: number, fn: () => void, rot = 0, sx = 1, sy = sx): void {
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    if (sx !== 1 || sy !== 1) c.scale(sx, sy);
    fn();
    c.restore();
  }

  /** Draw only inside a rectangle. */
  clip(x: number, y: number, w: number, h: number, fn: () => void, r = 0): void {
    const c = this.ctx;
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.clip();
    fn();
    c.restore();
  }

  /** Draw only inside a circle, e.g. for a magnifier. */
  clipCircle(x: number, y: number, r: number, fn: () => void): void {
    const c = this.ctx;
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.clip();
    fn();
    c.restore();
  }

  fade(alpha: number, fn: () => void): void {
    const c = this.ctx;
    const a = c.globalAlpha;
    c.globalAlpha = a * alpha;
    fn();
    c.globalAlpha = a;
  }
}
