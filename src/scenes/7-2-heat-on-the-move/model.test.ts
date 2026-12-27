import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { breeze, feel, NAMES, pinsDown, type P } from './model';

const open = (over: Partial<P>) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(over)) r.set(k, v);
  return r;
};

describe('heat on the move', () => {
  it('pins fall soonest from copper, then aluminium, iron and glass; wood keeps them all', () => {
    const r = headless(scene);
    const all: (number | null)[] = NAMES.map(() => null);
    const first: (number | null)[] = NAMES.map(() => null);
    for (let i = 0; i < 90 * 60; i++) {
      r.advance(1 / 60);
      NAMES.forEach((_, j) => {
        if (all[j] === null && pinsDown(r.s, j) === 4) all[j] = i / 60;
        if (first[j] === null && pinsDown(r.s, j) > 0) first[j] = i / 60;
      });
    }
    expect(all[0]!).toBeLessThan(all[1]! - 0.2);
    expect(all[1]!).toBeLessThan(all[2]! - 2);
    expect(first[2]!).toBeLessThan(first[3]!);
    expect(first[4]).toBeNull();
  });

  it('in one room all rods are equally cool but copper feels coldest', () => {
    const r = open({ burner: false }).run(3);
    for (const rod of r.s.rods) expect(rod.at(0.2)).toBeCloseTo(25, 6);
    expect(feel(r.s, 0)).toBeLessThan(feel(r.s, 3));
    expect(feel(r.s, 3)).toBeLessThan(feel(r.s, 4));
  });

  it('water rises over the flame, whichever corner it is in', () => {
    const r = open({ view: 'convection' }).run(10);
    expect(r.s.fluid.velocity(2, 14)[1]).toBeGreaterThan(3);
    r.set('corner', 'right');
    r.run(15);
    expect(r.s.fluid.velocity(33, 14)[1]).toBeGreaterThan(3);
    expect(r.s.fluid.velocity(2, 14)[1]).toBeLessThan(0);
  });

  it('the breeze comes from the sea by day and from the land by night', () => {
    const r = open({ view: 'convection', where: 'coast' }).run(3);
    let day = -9;
    let night = 9;
    for (let i = 0; i < 20; i++) day = Math.max(day, breeze(r.run(1).s));
    expect(day).toBeLessThan(-0.8);
    r.set('time', 'night');
    r.run(10);
    for (let i = 0; i < 20; i++) night = Math.min(night, breeze(r.run(1).s));
    expect(night).toBeGreaterThan(0.6);
  });

  it('every challenge can be won', () => {
    const coast = open({ view: 'convection', where: 'coast' }).run(5);
    expect(coast.done.size).toBe(0);
    coast.set('time', 'night');
    expect(coast.run(15).done.has('land-to-sea')).toBe(true);

    const cloth = open({ view: 'radiation' }).run(5);
    expect(cloth.done.size).toBe(0);
    cloth.set('shade', false);
    expect(cloth.run(10).done.has('cooler-cloth')).toBe(true);
    expect(cloth.s.cloth.black).toBeGreaterThan(55);
    expect(cloth.s.cloth.white).toBeLessThan(42);
  });
});
