import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { asked, climbs, crateWork, init, job, step, twoWays, type P, type Run, type S } from './model';
import { draw, H } from './view';

const crate = (p: P) => p.view === 'crate';
const jobs = (p: P) => p.view === 'jobs';
const stairs = (p: P) => p.view === 'stairs';
type State = S & { runs: () => Run[] };
const demo = (s: S) => void (s.demo = true);

export default defineScene<P, State>({
  id: '9-6-work-and-power',
  height: H,
  views: ['crate', 'jobs', 'stairs'],
  defaults: { view: 'crate', force: 30, distance: 6, job: 'wall', push: 300, load: 15, far: 6, mass: 50, height: 4, ta: 12, tb: 6 } as P,
  controls: [
    { type: 'range', key: 'force', min: 0, max: 100, step: 5, unit: 'N', when: crate },
    { type: 'range', key: 'distance', min: 1, max: 10, step: 0.5, unit: 'm', when: crate },
    { type: 'choice', key: 'job', options: ['wall', 'carry', 'lift'], when: jobs },
    { type: 'range', key: 'push', min: 50, max: 500, step: 50, unit: 'N', when: (p) => jobs(p) && p.job === 'wall' },
    { type: 'range', key: 'load', min: 5, max: 30, step: 1, unit: 'kg', when: (p) => jobs(p) && p.job !== 'wall' },
    { type: 'range', key: 'far', min: 0, max: 10, step: 1, unit: 'm', when: (p) => jobs(p) && p.job !== 'wall' },
    { type: 'range', key: 'mass', min: 20, max: 80, step: 5, unit: 'kg', when: stairs },
    { type: 'range', key: 'height', min: 2, max: 6, step: 0.5, unit: 'm', when: stairs },
    { type: 'range', key: 'ta', min: 4, max: 20, step: 1, unit: 's', when: stairs },
    { type: 'range', key: 'tb', min: 4, max: 20, step: 1, unit: 's', when: stairs },
    { type: 'button', key: 'again' },
  ],
  init: (_p, mem) => ({ ...init(), runs: () => mem.runs ?? [] }),
  step,
  actions: { again: (s) => void Object.assign(s, init()) },
  draw: (g, s, p, v) => draw(g, s, p, v, s.runs()),
  readouts(s, p, t) {
    if (stairs(p)) return climbs(s, p).map((c, i) => ({ label: t(i ? 'r.b' : 'r.a'), value: asked(p, i) ? '?' : c.watts, unit: 'W', digits: 0, color: i ? C.orange : C.blue }));
    const q = job(s, p);
    const [f, d, w] = crate(p) ? [p.force, s.crate.x, crateWork(s, p)] : [q.force, q.moved, q.joules];
    return [
      { label: t('force'), value: f, unit: 'N', digits: 0, color: C.force },
      { label: t('moved'), value: d, unit: 'm', color: C.velocity },
      { label: t('work'), value: w, unit: 'J', digits: 0, color: C.purple },
    ];
  },
  formulas(s, p) {
    if (crate(p)) return [`W = F × s = ${p.force} × ${fmt(s.crate.x, 1)} = ${fmt(crateWork(s, p), 0)} J`];
    if (jobs(p)) {
      const q = job(s, p);
      return [p.job === 'carry' && p.far ? `F ⊥ s  →  W = 0 J` : `W = F × s = ${fmt(q.force, 0)} × ${fmt(q.moved, 1)} = ${fmt(q.joules, 0)} J`];
    }
    const [a, b] = climbs(s, p);
    const watts = (i: number, w: number) => (asked(p, i) ? '?' : fmt(w, 0));
    return [`W = mgh = ${p.mass} × 9.8 × ${fmt(p.height, 1)} = ${fmt(a.joules, 0)} J`, `P_A = W/t = ${fmt(a.joules, 0)}/${p.ta} = ${watts(0, a.watts)} W`, `P_B = W/t = ${fmt(b.joules, 0)}/${p.tb} = ${watts(1, b.watts)} W`];
  },
  describe(s, p, t) {
    if (crate(p)) return t(s.crate.x === 0 && s.t > 0.4 ? 'say.stuck' : 'say.crate', { f: p.force, d: fmt(s.crate.x, 1), w: fmt(crateWork(s, p), 0) });
    if (jobs(p)) {
      const q = job(s, p);
      return `${t(`c.job.${p.job}`)}. ${t('say.job', { f: fmt(q.force, 0), d: fmt(q.moved, 1), w: fmt(q.joules, 0) })}`;
    }
    const [a, b] = climbs(s, p);
    return t('say.stairs', { w: fmt(a.joules, 0), pa: asked(p, 0) ? '?' : fmt(a.watts, 0), pb: asked(p, 1) ? '?' : fmt(b.watts, 0), ta: p.ta, tb: p.tb });
  },
  presets: {
    push: { setup: demo, play: true },
    strong: { params: { force: 100, distance: 1.5 }, setup: demo, play: true },
    gentle: { params: { force: 25, distance: 6 }, setup: demo, play: true },
    stand: { params: { view: 'jobs', job: 'carry', load: 30, far: 0 }, setup: demo, play: true },
    wall: { params: { view: 'jobs', job: 'wall' }, setup: demo, play: true },
    carry: { params: { view: 'jobs', job: 'carry' }, setup: demo, play: true },
    lift: { params: { view: 'jobs', job: 'lift' }, setup: demo, play: true },
    stairs: { params: { view: 'stairs' }, setup: demo, play: true },
  },
  challenges: {
    'two-hundred': (s, p) => crate(p) && s.done && twoWays(s.runs()),
    'ninety-eight': (s, p) => stairs(p) && p.mass === 20 && p.height === 5 && ((p.ta === 10 && s.t >= 10) || (p.tb === 10 && s.t >= 10)),
  },
});
