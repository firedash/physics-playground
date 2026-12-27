import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { CLAY, forces, G, hull, sunk, type P } from './model';

const open = (over: Partial<P>) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(over)) r.set(k, v);
  return r;
};

describe('weight, mass and floating', () => {
  it('a floating block has equal weight and upward push', () => {
    for (const over of [{ size: 14 }, { size: 6, item: 'ice' }, { liquid: 'oil' }]) {
      const r = open(over).run(15);
      const f = forces(r.s, r.p);
      expect(Math.abs(f.push / f.weight - 1)).toBeLessThan(0.01);
    }
  });

  it('the heavier wooden block floats and the lighter steel one sinks', () => {
    const wood = open({ size: 14 }).run(8);
    const steel = open({ item: 'steel', size: 4 }).run(8);
    expect(forces(wood.s, wood.p).weight).toBeGreaterThan(3 * forces(steel.s, steel.p).weight);
    expect(sunk(wood.s)).toBe(false);
    expect(sunk(steel.s)).toBe(true);
  });

  it('the boat always holds the same clay, and floats once it is hollow enough', () => {
    for (const s of [0, 20, 50, 100]) {
      const b = hull(s);
      expect(b.volume - (b.w - 2 * b.wall) ** 2 * (b.h - b.wall)).toBeCloseTo(CLAY.volume, 3);
    }
    expect(sunk(open({ view: 'clay' }).run(5).s)).toBe(true);
    const boat = open({ view: 'clay', shape: 40 }).run(5);
    expect(boat.s.flooded).toBe(false);
    boat.set('marbles', 8);
    expect(boat.run(5).s.flooded).toBe(true);
    expect(sunk(boat.s)).toBe(true);
  });

  it('weight follows gravity and the beam does not care', () => {
    for (const [world, g] of Object.entries(G)) {
      const r = open({ view: 'worlds', world, mass: 5, std: 5 }).run(8);
      expect(r.s.pull).toBeCloseTo(5 * g, 1);
      expect(Math.abs(r.s.tilt)).toBeLessThan(1e-6);
    }
  });

  it('every challenge can be won', () => {
    const boat = open({ view: 'clay', marbles: 5, shape: 25 });
    expect(boat.run(6).done.size).toBe(0);
    boat.set('shape', 60);
    expect(boat.run(6).done.has('five-marbles')).toBe(true);

    const slow = open({ view: 'clay', shape: 70 }).run(1);
    for (let i = 1; i <= 5; i++) {
      slow.set('marbles', i);
      slow.run(0.5);
    }
    expect(slow.run(4).done.has('five-marbles')).toBe(true);

    const egg = open({ item: 'egg' });
    expect(egg.run(6).done.size).toBe(0);
    egg.set('liquid', 'salt');
    expect(egg.run(8).done.has('egg')).toBe(true);

    const moon = open({ view: 'worlds', world: 'mars' });
    expect(moon.run(5).done.size).toBe(0);
    moon.set('world', 'moon');
    expect(moon.run(5).done.has('sixth')).toBe(true);
  });
});
