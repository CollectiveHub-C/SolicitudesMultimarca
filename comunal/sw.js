const PREFIX = 'scj-solicitudes-comunal-' + self.registration.scope + '|';
const CACHE = PREFIX + 'v1.0.4';
const STATIC = ['./', './index.html', './manifest.webmanifest', './assets/icon-192.png', './assets/icon-180.png', './assets/logo-mi.jpg', './assets/icon-512.png', './assets/logo-cj.jpg', './assets/logo-comunal.jpg', './assets/plantilla-pagare.docx', './assets/logo-general.jpg', './assets/logo-avalta.jpg'];
const urls = new Set(STATIC.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(STATIC.map(path=>new Request(path,{cache:'reload'})))));
});
self.addEventListener('message',event=>{if(event.data?.tipo==='activar') self.skipWaiting(); else if(event.data?.tipo==='version') event.ports[0]?.postMessage('v1.0.4');});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url = new URL(event.request.url);
  if(!url.href.startsWith(self.registration.scope)) return;
  if(event.request.mode==='navigate' && (url.pathname===new URL('./',self.registration.scope).pathname ||
     url.pathname===new URL('./index.html',self.registration.scope).pathname)) {
    event.respondWith(fetch(event.request,{cache:'no-store'}).then(async response=>{if(!response.ok)throw Error('No disponible');const c=await caches.open(CACHE);await c.put('./index.html',response.clone());return response}).catch(()=>caches.open(CACHE).then(cache=>cache.match('./index.html'))));
  } else if(urls.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(result=>result||fetch(event.request)));
  }
});
