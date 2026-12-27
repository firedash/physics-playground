import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { spacing, stateOf } from './model';

const open = (view: string) => {
  const r = headless(scene);
  r.set('view', view);
  return r;
};

describe('particle zoom', () => {
  it('goes solid, liquid, gas and back as it is heated and cooled', () => {
    const r = open('states').run(4);
    const cold = { speed: r.s.speed, gap: spacing(r.s.a) };
    expect(stateOf(r.s)).toBe('solid');
    r.set('heat', 42);
    expect(stateOf(r.run(12).s)).toBe('liquid');
    r.set('heat', 100);
    expect(stateOf(r.run(12).s)).toBe('gas');
    expect(r.s.speed).toBeGreaterThan(1.8 * cold.speed);
    expect(spacing(r.s.a)).toBeGreaterThan(1.25 * cold.gap);
    r.set('heat', 15);
    expect(stateOf(r.run(25).s)).not.toBe('gas');
  });

  it('a particle in the solid moves but stays near its place', () => {
    const r = open('states').run(2);
    const { a, mark } = r.s;
    const home = [a.x[mark], a.y[mark]];
    let far = 0;
    let path = 0;
    for (let i = 0; i < 600; i++) {
      const [x, y] = [a.x[mark], a.y[mark]];
      r.advance(1 / 60);
      path += Math.hypot(a.x[mark] - x, a.y[mark] - y);
      far = Math.max(far, Math.hypot(a.x[mark] - home[0], a.y[mark] - home[1]));
    }
    expect(path).toBeGreaterThan(5);
    expect(far).toBeLessThan(0.8);
  });

  it('the same push squeezes the gas a lot and the liquid hardly at all', () => {
    const r = open('squeeze');
    r.set('push', 8);
    r.run(15);
    expect(r.s.vGas).toBeLessThan(0.5);
    expect(r.s.vWater).toBeGreaterThan(0.92);
    r.set('push', 1);
    expect(r.run(20).s.vGas).toBeGreaterThan(0.7);
  });

  it('ink spreads faster when warm, and smoke in air faster still', () => {
    const time = (over: object) => {
      const r = open('ink');
      for (const [k, v] of Object.entries(over)) r.set(k, v as number);
      for (let i = 0; i < 90 && r.s.done === null; i++) r.run(1);
      return r.s.done ?? 90;
    };
    const cold = time({ warm: 40 });
    const hot = time({ warm: 250 });
    expect(cold).toBeGreaterThan(22);
    expect(hot).toBeLessThan(0.6 * cold);
    expect(time({ warm: 40, medium: 'air' })).toBeLessThan(cold);
  });

  it('every challenge can be won, and not by leaving things alone', () => {
    const ink = open('ink');
    expect(ink.run(60).done.has('ink')).toBe(false);
    ink.set('warm', 250);
    ink.action('again');
    expect(ink.run(20).done.has('ink')).toBe(true);

    const half = open('squeeze');
    half.set('push', 2);
    expect(half.run(15).done.size).toBe(0);
    half.set('push', 7);
    expect(half.run(15).done.has('halve')).toBe(true);

    const heat = open('states').run(3);
    heat.set('heat', 42);
    heat.run(12);
    heat.set('heat', 100);
    expect(heat.run(12).done.has('same-size')).toBe(true);
  });
});
