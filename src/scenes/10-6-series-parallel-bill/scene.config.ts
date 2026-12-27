import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { BEFORE, count, DEFAULTS, home, init, isOut, RATE, rated, relay, step, volts, type P, type S } from './model';
import { draw, H, places } from './view';

const WATTS = ['40', '60', '100'];
const is = (view: string) => (p: P) => p.view === view;
const wired = (p: P) => p.view !== 'bill';
const three = (p: P) => p.n === '3';
const pair = (a: number, b: number, x: number, y: number) => (a === x && b === y) || (a === y && b === x);
const none = (p: P) => !p.out1 && !p.out2 && !p.out3;

export default defineScene<P, S>({
  id: '10-6-series-parallel-bill',
  height: H,
  views: ['bulbs', 'resistors', 'bill'],
  defaults: DEFAULTS,
  controls: [
    { type: 'choice', key: 'join', options: ['series', 'parallel', 'mixed'], when: wired },
    { type: 'choice', key: 'n', options: ['2', '3'], when: wired },
    { type: 'choice', key: 'w1', options: WATTS, when: is('bulbs') },
    { type: 'choice', key: 'w2', options: WATTS, when: is('bulbs') },
    { type: 'choice', key: 'w3', options: WATTS, when: (p) => p.view === 'bulbs' && three(p) },
    { type: 'range', key: 'r1', min: 2, max: 12, step: 1, unit: 'Ω', when: is('resistors') },
    { type: 'range', key: 'r2', min: 2, max: 12, step: 1, unit: 'Ω', when: is('resistors') },
    { type: 'range', key: 'r3', min: 2, max: 12, step: 1, unit: 'Ω', when: (p) => p.view === 'resistors' && three(p) },
    { type: 'range', key: 'acH', min: 0, max: 12, step: 0.5, unit: 'h', when: is('bill') },
    { type: 'range', key: 'geyserH', min: 0, max: 3, step: 0.25, unit: 'h', when: is('bill') },
    { type: 'range', key: 'fanH', min: 0, max: 24, step: 1, unit: 'h', when: is('bill') },
    { type: 'range', key: 'lampH', min: 0, max: 12, step: 0.5, unit: 'h', when: is('bill') },
    { type: 'choice', key: 'lamp', options: ['filament', 'led'], when: is('bill') },
  ],
  init,
  step,
  change(s, p, key) {
    s.edits++;
    // A mixed group needs three parts.
    if (key === 'join' && p.join === 'mixed') p.n = '3';
    if (key === 'n' && p.n === '2' && p.join === 'mixed') p.join = 'series';
    if (key === 'join' || key === 'n' || key === 'view') p.out1 = p.out2 = p.out3 = false;
    if (key === 'view') return false;
    relay(s, p);
    return true;
  },
  draw,
  handles(s, p, api, t) {
    if (p.view === 'bill') return [];
    return places(p).map(([x, y], k) => ({
      id: `part${k + 1}`,
      x,
      y,
      r: 24,
      label: t(`h.${p.view}`, { n: k + 1 }),
      value: isOut(p, k) ? t(`out.${p.view}`) : `${fmt(s.parts[k].P, 1)} W`,
      tap: () => api.set(`out${k + 1}` as 'out1', !isOut(p, k)),
    }));
  },
  readouts(s, p, t) {
    if (p.view === 'bill') {
      const h = home(p);
      return [
        { label: t('r.bill'), value: `₹${fmt(h.bill, 0)}`, always: true, color: C.green },
        { label: t('r.units'), value: h.units, unit: 'kWh', digits: 0, always: true },
        { label: t('r.amps'), value: h.amps, unit: 'A' },
      ];
    }
    return [
      { label: t('r.total'), value: s.total, unit: 'A', digits: 2, color: C.current },
      { label: t('r.req'), value: s.req, unit: 'Ω', digits: p.view === 'bulbs' ? 0 : 2, color: C.metalDark },
      ...(p.view === 'resistors' ? [{ label: t('r.time'), value: s.t, unit: 's', digits: 0 }] : [{ label: t('r.power'), value: s.total * volts(p), unit: 'W', digits: 0 }]),
    ];
  },
  formulas(s, p) {
    if (p.view === 'bill') {
      const h = home(p);
      const ac = h.list[0];
      return [`1.5 kW × ${fmt(ac.hours, 1)} h × 30 = ${fmt(ac.units, 0)} kWh`, `${fmt(h.units, 0)} kWh × ₹${RATE} = ₹${fmt(h.bill, 0)}`];
    }
    const q = s.parts;
    const d = p.view === 'bulbs' ? 0 : 2;
    const di = p.view === 'bulbs' ? 3 : 2;
    const names = (x: string) => q.map((_, k) => `${x}_${k + 1}`);
    const out: string[] = [];
    if (none(p)) {
      if (p.join === 'series') out.push(`R = ${names('R').join(' + ')} = ${fmt(s.req, d)} Ω`, `V = ${names('V').join(' + ')} = ${q.map((x) => fmt(x.V, 1)).join(' + ')} = ${volts(p)} V`);
      else if (p.join === 'parallel') out.push(`1/R = ${names('1/R').join(' + ')}, R = ${fmt(s.req, d)} Ω`, `I = ${names('I').join(' + ')} = ${q.map((x) => fmt(x.I, di)).join(' + ')} = ${fmt(s.total, di)} A`);
      else out.push(`R = R_1 + R_2R_3/(R_2 + R_3) = ${fmt(s.req, d)} Ω`, `I_1 = I_2 + I_3 = ${fmt(q[1].I, di)} + ${fmt(q[2].I, di)} = ${fmt(s.total, di)} A`);
    }
    const one = q[0];
    out.push(p.view === 'bulbs' ? `P_1 = V_1I_1 = ${fmt(one.V, 1)} × ${fmt(one.I, 3)} = ${fmt(one.P, 1)} W` : `H_1 = I_1²R_1t = ${fmt(one.I, 2)}² × ${one.R} × ${fmt(s.t, 0)} = ${fmt(one.P * Math.round(s.t), 0)} J`);
    return out;
  },
  describe(s, p, t) {
    if (p.view === 'bill') {
      const h = home(p);
      const cut = Math.round((1 - h.bill / BEFORE) * 100);
      const words = t('say.bill', { units: fmt(h.units, 0), bill: fmt(h.bill, 0) });
      return cut === 0 ? words : `${words} ${t(cut > 0 ? 'say.less' : 'say.more', { n: Math.abs(cut) })}`;
    }
    const each = s.parts.map((x, k) => (isOut(p, k) ? t('say.out', { n: k + 1 }) : t('say.part', { n: k + 1, V: fmt(x.V, 1), I: fmt(x.I, 2), P: fmt(x.P, 1) }))).join(' ');
    return `${t(`say.${p.join}`, { I: fmt(s.total, 2) })} ${each}`;
  },
  presets: {
    'series-three': { play: true },
    'series-fused': { params: { out2: true }, play: true },
    'parallel-three': { params: { join: 'parallel' }, play: true },
    'parallel-fused': { params: { join: 'parallel', out2: true }, play: true },
    'sixty-hundred': { params: { join: 'parallel', n: '2', w2: '100' }, play: true },
    heat: { params: { view: 'resistors', n: '2', r1: 4, r2: 12 }, run: 10, play: true },
    bill: { params: { view: 'bill' }, play: true },
    led: { params: { view: 'bill', lamp: 'led' }, play: true },
  },
  challenges: {
    'two-stay': (s, p) => s.edits > 0 && p.view === 'bulbs' && three(p) && [0, 1, 2].filter((k) => isOut(p, k)).length === 1 && s.parts.filter((x) => x.P > 5).length === 2,
    'two-ohm': (s, p) => s.edits > 0 && p.view === 'resistors' && count(p) === 2 && pair(p.r1, p.r2, 3, 6) && Math.abs(s.req - 2) < 0.01,
    'sixty-hundred': (s, p) => s.edits > 0 && p.view === 'bulbs' && count(p) === 2 && p.join === 'series' && none(p) && pair(rated(p, 0), rated(p, 1), 60, 100),
    'cut-bill': (s, p) => s.edits > 0 && p.view === 'bill' && p.acH >= 4 && home(p).bill <= 0.8 * BEFORE,
  },
});
