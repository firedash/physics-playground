/** Counts how the scene was used. Everything stays on the device until the student taps Send. */
export class Recorder {
  private controls = new Map<string, number>();
  private last = Date.now();
  private lastInput = Date.now();
  private active = 0;
  presets = 0;
  resets = 0;

  constructor() {
    const poke = () => {
      this.settle();
      this.lastInput = Date.now();
    };
    for (const ev of ['pointerdown', 'keydown', 'scroll', 'touchstart']) addEventListener(ev, poke, { passive: true });
    document.addEventListener('visibilitychange', () => this.settle());
  }

  /** Time counts as active for 30 s after the last tap, key or scroll, while the page is visible. */
  private settle(): void {
    const now = Date.now();
    const until = Math.min(now, this.lastInput + 30_000);
    if (!document.hidden || now - this.last < 1000) this.active += Math.max(0, until - this.last);
    this.last = now;
  }

  control(key: string): void {
    this.controls.set(key, (this.controls.get(key) ?? 0) + 1);
  }

  summary() {
    this.settle();
    return {
      seconds_active: Math.round(this.active / 1000),
      controls_used: [...this.controls].map(([k, n]) => `${k}:${n}`).join(','),
      presets_used: this.presets,
      resets: this.resets,
    };
  }
}
