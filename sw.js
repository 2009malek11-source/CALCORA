/* CALCORA — sw.js : شبكة أولاً مع نسخة احتياطية للعمل دون إنترنت (لا نسخ قديمة) */
const V = 'calcora-v1.0.0';
const FILES = ['./', 'index.html', 'style.css', 'engine.js', 'tools.js', 'script.js', 'manifest.webmanifest', 'offline.html', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'SKIP') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    try {
      /* مهلة 4 ثوانٍ للشبكة ثم النسخة المخزنة */
      const net = await Promise.race([fetch(r), new Promise((_, rej) => setTimeout(rej, 4000))]);
      if (net && net.ok) c.put(r, net.clone());
      return net;
    } catch (_) {
      const hit = await c.match(r, { ignoreSearch: true });
      if (hit) return hit;
      if (r.mode === 'navigate') return (await c.match('index.html')) || (await c.match('offline.html'));
      return new Response('', { status: 503 });
    }
  })());
});
