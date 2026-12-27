import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { altitude, skyVector } from '../../engines/sky/astro';
import scene from './scene.config';
import { axisOf, sunNow, type P } from './model';
import { DAY_GLOBE, pinAt, TOPV, SIDE } from './view';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(over)) r.set(k, v!);
  return r;
};
const now = (over: Partial<P>) => {
  const r = start(over);
  return sunNow(r.s, r.p);
};

describe('day, night and seasons', () => {
  it('January: nearest to the Sun, yet Delhi has short days and slanting light while Sydney has summer', () => {
    const delhi = now({ day: 4 });
    const sydney = now({ day: 4, city: 'sydney' });
    expect(delhi.distance).toBeLessThan(147.2);
    expect(delhi.distance).toBe(sydney.distance);
    expect(delhi.hours).toBeCloseTo(10.3, 0);
    expect(delhi.season).toBe('winter');
    expect(sydney.season).toBe('summer');
    expect(now({ day: 172 }).strength / delhi.strength).toBeGreaterThan(1.5);
    expect(now({ day: 172 }).distance / delhi.distance).toBeLessThan(1.04);
  });
  it('no tilt: 12 hours and the same noon Sun every day, everywhere', () => {
    for (const day of [1, 80, 172, 266, 355]) {
      for (const city of ['delhi', 'chennai', 'sydney']) expect(now({ day, city, tilt: 0 }).hours).toBeCloseTo(12, 9);
      expect(now({ day, tilt: 0 }).alt).toBeCloseTo(61.4, 6);
    }
  });
  it('the axis leans toward the Sun in June and away in December', () => {
    for (const [day, sign] of [[172, 1], [355, -1]] as const) {
      const r = start({ day });
      expect(axisOf(r.s, r.p)[0] * sign).toBeCloseTo(0.4, 1);
    }
  });
  it.each(['side', 'top'])('the pin is in the lit half of the globe exactly when the Sun is up (seen from %s)', (look) => {
    const r = start({ view: 'day', look });
    for (let h = 0.25; h < 24; h += 0.5) {
      r.s.hour = h;
      const n = sunNow(r.s, r.p);
      const up = altitude(skyVector((h - 12) * 15, n.dec, n.lat)) > 0;
      expect(pinAt(r.s, r.p)[0] > DAY_GLOBE.x, `${h} h`).toBe(up);
    }
  });
  it('the pin can be dragged from night into day', () => {
    const r = start({ view: 'day', look: 'top', speed: 0 });
    r.drag('pin', 0, DAY_GLOBE.y);
    expect(r.s.hour).toBeCloseTo(0, 6);
    r.drag('pin', 300, DAY_GLOBE.y);
    expect(r.s.hour).toBeCloseTo(12, 6);
    expect(r.s.held).toBe(false);
  });
  it('every challenge can be won', () => {
    const a = start({ tilt: 0 });
    a.set('day', 90);
    expect(a.check()).toEqual([]);
    a.set('day', 190);
    expect(a.check()).toEqual(['no-tilt']);

    const b = start({ tilt: 0 });
    b.action('year');
    expect(b.run(14).done.has('no-tilt')).toBe(true);

    const c = start();
    c.action('year');
    expect(c.run(14).done.size).toBe(0);
    c.set('day', 170);
    expect(c.check()).toEqual(['longest-day']);

    const d = start({ view: 'eclipse' });
    d.drag('lift', 0, SIDE.y);
    d.drag('moon', 0, TOPV.y);
    expect(d.done.size).toBe(0); // lunar first does not count
    d.drag('moon', 360, TOPV.y);
    d.drag('moon', 0, TOPV.y + 2);
    expect(d.done.has('line-up')).toBe(true);
  });
});
