/** Serves the built site from dist/ under its base path, the way GitHub Pages does. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteConfig } from '../site.config.ts';

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const dist = fileURLToPath(new URL('../dist', import.meta.url));

export async function serve(port = 0) {
  const base = siteConfig.base.replace(/\/$/, '');
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/' || path === base) return void res.writeHead(302, { location: `${base}/` }).end();
    path = normalize(path.slice(base.length));
    let file = join(dist, path);
    let code = 200;
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      await stat(file);
    } catch {
      file = join(dist, '404.html');
      code = 404;
    }
    res.writeHead(code, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
  });
  await new Promise((ok) => server.listen(port, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${server.address().port}${base}/`, close: () => server.close() };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await serve(Number(process.argv[2] ?? 4321))).url);
