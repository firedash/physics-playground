import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { altitude, azimuth, separation } from '../../engines/sky/astro';
import { PLANETS } from '../../engines/sky/planets';
import { STARS } from '../../engines/sky/stars';
import scene from './scene.config';
import { darkness, FLAGS, LAT, pointerAt, starAt, sunAt } from './model';

describe('night sky and solar system', () => {
  it('planets keep their real periods: after 12 years Jupiter has done one round, Saturn none', () => {
    const r = headless(scene);
    r.set('speed', 2);
    r.run(6);
    expect(r.s.years).toBeCloseTo(12, 1);
    expect(PLANETS.map((q) => Math.floor(r.s.years / q.years))).toEqual([49, 19, 11, 6, 1, 0, 0, 0].map((n, i) => (i === 2 ? Math.floor(r.s.years) : n)));
  });
  it('true scale: Earth 8 m, Neptune about 230 m', () => {
    expect(FLAGS[2]).toBeCloseTo(7.7, 1);
    expect(FLAGS[7]).toBeCloseTo(232, 0);
  });
  it('mid-April in Delhi: the sky looks as it should', () => {
    expect(altitude(sunAt(0))).toBeGreaterThan(0); // 6 pm, just before sunset
    expect(altitude(sunAt(1))).toBeLessThan(0);
    expect(darkness(18)).toBe(0);
    expect(darkness(4)).toBe(1);
    expect(azimuth(starAt('betelgeuse', 2))).toBeGreaterThan(240); // Orion is setting in the west
    expect(altitude(starAt('antares', 2))).toBeLessThan(0);
    expect(altitude(starAt('antares', 9))).toBeGreaterThan(20); // Scorpius is up in the south before dawn
    expect(altitude(starAt('merak', 4))).toBeGreaterThan(55); // Saptarishi rides high at 10 pm
    for (let h = 0; h < 24; h++) expect(Math.abs(altitude(starAt('polaris', h)) - LAT)).toBeLessThan(0.8);
  });
  it('the pointers lead to Dhruva Tara', () => {
    const end = pointerAt(5, 4);
    const pole = starAt('polaris', 4);
    expect(altitude(end) - altitude(pole)).toBeLessThan(4);
    const off = Math.acos(end[0] * pole[0] + end[1] * pole[1] + end[2] * pole[2]) * (180 / Math.PI);
    expect(off).toBeLessThan(4);
    const next = Math.min(...Object.entries(STARS).filter(([k, s]) => k !== 'polaris' && s[2] < 3).map(([, s]) => separation(s[0], s[1], STARS.polaris[0], STARS.polaris[1])));
    expect(next).toBeGreaterThan(12); // no other bright star nearby to confuse it with
  });
  it('every challenge can be won', () => {
    const r = headless(scene);
    r.set('scale', true);
    for (let i = 0; i < 8; i++) {
      r.action('next');
      r.run(14);
    }
    expect([...r.done]).toEqual(['far-planet']);

    r.set('view', 'sky');
    r.tap('polaris');
    expect(r.done.has('pole-star')).toBe(false);
    r.set('pointers', true);
    r.tap('kochab');
    expect(r.done.has('pole-star')).toBe(false);
    r.tap('polaris');
    expect(r.done.has('pole-star')).toBe(true);

    r.set('hours', 18);
    expect(r.check()).toEqual([]);
    expect(r.handles()).toHaveLength(0);
    r.set('dark', true);
    expect(r.check()).toEqual(['noon-stars']);
    expect(r.handles().length).toBeGreaterThan(0);
  });
});
