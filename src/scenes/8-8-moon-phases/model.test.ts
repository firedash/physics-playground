import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { LUNAR_YEAR, SOLAR_YEAR } from '../../engines/sky/astro';
import scene from './scene.config';
import { festivalDays, terrace } from './model';
import { dayX, EARTH, MARK_Y } from './view';

const at = (day: number, time: string) => {
  const r = headless(scene);
  r.set('day', day);
  r.set('time', time);
  return terrace(r.s, r.p);
};

describe('moon phases', () => {
  it('evening crescent stands in the west with its lit edge down toward the set Sun', () => {
    const m = at(4, 'evening');
    expect(m.up).toBe(true);
    expect(m.az).toBeGreaterThan(240);
    expect(Math.cos(m.toSun)).toBeGreaterThan(0); // right = west when facing south
    expect(Math.sin(m.toSun)).toBeGreaterThan(0); // down on the screen
  });
  it('dawn crescent stands in the east, lit on the left', () => {
    const m = at(26, 'dawn');
    expect(m.up).toBe(true);
    expect(m.az).toBeLessThan(120);
    expect(Math.cos(m.toSun)).toBeLessThan(0);
  });
  it('half Moon: up in the evening after amavasya, down in the evening after purnima', () => {
    expect(at(7.5, 'evening').alt).toBeGreaterThan(50);
    expect(at(22, 'evening').up).toBe(false);
    expect(at(22, 'dawn').up).toBe(true);
    expect(at(15, 'midnight').alt).toBeGreaterThan(60);
    expect(at(15, 'evening').az).toBeLessThan(110);
  });
  it('festivals: Eid drifts 11 days a year; Diwali stays between mid-October and mid-November', () => {
    expect(SOLAR_YEAR - LUNAR_YEAR).toBeCloseTo(10.9, 1);
    const eid = festivalDays('eid', 5).map((x) => x.day);
    [80, 69, 58, 46, 36, 25].forEach((d, i) => expect(Math.abs(eid[i] - d)).toBeLessThan(2));
    const diwali = festivalDays('diwali', 5);
    [312, 302, 290, 309, 299, 318].forEach((d, i) => expect(Math.abs(diwali[i].day - d)).toBeLessThan(2.5));
    expect(diwali.map((x) => x.extra)).toEqual([false, false, false, true, false, true]);
  });
  it('a month runs through every phase and comes back to the chosen day', () => {
    const r = headless(scene);
    r.action('month');
    r.run(6);
    expect(r.s.day).not.toBe(4);
    r.run(10);
    expect(r.s).toEqual({ day: 4, run: 0 });
    expect(r.done.size).toBe(0);
  });
  it('every challenge can be won', () => {
    const r = headless(scene);
    r.set('day', 22);
    expect(r.check()).toEqual([]);
    r.drag('moon', EARTH.x, 0);
    expect([...r.done]).toEqual(['half-evening']);
    r.drag('moon', 0, EARTH.y);
    expect(r.done.has('after-purnima')).toBe(true);
    r.set('view', 'calendar');
    r.drag('mark', dayX(365), MARK_Y);
    expect(r.done.has('short-year')).toBe(false);
    r.drag('mark', dayX(354), MARK_Y);
    expect(r.done.has('short-year')).toBe(true);
  });
});
