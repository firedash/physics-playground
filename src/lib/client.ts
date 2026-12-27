/** Runs on every page: offline support and sending tickets that were waiting. */
import { startQueue } from '../feedback';
import { store } from '../kit/store';

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register(`${base}sw.js`, { scope: base });
      const reg = await navigator.serviceWorker.ready;
      // The first visit happens before the worker takes over, so tell it what this page used.
      const used = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin + base));
      reg.active?.postMessage({ type: 'keep', urls: [location.origin + location.pathname, ...used] });
    } catch {
      /* The site works without offline support. */
    }
  });
}

if (!document.querySelector('physics-lab')) startQueue();

// Stars earned on this device, shown on the cards.
const stars = store.get<Record<string, string[]>>('stars', {});
document.querySelectorAll<HTMLElement>('[data-stars]').forEach((e) => {
  const n = Math.min(stars[e.dataset.stars!]?.length ?? 0, Number(e.dataset.total));
  if (!n) return;
  e.textContent = '★'.repeat(n) + '☆'.repeat(Number(e.dataset.total) - n);
  e.setAttribute('aria-label', e.dataset.text!.replace('{n}', String(n)));
  e.hidden = false;
});
