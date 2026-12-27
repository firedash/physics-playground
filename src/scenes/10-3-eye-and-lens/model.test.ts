import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { isSharp, off, range, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(over)) r.set(k, v!);
  return r;
};

describe('eye and lens', () => {
  it('has the near and far points the text names', () => {
    expect(range(start().p)).toEqual([25, Infinity]);
    expect(range(start({ eye: 'myopic' }).p)![1]).toBe(80);
    expect(range(start({ eye: 'hyper' }).p)).toEqual([100, Infinity]);
    expect(range(start({ eye: 'presby' }).p)).toEqual([100, Infinity]);
  });

  it('normal eye: every distance from 25 cm to far is sharp within two seconds, 20 cm is not', () => {
    for (const dist of [25, 60, 300, 10000]) {
      const r = start({ dist }).run(2);
      expect(isSharp(r.s, r.p)).toBe(true);
    }
    const r = start({ dist: 20 }).run(3);
    expect(off(r.s, r.p)).toBeCloseTo(-1, 3);
  });

  it('puts the image in front for myopia, behind for hypermetropia; a + lens makes myopia worse', () => {
    const at = (o: Partial<P>) => { const r = start(o).run(3); return off(r.s, r.p); };
    expect(at({ eye: 'myopic' })).toBeCloseTo(1.24, 2);
    expect(at({ eye: 'hyper', look: 'book' })).toBeCloseTo(-3, 2);
    expect(at({ eye: 'myopic', spec: 1.25 })).toBeGreaterThan(at({ eye: 'myopic' }));
    // The formula: a lens of −1.25 D shows a far object at 80 cm.
    expect(1 / -1.25).toBe(-0.8);
  });

  it('every challenge can be won, and only by the weakest lens', () => {
    const a = start({ eye: 'myopic' });
    for (const spec of [-1, -1.5, -2]) {
      a.set('spec', spec);
      a.run(2);
    }
    expect(a.done.size).toBe(0);
    a.set('spec', -1.25);
    expect(a.run(2).done.has('myopic')).toBe(true);

    const b = start({ eye: 'hyper', look: 'book', spec: 2.75 }).run(2);
    expect(b.done.size).toBe(0);
    b.set('spec', 3);
    expect(b.run(3).done.has('hyper')).toBe(true);

    const c = start({ eye: 'presby', look: 'tree' }).run(2);
    c.set('look', 'book');
    c.set('spec', 3);
    c.run(3);
    expect(c.done.size).toBe(0);
    c.set('look', 'tree');
    expect(c.run(3).done.has('presby')).toBe(true);
  });
});
