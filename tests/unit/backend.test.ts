import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { conceptsBlock } from '../../scripts/concepts-table';

const source = readFileSync('backend/apps-script/Code.gs', 'utf8');

/** Runs Code.gs against a stand-in for the Google services it uses. */
function script(key = 'secret') {
  const tabs: Record<string, { cells: any[][]; formula?: string }> = {};
  const sheet = (name: string) => {
    const t = (tabs[name] ??= { cells: [] });
    return {
      appendRow: (r: any[]) => t.cells.push(r),
      getLastRow: () => t.cells.length,
      getLastColumn: () => t.cells[0]?.length ?? 0,
      setFrozenRows() {},
      clear: () => (t.cells = []),
      getRange: (..._a: any[]) => ({ getValues: () => [t.cells[0]], setValues: (v: any[][]) => (t.cells = v), setFormula: (f: string) => (t.formula = f) }),
    };
  };
  const book = { getSheetByName: (n: string) => (n in tabs ? sheet(n) : null), insertSheet: sheet };
  const google = {
    SpreadsheetApp: { getActiveSpreadsheet: () => book },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s: string) => ({ setMimeType: () => JSON.parse(s) }) },
  };
  const make = new Function(...Object.keys(google), `${source.replace("WRITE_KEY = 'change-me'", `WRITE_KEY = ${JSON.stringify(key)}`)}; return { doPost, doGet, setup, LAB_SUMMARY, clean, CONCEPTS };`);
  const api = make(...Object.values(google));
  return { ...api, tabs, post: (body: unknown) => api.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }) };
}
const row = (over = {}) => ({
  response_id: Math.random().toString(16).slice(2, 12).padEnd(8, '0'),
  concept_id: '9-5-energy-park',
  concept_version: 1,
  class_code: '9B',
  session_id: 'abcd1234',
  predict_before: 'energy-used-up',
  predict_after: 'correct',
  transfer_answer: '196 J',
  transfer_correct: true,
  confidence: 2,
  learned: 'It cannot go higher than it started.',
  confused: '',
  seconds_active: 400,
  controls_used: 'height:6,mass:2',
  presets_used: 1,
  resets: 0,
  challenges_done: '2 of 4: just-over, ten-club',
  device: 'phone',
  lang: 'en',
  ...over,
});
const send = (rows: unknown[], over = {}) => ({ key: 'secret', schema: 1, rows, ...over });

describe('Apps Script backend', () => {
  it('stores 20 tickets', () => {
    const s = script();
    s.setup();
    expect(s.post(send(Array.from({ length: 20 }, () => row())))).toEqual({ ok: true, saved: 20 });
    expect(s.tabs.responses.cells).toHaveLength(21);
    expect(s.tabs.responses.cells[1][1]).toBeInstanceOf(Date);
  });

  it('refuses a wrong key, schema or shape and stores nothing', () => {
    const s = script();
    s.setup();
    for (const bad of [send([row()], { key: 'x' }), send([row()], { schema: 2 }), 'not json', send([]), send([null, 5, {}, row({ concept_id: '=HACK()' })]), send([row({ learned: 'x'.repeat(70000) })])]) {
      expect(s.post(bad)).toEqual({ ok: false });
    }
    expect(s.tabs.responses.cells).toHaveLength(1);
  });

  it('refuses everything until the key has been changed', () => {
    const s = script('change-me');
    expect(() => s.setup()).toThrow(/WRITE_KEY/);
    expect(s.post(send([row()], { key: 'change-me' }))).toEqual({ ok: false });
  });

  it('keeps at most 20 rows, known columns and 280 characters, and never a formula', () => {
    const s = script();
    s.setup();
    s.post(send(Array.from({ length: 30 }, () => row({ name: 'Asha', learned: `=IMPORTXML("x")${'y'.repeat(400)}` }))));
    expect(s.tabs.responses.cells).toHaveLength(21);
    const cells = s.tabs.responses.cells[1];
    expect(cells).toHaveLength(20);
    expect(cells).not.toContain('Asha');
    const learned = cells[s.tabs.responses.cells[0].indexOf('learned')];
    expect(learned.startsWith("'=")).toBe(true);
    expect(learned).toHaveLength(281);
    for (const t of ['=1', '+1', '-1', '@x', ' =1', '\t=1', "'=1", '2 of 4', '9E5']) expect(s.clean(t)).toBe(`'${t}`);
    expect(s.clean('plain')).toBe('plain');
    expect(s.clean({ a: 1 })).toBe('');
  });

  it('never returns stored data', () => {
    const s = script();
    s.setup();
    s.post(send([row()]));
    expect(JSON.stringify(s.doGet())).not.toMatch(/9B|abcd1234/);
  });

  it('sums up each concept and drops repeats', () => {
    const s = script();
    s.setup();
    const twice = row({ response_id: 'aaaa1111' });
    s.post(send([
      twice, twice,
      row({ seconds_active: 100, confidence: 3, controls_used: 'height:1' }),
      row({ predict_before: 'correct', predict_after: 'mass-sets-speed', transfer_correct: false, transfer_answer: '20 J', seconds_active: 50, confidence: '', controls_used: '', challenges_done: '0 of 4' }),
      row({ concept_version: 2 }),
    ]));
    const plain = s.tabs.responses.cells.map((r: any[]) => r.map((c) => (typeof c === 'string' ? c.replace(/^'/, '') : c)));
    const out = s.LAB_SUMMARY(plain, [['9-5-energy-park', 'Energy park', 9, 1, 'height, mass, friction', 'just-over, heavier']]);
    expect(out).toHaveLength(3);
    expect(out[1][2]).toBe(2);
    expect(out[2]).toEqual(['9-5-energy-park', 'Energy park', 1, 3, '33%', '67%', 33, 'mass-sets-speed 33%', '67%', 2.5, 100, 'height 67%, mass 33%, friction 0%', 'just-over 67%, heavier 0%']);
    expect(out[0]).toHaveLength(out[1].length);
  });

  it('lists every scene: run `npm run concepts` if this fails', () => {
    expect(source).toContain(conceptsBlock());
  });
});
