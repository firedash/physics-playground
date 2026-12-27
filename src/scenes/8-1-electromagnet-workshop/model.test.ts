import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { turn } from '../../engines/fields/field';
import scene from './scene.config';
import { compassField, lifted, lifts, NAIL, NORTH, underWire, type P } from './model';

const start = (view: string, over: Partial<P> = {}) => {
  const r = headless(scene);
  r.set('view', view);
  for (const [k, v] of Object.entries(over)) r.set(k, v!);
  return r;
};
const off = (a: number, [x, y]: [number, number]) => (Math.abs(turn(a, Math.atan2(y, x))) * 180) / Math.PI;

describe('electromagnet workshop', () => {
  it('current from north to south above a compass turns its north end east; reversed, west', () => {
    const r = start('wire').run(6);
    expect(Math.cos(r.s.under.a)).toBeGreaterThan(0.3); // to the right, east
    // tan of the angle is B_wire ÷ B_Earth: 1 A at 1 cm is 20 µT against 35 µT.
    expect(Math.tan(turn(NORTH, r.s.under.a))).toBeCloseTo(20 / 35, 2);
    r.set('reverse', true);
    r.run(6);
    expect(Math.cos(r.s.under.a)).toBeLessThan(-0.3);
    r.set('on', false);
    r.run(8);
    expect(Math.abs(turn(NORTH, r.s.under.a))).toBeLessThan(0.02);
  });

  it('every compass ends along the field, in every view, direction and preset', () => {
    for (const reverse of [false, true]) {
      const w = start('wire', { reverse, cells: 4 }).run(6);
      expect(off(w.s.under.a, underWire(w.p))).toBeLessThan(3);
      for (const [x, y] of [[92, 40], [52, 208], [180, 27], [40, 120]]) {
        const n = start('nail', { reverse }).drag('compass', x, y).run(6);
        expect(off(n.s.comp.n.a, compassField(n.s, n.p)), `${x},${y}`).toBeLessThan(3);
      }
    }
    for (const name of Object.keys(scene.presets)) {
      const r = headless(scene);
      r.preset(name);
      r.run(6);
      if (r.p.view === 'wire') expect(off(r.s.under.a, underWire(r.p)), name).toBeLessThan(3);
      if (r.p.view === 'nail') expect(off(r.s.comp.n.a, compassField(r.s, r.p)), name).toBeLessThan(3);
    }
  });

  it('the head is north with the cells upright: the needle points away from it', () => {
    const r = start('nail').drag('compass', 92, NAIL.head).run(5);
    expect(Math.cos(r.s.comp.n.a)).toBeLessThan(-0.8);
    r.set('reverse', true);
    r.run(5);
    expect(Math.cos(r.s.comp.n.a)).toBeGreaterThan(0.8);
  });

  it('clips grow with turns × current, need the iron and vanish with the current', () => {
    const base = { ...scene.defaults, view: 'nail' };
    expect(lifts({ ...base, turns: 40, cells: 2 })).toBe(4);
    expect(lifts({ ...base, turns: 80, cells: 2 })).toBe(8);
    expect(lifts({ ...base, turns: 40, cells: 4 })).toBe(8);
    expect(lifts({ ...base, turns: 100, cells: 4 })).toBe(20);
    expect(lifts({ ...base, turns: 100, cells: 4, nail: false })).toBe(1);
    const r = start('nail', { turns: 100, cells: 4 }).run(3);
    expect(lifted(r.s)).toBe(20);
    r.set('on', false);
    r.run(2);
    expect(lifted(r.s)).toBe(0);
    expect(r.s.clips.every((c) => c.y === c.hy)).toBe(true);
  });

  it('every challenge can be won', () => {
    const t = start('nail', { cells: 4 }).run(2);
    expect(t.done.size).toBe(0);
    t.set('turns', 60);
    expect(t.run(2).done.has('twelve-clips')).toBe(true);

    const h = start('nail', { reverse: true }).run(3);
    expect(h.done.has('south-head')).toBe(false);
    expect(h.drag('compass', 96, 40).run(4).done.has('south-head')).toBe(true);

    const c = start('crane').run(1);
    [0, 1, 2].forEach((i) => {
      const l = c.s.loads[i];
      if (i === 2) {
        c.drag('crane', l.x, 400).run(2);
        expect(l.held).toBe(false); // two cells are too weak for the heaviest load
        expect(c.s.weak).toBe(true);
        c.set('cells', 3);
      }
      c.drag('crane', l.x, 400).run(2);
      expect(l.held, `load ${i}`).toBe(true);
      c.drag('crane', l.x, 80).run(2);
      c.drag('crane', [262, 318, 290][i], 80).run(2);
      c.set('on', false);
      c.run(1);
      c.set('on', true);
    });
    expect(c.done.has('three-loads')).toBe(true);
  });
});
