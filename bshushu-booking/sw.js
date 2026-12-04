const CACHE_NAME = 'bshushu-reserve-shell-v5';
const ASSETS = ['./', './index.html', './manifest.json', './supabase-client.js', './reserve-icon.svg', './reserve-icon-192.png', './reserve-icon-512.png'];
const REMOTE_ASSETS = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.102.0'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(ASSETS);
    await Promise.all(REMOTE_ASSETS.map(url => cache.add(url).catch(() => {})));
  })());
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response.ok || response.type === 'opaque') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
      return response;
    } catch (error) {
      if (event.request.mode === 'navigate') return caches.match('./index.html');
      throw error;
    }
  })());
});
