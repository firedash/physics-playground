import { afterEach, describe, expect, it, vi } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { echoTime, SPEED, target, type P } from './model';

const open = (over: Partial<P>) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(over)) r.set(k, v);
  return r;
};

describe('sound lab', () => {
  it.each(['air', 'water', 'steel'])('reaches the ear on time in %s', (medium) => {
    const r = open({ medium });
    r.run(4);
    expect(Math.abs((r.s.times[medium] * SPEED[medium]) / 1.8 - 1)).toBeLessThan(0.06);
  });

  it('the marked particle swings about its home and does not drift', () => {
    const r = headless(scene).run(6);
    let sum = 0;
    let top = 0;
    const n = 600; // 10 s on screen: 8 whole shakes at 400 Hz
    for (let i = 0; i < n; i++) {
      r.advance(1 / 60);
      sum += r.s.line.at(0.8) / n;
      top = Math.max(top, Math.abs(r.s.line.at(0.8)));
    }
    expect(Math.abs(sum)).toBeLessThan(0.03 * top);
    expect(top).toBeLessThan(0.1);
  });

  it('an echo at 17.2 m takes 0.1 s and one at 3000 m of sea takes 4 s', () => {
    expect(echoTime({ ...scene.defaults, place: 'cliff', dist: 17.2 } as P)).toBeCloseTo(0.1, 6);
    expect(echoTime({ ...scene.defaults, place: 'sea', depth: 3000 } as P)).toBeCloseTo(4, 6);
  });

  it('every challenge can be won', () => {
    const cliff = open({ view: 'echo', dist: 17 });
    expect(cliff.run(4).done.size).toBe(0);
    cliff.set('dist', 18);
    expect(cliff.run(4).done.size).toBe(0);
    cliff.set('dist', 17.5);
    expect(cliff.run(4).done.has('nearest-echo')).toBe(true);

    const sea = open({ view: 'echo', place: 'sea', depth: 2000 });
    expect(sea.run(1).done.size).toBe(0);
    expect(sea.run(3).done.has('sonar')).toBe(true);

    const tone = open({ view: 'tone' });
    tone.action('check');
    expect(tone.run(0.1).done.size).toBe(0);
    expect(tone.s.verdict).toBe('low');
    tone.set('tune', target(tone.s) + 4);
    tone.action('check');
    expect(tone.run(0.1).done.has('match')).toBe(true);
  });
});

describe('sound output', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('makes no audio device until switched on, stays under the cap, and goes quiet when paused', async () => {
    vi.resetModules();
    const { effects, CAP } = await import('./audio');
    const gains: number[] = [];
    let made = 0;
    let state = 'running';
    const param = () => ({
      set value(v: number) { gains.push(v); },
      setTargetAtTime: (v: number) => gains.push(v),
      setValueAtTime: (v: number) => gains.push(v),
      exponentialRampToValueAtTime: (v: number) => gains.push(v),
    });
    const freq = { value: 0, setTargetAtTime() {} };
    const link = { connect: (x: unknown) => x };
    vi.stubGlobal('AudioContext', class {
      constructor() { made++; }
      currentTime = 0;
      destination = link;
      get state() { return state; }
      createOscillator = () => ({ ...link, frequency: freq, start() {}, stop() {}, type: '' });
      createGain = () => ({ ...link, gain: param() });
      suspend = () => void (state = 'suspended');
      resume = () => void (state = 'running');
    });
    const r = open({});
    r.run(1);
    effects(r.s, r.p, { playing: true });
    expect(made).toBe(0);
    r.set('sound', true);
    effects(r.s, r.p, { playing: false });
    expect(made).toBe(0);
    for (const view of ['wave', 'jar', 'echo', 'tone']) {
      r.set('view', view);
      if (view === 'wave') r.set('amp', 1);
      r.run(1);
      effects(r.s, r.p, { playing: true });
    }
    expect(made).toBe(1);
    expect(gains.length).toBeGreaterThan(6);
    expect(Math.max(...gains)).toBeLessThanOrEqual(CAP);
    effects(r.s, r.p, { playing: false });
    expect(state).toBe('suspended');
    expect(gains.at(-1)).toBe(0);
  });
});
