import { defineConfig } from 'astro/config';
import { siteConfig } from './site.config.ts';
import { offlinePacks } from './scripts/offline-packs.mjs';

export default defineConfig({
  site: siteConfig.site,
  base: siteConfig.base,
  trailingSlash: 'always',
  output: 'static',
  cacheDir: './.cache/astro',
  devToolbar: { enabled: false },
  integrations: [offlinePacks()],
  vite: {
    cacheDir: './.cache/vite',
    build: { assetsInlineLimit: 0 },
  },
});
