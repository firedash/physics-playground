import { el, formula } from './dom';
import { fmt } from './format';
import { Pen } from './pen';
import { Runner } from './runner';
import type { Handle, Readout, T } from './types';

const W = 360;

export interface StageOptions {
  runner: Runner;
  host: HTMLElement;
  readouts: HTMLElement;
  formulas: HTMLElement;
  /** Static description, refreshed quietly. */
  status: HTMLElement;
  /** Polite live region, written only after the student changes something. */
  live: HTMLElement;
  t: T;
  onHandle: (id: string) => void;
  onChallenge: (id: string) => void;
  onFrame: () => void;
  onPlayState: (playing: boolean) => void;
}

/** Canvas wrapper: density, resizing, the animation loop and draggable handles. */
export class Stage {
  readonly canvas = el('canvas', { 'aria-hidden': 'true' });
  readonly layer = el('div', { class: 'handles' });
  private pen: Pen;
  private scale = 1;
  private raf = 0;
  private then = 0;
  private visible = true;
  private grips = new Map<string, { b: HTMLButtonElement; h: Handle }>();
  private lastText = 0;
  private liveTimer = 0;
  private clock = 0;
  playing = false;
  slow = false;
  numbers = false;
  teacher = false;
  locked = true;

  constructor(private o: StageOptions) {
    o.host.prepend(this.canvas, this.layer);
    this.pen = new Pen(this.canvas.getContext('2d')!, W, o.runner.height);
    new ResizeObserver(() => this.fit()).observe(o.host);
    new IntersectionObserver((e) => {
      this.visible = e[e.length - 1].isIntersecting;
      this.kick();
    }).observe(this.canvas);
    document.addEventListener('visibilitychange', () => this.kick());
    this.fit();
  }

