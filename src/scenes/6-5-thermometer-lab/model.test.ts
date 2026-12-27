import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { BOWLS, CUPS, disagree, fahrenheit, feels, HIDDEN, kelvin, ROOM } from './model';

const read = () => {
  const r = headless(scene);
  r.set('view', 'read');
  return r;
};

describe('thermometer lab', () => {
  it('converts between scales at the points everyone knows', () => {
    expect(fahrenheit(0)).toBe(32);
    expect(fahrenheit(100)).toBe(212);
    expect(fahrenheit(37)).toBeCloseTo(98.6, 9);
    expect(fahrenheit(-40)).toBe(-40);
    expect(kelvin(0)).toBe(273.15);
  });

  it('two hands from different bowls disagree about the same water', () => {
    const r = headless(scene);
    // Straight into the middle bowl, both hands agree.
    r.drag('left', BOWLS[1], 240).drag('right', BOWLS[1], 240).run(0.5);
    expect(feels(r.s.hands.left, r.p)).toBe(feels(r.s.hands.right, r.p));
    expect(disagree(r.s, r.p)).toBe(false);
    r.drag('left', BOWLS[0], 240).drag('right', BOWLS[2], 240).run(12);
    expect(r.done.size).toBe(0);
    r.drag('left', BOWLS[1], 240).drag('right', BOWLS[1], 240).run(0.5);
    expect(feels(r.s.hands.left, r.p)).toMatch(/warm|hot/);
    expect(feels(r.s.hands.right, r.p)).toMatch(/cool|cold/);
    expect(r.done.has('disagree')).toBe(true);
  });

  it('the disagreement works for any sensible middle bowl and fades with time', () => {
    for (const mid of [20, 25, 30]) {
      const r = headless(scene);
      r.set('mid', mid);
      r.drag('left', BOWLS[0], 240).drag('right', BOWLS[2], 240).run(12);
      r.drag('left', BOWLS[1], 240).drag('right', BOWLS[1], 240).run(0.5);
      expect(disagree(r.s, r.p)).toBe(true);
      expect(disagree(r.run(30).s, r.p)).toBe(false);
    }
  });

  it('the thermometer settles in the cup and drifts away when lifted out', () => {
    const r = read();
    r.tap('thermometer').run(10);
    expect(r.s.shows).toBeCloseTo(HIDDEN.a, 0);
    r.drag('thermometer', 84, 0).run(3);
    expect(r.s.shows).toBeLessThan(HIDDEN.a - 5);
    expect(r.run(40).s.shows).toBeCloseTo(ROOM, 0);
  });

  it('all five cups can be read through the controls', () => {
    const r = read();
    for (const c of CUPS) {
      r.tap(`cup-${c}`).tap('thermometer').run(12);
      r.action('check');
      expect(r.s.verdict).not.toBe('right'); // the last reading never fits the next cup
      r.set('guess', Math.round(r.s.shows * 2) / 2);
      r.action('check');
      expect(r.s.verdict).toBe('right');
      expect(r.run(0.1).done.has('five')).toBe(c === 'e');
    }
  });

  it('37 °C is found on the Fahrenheit scale', () => {
    const r = headless(scene);
    r.set('view', 'scales');
    r.set('temp', 37);
    expect(r.run(2).done.size).toBe(0);
    r.set('scale', 'fahrenheit');
    expect(r.run(1).done.has('body')).toBe(true);
  });
});
