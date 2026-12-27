import { describe, expect, it } from 'vitest';
import * as A from './astro';
import { modelDistance, modelSizeMm, PLANETS, SUN_KM } from './planets';
import { FIGURES, STARS } from './stars';

const day = (f: (d: number) => number) => Array.from({ length: 365 }, (_, i) => i + 1).reduce((a, b) => (f(b) > f(a) ? b : a));

describe('sky engine', () => {
  it('puts solstices, equinoxes and nearest and farthest points on the right dates', () => {
    expect(A.calendar(day((d) => A.declination(d)))).toEqual({ month: 5, date: 21 });
    expect([21, 22]).toContain(A.calendar(day((d) => -A.declination(d))).date);
    expect(Math.abs(A.declination(A.dayOf(2, 20)))).toBeLessThan(0.5);
    expect(Math.abs(A.declination(A.dayOf(8, 23)))).toBeLessThan(0.5);
    expect(A.declination(A.dayOf(5, 21))).toBeCloseTo(23.44, 1);
    const near = A.calendar(day((d) => -A.sunDistance(d)));
    expect(near.month).toBe(0);
    expect(near.date).toBeLessThan(7);
    expect(A.sunDistance(3)).toBeCloseTo(147.1, 0);
    expect(A.sunDistance(A.dayOf(6, 5))).toBeCloseTo(152.1, 0);
  });

  it('gives known day lengths and noon heights', () => {
    expect(A.dayLength(28.6, 23.44)).toBeCloseTo(13.82, 1); // Delhi, June
    expect(A.dayLength(28.6, -23.44)).toBeCloseTo(10.18, 1);
    expect(A.dayLength(28.6, A.declination(172, 0))).toBeCloseTo(12, 6);
    expect(A.dayLength(80, 23.44)).toBe(24);
    expect(A.noonAltitude(28.6, -23.44)).toBeCloseTo(37.96, 1);
    expect(A.altitude(A.skyVector(0, 23.44, 28.6))).toBeCloseTo(A.noonAltitude(28.6, 23.44), 6);
    expect(A.azimuth(A.skyVector(-90, 0, 28.6))).toBeCloseTo(90, 6); // rises due east at an equinox
    expect(A.azimuth(A.skyVector(90, 0, 28.6))).toBeCloseTo(270, 6);
    expect(A.azimuth(A.skyVector(-A.halfDay(28.6, 23.44), 23.44, 28.6))).toBeLessThan(65); // north of east in June
  });

  it('Moon: lit part, rise and set, paksha', () => {
    expect(A.litFraction(A.elongation(0))).toBe(0);
    expect(A.litFraction(90)).toBeCloseTo(0.5, 9);
    expect(A.litFraction(A.elongation(A.SYNODIC / 2))).toBeCloseTo(1, 9);
    expect(A.moonRise(180)).toBe(18);
    expect(A.moonSet(90)).toBe(0);
    expect([A.phaseName(2), A.phaseName(45), A.phaseName(90), A.phaseName(180), A.phaseName(270), A.phaseName(320)]).toEqual(['new', 'waxCrescent', 'firstHalf', 'full', 'lastHalf', 'wanCrescent']);
    expect([A.paksha(45), A.paksha(220)]).toEqual(['shukla', 'krishna']);
  });

  it('stars: Dhruva Tara stands as high as the latitude, and the pointers lead to it', () => {
    const [ra, dec] = STARS.polaris;
    for (let lst = 0; lst < 24; lst += 3) expect(Math.abs(A.altitude(A.skyVector((lst - ra) * 15, dec, 28.6)) - 28.6)).toBeLessThan(0.8);
    const sep = (a: string, b: string) => A.separation(STARS[a][0], STARS[a][1], STARS[b][0], STARS[b][1]);
    expect(sep('merak', 'dubhe')).toBeCloseTo(5.4, 1);
    expect(sep('dubhe', 'polaris')).toBeCloseTo(28.7, 0);
    expect(sep('mintaka', 'alnitak')).toBeCloseTo(2.7, 0);
    for (const line of Object.values(FIGURES).flat()) for (const s of line) expect(STARS[s], s).toBeDefined();
    for (const line of Object.values(FIGURES).flat()) for (let i = 1; i < line.length; i++) expect(sep(line[i - 1], line[i]), `${line[i - 1]}–${line[i]}`).toBeLessThan(22);
    const noon = A.siderealTime(A.dayOf(2, 20), 12); // noon at the March equinox: 0 h
    expect(Math.min(noon, 24 - noon)).toBeLessThan(0.1);
    const midnight = A.siderealTime(A.dayOf(8, 23), 0); // midnight at the September equinox: 0 h
    expect(Math.min(midnight, 24 - midnight)).toBeLessThan(0.1);
  });

  it('eclipses need all three in one line', () => {
    expect(A.eclipse(0, 0).kind).toBe('solarTotal');
    expect(A.eclipse(180, 0).kind).toBe('lunarTotal');
    expect(A.eclipse(0, 5).kind).toBe('none');
    expect(A.eclipse(180, 5).kind).toBe('none');
    expect(A.eclipse(90, 0).kind).toBe('none');
    expect(A.eclipse(180, 0.7).kind).toBe('lunarPartial');
  });

  it('solar system model with the Sun as a cricket ball', () => {
    expect(modelSizeMm(SUN_KM)).toBeCloseTo(72, 6);
    expect(modelSizeMm(PLANETS[2].size)).toBeLessThan(1);
    expect(modelDistance(PLANETS[2].dist)).toBeCloseTo(7.7, 1);
    expect(modelDistance(PLANETS[7].dist)).toBeCloseTo(232, 0);
    // Kepler's third law ties the periods to the distances.
    for (const q of PLANETS) expect(Math.abs(q.years / (q.dist / 149.6) ** 1.5 - 1)).toBeLessThan(0.01);
  });
});
