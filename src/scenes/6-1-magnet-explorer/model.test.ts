import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { poleField, turn } from '../../engines/fields/field';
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

  it('the compass ends along the field, whole or cut, either way round, also after each preset', () => {
    const off = (r: ReturnType<typeof view>) => {
      const [u, v] = poleField(cutPoles(r.s), r.s.comp.x, r.s.comp.y, 8);
      return Math.abs(turn(r.s.comp.n.a, Math.atan2(v, u))) * (180 / Math.PI);
    };
    const r = view('cut');
    for (const cuts of [0, 1, 2]) {
      if (cuts) r.action('cut');
      for (const [x, y] of [[58, 264], [180, 60], [330, 104], [180, 150]]) {
        for (let k = 0; k < 2; k++) {
          r.action('flip');
          r.drag('compass', x, y).run(3);
          expect(off(r), `${cuts} cuts at ${x},${y}`).toBeLessThan(3);
        }
      }
    }
    for (const name of ['ends', 'halves']) {
      const q = headless(scene);
      q.preset(name);
      expect(off(q.run(2)), name).toBeLessThan(3);
    }
  });

  it('the "other metals" preset tests the foil and the key and moves neither', () => {
    const r = headless(scene);
    r.preset('metals');
    expect(r.s.items.filter((i) => i.tested).map((i) => i.id)).toEqual(['foil', 'key']);
    expect(r.s.items.every((i) => i.slot === null)).toBe(true);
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
