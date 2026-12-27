/** Rewrites the CONCEPTS list in backend/apps-script/Code.gs. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error', cacheDir: '.cache/sync' });
const { conceptsBlock } = await vite.ssrLoadModule('/scripts/concepts-table.ts');
const file = 'backend/apps-script/Code.gs';
writeFileSync(file, readFileSync(file, 'utf8').replace(/\/\/ BEGIN CONCEPTS[\s\S]*\/\/ END CONCEPTS/, () => conceptsBlock()));
await vite.close();
console.log(`${file} updated`);
