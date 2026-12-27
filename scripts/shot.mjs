/**
 * Pictures of a scene, for checking it by eye. Builds the site first.
 *   npm run shot -- 9-5-energy-park                    contact sheet: every view and preset
 *   npm run shot -- 9-5-energy-park --set mass=100,friction=0.1 --run 2
 *   npm run shot -- 9-5-energy-park --page [--w 1280] [--teacher] [--lang hi]   whole page
 * Files go to .shots/.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { serve } from './serve.mjs';

const [id, ...rest] = process.argv.slice(2);
const opt = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) opt[rest[i].slice(2)] = rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[++i];
if (!opt.nobuild) execFileSync('npx', ['astro', 'build', '--silent'], { stdio: ['ignore', 'ignore', 'inherit'] });
mkdirSync('.shots', { recursive: true });

const site = await serve();
const browser = await chromium.launch();
const width = Number(opt.w ?? 360);
const page = await browser.newPage({ viewport: { width, height: width < 900 ? 740 : 800 }, deviceScaleFactor: opt.page ? 1 : 2, serviceWorkers: 'block' });
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
page.on('pageerror', (e) => console.log('page error:', e.message));
await page.goto(`${site.url}${opt.lang ? `${opt.lang}/` : ''}c/${id}/${opt.teacher ? '?teacher=1' : ''}`);
await page.waitForSelector('physics-lab[data-ready]');
await page.evaluate((teacher) => (teacher ? document.querySelector('[data-do=start]').click() : document.querySelectorAll('input[name=guess]')[1].click()), !!opt.teacher);

const values = Object.fromEntries((typeof opt.set === 'string' ? opt.set.split(',') : []).map((s) => {
  const [k, v] = s.split('=');
  return [k, v === 'true' ? true : v === 'false' ? false : v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v];
}));
const one = Object.keys(values).length || opt.preset || opt.run;
const shots = opt.page && !one ? [] : await page.evaluate(({ values, preset, run, one }) => {
  const lab = document.querySelector('physics-lab');
  const { runner: r, stage: s } = lab;
  s.play(false);
  s.numbers = true;
  const out = [];
  const snap = (name) => {
    s.refresh();
    out.push({ name, src: s.canvas.toDataURL(), readouts: [...document.querySelectorAll('.readout:not([hidden]), .formulas p')].map((e) => e.innerText.replace('\n', ' ')).join(' · '), say: r.describe() });
  };
  if (one) {
    if (preset) r.preset(preset);
    for (const [k, v] of Object.entries(values)) r.set(k, v);
    if (run) r.run(Number(run));
    lab.redraw(false);
    snap(JSON.stringify({ ...values, preset, run }));
    return out;
  }
  for (const v of r.scene.views ?? ['']) {
    r.p = { ...r.scene.defaults };
    if (v) r.p.view = v;
    r.restart();
    snap(`start ${v}`);
    r.run(2);
    snap(`${v} after 2 s`);
  }
  for (const n of Object.keys(r.scene.presets)) {
    r.preset(n);
    snap(`preset ${n}`);
  }
  return out;
}, { values, preset: opt.preset, run: opt.run, one: !!one });

const file = `.shots/${id}${opt.page ? `-page-${width}${opt.teacher ? '-teacher' : ''}${opt.lang ? `-${opt.lang}` : ''}` : ''}.png`;
if (opt.page) {
  await page.screenshot({ path: file, fullPage: true });
} else {
  const sheet = await browser.newPage({ viewport: { width: Math.min(shots.length, 4) * 372 + 12, height: 300 }, deviceScaleFactor: 1 });
  const esc = (s) => s.replace(/[<&]/g, (c) => `&#${c.charCodeAt(0)};`);
  await sheet.setContent(`<body style="margin:6px;font:11px sans-serif;display:flex;flex-wrap:wrap;gap:12px">${shots.map((s) => `<div style="width:360px"><b>${esc(s.name)}</b><br><img src="${s.src}" width=360><br>${esc(s.readouts)}<br><i>${esc(s.say)}</i></div>`).join('')}`);
  await sheet.screenshot({ path: file, fullPage: true });
}
console.log(file);
await browser.close();
site.close();
