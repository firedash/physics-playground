/**
 * Physics Intuition Lab: receives exit tickets and keeps them in this Google Sheet.
 *
 * Setting up (the site's teacher guide has the full steps):
 *   1. Open the Sheet, then Extensions > Apps Script. Replace everything there with this file.
 *   2. Change WRITE_KEY below. Use the same value in site.config.ts.
 *   3. Choose `setup` in the toolbar and press Run. It makes the three tabs.
 *   4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *
 * The web address and the key are visible in the site's code, so every row is
 * treated as untrusted. The script only ever adds rows. It never returns stored data.
 */
const WRITE_KEY = 'change-me';
const MAX_TEXT = 280;
const MAX_ROWS = 20;
const MAX_BODY = 60000;

const COLUMNS = [
  'response_id', 'received_at', 'concept_id', 'concept_version', 'class_code', 'session_id',
  'predict_before', 'predict_after', 'transfer_answer', 'transfer_correct', 'confidence',
  'learned', 'confused', 'seconds_active', 'controls_used', 'presets_used', 'resets',
  'challenges_done', 'device', 'lang',
];

function doPost(e) {
  try {
    const raw = e.postData.contents;
    if (raw.length > MAX_BODY) return reply({ ok: false });
    const body = JSON.parse(raw);
    if (WRITE_KEY === 'change-me' || body.key !== WRITE_KEY || body.schema !== 1) return reply({ ok: false });
    const rows = (Array.isArray(body.rows) ? body.rows : []).slice(0, MAX_ROWS).filter(valid);
    if (!rows.length) return reply({ ok: false });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('responses');
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      rows.forEach(function (row) {
        sheet.appendRow(headers.map(function (h) {
          if (h === 'received_at') return new Date();
          return COLUMNS.indexOf(h) < 0 ? '' : clean(row[h]);
        }));
      });
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true, saved: rows.length });
  } catch (err) {
    return reply({ ok: false });
  }
}

/** Opening the address in a browser shows that it works, and nothing else. */
function doGet() {
  return reply({ ok: true, about: 'Physics Intuition Lab exit tickets. This address only accepts new rows.' });
}

function valid(row) {
  return !!row && typeof row === 'object' &&
    typeof row.response_id === 'string' && /^[a-z0-9]{4,40}$/i.test(row.response_id) &&
    typeof row.concept_id === 'string' && /^[a-z0-9-]{3,60}$/.test(row.concept_id);
}

