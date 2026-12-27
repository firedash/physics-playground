import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { CM, curve, lengthOf, RIVER, RIVER_CM, sight, SPAN, stray, TABLE, THINGS, thread } from './model';
import scene from './scene.config';

const bench = () => {
  const r = headless(scene);
  r.set('view', 'bench');
  return r;
};
/** Slide the ruler as a student does, by its grip, until `mark` is at the start of the object. */
const lineUp = (r: ReturnType<typeof bench>, mark = 0) => r.drag('ruler', THINGS[r.p.thing].x - mark * CM + 7.5 * CM + 2, 180);
const write = (r: ReturnType<typeof bench>, key: string, cm: number) => {
  r.set(key, Math.round(cm * 10) / 10);
  r.action('write');
  r.check();
  return r.s.say;
};

describe('measure it right', () => {
  it('one table: 9, 7 and 6 handspans, always 126 cm', () => {
    expect(Object.values(SPAN).map((s) => TABLE / s)).toEqual([9, 7, 6]);
  });

  it('starting from the wooden edge reads 5 mm short; the zero mark reads true', () => {
    const r = bench();
    expect(sight(r.s, r.p).seen).toBeCloseTo(10.9, 6);
    expect(write(r, 'reading', 10.9)).toBe('zero');
    lineUp(r);
    expect(sight(r.s, r.p).seen).toBeCloseTo(11.4, 6);
  });

  it('an eye to the left reads high and an eye to the right reads low', () => {
    const r = lineUp(bench());
    r.drag('eye', 200, 40);
    const high = sight(r.s, r.p).seen;
    expect(high).toBeGreaterThan(11.6);
    expect(write(r, 'reading', high)).toBe('eye');
    r.drag('eye', 330, 40);
    expect(sight(r.s, r.p).seen).toBeLessThan(11.2);
    r.drag('eye', 270, 40);
    expect(sight(r.s, r.p).seen).toBeCloseTo(11.4, 6);
  });

  it('the thread is as long as its curve, and a straight thread is too short', () => {
    expect(lengthOf(curve([[0, 0], [80, 0], [160, 0]]))).toBeCloseTo(10, 3);
    const r = headless(scene);
    r.set('view', 'map');
    expect(lengthOf(thread(r.s))).toBeLessThan(RIVER_CM - 2);
    expect(write(r, 'along', RIVER_CM)).toBe('thread');
  });

  it('every challenge can be won, and only by playing', () => {
    const r = headless(scene);
    for (const who of ['anu', 'ravi', 'dada']) r.tap(who).run(6);
    expect(r.done.size).toBe(0);
    r.set('tool', 'scale');
    expect([...r.run(3).done]).toEqual(['three-hands']);

    const b = bench();
    for (const [name, o] of Object.entries(THINGS)) {
      b.set('thing', name);
      lineUp(b);
      expect(write(b, 'reading', o.cm + 0.3)).toBe('again');
      expect(write(b, 'reading', sight(b.s, b.p).seen)).toBe('ok');
    }
    expect([...b.done]).toEqual(['five']);

    const k = bench();
    k.set('broken', true);
    lineUp(k, 3);
    expect(sight(k.s, k.p).from).toBeCloseTo(3, 6);
    expect(write(k, 'reading', sight(k.s, k.p).seen)).toBe('zero');
    expect(write(k, 'reading', sight(k.s, k.p).seen - 3)).toBe('ok');
    expect([...k.done]).toEqual(['broken']);

    const m = headless(scene);
    m.set('view', 'map');
    // Pins put roughly on the bends, a few pixels off, as a finger would.
    RIVER.slice(1, -1).forEach(([x, y], i) => m.drag(`pin${i + 1}`, x + (i % 2 ? 3 : -3), y + 2));
    expect(stray(thread(m.s))).toBeLessThan(9);
    expect(write(m, 'along', lengthOf(thread(m.s)))).toBe('ok');
    expect([...m.done]).toEqual(['river']);

    const shown = headless(scene);
    shown.touched = true;
    for (const name of Object.keys(scene.presets)) shown.preset(name), shown.run(7);
    shown.set('along', 19);
    shown.action('write');
    shown.check();
    expect(shown.done.size).toBe(0);
  });
});
