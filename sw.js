/* CALCORA — sw.js : شبكة أولاً مع نسخة احتياطية للعمل دون إنترنت.
   الهوية: اسم الذاكرة مشتق من نطاق (scope) هذا التطبيق، ولا نلمس أي ذاكرة تخص مواقع أخرى على نفس الحساب. */
importScripts('version.js');                 /* مصدر الإصدار الوحيد */
const VER = self.CALCORA_VERSION;
const SCOPE = self.registration.scope;
const hs = x => { let h = 5381; for (let i = 0; i < x.length; i++) h = ((h * 33) ^ x.charCodeAt(i)) >>> 0; return h.toString(36); };
const PREFIX = 'calcora-' + hs(SCOPE) + '-';
const V = PREFIX + 'v' + VER;
const FILES = ['index.html', 'style.css', 'version.js', 'boot.js', 'engine.js', 'i18n.js', 'legal.js', 'qr.js', 'tools.js', 'script.js', 'manifest.webmanifest', 'offline.html', 'offline.css', 'favicon.svg', 'art-fav.svg', 'art-hist.svg', 'art-offline.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
/* حذف نسخنا القديمة فقط (نفس البادئة) */
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'SKIP') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  /* نتعامل فقط مع طلبات GET داخل نطاق التطبيق نفسه */
  if (r.method !== 'GET' || !r.url.startsWith(SCOPE) || r.headers.has('range') || u.searchParams.has('check')) return;   /* ?check = فحص الإصدار من الشبكة مباشرة */
  e.respondWith((async () => {
    const c = await caches.open(V);
    try {
      const net = await Promise.race([fetch(r, { cache: 'no-cache' }), new Promise((_, rej) => setTimeout(rej, 4000))]);   /* no-cache: يتحقق من الخادم دائماً فلا تُعرض نسخة قديمة */
      if (net && net.ok && net.type === 'basic') c.put(r, net.clone());
      return net;
    } catch (_) {
      const hit = await c.match(r, { ignoreSearch: true });
      if (hit) return hit;
      if (r.mode === 'navigate') return (await c.match('index.html')) || (await c.match('offline.html'));
      return new Response('', { status: 503 });
    }
  })());
});
