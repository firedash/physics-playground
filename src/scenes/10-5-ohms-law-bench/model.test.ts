import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { mine, MYSTERY, slope, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  r.restart();
  return r;
};

describe('Ohm’s law bench', () => {
  it('I = nE/(R + nr), and V = IR across the wire', () => {
    for (const [cells, length, area] of [[1, 1, 0.25], [3, 2.5, 0.5], [6, 4, 1]]) {
      const { s } = start({ cells, length, area });
      expect(s.R).toBeCloseTo(length / area, 9);
      expect(s.i1).toBeCloseTo((1.5 * cells) / (s.R + 0.5 * cells), 2);
      expect(s.V / s.i1).toBeCloseTo(s.R, 1);
    }
  });

  it('the ammeters before and after agree at every setting', () => {
    for (const material of ['copper', 'aluminium', 'nichrome', 'x']) for (const inLoop of [false, true]) {
      const { s } = start({ material, inLoop, cells: 5 });
      expect(s.i1).toBeCloseTo(s.i2, 7);
    }
  });

  it('a voltmeter in the loop nearly stops the current and reads the whole push', () => {
    const { s } = start({ inLoop: true });
    expect(s.i1).toBeLessThan(0.001);
    expect(s.V).toBeCloseTo(3, 2);
  });

  it('an open key stops the current', () => {
    const r = start().tap('key');
    expect(r.s.i1).toBe(0);
    expect(r.s.V).toBe(0);
  });

  it('charges move in proportion to the current', () => {
    const far = (cells: number) => start({ cells }).run(2).s;
    const [a, b] = [far(1), far(4)];
    expect(b.moved / a.moved).toBeCloseTo(b.i1 / a.i1, 6);
  });

  it('every challenge can be won', () => {
    const x = start();
    x.set('material', 'x');
    for (let n = 1; n <= 5; n++) {
      expect(x.run(0.1).done.size).toBe(0);
      x.set('cells', n);
      x.action('record');
      x.action('record');
    }
    expect([...x.run(0.1).done]).toEqual(['five-points']);
    expect(mine(x.s, x.p)).toHaveLength(5);
    expect(slope(mine(x.s, x.p))).toBeCloseTo(MYSTERY, 2);

    const six = start();
    six.set('length', 3);
    expect([...six.run(0.1).done]).toEqual(['six-ohm']);

    const both = start();
    both.set('length', 4);
    expect(both.run(0.1).done.size).toBe(0);
    const before = 4;
    both.set('area', 1);
    expect([...both.run(0.1).done]).toEqual(['double-both']);
    expect(both.s.R).toBeCloseTo(before, 9);
  });
});
