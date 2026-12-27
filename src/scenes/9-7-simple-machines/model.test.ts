import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { live } from './model';
import { LEVER } from './view';
import scene from './scene.config';

const start = (set: Record<string, string | number | boolean> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(set)) r.set(k, v);
  return r;
};
const setups: Record<string, string | number>[] = [
  { arm: 0.8 },
  { arm: 1.7 },
  { arm: 2.8, mass: 20 },
  { view: 'pulley', mass: 40 },
  { view: 'pulley', rig: 'movable' },
  { view: 'pulley', rig: 'tackle', ropes: 5 },
  { view: 'ramp', length: 1.5 },
  { view: 'ramp', length: 5 },
];

describe('simple machines', () => {
  it.each(setups)('work in = work out without friction, and more goes in with friction: %j', (set) => {
    const r = start(set).run(14);
    expect(r.s.done).toBe(true);
    const a = live(r.s, r.p);
    expect(a.work.in).toBeCloseTo(a.work.out, 6);
    expect(a.raised).toBeCloseTo(a.total, 6);
    const b = live(start({ ...set, mass: 20, friction: true }).run(14).s, { ...r.p, mass: 20, friction: true });
    expect(b.work.in).toBeGreaterThan(b.work.out * 1.04);
  });

  it('gives the textbook efforts for 60 kg', () => {
    const effort = (set: Record<string, string | number | boolean>) => {
      const r = start(set);
      return live(r.s, r.p).effort;
    };
    expect(effort({ arm: 1 })).toBeCloseTo(588 / 3, 6);
    expect(effort({ view: 'pulley' })).toBeCloseTo(588, 6);
    expect(effort({ view: 'pulley', rig: 'movable' })).toBeCloseTo(294, 6);
    expect(effort({ view: 'pulley', rig: 'tackle', ropes: 6 })).toBeCloseTo(98, 6);
    expect(effort({ view: 'ramp', length: 4 })).toBeCloseTo(147, 6);
    expect(effort({ view: 'ramp', length: 4, friction: true })).toBeCloseTo(588 * (0.25 + 0.2 * Math.sqrt(1 - 1 / 16)), 6);
  });

  it('nothing moves when the effort needed is more than the person can give', () => {
    const r = start({ view: 'pulley', mass: 55 }).run(5);
    expect(r.s.pulled).toBe(0);
    r.set('mass', 50);
    expect(r.run(5).s.done).toBe(true);
  });

  it('every challenge can be won, and only by playing', () => {
    const lever = start();
    lever.drag('fulcrum', LEVER.x + 1 * LEVER.m, 180);
    expect(lever.p.arm).toBe(1);
    expect(lever.done.size).toBe(0);
    expect([...lever.run(6).done]).toEqual(['two-hundred']);
    lever.set('arm', 1.2);
    expect(lever.run(6).done.has('work-same')).toBe(true);
    expect([...start({ view: 'pulley', rig: 'tackle', ropes: 3 }).run(9).done]).toEqual(['two-hundred']);
    expect([...start({ view: 'ramp', length: 3 }).run(9).done]).toEqual(['two-hundred']);

    const ramp = start({ view: 'ramp', length: 2.1 });
    expect(ramp.run(6).done.size).toBe(0);
    ramp.set('length', 2);
    expect(ramp.run(6).done.has('half-ramp')).toBe(true);

    const shown = start();
    shown.touched = true;
    for (const name of Object.keys(scene.presets)) shown.preset(name), shown.run(10);
    expect(shown.done.size).toBe(0);
  });
});
