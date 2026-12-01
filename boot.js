/* CALCORA — boot.js : يعمل مبكراً (ملف خارجي ليتوافق مع CSP).
   1) تطبيق الثيم واللغة قبل الرسم لتفادي الوميض
   2) المقدمة: 5 ثوانٍ بالضبط بلا تخطي
   3) التحقق من آخر نسخة: عند ضعف الاتصال تظهر شاشة النقاط حتى يكتمل التحقق (حد أقصى 15 ثانية)،
      وإن وُجدت نسخة أحدث تُحمَّل تلقائياً. دون إنترنت تعمل النسخة المخزنة. */
(function () {
  'use strict';
  var BASE = location.pathname.replace(/[^\/]*$/, '');
  try {
    var s = JSON.parse(localStorage.getItem('calcora.v1@' + BASE) || '{}'), h = document.documentElement;
    var th = s.theme || 'system';
    h.dataset.theme = th === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : (th === 'light' ? 'light' : 'dark');
    h.lang = s.lang || 'ar'; h.dir = (!s.lang || s.lang === 'ar') ? 'rtl' : 'ltr';
  } catch (e) { /* التخزين غير متاح */ }

  /* حماية من التضمين داخل إطار موقع آخر (Clickjacking): GitHub Pages لا يسمح بترويسات، فنكتفي بإخفاء الواجهة */
  try {
    if (window.top !== window.self) {
      if (window.stop) window.stop();          /* أوقف تحميل بقية الصفحة حتى لا تعمل الواجهة داخل الإطار */
      document.documentElement.innerHTML = '<body><p><a target="_blank" rel="noopener noreferrer" href="' + encodeURI(location.href.split('#')[0]) + '">CALCORA — افتح في نافذة مستقلة | Open in its own window</a></p></body>';
      document.documentElement.className = 'framed'; throw new Error('framed');
    }
  } catch (e) { if (e.message === 'framed') return; }
  var introDone = false, latest = 'pending', fired = false;
  window.__introDone = false; window.__latest = 'pending';
  function open() {
    if (fired || !introDone || latest === 'pending') return;
    fired = true; var d = document.getElementById('dots'); if (d) d.classList.add('hide');
    window.__introDone = true; window.dispatchEvent(new Event('calcora-intro-end'));
  }
  function settle(state) { latest = state; window.__latest = state; open(); }

  /* التحقق من آخر نسخة: ?check يتجاوز الـ Service Worker فيصل للشبكة مباشرة */
  function check() {
    var cur = self.CALCORA_VERSION;
    if (!cur || navigator.onLine === false || !window.fetch) return settle('offline');
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); settle('timeout'); }, 15000);
    fetch('version.js?check=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.text() : Promise.reject(); })
      .then(function (t) {
        clearTimeout(to); var m = /CALCORA_VERSION\s*=\s*'([^']+)'/.exec(t), v = m && m[1];
        if (!v || v === cur) return settle('ok');
        var key = 'calcora.reload@' + BASE;           /* منع حلقة إعادة التحميل */
        try { if (sessionStorage.getItem(key) === v) return settle('stale'); sessionStorage.setItem(key, v); } catch (e) { return settle('stale'); }
        var go = function () { location.reload(); };
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
          navigator.serviceWorker.getRegistration().then(function (r) { return r ? r.update() : null; }).then(go, go);
          setTimeout(go, 6000);
        } else go();
      })
      .catch(function () { clearTimeout(to); settle('offline'); });
  }
  check();

  /* انتهاء المقدمة بعد 5 ثوانٍ؛ إن لم يكتمل التحقق بعد (اتصال ضعيف) تظهر النقاط */
  setTimeout(function () {
    introDone = true; var el = document.getElementById('intro');
    if (el) { el.classList.add('out'); setTimeout(function () { el.remove(); }, 700); }
    if (latest === 'pending') { var d = document.getElementById('dots'); if (d) d.classList.remove('hide'); }
    open();
  }, 5000);
})();
