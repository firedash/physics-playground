import type { Api, Handle, ParamValue, Params, Scene, T } from './types';

/**
 * Runs a scene without a browser. The stage and the tests both use it, so what
 * the tests check is what the student plays.
 */
export class Runner<P extends Params = any, S = any> {
  p: P;
  s: S;
  mem: Record<string, any> = {};
  /** Challenges met so far. */
  done = new Set<string>();
  touched = false;
  /** Called after any change made through the runner. */
  onSet: (key: string, value: ParamValue) => void = () => {};
  private carry = 0;
  readonly dt: number;
  readonly api: Api<P>;

  constructor(readonly scene: Scene<P, S>, readonly t: T) {
    this.dt = scene.dt ?? 1 / 240;
    this.p = { ...scene.defaults };
    this.s = scene.init(this.p, this.mem);
    const self = this;
    this.api = {
      set: (k, v) => self.set(k, v),
      get mem() {
        return self.mem;
      },
    };
  }

  get height(): number {
    const h = this.scene.height;
    return typeof h === 'function' ? h(this.p) : h;
  }

  set(key: string, value: ParamValue): void {
    if (!(key in this.p)) throw new Error(`${this.scene.id}: no parameter "${key}"`);
    this.touched = true;
    if (this.p[key] === value) return;
    (this.p as Params)[key] = value;
    if (!this.scene.change?.(this.s, this.p, key, this.mem)) this.restart();
    this.onSet(key, value);
  }

  action(key: string): void {
    const fn = this.scene.actions?.[key];
    if (!fn) throw new Error(`${this.scene.id}: no action "${key}"`);
    this.touched = true;
    fn(this.s, this.p, this.api);
  }

  restart(): void {
    this.s = this.scene.init(this.p, this.mem);
    this.carry = 0;
  }

  /** Back to the defaults, staying on the same view. */
  reset(): void {
    const view = this.p.view;
    this.p = { ...this.scene.defaults };
    if (view !== undefined) (this.p as Params).view = view;
    this.restart();
  }

  preset(name: string): boolean {
    const pr = this.scene.presets[name];
    if (!pr) throw new Error(`${this.scene.id}: no preset "${name}"`);
    this.p = { ...this.scene.defaults, ...pr.params };
    this.restart();
    this.touched = false; // a "Show me" button earns no star until the student changes something
    pr.setup?.(this.s, this.p);
    if (pr.until) {
      for (let i = 0; i < 60 / this.dt && !pr.until(this.s, this.p); i++) this.tick();
    } else if (pr.run) this.run(pr.run);
    return !!pr.play;
  }

  private tick(): void {
    this.scene.step?.(this.s, this.p, this.dt, this.mem);
  }

  /** Advance by real time, in whole physics steps. */
  advance(seconds: number): void {
    this.carry += seconds;
    let n = Math.floor(this.carry / this.dt + 1e-9);
    this.carry -= n * this.dt;
    while (n-- > 0) this.tick();
  }

  /** Test helper: run for a while, checking challenges at 60 Hz as the page does. */
  run(seconds: number): this {
    const frames = Math.round(seconds * 60);
    for (let i = 0; i < frames; i++) {
      this.advance(1 / 60);
      this.check();
    }
    return this;
  }

  /** Returns challenges that have just been met. */
  check(): string[] {
    if (!this.touched) return [];
    const fresh: string[] = [];
    for (const [id, test] of Object.entries(this.scene.challenges)) {
      if (!this.done.has(id) && test(this.s, this.p, this.mem)) {
        this.done.add(id);
        fresh.push(id);
      }
    }
    return fresh;
  }

  handles(): Handle[] {
    return this.scene.handles?.(this.s, this.p, this.api, this.t) ?? [];
  }

  private handle(id: string): Handle {
    const h = this.handles().find((x) => x.id === id);
    if (!h) throw new Error(`${this.scene.id}: no handle "${id}"`);
    return h;
  }

  /** Test helper: drag a handle to a point in scene pixels. */
  drag(id: string, x: number, y: number): this {
    this.touched = true;
    const h = this.handle(id);
    h.drag?.(x, y);
    this.handles().find((q) => q.id === id)?.drop?.();
    this.check();
    return this;
  }

  tap(id: string): this {
    this.touched = true;
    this.handle(id).tap?.();
    this.check();
    return this;
  }

  describe(): string {
    return this.scene.describe(this.s, this.p, this.t);
  }
}

/** Build a text lookup from a flat table. Missing keys go to `onMissing`. */
export function makeT(strings: Record<string, string>, onMissing: (key: string) => void): T {
  return (key, vars) => {
    const raw = strings[key];
    if (raw === undefined) {
      onMissing(key);
      return `[${key}]`;
    }
    return vars ? raw.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : raw;
  };
}
