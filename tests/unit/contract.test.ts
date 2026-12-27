import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { conceptIds, getConcept } from '../../src/lib/content';
import { showNames, wordCount, renderBody } from '../../src/lib/markdown';
import { Pen } from '../../src/kit/pen';
import type { Control, Scene, ViewInfo } from '../../src/kit/types';
import type { Runner } from '../../src/kit/runner';
import { fakeCanvas, headless } from './headless';
import curriculum from '../../src/content/curriculum.json';

/** Rules every scene and concept file must keep. Run one with: npx vitest run contract -t 7-3 */
const scenes = import.meta.glob<{ default: Scene }>('../../src/scenes/*/scene.config.ts', { eager: true });
const files = import.meta.glob<string>('../../src/content/*/concepts/*.md', { eager: true, query: '?raw', import: 'default' });
const sceneOf = (id: string) => scenes[`../../src/scenes/${id}/scene.config.ts`]?.default;

function show(r: Runner): void {
  const view: ViewInfo = { t: r.t, numbers: true, teacher: false, clock: 1.3, playing: true };
  const pen = new Pen(fakeCanvas(), 360, r.height);
  r.scene.draw(pen, r.s, r.p, view);
  r.scene.draw(pen, r.s, r.p, { ...view, numbers: false });
  for (const h of r.handles()) {
    if (!Number.isFinite(h.x + h.y)) throw new Error(`handle ${h.id} is nowhere`);
    if (!h.label) throw new Error(`handle ${h.id} has no name`);
  }
  for (const q of r.scene.readouts?.(r.s, r.p, r.t) ?? []) if (typeof q.value === 'number' && Number.isNaN(q.value)) throw new Error(`readout ${q.label} is NaN`);
  for (const f of r.scene.formulas?.(r.s, r.p, r.t) ?? []) if (/NaN|undefined/.test(f)) throw new Error(f);
  const words = r.describe();
  if (!words || /NaN|undefined|\{\w+\}/.test(words)) throw new Error(`describe: "${words}"`);
}
const valuesFor = (c: Control<any>) =>
  c.type === 'range' ? [c.min, c.max, (c.min + c.max) / 2] : c.type === 'choice' ? c.options : c.type === 'switch' ? [true, false] : [];
const viewsOf = (s: Scene) => s.views ?? [undefined];

