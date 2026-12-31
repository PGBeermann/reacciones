/* Reacciones Químicas · Funcionamiento sin conexión. Al publicar cambios, sube el número de VERSION. */
const VERSION = 'reacciones-1.0.0';
const ARCHIVOS = ['./','index.html','manifest.json','css/app.css','fonts/bricolage.woff2','js/quimica.js','js/problemas.js','js/sonido.js','js/escena.js','js/piezas.js','js/tutorial.js','js/retos.js','js/voz.js','js/app.js','icons/icono-192.png','icons/icono-512.png','icons/icono-maskable-512.png','icons/apple-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u,{cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('reacciones-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || /\/voz(\/|$)/.test(new URL(e.request.url).pathname)) return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
