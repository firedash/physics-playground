import { jetSpeed, KMH } from '../../engines/fluids-heat/pressure';
import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { area, EDGE, halfForce, heatGround, hold, HOLES, init, lift, lowBy, press, step, STORM, weather, type P, type S } from './model';
import { cm, CX, draw, H, MAP } from './view';

const is = (view: string) => (p: P) => p.view === view;

export default defineScene<P, S>({
  id: '8-5-pressure-lab',
  height: H,
  views: ['brick', 'bottle', 'wind', 'roof'],
  defaults: { view: 'brick', face: 'wide', force: 40, level: 30, tap: true, cup: 20, scale: 'breeze', warm: 12, drop: 45, wind: 30, bags: 0, hooks: false, arrows: true } as P,
  controls: [
    { type: 'choice', key: 'face', options: ['wide', 'side', 'end'], when: is('brick') },
    { type: 'range', key: 'force', min: 20, max: 80, step: 5, unit: 'N', when: is('brick') },
    { type: 'range', key: 'level', min: 10, max: 30, step: 1, unit: 'cm', when: is('bottle') },
    { type: 'range', key: 'cup', min: 10, max: 80, step: 1, unit: 'cm', when: is('bottle') },
    { type: 'switch', key: 'tap', when: is('bottle') },
    { type: 'choice', key: 'scale', options: ['breeze', 'cyclone'], when: is('wind') },
    { type: 'range', key: 'warm', min: 0, max: 20, step: 1, unit: '°C', when: (p) => p.view === 'wind' && p.scale === 'breeze' },
    { type: 'range', key: 'drop', min: 10, max: 70, step: 5, unit: 'hPa', when: (p) => p.view === 'wind' && p.scale === 'cyclone' },
    { type: 'range', key: 'wind', min: 0, max: 200, step: 5, unit: 'km/h', always: true, when: is('roof') },
    { type: 'range', key: 'bags', min: 0, max: 8, step: 1, always: true, when: is('roof') },
    { type: 'switch', key: 'hooks', when: is('roof') },
    { type: 'switch', key: 'arrows', overlay: true, when: (p) => p.view !== 'wind' },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'warm') heatGround(s, p);
    else if (key === 'tap') s.level = Math.max(s.level, p.tap ? 0 : p.level);
    else if (['wind', 'bags', 'hooks'].includes(key)) {
      s.held = 0;
      return !s.roof.off;
    } else return ['level', 'cup', 'drop', 'arrows'].includes(key);
    return true;
  },
  draw,
  handles(s, p, api, t) {
    if (p.view === 'bottle') return [{ id: 'cup', x: CX(p.cup), y: 296, label: t('c.cup'), value: `${fmt(p.cup, 0)} cm`, r: 20, bare: true, step: 3.05, drag: (x) => api.set('cup', clamp(Math.round(cm(x)), 10, 80)) }];
    if (p.view !== 'wind' || p.scale !== 'cyclone') return [];
    const { wind } = weather(Math.hypot(s.meter.x, s.meter.y), p);
    return [{
      id: 'meter', x: MAP.x + s.meter.x * MAP.k, y: MAP.y - s.meter.y * MAP.k, label: t('h.meter'), value: `${fmt(wind, 0)} km/h`, step: 8,
      drag: (x, y) => {
        const mx = (clamp(x, 12, 348) - MAP.x) / MAP.k;
        const my = (MAP.y - clamp(y, 12, 264)) / MAP.k;
        const far = Math.max(1, Math.hypot(mx, my) / (EDGE * 1.3));
        s.meter = { x: mx / far, y: my / far };
      },
    }];
  },
  readouts(s, p, t) {
    if (p.view === 'brick') return [{ label: t('pressure'), value: press(p.face, p.force), unit: 'Pa', digits: 0, color: C.purple }, { label: t('r.dent'), value: s.depth, unit: 'cm' }];
    if (p.view === 'bottle') return HOLES.map((h, i) => ({ label: t(`r.hole${i}`), value: jetSpeed((s.level - h) / 100), unit: 'm/s' }));
    if (p.view === 'roof') return [{ label: t('lift'), value: lift(p) / 1000, unit: 'kN' }, { label: t('hold'), value: hold(p) / 1000, unit: 'kN' }];
    return [];
  },
  formulas(s, p) {
    if (p.view === 'brick') return [`P = F ÷ A = ${p.force} N ÷ ${fmt(area(p.face) / 1e4, 3)} m² = ${fmt(press(p.face, p.force), 0)} Pa`];
    if (p.view === 'bottle') {
      const h = Math.max(0, s.level - HOLES[2]) / 100;
      return [`v = √(2gh) = √(2 × 9.8 × ${fmt(h, 2)}) = ${fmt(jetSpeed(h), 1)} m/s`];
    }
    return [];
  },
  describe(s, p, t) {
    if (p.view === 'bottle') return t(s.caught > 0 ? 'say.caught' : 'say.bottle', { n: fmt(s.level, 0) });
    if (p.view === 'roof') return t(s.roof.off ? 'say.gone' : lift(p) > hold(p) ? 'say.lifting' : 'say.roof', { v: p.wind, a: fmt(lift(p) / 1000, 1), b: fmt(hold(p) / 1000, 1) });
    if (p.view === 'brick') return t('say.brick', { face: t(`c.face.${p.face}`), f: p.force, d: fmt(s.depth, 1) });
    if (p.scale === 'breeze') return t(lowBy(s) > 0.15 ? 'say.breeze' : 'say.still', { d: fmt(lowBy(s), 1) });
    const w = weather(Math.hypot(s.meter.x, s.meter.y), p);
    return t('say.storm', { v: fmt(w.wind, 0), h: fmt(w.hpa, 0) });
  },
  presets: {
    flat: { params: { force: 40 }, run: 1.5 },
    end: { params: { face: 'end', force: 40 }, setup: (s) => void (s.before = { face: 'wide', force: 40 }), run: 1.5 },
    jets: { params: { view: 'bottle' }, play: true },
    breeze: { params: { view: 'wind', warm: 18 }, run: 5, play: true },
    cyclone: { params: { view: 'wind', scale: 'cyclone', drop: 60 }, run: 3, play: true },
    roof: { params: { view: 'roof', wind: 60 }, run: 1 },
    'roof-off': { params: { view: 'roof', wind: 110 }, play: true },
  },
  challenges: {
    'same-dent': (_s, p, mem) => p.view === 'brick' && halfForce(mem.runs),
    'jet-cup': (s, p) => p.view === 'bottle' && s.caught > 1,
    'hold-roof': (s, p, mem) => p.view === 'roof' && !!mem.lost && p.wind >= STORM && !s.roof.off && s.held > 3 && p.bags > 0 !== p.hooks,
  },
});