function clean(v) {
  if (v === undefined || v === null || typeof v === 'object') return '';
  if (typeof v === 'number') return isFinite(v) ? v : '';
  if (typeof v === 'boolean') return v;
  const s = String(v).slice(0, MAX_TEXT);
  // A leading apostrophe makes Sheets keep the cell as text: never a formula, a date or a number.
  return /^[\s=+\-@'\d]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once, and again after pasting a newer version of this file. Never touches saved responses. */
function setup() {
  if (WRITE_KEY === 'change-me') throw new Error('First change WRITE_KEY at the top of this file.');
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const tab = function (name) { return book.getSheetByName(name) || book.insertSheet(name); };

  const responses = tab('responses');
  if (responses.getLastRow() === 0) responses.appendRow(COLUMNS);
  responses.setFrozenRows(1);

  const concepts = tab('concepts');
  concepts.clear();
  const table = [['concept_id', 'title', 'class', 'version', 'controls', 'challenges']].concat(CONCEPTS);
  concepts.getRange(1, 1, table.length, table[0].length).setValues(table);
  concepts.setFrozenRows(1);

  const summary = tab('summary');
  summary.clear();
  summary.getRange('A1').setFormula('=LAB_SUMMARY(responses!A1:T, concepts!A2:F)');
  summary.setFrozenRows(1);
}

/**
 * One line per concept (and per version, once a scene has been tuned).
 * Recalculates by itself whenever a row arrives.
 * @customfunction
 */
function LAB_SUMMARY(responses, concepts) {
  const head = ['Concept', 'Title', 'Version', 'Responses', 'Correct before', 'Correct after', 'Prediction gain (points)',
    'Stubborn misconception', 'Transfer correct', 'Confidence (1–3)', 'Active time (median s)', 'Control use', 'Challenge completion'];
  const names = responses[0];
  const seen = {};
  const groups = {};
  responses.slice(1).forEach(function (cells) {
    const r = {};
    names.forEach(function (n, i) { r[n] = cells[i]; });
    if (!r.response_id || seen[r.response_id]) return;
    seen[r.response_id] = true;
    const key = r.concept_id + '|' + r.concept_version;
    (groups[key] = groups[key] || []).push(r);
  });
  const about = {};
  concepts.forEach(function (c, i) { if (c[0]) about[c[0]] = { title: c[1], controls: list(c[4]), challenges: list(c[5]), order: i }; });

  const lines = Object.keys(groups).map(function (key) {
    const rows = groups[key];
    const id = rows[0].concept_id;
    const info = about[id] || { title: '', controls: [], challenges: [], order: 999 };
    // Before and after are compared over the same students: those who answered both times.
    const both = rows.filter(function (r) { return r.predict_before && r.predict_after; });
    const before = share(both, function (r) { return r.predict_before === 'correct'; });
    const after = share(both, function (r) { return r.predict_after === 'correct'; });
    const wrong = {};
    both.forEach(function (r) { if (r.predict_after !== 'correct') wrong[r.predict_after] = (wrong[r.predict_after] || 0) + 1; });
    const worst = Object.keys(wrong).sort(function (a, b) { return wrong[b] - wrong[a]; })[0];
    const answered = rows.filter(function (r) { return r.transfer_answer !== ''; });
    const sure = rows.map(function (r) { return Number(r.confidence); }).filter(Boolean);
    const used = rows.map(function (r) { return list(r.controls_used).map(function (x) { return x.split(':')[0]; }); });
    const won = rows.map(function (r) { return list(String(r.challenges_done).split(':')[1] || ''); });
    const tally = function (all, sets) {
      return all.map(function (x) { return x + ' ' + percent(share(sets, function (s) { return s.indexOf(x) >= 0; })); }).join(', ');
    };
    return {
      order: info.order,
      version: Number(rows[0].concept_version),
      cells: [
        id, info.title, rows[0].concept_version, rows.length, percent(before), percent(after),
        both.length ? Math.round((after - before) * 100) : '',
        worst ? worst + ' ' + percent(wrong[worst] / both.length) : '',
        percent(share(answered, function (r) { return r.transfer_correct === true || r.transfer_correct === 'TRUE'; })),
        sure.length ? Math.round((sure.reduce(function (a, b) { return a + b; }, 0) / sure.length) * 10) / 10 : '',
        median(rows.map(function (r) { return Number(r.seconds_active) || 0; })),
        tally(info.controls, used), tally(info.challenges, won),
      ],
    };
  });
  lines.sort(function (a, b) { return a.order - b.order || b.version - a.version; });
  return [head].concat(lines.map(function (l) { return l.cells; }));
}

function list(s) {
  return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
}
function share(rows, test) {
  return rows.length ? rows.filter(test).length / rows.length : NaN;
}
function percent(x) {
  return isNaN(x) ? '' : Math.round(x * 100) + '%';
}
function median(numbers) {
  const a = numbers.slice().sort(function (x, y) { return x - y; });
  const m = Math.floor(a.length / 2);
  return a.length ? (a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2) : '';
}

// Made by `npm run concepts` from the content files. Do not edit by hand.
// BEGIN CONCEPTS
const CONCEPTS = [
  ["9-5-energy-park","Energy park",9,1,"view, height, angle, length, mass, friction, gravity, shape, graph","just-over, ten-club, heavier, missing-energy"],
];
// END CONCEPTS
