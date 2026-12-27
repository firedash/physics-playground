import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { climbs, crateWork, job } from './model';
import scene from './scene.config';

const start = (set: Record<string, string | number> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(set)) r.set(k, v);
  return r;
};

describe('work and power', () => {
  it('work done by the push shows up as kinetic energy plus heat from friction', () => {
    const r = start({ force: 40, distance: 10 }).run(3);
    const { x, v } = r.s.crate;
    expect(r.s.done).toBe(false);
    expect(Math.abs((0.5 * 20 * v * v + 10 * x) / crateWork(r.s, r.p) - 1)).toBeLessThan(0.01);
  });

  it('a push that cannot beat friction does no work', () => {
    const r = start({ force: 15 }).run(5);
    expect(crateWork(r.s, r.p)).toBe(0);
  });

  it('wall and porter: 0 J although it gets tiring; bucket: mgh', () => {
    const none: Record<string, string | number>[] = [{ job: 'wall' }, { job: 'carry', load: 30, far: 10 }, { job: 'carry', load: 30, far: 0 }];
    for (const set of none) {
      const r = start({ view: 'jobs', ...set }).run(9);
      expect(job(r.s, r.p).joules).toBe(0);
      expect(job(r.s, r.p).tired).toBeGreaterThan(0.6);
    }
    const lift = start({ view: 'jobs', job: 'lift', load: 10, far: 8 }).run(9);
    expect(job(lift.s, lift.p).joules).toBeCloseTo(10 * 9.8 * 8, 6);
  });

  it('halving the time doubles the power and leaves the work alone', () => {
    const r = start({ view: 'stairs' });
    const [a, b] = climbs(r.s, r.p);
    expect(a.joules).toBe(b.joules);
    expect(b.watts / a.watts).toBeCloseTo(2, 6);
  });

  it('every challenge can be won, and only by playing', () => {
    const r = start({ force: 40, distance: 5 }).run(6);
    expect(r.done.size).toBe(0);
    r.restart();
    expect(r.run(6).done.size).toBe(0); // the same way twice does not count
    r.set('distance', 2);
    r.set('force', 100);
    expect([...r.run(3).done]).toEqual(['two-hundred']);

    const p = start({ view: 'stairs', mass: 20, height: 5, tb: 10 });
    expect(p.run(9).done.size).toBe(0);
    expect([...p.run(2).done]).toEqual(['ninety-eight']);
    expect(climbs(p.s, p.p)[1].watts).toBeCloseTo(98, 6);
    expect(p.describe()).toContain('?');

    const shown = start();
    shown.touched = true;
    for (const name of Object.keys(scene.presets)) shown.preset(name), shown.run(10);
    expect(shown.done.size).toBe(0);
  });
});
