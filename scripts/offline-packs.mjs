/** After the build: preload each page's scene, and list the files each class needs offline. */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteConfig } from '../site.config.ts';
import { buildGraph } from './graph.mjs';

export function offlinePacks() {
  let base = '/';
  return {
    name: 'offline-packs',
    hooks: {
      'astro:config:done': ({ config }) => void (base = config.base),
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const g = buildGraph(dist, base);
        const { classes } = JSON.parse(readFileSync(new URL('../src/content/curriculum.json', import.meta.url), 'utf8'));
        mkdirSync(join(dist, 'offline'), { recursive: true });
        siteConfig.languages.forEach(({ code }, li) => {
          const pre = li === 0 ? '' : `${code}/`;
          for (const c of classes) {
            const urls = new Set([`${g.root}/${pre}`, `${g.root}/${pre}class/${c.class}/`]);
            g.refs(g.html(`${pre}class/${c.class}`)).forEach((u) => urls.add(u));
            g.scripts(`${pre}class/${c.class}`).forEach((u) => urls.add(u));
            for (const id of c.chapters.flatMap((ch) => ch.concepts)) {
              const page = `${pre}c/${id}`;
              const file = join(dist, page, 'index.html');
              if (!existsSync(file)) continue;
              if (!g.scenes[id]) throw new Error(`No scene code was built for ${id}`);
              const tags = g.sceneOnly(id).map((u) => `<link rel="modulepreload" href="${u}">`).join('');
              const html = readFileSync(file, 'utf8');
              if (!html.includes(tags)) writeFileSync(file, html.replace('</head>', `${tags}</head>`));
              urls.add(`${g.root}/${page}/`);
              g.refs(html).forEach((u) => urls.add(u));
              g.scripts(page, id).forEach((u) => urls.add(u));
            }
            writeFileSync(join(dist, 'offline', `${code}-class-${c.class}.json`), JSON.stringify({ urls: [...urls] }));
          }
        });
        logger.info(`offline packs for ${classes.length} classes, ${Object.keys(g.scenes).length} scenes`);
      },
    },
  };
}
