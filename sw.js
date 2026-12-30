// Keeps the whole app on the phone so it opens without the internet. The names and lists below are filled in by scripts/site.mjs
const APP = 'app-73b5c84fa1', CARDS = 'cards-01a8172000';
const SHELL = ["./","web.js","peerjs.min.js","qrcode.js","manifest.webmanifest","fonts/alegreya-sans-latin-500-normal.woff2","fonts/alegreya-sans-latin-700-normal.woff2","fonts/alegreya-sans-latin-ext-500-normal.woff2","fonts/alegreya-sans-latin-ext-700-normal.woff2","fonts/grenze-latin-600-normal.woff2","fonts/grenze-latin-700-normal.woff2","fonts/grenze-latin-ext-600-normal.woff2","fonts/grenze-latin-ext-700-normal.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon-mask.png"], DECK = ["cards-01a8172000/about.json","cards-01a8172000/cards.json","cards-01a8172000/rulings-0.json","cards-01a8172000/rulings-1.json","cards-01a8172000/rulings-10.json","cards-01a8172000/rulings-11.json","cards-01a8172000/rulings-12.json","cards-01a8172000/rulings-13.json","cards-01a8172000/rulings-14.json","cards-01a8172000/rulings-15.json","cards-01a8172000/rulings-16.json","cards-01a8172000/rulings-17.json","cards-01a8172000/rulings-18.json","cards-01a8172000/rulings-19.json","cards-01a8172000/rulings-2.json","cards-01a8172000/rulings-20.json","cards-01a8172000/rulings-21.json","cards-01a8172000/rulings-22.json","cards-01a8172000/rulings-23.json","cards-01a8172000/rulings-24.json","cards-01a8172000/rulings-25.json","cards-01a8172000/rulings-26.json","cards-01a8172000/rulings-27.json","cards-01a8172000/rulings-28.json","cards-01a8172000/rulings-29.json","cards-01a8172000/rulings-3.json","cards-01a8172000/rulings-30.json","cards-01a8172000/rulings-31.json","cards-01a8172000/rulings-32.json","cards-01a8172000/rulings-33.json","cards-01a8172000/rulings-4.json","cards-01a8172000/rulings-5.json","cards-01a8172000/rulings-6.json","cards-01a8172000/rulings-7.json","cards-01a8172000/rulings-8.json","cards-01a8172000/rulings-9.json","cards-01a8172000/words.json"];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^(app|cards)-/.test(k) && k !== APP && k !== CARDS) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => {
  if (e.data === 'update') self.skipWaiting();
  // The card files are big, so they are fetched one at a time once the app is up and running
  if (e.data === 'cards') e.waitUntil((async () => {
    const c = await caches.open(CARDS);
    for (const u of DECK) if (!await c.match(u)) { const r = await fetch(u).catch(() => null); if (!r) return; if (r.ok) await c.put(u, r); }
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    if (r.mode === 'navigate' && !u.pathname.endsWith('/privacy.html')) return await (await caches.open(APP)).match('./') || fetch(r);
    const deck = u.pathname.includes('/cards-'), c = await caches.open(deck ? CARDS : APP), hit = await c.match(u.origin + u.pathname);
    if (hit) return hit;
    const got = await fetch(r);
    if (deck && got.ok) e.waitUntil(c.put(u.origin + u.pathname, got.clone()));
    return got;
  })());
});
