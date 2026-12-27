import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { areaTo } from '../../engines/mechanics/kinematics';
import scene from './scene.config';
import { now, walk } from './model';
import { timeX } from './view';

const start = (set: Record<string, number | string | boolean> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(set)) r.set(k, v);
  r.action('again');
  return r;
};

describe('motion grapher', () => {
  it.each([[4, 2, 6], [0, 1.5, 10], [20, -2, 7], [8, 0, 15]])('u = %s, a = %s for %s s follows v = u + at and s = ut + ½at²', (u, a, t) => {
    const r = start({ u, a });
    r.advance(t);
    expect(r.s.car.v).toBeCloseTo(u + a * t, 6);
    expect(r.s.car.x).toBeCloseTo(u * t + 0.5 * a * t * t, 6);
    expect(areaTo(r.s.log, t)).toBeCloseTo(r.s.car.x, 2);
  });

  it('the brake stops the auto and never sends it backwards', () => {
    const r = start({ u: 20, a: -2 });
    let last = 0;
    for (let i = 0; i < 200; i++) {
      r.advance(0.1);
      expect(r.s.car.x).toBeGreaterThanOrEqual(last);
      last = r.s.car.x;
    }
    expect(r.s.car).toEqual({ x: expect.closeTo(100, 3), v: 0 });
  });

  it('never passes 20 m/s', () => {
    const r = start({ u: 10, a: 3 });
    r.advance(20);
    expect(r.s.car.v).toBe(20);
    expect(r.s.car.x).toBeCloseTo((400 - 100) / 6 + 20 * (20 - 10 / 3), 2);
  });

  it('the walker: distance never falls, displacement does', () => {
    const r = start({ view: 'walk', out: 12, back: 20, pace: 2 });
    expect(walk(r.p, 6)).toMatchObject({ distance: 12, displacement: 12 });
    expect(walk(r.p, 12)).toMatchObject({ distance: 24, displacement: 0 });
    expect(walk(r.p, 99)).toMatchObject({ distance: 32, displacement: -8 });
  });

  it('looking back freezes the run and shows the earlier moment', () => {
    const r = start({ u: 10 });
    r.run(8);
    r.drag('time', timeX(r.p, 3), 0);
    expect(now(r.s).x).toBeCloseTo(30, 1);
    r.run(2);
    expect(r.s.t).toBeCloseTo(8, 6);
    r.tap('live');
    r.run(1);
    expect(r.s.t).toBeCloseTo(9, 6);
  });

  it('every challenge can be won', () => {
    const m = start({ view: 'match' });
    for (const [target, u, a] of [['one', 10, 0], ['two', 0, 1.5], ['three', 16, -2]] as const) {
      m.set('target', target);
      m.set('u', u);
      m.set('a', a);
      m.action('again');
      m.run(10.1);
      expect(m.s.matched, target).toBe(true);
    }
    expect(m.done.has('match-four')).toBe(false);
    m.set('target', 'four');
    m.set('a', 0);
    m.set('u', 6);
    m.action('again');
    m.run(5.4); // a late thumb
    m.set('a', 1);
    m.run(0.2);
    m.set('a', 2.1);
    m.run(5);
    expect([...m.done]).toEqual(['match-four']);

    expect(start({ a: -2, u: 20 }).run(11).done.has('signal')).toBe(true);
    expect(start({ a: -2.2, u: 20 }).run(11).done.has('signal')).toBe(false);

    const area = start({ u: 4, a: 2, area: true });
    area.run(8);
    expect(area.done.has('check-area')).toBe(true);

    expect(start({ view: 'walk', back: 12 }).run(13).done.has('round-trip')).toBe(true);
    expect(start({ view: 'walk', out: 14, back: 10 }).run(13).done.has('round-trip')).toBe(false);
  });
});
