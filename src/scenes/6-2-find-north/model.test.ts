import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { turn } from '../../engines/fields/field';
import scene from './scene.config';
import { bowlField, ISLAND, nearest, NORTH } from './model';

const off = (a: number, b: number) => (Math.abs(turn(a, b)) * 180) / Math.PI;

describe('find north', () => {
  it('the needle settles to north from any start, even exactly south', () => {
    for (const a of [Math.PI / 2, 0, 2, -3]) {
      const r = headless(scene);
      r.s.needle.a = a;
      r.run(10);
      expect(off(r.s.needle.a, NORTH)).toBeLessThan(2);
    }
  });

  it('turning the table swings the needle a little, then it comes back', () => {
    const r = headless(scene).run(8);
    r.action('quarter');
    let most = 0;
    for (let i = 0; i < 80; i++) {
      r.run(0.1);
      most = Math.max(most, off(r.s.needle.a, NORTH));
    }
    expect((r.s.table * 180) / Math.PI).toBeCloseTo(90, 3);
    expect(most).toBeGreaterThan(5);
    expect(most).toBeLessThan(60);
    expect(off(r.s.needle.a, NORTH)).toBeLessThan(2);
  });

  it('with a second magnet the needle lies along the total field, and unlike poles end up nearest', () => {
    for (const [x, y] of [[312, 88], [44, 200], [180, 290], [200, 30]]) {
      for (const flip of [false, true]) {
        const r = headless(scene);
        r.set('magnet', true);
        if (flip) r.action('flip');
        r.drag('magnet', x, y).run(14);
        const [bx, by] = bowlField(r.s, r.p);
        expect(off(r.s.needle.a, Math.atan2(by, bx)), `${x},${y}`).toBeLessThan(3);
      }
    }
    const near = headless(scene);
    near.set('magnet', true);
    near.drag('magnet', 316, 164).run(14);
    const n = nearest(near.s);
    expect(n.needle).toBe(-n.magnet);
  });

  it('every preset leaves the compass along the field or still swinging towards it', () => {
    for (const name of Object.keys(scene.presets)) {
      const r = headless(scene);
      r.preset(name);
      r.run(8);
      if (r.p.view === 'bowl') {
        const [bx, by] = bowlField(r.s, r.p);
        expect(off(r.s.needle.a, Math.atan2(by, bx)), name).toBeLessThan(3);
      }
    }
  });

  it('every challenge can be won', () => {
    const r = headless(scene).run(1);
    r.tap('guess-n').run(8);
    expect(r.done.size).toBe(0);
    r.action('quarter');
    expect(r.run(8).done.has('quarter-turn')).toBe(true);

    const wrong = headless(scene);
    wrong.tap('guess-e');
    wrong.action('quarter');
    expect(wrong.run(8).done.size).toBe(0);

    // Steer as a student would: turn left until the compass reads north-west, go straight, then aim at the island once it shows.
    const b = headless(scene);
    b.set('view', 'boat');
    for (let i = 0; i < 600 && !b.s.arrived; i++) {
      const { x, y } = b.s.boat;
      const heading = b.s.ship.a - NORTH - b.s.boat.h; // how far N on the card stands from the mark
      const seen = Math.hypot(ISLAND.x - x, ISLAND.y - y) < 120;
      const err = seen ? turn(b.s.boat.h, Math.atan2(ISLAND.x - x, ISLAND.y - y)) : turn(0, heading - Math.PI / 4);
      b.set('rudder', err > 0.12 ? 'right' : err < -0.12 ? 'left' : 'straight');
      b.run(0.1);
    }
    expect(b.done.has('to-the-island')).toBe(true);
  });

  it('the boat\'s compass keeps its N to the north while the boat turns', () => {
    const b = headless(scene);
    b.set('view', 'boat');
    b.set('rudder', 'left');
    b.run(4);
    b.set('rudder', 'straight');
    b.run(3);
    expect(off(b.s.ship.a, NORTH)).toBeLessThan(2);
  });
});
