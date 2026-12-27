import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { energy, SHAPES, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  r.restart();
  return r;
};
const track = (name: string) => {
  const y = SHAPES[name];
  return { shape: name, y0: y[0], y1: y[1], y2: y[2], y3: y[3], y4: y[4] };
};

describe('energy park', () => {
  it.each(['u', 'w', 'ramp'])('friction off: total stays within 0.5%% for 120 s on track %s', (name) => {
    const r = start(track(name));
    const e0 = energy(r.s, r.p).total;
    for (let i = 0; i < 120 * 10; i++) {
      r.advance(0.1);
      expect(Math.abs(energy(r.s, r.p).total / e0 - 1)).toBeLessThan(0.005);
    }
  });

  it.each([1, 3, 5, 8])('speed at the lowest point is √(2gh) for a release at %s m', (h) => {
    const r = start({ height: h }).run(12);
    expect(Math.abs(r.s.vLow! / Math.sqrt(2 * 9.8 * h) - 1)).toBeLessThan(0.01);
  });

  it('mass does not change the speed but scales every bar', () => {
    const a = start({ mass: 20 }).run(3);
    const b = start({ mass: 100 }).run(3);
    expect(Math.abs(a.s.vLow! / b.s.vLow! - 1)).toBeLessThan(0.005);
    expect(energy(b.s, b.p).ep / energy(a.s, a.p).ep).toBeCloseTo(5, 3);
    expect(energy(b.s, b.p).ek / energy(a.s, a.p).ek).toBeCloseTo(5, 3);
  });

  it('friction off: climbs to within 2 cm of the release height on the far side', () => {
    const r = start();
    let top = 0;
    for (let i = 0; i < 2400; i++) {
      r.advance(1 / 240);
      if (r.s.bead.x > 10) top = Math.max(top, energy(r.s, r.p).h);
    }
    expect(Math.abs(top - r.s.h0)).toBeLessThan(0.02);
  });

  it.each(['u', 'w', 'ramp'])('friction on: energy is all accounted for and the rider stops on track %s', (name) => {
    const r = start({ ...track(name), friction: 0.1 });
    const e0 = energy(r.s, r.p).total;
    for (let i = 0; i < 1200 && !r.s.bead.rest; i++) {
      r.advance(0.1);
      expect(Math.abs(energy(r.s, r.p).total / e0 - 1)).toBeLessThan(0.01);
    }
    expect(r.s.bead.rest).toBe(true);
  });

  it('a 1 m swing released at 5° has a period of 2.01 s', () => {
    const r = start({ view: 'swing', length: 1, angle: 5 });
    const ups: number[] = [];
    let last = r.s.swing.w;
    for (let i = 0; i < 240 * 10; i++) {
      r.advance(1 / 240);
      if (last > 0 && r.s.swing.w <= 0) ups.push(i / 240);
      last = r.s.swing.w;
    }
    expect(ups.length).toBeGreaterThan(3);
    expect(Math.abs((ups[3] - ups[0]) / 3 / 2.01 - 1)).toBeLessThan(0.01);
  });

  it('every challenge can be won', () => {
    const over = start();
    over.set('shape', 'w');
    over.set('height', 4.2);
    expect([...over.run(10).done]).toEqual(['just-over']);

    const low = start();
    low.set('shape', 'w');
    low.set('height', 3.9);
    expect(low.run(10).done.size).toBe(0);

    const ten = start();
    ten.set('height', 5.1);
    expect(ten.run(5).done.has('ten-club')).toBe(true);

    const heavy = start();
    heavy.set('mass', 20);
    heavy.run(4);
    heavy.restart();
    heavy.set('mass', 60);
    heavy.run(4);
    expect(heavy.done.has('heavier')).toBe(true);

    const heat = start();
    heat.set('friction', 0.2);
    heat.tap('heat');
    expect(heat.done.has('missing-energy')).toBe(false);
    heat.run(60).tap('heat');
    expect(heat.done.has('missing-energy')).toBe(true);
  });
});
