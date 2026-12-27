import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { onCircle, releaseAngle } from '../../engines/mechanics/circular';
import { deg } from '../../kit/format';
import { body, TARGET } from './model';
import scene from './scene.config';
import { toScene } from './view';

const start = (set: Record<string, number | string> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(set)) r.set(k, v);
  return r;
};

describe('going round', () => {
  it('speed and radius stay the same, and velocity stays at right angles to the radius', () => {
    const r = start({ v: 3, rs: 1.2 });
    for (let i = 0; i < 300; i++) {
      r.advance(0.1);
      const b = body(r.s, r.p);
      expect(Math.hypot(b.vx, b.vy)).toBeCloseTo(3, 9);
      expect(Math.hypot(b.x, b.y)).toBeCloseTo(1.2, 9);
      expect(b.x * b.vx + b.y * b.vy).toBeCloseTo(0, 9);
    }
  });

  it('one round takes 2πr/v', () => {
    const r = start({ v: 2, rs: 1.5 });
    r.advance((2 * Math.PI * 1.5) / 2);
    expect(r.s.phi).toBeCloseTo(2 * Math.PI, 1);
  });

  it('the change in velocity points to the centre and has size v²/r per second', () => {
    const a = onCircle(1, 1.5, 3);
    const b = onCircle(1 + (3 / 1.5) * 1e-6, 1.5, 3);
    expect((b.vx - a.vx) / 1e-6).toBeCloseTo((-6 * a.x) / 1.5, 3);
    expect((b.vy - a.vy) / 1e-6).toBeCloseTo((-6 * a.y) / 1.5, 3);
  });

  it.each([0, 75, 200, 330])('cut at %s°, the stone leaves along the tangent at the same speed', (cut) => {
    const r = start({ view: 'release', cut });
    r.action('cut');
    while (!r.s.free) r.advance(0.02);
    r.advance(0.3);
    const c = onCircle((cut * Math.PI) / 180, r.p.rs, r.p.v);
    const f = r.s.free!;
    expect((f.x - c.x) * c.vy - (f.y - c.y) * c.vx).toBeCloseTo(0, 6);
    expect((f.x - c.x) * c.x + (f.y - c.y) * c.y).toBeCloseTo(0, 6);
    expect(Math.hypot(f.vx, f.vy)).toBeCloseTo(r.p.v, 9);
  });

  it('every challenge can be won', () => {
    const path = start({ view: 'release' });
    path.tap('path-a');
    path.action('cut');
    path.run(5);
    expect(path.done.size).toBe(0);
    path.tap('path-b');
    path.action('cut');
    expect(path.run(5).done.has('which-path')).toBe(true);

    for (const rs of [1, 1.4, 2]) {
      const hit = start({ view: 'release', rs });
      const a = releaseAngle(TARGET.x, TARGET.y, rs);
      const at = toScene(rs * Math.cos(a), rs * Math.sin(a));
      hit.drag('scissors', at.x, at.y);
      expect(Math.abs(((hit.p.cut - deg(a) + 540) % 360) - 180)).toBeLessThan(0.6);
      hit.action('cut');
      expect(hit.run(12).done.has('hit-target'), `string ${rs} m`).toBe(true);
    }

    const lap = start({ rs: 1 });
    lap.set('v', 3.1);
    expect(lap.run(0.1).done.has('two-seconds')).toBe(true);
  });
});
