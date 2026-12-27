import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { collide } from '../../engines/mechanics/collision';
import scene from './scene.config';
import { guessX, GUESS_Y, STICKY_Y } from './view';

const start = (set: Record<string, number | string> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(set)) r.set(k, v);
  return r;
};

describe('Newton’s laws lab', () => {
  it.each([[6, 0.2], [10, 0.05], [4, 0.3]])('a puck pushed at %s m/s with μ = %s stops after u²/2μg', (u, mu) => {
    const r = start({ u, mu });
    r.advance(30);
    expect(r.s.car.v).toBe(0);
    expect(r.s.car.x).toBeCloseTo((u * u) / (2 * mu * 9.8), 6);
  });

  it('without friction the puck never changes speed', () => {
    const r = start({ mu: 0 });
    r.advance(60);
    expect(r.s.car).toEqual({ x: expect.closeTo(360, 6), v: 6 });
  });

  it('the loose ball keeps its velocity while the bus brakes, until it meets the front', () => {
    const r = start({ demo: 'bus' });
    r.action('brake');
    r.advance(1);
    expect(r.s.car.v).toBeCloseTo(6, 6);
    expect(r.s.ball).toEqual({ r: expect.closeTo(2, 1), v: 10 });
    expect(r.s.lean.th).toBeGreaterThan(0.1);
    r.advance(3);
    expect(r.s.car.v).toBe(0);
    expect(r.s.ball.v).toBeCloseTo(0, 6);
    r.action('speedup');
    r.advance(0.8);
    expect(r.s.lean.th).toBeLessThan(-0.05);
    expect(r.s.ball.v).toBeCloseTo(0, 6);
  });

  it.each([[4, 2], [10, 1], [3, 10]])('a pull of %s N on %s kg gives v = Ft/m, and v stays when the pull ends', (F, m) => {
    const r = start({ view: 'second', F, m });
    r.advance(3);
    expect(r.s.car.v).toBeCloseTo((F / m) * 3, 6);
    r.set('F', 0);
    r.advance(3);
    expect(r.s.car.v).toBeCloseTo((F / m) * 3, 6);
  });

  it.each([[40, 60, 120], [40, 90, 160], [75, 75, 60]])('skaters of %s and %s kg get equal and opposite momentum', (ma, mb, push) => {
    const r = start({ view: 'third', ma, mb, push });
    r.action('off');
    r.advance(1);
    expect(-r.s.a.v * ma).toBeCloseTo(push * 0.5, 6);
    expect(r.s.b.v * mb).toBeCloseTo(push * 0.5, 6);
  });

  it('collisions keep momentum; bouncy ones keep kinetic energy too', () => {
    const [a, b] = collide(2, 3, 1, -4, 1);
    expect(2 * a + b).toBeCloseTo(2, 9);
    expect(a * a + b * b / 2).toBeCloseTo(9 + 8, 9);
    const [c, d] = collide(2, 3, 1, -4, 0);
    expect(c).toBeCloseTo(d, 9);
    expect(c).toBeCloseTo(2 / 3, 9);
  });

  it('every challenge can be won', () => {
    const ice = start({ mu: 0, u: 10 });
    ice.action('again');
    expect(ice.run(8).done.has('never-stops')).toBe(true);

    const pull = start({ view: 'second' });
    pull.set('F', 4);
    pull.set('m', 2);
    expect(pull.run(4).done.has('six-in-three')).toBe(true);
    expect(start({ view: 'second', F: 6, m: 3 }).run(4).done.size).toBe(0);

    const pair = start({ view: 'third', ma: 40, mb: 60 });
    pair.tap('start').run(1);
    expect(pair.done.size).toBe(0);
    pair.drag('ga', guessX.a(1.5), GUESS_Y).drag('gb', guessX.b(1), GUESS_Y);
    expect(pair.s.go).toBe(false);
    expect(pair.tap('start').run(1).done.has('two-skaters')).toBe(true);

    const stick = start({ view: 'momentum', kind: 'sticky' });
    stick.drag('gv', guessX.v(2), STICKY_Y);
    stick.action('crash');
    expect(stick.run(3).done.has('sticky-guess')).toBe(true);
  });
});
