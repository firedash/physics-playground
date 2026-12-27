import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { deg, rad } from '../../kit/format';
import scene from './scene.config';
import { bend, clears, COIN, coinSeen, exit, N, seems, shift, surfaceY, throughSlab, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  return r;
};

describe('bending light', () => {
  it('45° from air into glass gives 28.1°, and the ratio never changes', () => {
    expect(deg(bend(start({ i: 45 }).p)!)).toBeCloseTo(28.1, 1);
    for (let i = 5; i <= 85; i += 5) expect(Math.sin(rad(i)) / Math.sin(bend(start({ i, low: 'diamond' }).p)!)).toBeCloseTo(2.42, 9);
  });

  it('no light leaves glass for air beyond 41.8°', () => {
    expect(bend(start({ top: 'glass', low: 'air', i: 41 }).p)).not.toBeNull();
    expect(bend(start({ top: 'glass', low: 'air', i: 42 }).p)).toBeNull();
  });

  it('slab: the drawn ray leaves parallel, shifted by t·sin(i − r)/cos r', () => {
    const p = start({ i: 60, thick: 6 }).p;
    const [, b, c, d] = throughSlab(p, 6, 50);
    const u = [Math.sin(rad(60)), Math.cos(rad(60))];
    expect((d[0] - c[0]) / 50).toBeCloseTo(u[0], 9);
    expect(Math.hypot(...b)).toBeLessThan(1e-9);
    expect(Math.abs(c[0] * u[1] - c[1] * u[0])).toBeCloseTo(shift(p), 9);
  });

  it('bucket: the ray obeys Snell at the surface; from straight above, real depth ÷ apparent depth is 1.33', () => {
    const p = start({ fill: 80 }).p;
    const [x, y] = exit(p, 100, 262);
    expect(Math.sin(Math.atan2(p.ex - x, y - p.ey)) / Math.sin(Math.atan2(x - 100, 262 - y))).toBeCloseTo(N.water, 6);
    const above = start({ fill: 80, ex: 101, ey: -2000 }).p;
    const w = surfaceY(above);
    expect((262 - w) / (seems(above, 100, 262)[1] - w)).toBeCloseTo(1.33, 3);
  });

  it('every challenge can be won', () => {
    const a = start();
    a.set('low', 'mystery');
    a.set('i', 60);
    a.check();
    expect(a.done.has('mystery')).toBe(true);
    // The rounded angle on the page is good enough for the answer.
    const r = Number(deg(bend(a.p)!).toFixed(1));
    expect(Math.abs(Math.sin(rad(60)) / Math.sin(rad(r)) - 1.47)).toBeLessThan(0.01);

    const b = start();
    b.set('view', 'bowl');
    expect(coinSeen(b.p)).toBe('none');
    b.drag('eye', 300, 34);
    b.check();
    expect(clears(b.p, COIN.x)).toBe(true);
    expect(b.done.size).toBe(0);
    b.reset();
    b.set('fill', 50);
    b.check();
    expect(b.done.size).toBe(0);
    b.set('fill', 90);
    b.check();
    expect(b.done.has('coin')).toBe(true);
  });
});
