import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { BIN_TOP, BINS, CARDS, mango, moving, place, PX } from './model';
import scene from './scene.config';

const start = (set: Record<string, number | string> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(set)) r.set(k, v);
  return r;
};

describe('who is moving', () => {
  it('from the road the tree stays and the passenger moves; from the bus it is the other way round', () => {
    const road = start({ speed: 2 });
    const bus = start({ speed: 2, camera: 'bus' });
    const at = (r: typeof road) => [place(r.s, r.p, 'tree')[0], place(r.s, r.p, 'passenger')[0]];
    const [r0, b0] = [at(road), at(bus)];
    road.advance(1);
    bus.advance(1);
    const [r1, b1] = [at(road), at(bus)];
    expect(r1[0] - r0[0]).toBeCloseTo(0, 9);
    expect(r1[1] - r0[1]).toBeCloseTo(2 * PX, 6);
    expect(b1[0] - b0[0]).toBeCloseTo(-2 * PX, 6);
    expect(b1[1] - b0[1]).toBeCloseTo(0, 9);
    expect([moving(road.s, road.p, 'tree'), moving(road.s, road.p, 'bag')]).toEqual([false, true]);
    expect([moving(bus.s, bus.p, 'tree'), moving(bus.s, bus.p, 'bag')]).toEqual([true, false]);
  });

  it('when the bus stands still, both observers agree', () => {
    for (const camera of ['road', 'bus']) {
      const r = start({ speed: 0, camera });
      for (const id of ['tree', 'driver', 'watcher'] as const) expect(moving(r.s, r.p, id)).toBe(false);
      expect(moving(r.s, r.p, 'swing')).toBe(true);
    }
  });

  it('the mango falls with y = ½gt²', () => {
    expect((mango(1.5).y - mango(1).y) / PX).toBeCloseTo(0.5 * 9.8 * 0.25, 6);
    expect(mango(3)).toEqual({ y: 162, falling: false });
  });

  it('every challenge can be won', () => {
    const r = start();
    r.tap('driver');
    r.tap('tree');
    expect(r.done.size).toBe(0);
    r.tap('tree');
    r.tap('bag');
    expect([...r.done]).toEqual(['two-things']);

    const t = start({ camera: 'bus' });
    t.run(1);
    t.tap('tree');
    expect(t.run(3).done.has('moving-tree')).toBe(true);

    const c = start({ view: 'sort' });
    CARDS.forEach((q, i) => {
      expect(c.done.size).toBe(0);
      c.drag(`card-${q.id}`, 60 + BINS.indexOf(q.kind) * 120, BIN_TOP + 40 + i * 5);
    });
    expect(c.done.has('sort-six')).toBe(true);
  });

  it('cards can be sorted with arrow keys alone', () => {
    const c = start({ view: 'sort' });
    CARDS.forEach((q, i) => {
      const id = `card-${q.id}`;
      const press = (dx: number, dy: number) => {
        const h = c.handles().find((x) => x.id === id)!;
        c.drag(id, h.x + dx * h.step!, h.y + dy * h.step!);
      };
      press(0, 1);
      for (let k = i % 3; k !== BINS.indexOf(q.kind); k += Math.sign(BINS.indexOf(q.kind) - k)) press(Math.sign(BINS.indexOf(q.kind) - k), 0);
    });
    expect(c.done.has('sort-six')).toBe(true);
  });
});
