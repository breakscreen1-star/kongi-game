/* 게임을 통째로 받아 두어 인터넷 없이도 열리고, 새 버전이 올라오면 새로 받는다 */
const V = 'churu-3', F = ["./", "css/font.css", "css/game.css", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "js/art.js", "js/fx.js", "js/game.js", "js/logic.js", "js/model3d.js", "js/sound.js", "js/three.min.js", "js/up.js", "js/ver.js", "js/web.js", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('churu-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return; e.respondWith(caches.open(V).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request))); });
