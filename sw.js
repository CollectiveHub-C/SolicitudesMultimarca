const CACHE = 'scj-selector-v1.0.3|' + self.registration.scope;
const STATIC = ["./", "./index.html", "./manifest.webmanifest", "./css/formulario.css", "./js/selector.js", "./assets/icon-180.png", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/logo-avalta.jpg", "./assets/logo-cj.jpg", "./assets/logo-comunal.jpg", "./assets/logo-general.jpg", "./assets/logo-mi.jpg"];
const local = new Set(STATIC.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(STATIC.map(path => new Request(path,{cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('scj-selector-v') && key.endsWith('|' + self.registration.scope) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const key = event.request.mode === 'navigate' &&
    (url.pathname === new URL('./', self.registration.scope).pathname ||
     url.pathname === new URL('./index.html', self.registration.scope).pathname) ?
    new URL('./index.html', self.registration.scope).href : url.href;
  if (!local.has(key)) return;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(key)).then(result => result || fetch(event.request)));
});
