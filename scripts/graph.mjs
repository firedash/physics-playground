/** Works out which built files each page needs. Used for offline packs, preloads and the size budget. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, posix } from 'node:path';

export function buildGraph(dist, base) {
  const root = base.replace(/\/$/, '');
  const dir = join(dist, '_astro');
  const js = Object.fromEntries((existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(join(dir, f), 'utf8')]));
  const statics = (f) => [...js[f].matchAll(/(?:from|import)\s*["'`]\.\/([^"'`]+\.js)["'`]/g)].map((m) => m[1]);
  const closure = (files) => {
    const seen = new Set();
    const walk = (f) => {
      if (seen.has(f) || !(f in js)) return;
      seen.add(f);
      statics(f).forEach(walk);
    };
    files.forEach(walk);
    return [...seen];
  };
  const scenes = {};
  for (const src of Object.values(js)) {
    for (const m of src.matchAll(/scenes\/([a-z0-9-]+)\/scene\.config\.ts["'`]\s*:\s*\(\)\s*=>.{0,40}?import\(\s*["'`]\.\/([^"'`]+\.js)["'`]\s*\)/g)) scenes[m[1]] = m[2];
  }
  const html = (page) => readFileSync(join(dist, page, 'index.html'), 'utf8');
  const refs = (src) => [...src.matchAll(/(?:src|href)="([^"]+\.(?:js|css|webp|svg|png|webmanifest))"/g)].map((m) => m[1]).filter((u) => u.startsWith(`${root}/`));
  return {
    root,
    scenes,
    html,
    refs,
    /** Addresses of the JavaScript a page runs, with its scene if it has one. */
    scripts(page, sceneId) {
      const own = refs(html(page)).filter((u) => u.endsWith('.js')).map((u) => posix.basename(u));
      const all = closure([...own, ...(sceneId ? [scenes[sceneId]] : [])]);
      return all.map((f) => `${root}/_astro/${f}`);
    },
    sceneOnly: (id) => closure([scenes[id]]).map((f) => `${root}/_astro/${f}`),
  };
}