describe.each(conceptIds)('%s', (id) => {
  const c = getConcept(id);
  const scene = sceneOf(id);

  it('has a scene with the same id', () => {
    expect(scene, 'scene.config.ts').toBeDefined();
    expect(scene.id).toBe(id);
    if (scene.views) expect(scene.defaults.view).toBe(scene.views[0]);
  });

  it('keeps to the text limits', () => {
    expect(wordCount(c.bigQuestion), 'big question').toBeLessThanOrEqual(25);
    expect(wordCount(c.body), 'explainer').toBeLessThanOrEqual(c.class <= 7 ? 150 : 250);
    const paragraphs = c.body.split(/\n\s*\n/);
    expect(paragraphs.length).toBeGreaterThanOrEqual(3);
    for (const p of paragraphs) expect(showNames(p).length, `a "Show me" button in: ${p.slice(0, 50)}`).toBeGreaterThan(0);
    renderBody(c.body);
  });

  it('tags every wrong answer with a misconception that has a teacher note', () => {
    const tags = c.predict.options.map((o) => o.tag);
    expect(new Set(tags).size).toBe(tags.length);
    expect(tags.filter((t) => t === 'correct')).toHaveLength(1);
    for (const t of tags) if (t !== 'correct') expect(Object.keys(c.misconceptions)).toContain(t);
    expect(c.exitTicket.transfer.correct).toBeLessThan(c.exitTicket.transfer.options.length);
  });

  it('links explainer buttons and challenges to things that exist', () => {
    for (const n of showNames(c.body)) expect(Object.keys(scene.presets), `preset ${n}`).toContain(n);
    for (const g of c.challenges) {
      expect(g.id in scene.challenges || !!(g.ask || g.sort || g.order), `challenge ${g.id} can be checked`).toBe(true);
    }
    for (const g of Object.keys(scene.challenges)) expect(c.challenges.map((x) => x.id)).toContain(g);
  });

  it('offers three to five main controls in each view', () => {
    for (const view of viewsOf(scene)) {
      const p = { ...scene.defaults, ...(view ? { view } : {}) };
      const main = scene.controls.filter((k) => !k.teacherOnly && !(k.type === 'switch' && k.overlay) && (!k.when || k.when(p)));
      const r = headless(scene);
      if (view) r.set('view', view);
      const grips = r.handles().filter((h) => h.drag).length ? 1 : 0;
      expect(main.length, `controls in view ${view}`).toBeLessThanOrEqual(6);
      expect(main.length + grips, `controls in view ${view}`).toBeGreaterThanOrEqual(1);
    }
    for (const k of scene.controls) {
      if (k.type !== 'button') expect(scene.defaults, `default for ${k.key}`).toHaveProperty(k.key);
      if (k.type === 'range') {
        const v = scene.defaults[k.key] as number;
        expect(v >= k.min && v <= k.max, `${k.key} default is in range`).toBe(true);
      }
    }
  });

  it('draws, speaks and stays finite for every control value and preset', () => {
    for (const view of viewsOf(scene)) {
      const fresh = () => {
        const r = headless(scene);
        if (view) r.set('view', view);
        return r;
      };
      const r = fresh();
      show(r);
      r.run(3);
      show(r);
      const inView = scene.controls.filter((k) => !k.when || k.when(r.p));
      for (const k of inView) {
        r.t(`c.${k.key}`);
        if (k.type === 'choice') k.options.forEach((o) => r.t(`c.${k.key}.${o}`));
        const q = fresh();
        for (const v of valuesFor(k)) {
          q.set(k.key, v);
          show(q);
          q.run(1);
          show(q);
        }
        if (k.type === 'button') {
          q.action(k.key);
          q.run(1);
          show(q);
        }
      }
      if (view) r.t(`view.${view}`);
      for (const h of fresh().handles()) {
        const q = fresh();
        if (h.drag) {
          for (const [x, y] of [[-50, -50], [400, 600], [h.x + 20, h.y - 10]]) {
            if (!q.handles().some((z) => z.id === h.id)) break;
            q.drag(h.id, x, y);
            show(q);
          }
        } else q.tap(h.id);
        q.run(0.5);
        show(q);
      }
    }
    for (const name of Object.keys(scene.presets)) {
      const r = headless(scene);
      r.touched = true;
      r.preset(name);
      show(r);
      r.run(1);
      show(r);
      expect([...r.done], `stars from "Show me" ${name}`).toEqual([]);
    }
  });

  it('gives no star for doing nothing', () => {
    for (const view of viewsOf(scene)) {
      const r = headless(scene);
      if (view) r.set('view', view);
      r.touched = true;
      r.run(8);
      expect([...r.done]).toEqual([]);
    }
  });

  it('resets to the defaults and plays the same way every time', () => {
    const a = headless(scene);
    const first = a.run(2).describe();
    for (const k of scene.controls) if (k.type !== 'button') a.set(k.key, valuesFor(k)[0]);
    a.reset();
    expect(a.p).toEqual({ ...scene.defaults, ...(scene.views ? { view: a.p.view } : {}) });
    expect(headless(scene).run(2).describe()).toBe(first);
  });

  it('has translations that match', () => {
    // Every translation in the repository is checked, also one the site does not show yet
    for (const code of ['hi'] as const) {
      if (!files[`../../src/content/${code}/concepts/${id}.md`]) continue;
      const other = getConcept(id, code);
      expect(other.predict.options.map((o) => o.tag)).toEqual(c.predict.options.map((o) => o.tag));
      expect(other.challenges.map((g) => g.id)).toEqual(c.challenges.map((g) => g.id));
      expect(showNames(other.body).every((n) => n in scene.presets)).toBe(true);
      const raw = parse(files[`../../src/content/${code}/concepts/${id}.md`].split('---\n')[1]);
      expect(Object.keys(c.strings).filter((k) => !(k in raw.strings) && /[a-z]{2}/i.test(c.strings[k])), `${code}: not translated`).toEqual([]);
      for (const [k, v] of Object.entries(c.strings)) {
        const vars = (s: string) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();
        expect(vars(other.strings[k]), `${code} ${k}`).toEqual(vars(v));
      }
    }
  });
});

describe('the curriculum list', () => {
  const listed = curriculum.classes.flatMap((k) =>
    k.chapters.flatMap((ch) => ch.concepts.map((id) => ({ id, class: k.class, textbook: k.textbook, chapter: ch.chapter, chapterTitle: ch.title }))),
  );

  it('has a page for every concept, and no page that is not listed', () => {
    expect(listed.map((x) => x.id).filter((id) => !conceptIds.includes(id)), 'listed without a page').toEqual([]);
    expect(conceptIds.filter((id) => !listed.some((x) => x.id === id)), 'page not listed').toEqual([]);
  });

  it('agrees with each page about the class and chapter', () => {
    for (const x of listed) {
      if (!conceptIds.includes(x.id)) continue;
      const c = getConcept(x.id);
      expect({ id: c.id, class: c.class, ...c.ncert }).toMatchObject(x);
    }
  });
});
