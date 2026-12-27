/** Size budget for every concept page: 200 KB of compressed JavaScript, 500 KB in total on a first visit. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { siteConfig } from '../site.config.ts';
import { buildGraph } from './graph.mjs';

const JS = 200;
const ALL = 500;
const g = buildGraph('dist', siteConfig.base);
const size = (url) => {
  const data = readFileSync(join('dist', url.slice(g.root.length)));
  return /\.(webp|png)$/.test(url) ? data.length : gzipSync(data).length;
};
const sum = (list) => list.reduce((n, u) => n + size(u), 0) / 1024;
let bad = 0;
const rows = readdirSync('dist/c').map((id) => {
  const page = `c/${id}`;
  const js = sum(g.scripts(page, id));
  const all = js + gzipSync(g.html(page)).length / 1024 + sum([...new Set(g.refs(g.html(page)).filter((u) => !u.endsWith('.js')))]);
  if (js > JS || all > ALL) bad++;
  return { page: id, 'JS KB': +js.toFixed(1), 'total KB': +all.toFixed(1) };
});
rows.sort((a, b) => b['JS KB'] - a['JS KB']);
console.table(rows.slice(0, 5));
console.log(`${rows.length} pages checked against ${JS} KB of JavaScript and ${ALL} KB in total.`);
if (bad) {
  console.error(`${bad} pages are over budget.`);
  process.exit(1);
}
