import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { counts, current, glow, status, TORCHES, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  r.restart();
  return r;
};
/** Tap a tray part, then places on the bench. */
const put = (r: ReturnType<typeof start>, part: string, ...places: number[]) => {
  r.tap(part);
  for (const k of places) r.tap(`place${k}`);
  return r;
};

describe('circuit builder', () => {
  it('one wire lights nothing; the last wire lights the bulb', () => {
    const r = start();
    expect(status(r.s)).toBe('dark');
    put(r, 'wire', 1, 8, 11);
    expect(glow(r.s, 0)).toBe(0);
    r.tap('place5');
    expect(status(r.s)).toBe('flow');
    expect(Math.abs(current(r.s, 0))).toBeCloseTo(1.5 / 10.57, 3);
    r.tap('remove').tap('place8');
    expect(status(r.s)).toBe('dark');
  });

  it('the same count passes both sides of the bulb', () => {
    const r = start({ bench: 'bw..wCw.ww.w' }).run(5);
    const n = counts(r.s)!;
    expect(n.first).toBe(n.second);
    expect(n.first).toBeGreaterThan(8);
    for (const k of [0, 1, 5]) expect(Math.abs(current(r.s, k))).toBeCloseTo(Math.abs(current(r.s, 6)), 9);
  });

  it('three cells in line push harder than one; one turned round undoes another', () => {
    const at = (bench: string) => Math.abs(current(start({ bench }).s, 0));
    const [one, two, three] = [at('bw..cww.ww.w'), at('bw..ccw.ww.w'), at('bw..ccw.wc.w')];
    expect(two / one).toBeGreaterThan(1.8);
    expect(three).toBeGreaterThan(two * 1.35);
    expect(at('bw..cCw.ww.w')).toBe(0);
  });

  it('an LED needs two cells and the right direction', () => {
    expect(status(start({ bench: 'dw..ccw.ww.w' }).s)).toBe('back');
    expect(status(start({ bench: 'Dw..ccw.ww.w' }).s)).toBe('led');
    expect(status(start({ bench: 'Dw..cww.ww.w' }).s)).toBe('weak');
  });

  it('metals and pencil lead conduct, the rest do not; pencil lead is a little dimmer', () => {
    const lit = (object: string) => glow(start({ view: 'test', object }).s, 0);
    for (const o of ['none', 'eraser', 'comb', 'bangle']) expect(lit(o)).toBe(0);
    expect(lit('key')).toBeCloseTo(lit('spoon'), 6);
    expect(lit('lead')).toBeGreaterThan(0.3);
    expect(lit('lead')).toBeLessThan(lit('key'));
  });

  it('no torch works as given', () => {
    for (const torch of Object.keys(TORCHES)) expect(glow(start({ view: 'repair', torch }).s, 0)).toBe(0);
    expect(status(start({ view: 'repair', torch: '3' }).s)).toBe('short');
  });

  it('every challenge can be won', () => {
    const r = start();
    r.set('view', 'repair');
    r.tap('place5').run(0.2);
    expect(status(r.s)).toBe('flow');
    r.set('torch', '2');
    put(r, 'wire', 11).run(0.2);
    r.set('torch', '3');
    put(r, 'wire', 6).run(0.2);
    expect(status(r.s)).toBe('short');
    put(r, 'remove', 7).run(0.2);
    r.set('torch', '4');
    expect(r.done.has('repair')).toBe(false);
    put(r, 'remove', 8);
    put(r, 'wire', 8).run(0.2);
    expect(r.done.has('repair')).toBe(true);

    const led = start();
    put(led, 'remove', 0, 4);
    put(led, 'cell', 4, 5);
    put(led, 'wire', 1, 8, 11);
    put(led, 'led', 0);
    expect(led.done.size).toBe(0);
    led.tap('place0');
    expect([...led.done]).toEqual(['light-led']);

    const six = start();
    six.set('view', 'test');
    for (let k = 0; k < 6; k++) {
      expect(six.done.has('sort-six')).toBe(false);
      six.tap('place8').run(1);
    }
    expect(six.done.has('sort-six')).toBe(true);
  });
});
