import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { table, trailAt, TRAILS, uniform } from './model';
import scene from './scene.config';

const start = (set: Record<string, number | string | boolean> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(set)) r.set(k, v);
  return r;
};

describe('speed check', () => {
  it.each([5, 13, 25])('at a steady %s m/s every second covers the same distance', (speed) => {
    const r = start({ speed });
    r.action('again');
    r.advance(12);
    const gaps = table(r.s, 99).map((q) => q.gap);
    expect(gaps).toHaveLength(12);
    for (const q of gaps) expect(q).toBeCloseTo(speed, 6);
  });

  it('speeding up at 1 m/s each second makes every gap 1 m wider', () => {
    const r = start({ speed: 2, pedal: 'fast' });
    r.action('again');
    r.advance(8);
    const gaps = table(r.s, 99).map((q) => q.gap);
    gaps.forEach((q, i) => expect(q).toBeCloseTo(2.5 + i, 6));
    expect(uniform(gaps)).toBe(false);
  });

  it('slowing down ends at rest, not in reverse', () => {
    const r = start({ speed: 5, pedal: 'slow' });
    r.action('again');
    r.advance(20);
    expect(r.s.v).toBe(0);
    expect(r.s.x).toBeCloseTo(12.5, 6);
  });

  it('the faster one closes a head start of 40 m at the difference of the speeds', () => {
    const r = start({ view: 'race' });
    r.advance(8);
    expect(r.s.x).toBeCloseTo(72, 6);
    expect(r.s.xb).toBeCloseTo(72, 6);
  });

  it('only trail C is non-uniform', () => {
    const even = Object.keys(TRAILS).filter((k) => uniform([0, 1, 2, 3, 4].map((t) => trailAt(k, t + 1) - trailAt(k, t))));
    expect(even).toEqual(['a', 'b', 'd']);
  });

  it('every challenge can be won', () => {
    expect(start({ view: 'school' }).run(16).done.size).toBe(0);
    expect(start({ view: 'school', pace: 5 }).run(13).done.has('school')).toBe(true);
    expect(start({ view: 'school', pace: 5.5 }).run(13).done.has('school')).toBe(false);

    const trails = start({ view: 'trails' });
    trails.tap('trail-b');
    expect(trails.done.size).toBe(0);
    expect(trails.tap('trail-c').done.has('odd-trail')).toBe(true);

    const drive = start({ meter: true });
    drive.run(1);
    drive.set('speed', 10);
    expect(drive.run(2).done.size).toBe(0);
    expect(drive.run(3).done.has('convert')).toBe(true);
  });
});
