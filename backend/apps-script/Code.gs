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
  ["6-1-magnet-explorer","Magnet explorer",6,1,"view, layer, cut, sprinkle, flip, putBack, arrow, filings","sort-ten, through-glass, cut-three"],
  ["6-2-find-north","Find north",6,1,"view, quarter, magnet, flip, rudder, fog","quarter-turn, to-the-island"],
  ["6-3-measure-it-right","Measure it right",6,1,"view, who, tool, thing, broken, reading, along, write","three-hands, five, broken, river"],
  ["6-4-who-is-moving","Who is moving?",6,1,"view, camera, speed, wipe, back","two-things, moving-tree, sort-six"],
  ["6-5-thermometer-lab","Thermometer lab",6,1,"view, mid, thermo, dry, cup, guess, check, temp, scale","disagree, five, body"],
  ["6-6-where-did-the-water-go","Where did the water go?",6,1,"view, sun, wind, hum, lay, plate, drink, air, again","monsoon, drops, matka"],
  ["6-7-night-sky","Night sky and solar system",6,1,"view, scale, speed, walk, next, hours, facing, dark, night, lines, pointers, trails","planet-order, far-planet, pole-star, noon-stars"],
  ["7-1-circuit-builder","Circuit builder",7,1,"view, torch, object, clear, count","repair, light-led, sort-six"],
  ["7-2-heat-on-the-move","Heat on the move",7,1,"view, burner, hot, where, flame, corner, time, sun, shade, space, colours, flow","pins, land-to-sea, cooler-cloth"],
  ["7-3-pendulum-timekeeper","Pendulum timekeeper",7,1,"view, length, bob, angle, length2, bob2, angle2, release","time-ten, in-step, two-seconds"],
  ["7-4-speed-check","Speed check",7,1,"view, who, speed, pedal, lead, va, vb, pick, pace, again, strip, meter","school, odd-trail, convert"],
  ["7-5-shadow-studio","Shadow studio",7,1,"view, stuff, who, day, hole, len, rays","double, equal, pinhole"],
  ["7-6-mirror-maze","Mirror maze",7,1,"view, level, a1, a2, a3, d, hand, card, dial","mazes, three, scope"],
  ["7-7-day-night-seasons","Day, night and seasons",7,1,"view, day, tilt, city, year, patch, speed, look, angle, lift","no-tilt, longest-day, line-up"],
  ["8-1-electromagnet-workshop","Electromagnet workshop",8,1,"view, on, turns, cells, reverse, nail","twelve-clips, three-loads, south-head"],
  ["8-2-hot-wires","Hot wires",8,1,"view, cells, material, length, thick, thick1, thick2, fuse, colours","glow-safe, two-changes"],
  ["8-3-force-playground","Force playground",8,1,"view, push, surface, letgo, updown, nl, fl, nr, fr, what, rubbed, again","steady, fifty-newtons, contact-or-not"],
  ["8-4-weight-mass-floating","Weight, mass and floating",8,1,"view, item, size, shape, marbles, liquid, world, mass, std, arrows","five-marbles, egg, sixth"],
  ["8-5-pressure-lab","Pressure lab",8,1,"view, face, force, level, cup, tap, scale, warm, drop, wind, bags, hooks, arrows","same-dent, jet-cup, hold-roof"],
  ["8-6-particle-zoom","Particle zoom",8,1,"view, push, heat, medium, warm, again, trail, gaps","ink, halve, same-size"],
  ["8-7-curved-mirrors-lenses","Curved mirrors and lenses",8,1,"view, el, glass, depth, screen, rays","dentist, scooter, burn"],
  ["8-8-moon-phases","Moon phases and calendars",8,1,"view, day, time, month, shadow, years, festival","half-evening, after-purnima, short-year"],
  ["9-1-motion-grapher","Motion grapher",9,1,"view, target, a, u, out, back, pace, again, slope, area","match-four, signal, check-area, round-trip"],
  ["9-2-going-round","Going round in circles",9,1,"view, who, guess, cut, v, rs, rt, trail, pull","which-path, hit-target, two-seconds"],
  ["9-3-newtons-laws-lab","Newton’s laws lab",9,1,"view, demo, mu, u, bu, brake, speedup, F, m, again, ma, mb, push, off, kind, m1, u1, m2, u2, crash","never-stops, six-in-three, two-skaters, sticky-guess"],
  ["9-4-falling-and-orbits","Falling and orbits",9,1,"view, pair, place, air, height, again, v, fire, m1, m2, r, mark, arrows","together, orbit, quarter"],
  ["9-5-energy-park","Energy park",9,1,"view, height, angle, length, mass, friction, gravity, shape, graph","just-over, ten-club, heavier, missing-energy"],
  ["9-6-work-and-power","Work and power",9,1,"view, force, distance, job, push, load, far, mass, height, ta, tb, again","two-hundred, ninety-eight, work-or-not"],
  ["9-7-simple-machines","Simple machines",9,1,"view, arm, rig, ropes, length, mass, friction, again","two-hundred, half-ramp, work-same"],
  ["9-8-sound-lab","Sound lab",9,1,"view, freq, amp, medium, air, place, dist, depth, clap, tune, play, check, next, sound, blind","nearest-echo, sonar, match"],
  ["10-1-ray-optics-bench","Ray optics bench",10,1,"el, f, card, screen, save, third, many","double, find-f, dentist, half-lens"],
  ["10-2-bending-light","Bending light",10,1,"view, top, low, i, fronts, thick, thing, fill, dial","mystery, predict-r, coin"],
  ["10-3-eye-and-lens","The eye and its lens",10,1,"eye, look, spec, auto, squeeze","myopic, hyper, presby"],
  ["10-4-prism-rainbow-sky","Prism, rainbow and blue sky",10,1,"view, second, filter, b, size, land, what, stir, alt, real, many","white, red-only, white-sky"],
  ["10-5-ohms-law-bench","Ohm’s law bench",10,1,"cells, record, material, length, area, water","five-points, six-ohm, double-both"],
  ["10-6-series-parallel-bill","Series, parallel and the electricity bill",10,1,"view, join, n, w1, w2, w3, r1, r2, r3, acH, geyserH, fanH, lampH, lamp","two-stay, two-ohm, sixty-hundred, cut-bill"],
  ["10-7-magnetic-field-explorer","Magnetic field explorer",10,1,"view, inside, flip, clear, on, current, turns, coils, reverse, core, spot, lines, map, hand, poles","four-points, left-north, most-uniform"],
  ["10-8-force-on-a-wire","Force on a wire and home wiring",10,1,"view, on, current, reverse, flip, fault, newFuse, hand, field","four-set-ups, geyser-iron"],
];
// END CONCEPTS
