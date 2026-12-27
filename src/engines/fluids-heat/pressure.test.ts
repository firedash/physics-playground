import { describe, expect, it } from 'vitest';
import { AIR, B, cyclone, depthPressure, jetReach, jetSpeed, KMH, pressure, roofLift, warmColumn } from './pressure';

describe('pressure', () => {
  it('is force over area, and depth × density × g in a liquid', () => {
    expect(pressure(20, 0.02)).toBe(1000);
    expect(depthPressure(10)).toBe(98000);
  });
  it('a jet from depth h goes as fast as a stone dropped through h', () => {
    expect(jetSpeed(0.2)).toBeCloseTo(1.98, 2);
    // Reach from flight time: x = v × √(2 fall ÷ g)
    expect(jetReach(0.2, 0.5)).toBeCloseTo(jetSpeed(0.2) * Math.sqrt((2 * 0.5) / 9.8), 9);
  });
  it('on a table as tall as the water, the lowest hole always reaches farthest; on the ground the middle one does', () => {
    const reach = (table: number) => [0.05, 0.15, 0.25].map((h) => jetReach(h, table + 0.3 - h));
    const [top, mid, low] = reach(0.3);
    expect(low).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(top);
    const flat = reach(0);
    expect(flat[1]).toBeGreaterThan(flat[0]);
    expect(flat[1]).toBeGreaterThan(flat[2]);
  });
  it('a cyclone is calm at the centre, fiercest at the eye wall and lowest in the middle', () => {
    const rm = 60e3;
    const at = (k: number) => cyclone(k * rm, rm, 5000);
    expect(at(1).wind).toBeCloseTo(Math.sqrt((B * 5000) / (AIR * Math.E)), 6);
    for (const k of [0.3, 0.6, 1.5, 3]) expect(at(k).wind).toBeLessThan(at(1).wind);
    expect(at(0.3).wind).toBeLessThan(0.05 * at(1).wind);
    expect(at(0).fall).toBe(5000);
    expect(at(1).fall).toBeGreaterThan(at(3).fall);
  });
  it('wind of twice the speed lifts four times as hard', () => {
    expect(roofLift(100 * KMH, 12)).toBeCloseTo(5556, 0);
    expect(roofLift(40, 12) / roofLift(20, 12)).toBe(4);
  });
  it('air 10 degrees warmer, 1 km deep, lowers the pressure by about 4 hPa', () => {
    expect(warmColumn(10, 1000)).toBeCloseTo(392, 0);
  });
});
