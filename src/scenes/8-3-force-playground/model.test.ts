import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { crateForces, GRIP, MASS } from './model';
import scene from './scene.config';

const start = () => headless(scene);

describe('force playground', () => {
  it('a push below the limit is matched by friction and nothing moves', () => {
    for (const [surface, grip] of Object.entries(GRIP)) {
      const r = start();
      r.set('surface', surface);
      r.set('push', grip.start);
      r.run(2);
      expect(r.s.crate.v).toBe(0);
      expect(crateForces(r.s, r.p)).toEqual({ push: grip.start, friction: -grip.start, net: 0 });
      r.set('push', grip.start + 5);
      r.run(0.5);
      expect(r.s.crate.v / 0.5).toBeCloseTo((grip.start + 5 - grip.slide) / MASS, 6);
    }
  });

  it.each(Object.keys(GRIP))('let go at 4 m/s on %s: stops after mv²/2f and stays stopped', (surface) => {
    const r = start();
    r.set('surface', surface);
    r.set('push', 0);
    r.s.crate.v = 4;
    r.run(18);
    expect(r.s.crate.v).toBe(0);
    expect(r.s.crate.x).toBeCloseTo((MASS * 16) / 2 / GRIP[surface].slide, 1);
  });

  it('the pusher lets go above 6 m/s, so speeds stay sensible both ways', () => {
    for (const push of [-200, 200]) {
      const r = start();
      r.set('surface', 'ice');
      r.set('push', push);
      for (let i = 0; i < 40; i++) expect(Math.abs(r.run(1).s.crate.v)).toBeLessThan(6.1);
    }
  });

  it('tug of war: a = net force ÷ total mass', () => {
    const r = start();
    r.set('view', 'tug');
    r.run(5);
    expect(r.s.rope.x).toBe(0);
    r.set('nr', 4);
    r.run(1);
    expect(r.s.rope.v).toBeCloseTo(100 / (7 * 40), 2);
  });

  it('the pin jumps at 4 cm, paper only for a rubbed balloon, and the mango falls at g', () => {
    const r = start();
    r.set('view', 'touch');
    expect(r.drag('magnet', 111, 0).run(1).s.pin.stuck).toBe(false);
    expect(r.drag('magnet', 114, 0).run(1).s.pin.stuck).toBe(true);
    r.set('what', 'balloon');
    r.set('rubbed', false);
    expect(r.drag('balloon', 180, 215).run(1).s.bits.some((b) => b.stuck !== null)).toBe(false);
    r.set('rubbed', true);
    expect(r.run(1).s.bits.every((b) => b.stuck !== null)).toBe(true);
    r.set('what', 'mango');
    const y = r.s.mango.y;
    r.tap('mango').run(0.5);
    expect((r.s.mango.y - y) / 46).toBeCloseTo(0.5 * 9.8 * 0.25, 1);
  });

  it('every challenge can be won, and only by playing', () => {
    const r = start();
    r.set('push', 125);
    r.run(1);
    r.set('push', 100);
    expect([...r.run(4).done]).toEqual(['steady']);

    const tug = start();
    tug.set('view', 'tug');
    tug.set('nl', 2);
    tug.set('fl', 150);
    tug.set('nr', 5);
    tug.set('fr', 70);
    expect([...tug.run(12).done]).toEqual(['fifty-newtons']);
    tug.done.clear();
    tug.set('fr', 80);
    expect(tug.run(12).done.size).toBe(0);

    const shown = start();
    shown.touched = true;
    for (const name of Object.keys(scene.presets)) shown.preset(name), shown.run(8);
    expect(shown.done.size).toBe(0);
  });
});
