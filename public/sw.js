/* Offline support. Visited pages open without internet; "Save this class" fills the same cache. */
const CACHE = 'pil';
const ROOT = new URL(self.registration.scope).pathname;

self.addEventListener('install', (e) => {
  self.skipWaiting();
  // The not-found page doubles as the "not saved yet" page.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([ROOT, `${ROOT}404.html`])).catch(() => {}));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('message', (e) => {
  if (e.data?.type !== 'keep') return;
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(e.data.urls.map(async (u) => ((await c.match(u)) ? null : c.add(u).catch(() => {})))),
    ),
  );
});

const save = async (request, response) => {
  if (response.ok && response.type === 'basic') {
    const cache = await caches.open(CACHE);
    await cache.put(request.url.split(/[?#]/)[0], response.clone());
  }
  return response;
};
const saved = (request) => caches.open(CACHE).then((c) => c.match(request.url.split(/[?#]/)[0]));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(ROOT)) return;

  // Built files have a hash in their name, so a saved copy is always right.
  if (url.pathname.startsWith(`${ROOT}_astro/`)) {
    e.respondWith(saved(request).then((hit) => hit || fetch(request).then((r) => save(request, r))));
    return;
  }
  if (url.pathname.startsWith(`${ROOT}offline/`)) return;

  // Everything else: fresh if the network answers within 4 s, otherwise the saved copy.
  e.respondWith(
    (async () => {
      const fresh = fetch(request).then((r) => save(request, r));
      const hit = await saved(request);
      if (!hit) {
        return fresh.catch(async (err) => {
          const fallback = request.mode === 'navigate' && (await caches.match(`${ROOT}404.html`));
          if (fallback) return fallback;
          throw err;
        });
      }
      const late = new Promise((ok) => setTimeout(() => ok(hit), 4000));
      return Promise.race([fresh.catch(() => hit), late]);
    })(),
  );
});