  private fit(): void {
    const w = this.o.host.clientWidth || W;
    const h = this.o.runner.height;
    const density = Math.min(devicePixelRatio || 1, 2);
    this.scale = w / W;
    const pw = Math.round(w * density);
    const ph = Math.round(w * (h / W) * density);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
      this.o.host.style.aspectRatio = `${W} / ${h}`;
      this.o.host.style.setProperty('--shape', String(W / h));
    }
    this.pen.h = h;
    this.draw();
  }

  play(on: boolean): void {
    this.playing = on;
    this.o.onPlayState(on);
    this.then = 0;
    this.kick();
    this.refresh();
  }

  /** One small step forward, for looking closely. */
  stepOnce(): void {
    if (this.playing) this.play(false);
    this.o.runner.advance(1 / 20);
    this.clock += 1 / 20;
    this.refresh();
  }

  private kick(): void {
    const run = this.playing && this.visible && !document.hidden;
    if (run && !this.raf) {
      this.then = 0;
      this.raf = requestAnimationFrame(this.frame);
    } else if (!run && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (!run) this.o.runner.scene.effects?.(this.o.runner.s, this.o.runner.p, { playing: false });
  }

  private frame = (now: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    // A long gap (slow phone, tab switch) is skipped, not caught up on.
    const dt = this.then ? Math.min((now - this.then) / 1000, 0.1) : 0;
    this.then = now;
    const k = this.slow ? 0.25 : 1;
    this.o.runner.advance(dt * k);
    this.clock += dt * k;
    this.draw();
    this.checkGoals();
  };

  private checkGoals(): void {
    if (!this.locked) for (const id of this.o.runner.check()) this.o.onChallenge(id);
  }

  /** Redraw after something changed while paused, and tell screen readers. */
  refresh(announce = false): void {
    if (this.pen.h !== this.o.runner.height) this.fit();
    else this.draw();
    this.checkGoals();
    if (announce) {
      clearTimeout(this.liveTimer);
      this.liveTimer = window.setTimeout(() => (this.o.live.textContent = this.o.runner.describe()), 700);
    }
  }

  private draw(): void {
    const { runner: r, t } = this.o;
    if (this.pen.h !== r.height) {
      this.fit();
      return;
    }
    const c = this.pen.ctx;
    const k = this.canvas.width / W;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, W, r.height);
    r.scene.draw(this.pen, r.s, r.p, { t, numbers: this.numbers, teacher: this.teacher, clock: this.clock, playing: this.playing });
    if (this.playing) r.scene.effects?.(r.s, r.p, { playing: true });
    this.placeHandles(r.handles());
    const now = performance.now();
    if (!this.playing || now - this.lastText > 100) {
      this.lastText = now;
      this.writeText();
    }
    this.o.onFrame();
  }

  private readoutRows: { row: HTMLElement; dt: HTMLElement; dd: HTMLElement }[] = [];
  private formulaText = '';

  private writeText(): void {
    const { runner: r, t } = this.o;
    const list: Readout[] = (r.scene.readouts?.(r.s, r.p, t) ?? []).filter((x) => x.always || this.numbers);
    while (this.readoutRows.length < list.length) {
      const dt = el('dt');
      const dd = el('dd');
      const row = el('div', { class: 'readout' }, dt, dd);
      this.o.readouts.append(row);
      this.readoutRows.push({ row, dt, dd });
    }
    this.readoutRows.forEach((q, i) => {
      const x = list[i];
      q.row.hidden = !x;
      if (!x) return;
      const v = `${typeof x.value === 'number' ? fmt(x.value, x.digits ?? 1) : x.value}${x.unit ? ` ${x.unit}` : ''}`;
      if (q.dt.textContent !== x.label) q.dt.textContent = x.label;
      if (q.dd.textContent !== v) q.dd.textContent = v;
      q.row.style.setProperty('--mark', x.color ?? 'transparent');
    });
    this.o.readouts.hidden = list.length === 0;
    const lines = this.numbers ? (r.scene.formulas?.(r.s, r.p, t) ?? []) : [];
    const text = lines.join('\n');
    if (text !== this.formulaText) {
      this.formulaText = text;
      this.o.formulas.replaceChildren(...lines.map((l) => el('p', {}, formula(l))));
    }
    this.o.formulas.hidden = lines.length === 0;
    const d = r.describe();
    if (this.o.status.textContent !== d) this.o.status.textContent = d;
  }

  private placeHandles(list: Handle[]): void {
    const seen = new Set<string>();
    for (const h of list) {
      seen.add(h.id);
      let g = this.grips.get(h.id);
      if (!g) {
        g = { b: this.makeGrip(h.id), h };
        this.grips.set(h.id, g);
        this.layer.append(g.b);
      }
      g.h = h;
      const size = Math.max(44, (h.r ?? 16) * 2 * this.scale);
      const st = g.b.style;
      const tr = `translate(${(h.x * this.scale - size / 2).toFixed(1)}px,${(h.y * this.scale - size / 2).toFixed(1)}px)`;
      if (st.transform !== tr) st.transform = tr;
      const px = `${size}px`;
      if (st.width !== px) st.width = st.height = px;
      const label = h.value ? `${h.label}: ${h.value}` : h.label;
      if (g.b.getAttribute('aria-label') !== label) g.b.setAttribute('aria-label', label);
      const cls = `grip${h.drag ? ' grip-drag' : ''}${h.bare ? ' grip-bare' : ''}`;
      if (g.b.className !== cls) g.b.className = cls;
      if (g.b.disabled !== this.locked) g.b.disabled = this.locked;
    }
    for (const [id, g] of this.grips) {
      if (!seen.has(id)) {
        g.b.remove();
        this.grips.delete(id);
      }
    }
  }

  private makeGrip(id: string): HTMLButtonElement {
    const b = el('button', { type: 'button', class: 'grip', 'data-handle': id });
    const now = () => this.grips.get(id)?.h;
    let grab: { dx: number; dy: number; moved: boolean; x0: number; y0: number } | null = null;
    const at = (e: PointerEvent) => {
      const r = this.o.host.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * this.pen.h] as const;
    };
    const touched = () => (this.o.runner.touched = true);
    b.addEventListener('pointerdown', (e) => {
      const h = now();
      if (!h || this.locked) return;
      const [x, y] = at(e);
      grab = { dx: h.x - x, dy: h.y - y, moved: false, x0: x, y0: y };
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener('pointermove', (e) => {
      const h = now();
      if (!grab || !h?.drag) return;
      const [x, y] = at(e);
      if (!grab.moved && Math.hypot(x - grab.x0, y - grab.y0) < 3) return;
      grab.moved = true;
      touched();
      h.drag(x + grab.dx, y + grab.dy);
      if (!this.playing) this.refresh();
    });
    const end = () => {
      if (grab?.moved) {
        now()?.drop?.();
        this.o.onHandle(id);
        this.refresh(true);
        // The click that follows a drag must not count as a tap.
        const swallow = (e: Event) => e.stopImmediatePropagation();
        b.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => b.removeEventListener('click', swallow, true), 50);
      }
      grab = null;
    };
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
    b.addEventListener('click', () => {
      const h = now();
      if (!h?.tap) return;
      touched();
      h.tap();
      this.o.onHandle(id);
      this.refresh(true);
    });
    b.addEventListener('keydown', (e) => {
      const h = now();
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!dir || !h?.drag) return;
      e.preventDefault();
      touched();
      const s = (h.step ?? 6) * (e.shiftKey ? 4 : 1);
      h.drag(h.x + dir[0] * s, h.y + dir[1] * s);
      now()?.drop?.();
      if (!e.repeat) this.o.onHandle(id);
      this.refresh(true);
    });
    return b;
  }
}
