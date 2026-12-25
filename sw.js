/**
 * Service Worker Mínimo — Painel Administrativo Abelha da Amazônia
 * Cumpre os critérios de instalabilidade PWA sem cache agressivo,
 * preservando atualizações imediatas nos deploys da Vercel.
 */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/_vercel/')) return;

  event.respondWith(fetch(event.request));
});
