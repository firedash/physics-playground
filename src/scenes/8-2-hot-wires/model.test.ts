import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { feel, settles, wireOf, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  r.restart();
  return r;
};

describe('hot wires', () => {
  it('cord and coil carry the same current; the coil glows and the cord stays cool', () => {
    const { s, p } = start().run(15);
    expect(s.amps.cord).toBeCloseTo(s.amps.coil, 6);
    const [cord, coil] = [wireOf(s, 'cord'), wireOf(s, 'coil')];
    expect(s.amps.coil).toBeCloseTo((1.5 * p.cells) / (0.4 * p.cells + cord.R + coil.R), 4);
    expect(feel(coil.T)).toBe('glow');
    expect(cord.T).toBeLessThan(30);
    expect(coil.R).toBeCloseTo((1e-6 * 0.08) / (Math.PI * 0.15e-3 ** 2), 3);
  });

  it('in one loop the thinner of two wires is hotter, whichever comes first', () => {
    for (const cells of [1, 3, 6]) for (const [a, b] of [[0.5, 0.2], [0.2, 0.5], [0.3, 0.35]]) {
      const p = { ...scene.defaults, view: 'pair', cells, thick1: a, thick2: b };
      expect(settles(p, 'one') > settles(p, 'two')).toBe(a < b);
    }
  });

  it('copper lets more current through but does not glow', () => {
    const a = start().run(15).s;
    const b = start({ material: 'copper' }).run(15).s;
    expect(b.amps.coil).toBeGreaterThan(a.amps.coil);
    expect(wireOf(b, 'coil').T).toBeLessThan(100);
  });

  it('nothing gets hotter than its melting point at the ends of the sliders', () => {
    const top: Record<string, number> = { nichrome: 1400, iron: 1538, copper: 1085 };
    for (const material of Object.keys(top)) for (const length of [4, 10]) for (const thick of [0.2, 0.5])
      expect(settles({ ...scene.defaults, cells: 6, material, length, thick }, 'coil')).toBeLessThan(top[material]);
  });

  it('the fuse melts with the starting coil and stops the current; a new one can be put in', () => {
    const r = start();
    r.set('fuse', true);
    r.run(12);
    expect(r.s.blown).toBe(true);
    expect(r.s.amps.coil).toBe(0);
    expect(r.done.size).toBe(0);
    r.run(20);
    expect(wireOf(r.s, 'coil').T).toBeLessThan(200);
    r.tap('fuse');
    expect(r.s.blown).toBe(false);
    expect(r.s.amps.coil).toBeGreaterThan(1);
  });

  it('every challenge can be won', () => {
    const safe = start();
    safe.set('fuse', true);
    safe.set('thick', 0.2);
    expect(safe.done.size).toBe(0);
    safe.run(20);
    expect(safe.done.has('glow-safe')).toBe(true);

    const two = start().run(12);
    two.set('cells', 6);
    expect(two.run(12).done.size).toBe(0);
    two.set('cells', 5);
    two.run(12);
    expect(two.done.size).toBe(0);
    for (const L of [7.5, 7, 6.5, 6]) two.set('length', L);
    expect([...two.run(12).done]).toEqual(['two-changes']);

    // Two changes that both make it cooler earn nothing.
    const cooler = start().run(12);
    cooler.set('cells', 4);
    cooler.run(12);
    cooler.set('length', 10);
    expect(cooler.run(12).done.size).toBe(0);
  });
});
