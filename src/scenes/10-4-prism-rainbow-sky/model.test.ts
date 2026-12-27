import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { water } from '../../engines/rays/optics';
import scene from './scene.config';
import { bands, fan, glow, rainbowAngle, recombined, sky, starPath, tint, WAVES, type P } from './model';

const D = scene.defaults;
const at = (o: Partial<P>): P => ({ ...D, ...o });
/** The largest angle over all rays: where the light piles up. */
const peak = (nm: number) => Math.max(...Array.from({ length: 98 }, (_, b) => rainbowAngle(b + 1, water(nm))));

describe('prism, rainbow and sky', () => {
  it('all the colours together make white', () => {
    for (const k of [0, 1, 2]) expect(WAVES.reduce((a, _, i) => a + tint(i)[k], 0)).toBeCloseTo(1, 6);
  });

  it('bends violet more than red, with the real spread too', () => {
    for (const real of [false, true]) {
      const b = bands(at({ real }));
      expect(b[0].at![0]).toBeGreaterThan(b[WAVES.length - 1].at![0]);
    }
  });

  it('an upside-down prism brings the colours together, a prism the other way does not', () => {
    expect(fan(bands(at({ second: 'over', px: 170 })))).toBeLessThan(1);
    expect(recombined(at({ second: 'over', px: 170 }))).toBe(true);
    expect(recombined(at({ second: 'over', px: 260 }))).toBe(false);
    expect(recombined(at({ second: 'again', px: 170 }))).toBe(false);
  });

  it('a prism turned to bend the light more keeps the colours in order', () => {
    for (const px of [184, 200, 222]) {
      const m = bands(at({ second: 'again', px })).map((q) => q.at![0]);
      expect(m.every((x, i) => i === 0 || x < m[i - 1])).toBe(true);
    }
  });

  it('a filter lets exactly one colour reach the screen, whatever follows', () => {
    for (const second of ['none', 'over', 'again'])
      for (const px of [164, 210, 250, 290]) expect(bands(at({ filter: 'red', second, px })).filter((q) => q.at)).toHaveLength(1);
  });

  it('puts red near 42 degrees and violet near 40.5', () => {
    expect(peak(655)).toBeGreaterThan(42);
    expect(peak(655)).toBeLessThan(42.7);
    expect(peak(415)).toBeGreaterThan(40);
    expect(peak(415)).toBeLessThan(41);
    // Closed form: sin²i = (4 − n²)/3, angle = 4r − 2i.
    const n = water(655);
    const i = Math.asin(Math.sqrt((4 - n * n) / 3));
    expect(peak(655)).toBeCloseTo(((4 * Math.asin(Math.sin(i) / n) - 2 * i) * 180) / Math.PI, 1);
  });

  it('fine particles follow the inverse fourth power; large ones treat colours alike', () => {
    expect(sky(at({ size: -2 }))[0]).toBeCloseTo((0.465 / 0.61) ** 4, 2);
    expect(sky(at({ size: 1 }))[0]).toBeGreaterThan(0.99);
    expect(sky(at({ land: 'desert' }))).toEqual(sky(at({ land: 'sea' })));
  });

  it('lifts the star, and a planet flickers far less', () => {
    const { real, seems } = starPath(at({ stir: 0 }), 0, 1);
    expect(seems).toBeLessThan(real);
    expect(Math.sin(real)).toBeCloseTo(1.3 * Math.sin(seems), 6);
    const swing = (what: string) => {
      const g = Array.from({ length: 400 }, (_, i) => glow(at({ what }), i * 0.05));
      return Math.max(...g) - Math.min(...g);
    };
    expect(swing('planet')).toBeLessThan(swing('star') * 0.4);
  });

  it('every challenge can be won', () => {
    const r = headless(scene);
    r.set('second', 'over');
    r.run(0.2);
    expect(r.done.has('white')).toBe(false);
    r.set('px', 160);
    expect(r.run(0.2).done.has('white')).toBe(true);
    r.set('filter', 'red');
    expect(r.run(0.2).done.has('red-only')).toBe(true);
    r.set('view', 'sky');
    r.run(0.5);
    r.set('size', 0.6);
    expect(r.run(0.5).done.has('white-sky')).toBe(true);
  });
});
