import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { cutPoles, HOME, IRON, ITEMS, TABLE } from './model';

const view = (v: string) => {
  const r = headless(scene);
  r.set('view', v);
  return r;
};
/** Hold one end of the magnet just above one thing. */
const test = (r: ReturnType<typeof view>, i: number) => r.drag('magnet', HOME(i).x + (i % 5 > 2 ? -56 : 56), HOME(i).y - 26).run(0.6);

describe('magnet explorer', () => {
  it('pulls iron and steel, never the other metals, with either pole', () => {
    for (const turned of [false, true]) {
      ITEMS.forEach((id, i) => {
        const r = headless(scene);
        if (turned) r.action('flip');
        r.run(0.6);
        test(r, i);
        const it = r.s.items[i];
        expect(it.tested, id).toBe(true);
        expect(it.slot !== null, id).toBe(IRON.has(id));
        if (!IRON.has(id)) expect([it.x, it.y]).toEqual([HOME(i).x, HOME(i).y]);
      });
    }
  });

  it('the clip jumps from the same distance through every material', () => {
    const r = view('through');
    for (const layer of ['air', 'paper', 'glass', 'water']) {
      r.set('layer', layer);
      r.drag('over', 180, 400).run(2);
      expect(r.s.clip.held, layer).toBe(true);
    }
    const d = Object.values(r.s.jumps);
    expect(d).toHaveLength(4);
    expect(Math.max(...d) - Math.min(...d)).toBeLessThan(3);
    r.drag('over', 180, 0).run(2);
    expect(r.s.clip.y).toBe(TABLE - 5);
  });

  it('every cut gives whole magnets', () => {
    const r = view('cut');
    for (let n = 1; n <= 4; n++) {
      r.action('cut');
      const p = cutPoles(r.s);
      expect(p).toHaveLength(2 * (n + 1));
      expect(p.filter((q) => q.q > 0)).toHaveLength(n + 1);
    }
  });

  it('filings gather at the ends, not the middle', () => {
    const r = view('cut').run(3);
    const close = (x: number) => r.s.dust.filter((d) => Math.hypot(d.x - x, d.y - 104) < 32).length;
    expect(close(300) + close(60)).toBeGreaterThan(4 * close(180));
  });

  it('every challenge can be won', () => {
    const r = headless(scene);
    ITEMS.forEach((_, i) => i < 9 && test(r, i));
    expect(r.done.has('sort-ten')).toBe(false);
    test(r, 9);
    expect(r.done.has('sort-ten')).toBe(true);

    const g = view('through');
    g.drag('over', 180, 160).run(2);
    expect(g.done.has('through-glass')).toBe(true);

    const c = view('cut');
    c.tap('piece0').tap('piece1');
    expect(c.done.has('cut-three')).toBe(false);
    c.tap('piece0');
    expect(c.done.has('cut-three')).toBe(true);
  });
});
