/* =====================================================================
   CALCORA — script.js
   الواجهة: توجيه بالـ hash، الحاسبة، الأدوات، السجل، المفضلة، الإعدادات، PWA
   ===================================================================== */
(function () {
  'use strict';
  const C = window.CALC, TL = C.tools, t = s => C.T(s);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- التخزين المحلي (مع تحمّل فشله) ---------- */
  const BASE = location.pathname.replace(/[^\/]*$/, '');
  const KEY = 'calcora.v1@' + BASE;     /* هوية فريدة لهذا المسار: لا تتداخل بياناتنا مع مواقع أخرى على نفس حساب GitHub */
  const ACC = ['cyan', 'violet', 'emerald', 'amber', 'rose'];
  const DEF = { theme: 'system', accent: 'cyan', lang: 'ar', saveHist: true, haptic: true, sound: false, motion: false, fs: 'm', prec: 'auto', sci: false, deg: true, collapsed: false, onboarded: false, fav: [], hist: [], recent: [], stats: {} };
  const clone = o => JSON.parse(JSON.stringify(o));
  const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
  const hasTool = id => typeof id === 'string' && TL.some(x => x.id === id);
  /* تنقية أي بيانات قادمة من التخزين أو من ملف استيراد: أنواع وأطوال وقيم معروفة فقط (حماية من XSS والبيانات الملوثة) */
  function sanitize(o) {
    const r = {}; if (!o || typeof o !== 'object') return r;
    if (['system', 'dark', 'light'].includes(o.theme)) r.theme = o.theme;
    if (ACC.includes(o.accent)) r.accent = o.accent;
    if (C.LANGS.some(l => l[0] === o.lang)) r.lang = o.lang;
    ['saveHist', 'haptic', 'sound', 'motion', 'sci', 'deg', 'collapsed', 'onboarded'].forEach(k => { if (typeof o[k] === 'boolean') r[k] = o[k]; });
    if (['s', 'm', 'l', 'xl'].includes(o.fs)) r.fs = o.fs;
    if (['auto', '2', '4', '6', '8'].includes(o.prec)) r.prec = o.prec;
    if (Array.isArray(o.fav)) r.fav = [...new Set(o.fav.filter(hasTool))].slice(0, 200);
    if (Array.isArray(o.recent)) r.recent = o.recent.filter(hasTool).slice(0, 8);
    if (o.stats && typeof o.stats === 'object') { r.stats = {}; Object.keys(o.stats).filter(hasTool).forEach(k => { const n = Math.floor(+o.stats[k]); if (n > 0 && n < 1e9) r.stats[k] = n; }); }
    if (Array.isArray(o.hist)) r.hist = o.hist.slice(0, 100).map(e => {
      if (!e || typeof e !== 'object') return null;
      const ts = Number.isFinite(+e.ts) ? +e.ts : Date.now(), id = str(e.id, 24) || Math.random().toString(36).slice(2, 8);
      if (e.k === 'c') return { k: 'c', expr: str(e.expr, 300), res: str(e.res, 60), ts, id };
      if (e.k === 't' && hasTool(e.tid)) return { k: 't', tid: e.tid, title: str(e.title, 120), main: str(e.main, 200), full: str(e.full, 2000), ts, id };
      return null;
    }).filter(Boolean);
    return r;
  }
  let S = clone(DEF);
  try { Object.assign(S, sanitize(JSON.parse(localStorage.getItem(KEY) || '{}'))); } catch (e) { /* التخزين غير متاح: نكمل بالقيم الافتراضية */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ممتلئ أو ممنوع: الحاسبة تعمل دون حفظ */ } };

  /* ---------- الأيقونات (SVG مضمّنة، بدون مكتبات) ---------- */
  const IC = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    calc: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.5 15h9"/>',
    atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
    percent: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2"/><circle cx="17" cy="17" r="2"/>',
    coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    ruler: '<path d="M3 21L21 21 3 3z"/><path d="M8 21v-3M13 21v-3M3 15h3M3 10h2"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    download: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16"/>',
    check: '<path d="M20 6L9 17l-5-5"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M21 5H9l-6 7 6 7h12z"/><path d="M13 9l4 4M17 9l-4 4"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    tablet: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'
  };
  const ic = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
  const LOGO = '<svg viewBox="0 0 88 56" aria-hidden="true"><defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#22e3ff"/><stop offset=".55" stop-color="#1a8cff"/><stop offset="1" stop-color="#8a6bff"/></linearGradient></defs><path d="M44 28C36 14 18 12 14 28c-3 14 20 18 30 0 10-18 33-14 30 0-4 16-22 14-30 0z" fill="none" stroke="url(#lg)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- الأقسام ---------- */
  const CATS = [
    { id: 'basic', ic: 'calc', n: 'الحاسبة الأساسية|Basic calculator', s: 'عادية|Basic' },
    { id: 'sci', ic: 'flask', n: 'الحاسبة العلمية|Scientific calculator', s: 'علمية|Scientific' },
    { id: 'pct', ic: 'percent', n: 'النسب المئوية|Percentages', s: 'النسب المئوية|Percentages' },
    { id: 'fin', ic: 'coins', n: 'الحاسبات المالية|Financial calculators', s: 'المالية|Financial' },
    { id: 'dt', ic: 'calendar', n: 'الوقت والتاريخ|Date & time', s: 'التاريخ والوقت|Date & time' },
    { id: 'units', ic: 'swap', n: 'محوّل الوحدات|Unit converter', s: 'تحويل الوحدات|Unit converter' },
    { id: 'eng', ic: 'ruler', n: 'الهندسة والمعمارية|Geometry & architecture', s: 'الهندسة والعمارة|Geometry & architecture' },
    { id: 'more', ic: 'dots', n: 'المزيد من الأدوات|More tools', s: 'أخرى — المزيد|More' }
  ];
  const catOf = id => CATS.find(c => c.id === id);
  const toolOf = id => TL.find(x => x.id === id);
  const QUICK = [['pctOf', 'حساب النسب المئوية|Percentages'], ['u-len', 'تحويل الوحدات|Unit converter'], ['age', 'حساب العمر|Age calculator'], ['rect', 'مساحة المستطيل|Rectangle area'], ['cube', 'حجم المكعب|Cube volume'], ['simple', 'الفائدة البسيطة|Simple interest']];
  const FAVS_DEFAULT = ['pctOf', 'u-len', 'age', 'rect', 'discount', 'cube'];

  /* ---------- الثيم واللغة ---------- */
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const curTheme = () => S.theme === 'system' ? (mq.matches ? 'dark' : 'light') : S.theme;
  function applyTheme() {
    const d = curTheme(), h = document.documentElement, L = C.LANGS.find(l => l[0] === S.lang) || C.LANGS[0];
    h.dataset.theme = d; h.dataset.ac = S.accent; h.dataset.motion = S.motion ? 'off' : 'on';
    h.lang = S.lang; h.dir = L[2]; C.lang = S.lang; C.prec = S.prec === 'auto' ? null : +S.prec;
    h.style.fontSize = { s: '87.5%', m: '100%', l: '112.5%', xl: '125%' }[S.fs] || '100%';
    const m = $('meta[name=theme-color]'); if (m) m.content = d === 'dark' ? '#050b1f' : '#e8f0fb';
    $$('.tg').forEach(b => b.setAttribute('aria-checked', d === 'dark'));
  }
  mq.addEventListener && mq.addEventListener('change', () => { if (S.theme === 'system') applyTheme(); });

  /* ---------- إشعار + نسخ + مشاركة ---------- */
  let tt;
  function toast(msg, act) {
    const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>` + (act ? `<button type="button">${esc(act.label)}</button>` : '');
    if (act) $('button', el).onclick = () => { el.classList.remove('show'); act.fn(); };
    el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), act ? 9000 : 1800);
  }
  async function copy(txt) {
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (_) { } ta.remove();
    }
    toast(ok ? t('تم النسخ ✓|Copied ✓') : t('تعذّر النسخ|Copy failed'));
  }
  const motionOff = () => S.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* شرارات صغيرة عند الضغط على "=" */
  function burst(host) {
    if (!host || motionOff()) return;
    const box = document.createElement('div'); box.className = 'spark';
    for (let i = 0; i < 9; i++) { const d = document.createElement('i'), a = Math.PI * (1.05 + Math.random() * .9), r = 60 + Math.random() * 90; d.style.setProperty('--dx', Math.round(Math.cos(a) * r * (S.lang === 'ar' ? -1 : 1)) + 'px'); d.style.setProperty('--dy', Math.round(Math.sin(a) * r) + 'px'); box.appendChild(d); }
    host.appendChild(box); setTimeout(() => box.remove(), 900);
  }
  let actx;
  function feedback() {
    if (S.haptic && navigator.vibrate) navigator.vibrate(8);
    if (S.sound) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 660; g.gain.setValueAtTime(.05, actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + .05); o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + .05); } catch (e) { /* الصوت غير متاح */ } }
  }
  const share = txt => navigator.share ? navigator.share({ text: txt }).catch(() => { }) : copy(txt);

  /* ---------- السجل والمفضلة ---------- */
  function addHist(e) {
    if (!S.saveHist) return;
    e.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5); e.ts = Date.now();
    if (S.hist[0] && S.hist[0].k === e.k && (S.hist[0].full || S.hist[0].expr) === (e.full || e.expr) && S.hist[0].res === e.res) return;
    S.hist.unshift(e); S.hist = S.hist.slice(0, 100); save(); const h = $('#hc'); if (h) h.innerHTML = histCard();
  }
  const isFav = id => S.fav.includes(id);
  function toggleFav(id) {
    S.fav = isFav(id) ? S.fav.filter(x => x !== id) : [...S.fav, id]; save();
    $$(`[data-a=fav][data-id="${id}"]`).forEach(b => { b.classList.toggle('on', isFav(id)); if (!motionOff()) { b.classList.remove('boing'); void b.offsetWidth; b.classList.add('boing'); } });
    if (R.n === 'fav') view();
  }
  function useTool(id) {
    if (!S.saveHist) return;
    S.stats[id] = (S.stats[id] || 0) + 1; S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 8); save();
  }
  const mostUsed = () => {
    const a = Object.entries(S.stats).filter(([k]) => toolOf(k)).sort((x, y) => y[1] - x[1]).map(x => x[0]).slice(0, 6);
    return [...a, ...FAVS_DEFAULT.filter(x => !a.includes(x))].slice(0, 6);
  };

  /* ================= الحاسبة الأساسية/العلمية ================= */
  let cs = { expr: '', num: 0, lp: null, fresh: false, err: '' };
  const OPS = '+−×÷^', VAL = /[0-9)πe!%]$/, FN_RE = /(asin\(|acos\(|atan\(|sin\(|cos\(|tan\(|log\(|ln\(|√\(|abs\(|exp\()$/;
  const lone = s => /^−?[0-9.]*$/.test(s);
  function press(k) {
    const c = cs; c.err = '';
    if (c.fresh && k !== '=') {                       /* بعد "=": العملية تكمل من النتيجة، والأرقام تبدأ جديداً */
      if (OPS.includes(k) || ['%', '!', '^2', '^3', '⌫', '±'].includes(k)) c.expr = C.plain(c.num);
      else if (k !== 'C') c.expr = '';
      c.fresh = false;
    }
    if (k === 'C') { cs = { expr: '', num: 0, lp: null, fresh: false, err: '' }; return paint(); }
    if (k === '=') return equals();
    if (k === '⌫') { const m = FN_RE.exec(c.expr); c.expr = m ? c.expr.slice(0, -m[0].length) : c.expr.slice(0, -1); }
    else if (/^[0-9]$/.test(k)) {
      const seg = /[0-9.]*$/.exec(c.expr)[0]; if (seg === '0') c.expr = c.expr.slice(0, -1);
      if (/[)πe!%]$/.test(c.expr)) c.expr += '×'; c.expr += k;
    } else if (k === '.') {
      const seg = /[0-9.]*$/.exec(c.expr)[0]; if (seg.includes('.')) return paint();
      if (/[)πe!%]$/.test(c.expr)) c.expr += '×'; c.expr += seg === '' ? '0.' : '.';
    } else if (k === '±') {
      const m = /([0-9.]+)$/.exec(c.expr);
      if (!c.expr) c.expr = '−';
      else if (m) { const i = c.expr.length - m[0].length, pre = c.expr[i - 1]; if (pre === '−' && (i === 1 || /[+−×÷^(]/.test(c.expr[i - 2]))) c.expr = c.expr.slice(0, i - 1) + c.expr.slice(i); else c.expr = c.expr.slice(0, i) + '−' + c.expr.slice(i); }
      else if (/^−\(.*\)$/.test(c.expr)) c.expr = c.expr.slice(2, -1); else if (VAL.test(c.expr)) c.expr = '−(' + c.expr + ')';
    } else if (OPS.includes(k)) {
      if (!c.expr) { if (k === '−') c.expr = '−'; return paint(); }
      if (c.expr === '−') return paint();
      if (k === '−' && /[×÷^]$/.test(c.expr)) c.expr += '−';
      else { c.expr = c.expr.replace(/[+−×÷^]+$/, ''); if (/\($/.test(c.expr) || !c.expr) { if (k === '−') c.expr += '−'; } else c.expr += k; }
    } else if (k === '(') { if (/[0-9.)πe!%]$/.test(c.expr)) c.expr += '×'; c.expr += '('; }
    else if (k === ')') { const o = (c.expr.match(/\(/g) || []).length, cl = (c.expr.match(/\)/g) || []).length; if (o > cl && VAL.test(c.expr)) c.expr += ')'; }
    else if (k === '%' || k === '!' || k === '^2' || k === '^3') { if (VAL.test(c.expr)) c.expr += k; }
    else { if (/[0-9.)πe!%]$/.test(c.expr)) c.expr += '×'; c.expr += k; }   /* π e والدوال و 10^ */
    paint();
  }
  function equals() {
    const c = cs; if (!c.expr) return;
    try {
      const r = C.evaluate(c.expr, { deg: S.deg }); c.num = r; c.fresh = true; c.lp = r;
      if (!lone(c.expr)) { addHist({ k: 'c', expr: c.expr, res: C.plain(r) }); burst($('.disp')); }
    } catch (e) { c.err = e instanceof C.Err ? t(e.message) : t(C.E.syntax); }
    paint();
  }
  function preview() {
    const ex = cs.expr.replace(/[+−×÷^]+$/, ''); if (!ex) return null;
    try { return C.evaluate(ex, { deg: S.deg }); } catch (e) { return null; }
  }
  const spaced = s => s.replace(/([0-9)πe!%])([+−×÷])/g, '$1 $2 ');
  function paint() {
    const x = $('#cx'), r = $('#cr'); if (!x) return; const c = cs; let big;
    if (c.err) { big = c.err; x.textContent = spaced(c.expr); }
    else if (c.fresh) { big = C.plain(c.num); x.textContent = spaced(c.expr); }
    else {
      x.textContent = lone(c.expr) ? '' : spaced(c.expr);
      if (c.expr === '') big = '0'; else if (lone(c.expr)) big = c.expr; else { const p = preview(); if (p !== null) c.lp = p; big = c.lp === null ? '0' : C.plain(c.lp); }
    }
    const changed = r.textContent !== big;
    r.textContent = big; r.className = 'd-res' + (c.err ? ' err' : big.length > 16 ? ' s' : big.length > 10 ? ' m' : '');
    if (changed && !motionOff() && (c.fresh || c.err)) { void r.offsetWidth; r.classList.add('pop'); }
  }
  const kb = (k, l, cls, a) => `<button type="button" class="k ${cls} a-${a}" data-a="k" data-k="${k}">${l}</button>`;
  const fk = (k, l) => `<button type="button" class="k" data-a="k" data-k="${k}">${l}</button>`;
  function calcHTML() {
    return `<div class="calc${S.sci ? ' sci' : ''}" id="calc">
    <div class="disp glass"><div class="d-top"><div class="seg" role="group" aria-label="DEG RAD"><button type="button" data-a="deg" data-v="1" class="${S.deg ? 'on' : ''}">DEG</button><button type="button" data-a="deg" data-v="0" class="${S.deg ? '' : 'on'}">RAD</button></div><a class="hbtn only-m" href="#/history" aria-label="${t('سجل العمليات|History')}">${ic('clock')}</a><div class="d-expr" id="cx"></div></div><div class="d-res" id="cr" title="${t('اضغط للنسخ|Tap to copy')}"></div></div>
    <div class="modes only-m"><button type="button" data-a="mode" data-v="basic" class="${S.sci ? '' : 'on'}">${ic('calc')}${t('عادية|Basic')}</button><button type="button" data-a="mode" data-v="sci" class="${S.sci ? 'on' : ''}">${ic('atom')}${t('علمية|Scientific')}</button><button type="button" data-a="mode" data-v="more">${ic('grid')}${t('المزيد|More')}</button></div>
    <div class="pad">
      <div class="fnr r12">${fk('sin(', 'sin')}${fk('cos(', 'cos')}${fk('tan(', 'tan')}${fk('log(', 'log')}${fk('ln(', 'ln')}${fk('√(', '√')}</div>
      <div class="fnr r12">${fk('^2', '<span>x<sup>2</sup></span>')}${fk('^3', '<span>x<sup>3</sup></span>')}${fk('^', '<span>x<sup>y</sup></span>')}${fk('π', 'π')}${fk('e', 'e')}${fk('!', 'n!')}</div>
      <div class="fnr r3">${fk('asin(', 'asin')}${fk('acos(', 'acos')}${fk('atan(', 'atan')}${fk('abs(', 'abs')}${fk('exp(', 'exp')}${fk('10^', '<span>10<sup>x</sup></span>')}</div>
      <div class="main">${kb('(', '(', '', 'lp')}${kb(')', ')', '', 'rp')}${kb('√(', '√', '', 'sq')}${kb('^2', '<span>x<sup>2</sup></span>', '', 'xs')}${kb('%', '%', '', 'pc')}${kb('÷', '÷', 'op', 'dv')}${kb('⌫', ic('back'), 'dl', 'bs')}
      ${kb('7', '7', '', 'n7')}${kb('8', '8', '', 'n8')}${kb('9', '9', '', 'n9')}${kb('×', '×', 'op', 'mu')}${kb('C', 'C', 'cl', 'cl')}
      ${kb('4', '4', '', 'n4')}${kb('5', '5', '', 'n5')}${kb('6', '6', '', 'n6')}${kb('−', '−', 'op', 'mi')}
      ${kb('1', '1', '', 'n1')}${kb('2', '2', '', 'n2')}${kb('3', '3', '', 'n3')}${kb('+', '+', 'op', 'pl')}
      ${kb('±', '±', '', 'sg')}${kb('0', '0', '', 'n0')}${kb('.', '.', '', 'dt')}${kb('=', '=', 'eq', 'eq')}</div>
    </div></div>`;
  }
  /* دعم لوحة مفاتيح الكمبيوتر على الصفحة الرئيسية */
  document.addEventListener('keydown', e => {
    if (R.n !== 'home' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const m = { '*': '×', '/': '÷', '-': '−', Enter: '=', Backspace: '⌫', Escape: 'C', Delete: 'C', ',': '.' }, k = m[e.key] || e.key;
    if (/^[0-9+.()^!%]$/.test(k) || ['×', '÷', '−', '=', '⌫', 'C'].includes(k)) { e.preventDefault(); press(k); }
  });

  /* ================= أجزاء الواجهة ================= */
  const hrow = (e, i, full) => {
    const when = new Date(e.ts).toLocaleString(S.lang === 'ar' ? 'ar-u-nu-latn' : 'en-US', { dateStyle: 'short', timeStyle: 'short' });
    const main = e.k === 'c' ? `<span>${esc(spaced(e.expr))}</span><em>= ${esc(e.res)}</em>` : `<span>${esc(e.title)}</span><em>${esc(e.main)}</em>`;
    return `<div class="hrow"><button type="button" class="use" data-a="openh" data-i="${i}">${main}</button>${full ? `<small class="when">${esc(when)}</small><button type="button" class="ibtn" data-a="shareh" data-i="${i}" aria-label="${t('مشاركة|Share')}">${ic('share')}</button>` : ''}<button type="button" class="ibtn" data-a="copyh" data-i="${i}" aria-label="${t('نسخ|Copy')}">${ic('copy')}</button>${full ? `<button type="button" class="ibtn" data-a="delh" data-i="${i}" aria-label="${t('حذف|Delete')}">${ic('trash')}</button>` : ''}</div>`;
  };
  const histCard = () => `<h3>${ic('clock')}<span class="grow">${t('سجل العمليات|History')}</span><a href="#/history">${t('عرض الكل|View all')}</a></h3>` + (S.hist.length ? S.hist.slice(0, 4).map((e, i) => hrow(e, i)).join('') : `<p class="empty">${t('لا توجد عمليات بعد. ابدأ بحساب شيء ما.|No calculations yet. Start calculating.')}</p>`);
  const chip = id => { const x = toolOf(id); return x ? `<a class="chip" href="#/tool/${id}">${ic(x.ic)}${esc(t(x.name))}</a>` : ''; };
  const tcard = x => `<div class="tc glass"><a href="#/tool/${x.id}">${ic(x.ic)}<span>${esc(t(x.name))}</span></a><button type="button" class="ibtn ${isFav(x.id) ? 'on' : ''}" data-a="fav" data-id="${x.id}" aria-label="${t('المفضلة|Favorite')}">${ic('heart')}</button></div>`;
  const searchHTML = () => `<div class="srch"><label>${ic('search')}<input type="search" data-a="srch" placeholder="${t('ابحث عن حاسبة...|Search calculators…')}" autocomplete="off" enterkeyhint="search" aria-label="${t('ابحث عن حاسبة|Search calculators')}"></label><div class="sres hide"></div></div>`;

  function shell() {
    const d = curTheme();
    const nav = [['home', 'home', 'الرئيسية|Home'], ['fav', 'star', 'المفضلة|Favorites'], ['history', 'clock', 'سجل العمليات|History'], ['settings', 'gear', 'الإعدادات|Settings']];
    const sb = [['all', 'grid', 'جميع الحاسبات|All calculators', '#/cat/all'], ...CATS.map(c => [c.id, c.ic, c.n, c.id === 'basic' || c.id === 'sci' ? '#/home' : '#/' + (c.id === 'more' ? 'more' : 'cat/' + c.id)])];
    $('#app').innerHTML = `
    <header class="hdr"><a class="logo" href="#/home" aria-label="CALCORA">${LOGO}<span><b>CALCORA</b><small>Every Calculation, One Place.</small></span></a>
      <nav class="nav only-d">${nav.map(n => `<a href="#/${n[0]}" data-h="${n[0]}" title="${esc(t(n[2]))}" aria-label="${esc(t(n[2]))}">${ic(n[1])}<span>${t(n[2])}</span></a>`).join('')}</nav><span class="sp"></span>
      <button type="button" class="tg" role="switch" aria-checked="${d === 'dark'}" data-a="theme" aria-label="${t('تبديل الوضع الليلي/النهاري|Toggle dark/light mode')}"><i></i></button>
      <div class="lw only-d"><button type="button" class="lang" data-a="langmenu" aria-haspopup="true">${ic('globe')}<span>${(C.LANGS.find(l => l[0] === S.lang) || C.LANGS[0])[1]}</span></button><div class="lmenu hide" role="menu">${C.LANGS.map(l => `<button type="button" role="menuitem" data-a="setlang" data-v="${l[0]}" class="${l[0] === S.lang ? 'on' : ''}">${l[1]}</button>`).join('')}</div></div>
      <a class="gear pill" href="#/share" aria-label="${t('مشاركة وتثبيت|Share & install')}">${ic('share')}</a>
      <a class="gear pill only-m" href="#/settings" aria-label="${t('الإعدادات|Settings')}">${ic('gear')}</a></header>
    <div class="body${S.collapsed ? ' col' : ''}" id="body">
      <aside class="sb glass"><div class="sb-h"><b>${t('الحاسبات|Calculators')}</b><button type="button" data-a="collapse" aria-label="${t('طي/توسيع القائمة|Collapse menu')}">${ic('grid')}</button></div>${searchHTML()}
        <nav aria-label="${t('الأقسام|Sections')}">${sb.map(s => `<a href="${s[3]}" data-s="${s[0]}" ${s[0] === 'basic' || s[0] === 'sci' ? `data-a="mode" data-v="${s[0]}"` : ''} title="${esc(t(s[2]))}">${ic(s[1])}<span class="lbl">${t(s[2])}</span></a>`).join('')}</nav>
        <div class="promo"><b>${t('أسرع وأدق|Faster & more accurate')}</b><small>${t('في كل حساباتك|In all your calculations')}</small><a class="btn sm" href="#/more">${t('اكتشف المزيد|Discover more')}</a></div></aside>
      <main id="main"></main></div>
    <footer class="ftr glass only-d"><span class="ok">${ic('check')}${t('يعمل بدون إنترنت|Works offline')}</span><span class="fc">© CALCORA — ${t('كل حساباتك في مكان واحد|Every calculation, one place')}<span class="fl">${legalLinks()}</span></span><span class="dv">${t('متوافق مع جميع الأجهزة|Works on all devices')} ${ic('monitor')}${ic('tablet')}${ic('phone')}</span></footer>
    <nav class="liquid" aria-label="${t('التنقل|Navigation')}">${[['home', 'home', 'الرئيسية|Home', '#/home'], ['fav', 'heart', 'المفضلة|Favorites', '#/fav'], ['history', 'clock', 'السجل|History', '#/history'], ['all', 'star', 'الأدوات|Tools', '#/cat/all']].map(n => `<a href="${n[3]}" data-b="${n[0]}">${ic(n[1])}<span>${t(n[2])}</span></a>`).join('')}</nav>`;
  }
  function markActive() {
    const sec = R.n === 'tool' && toolOf(R.a) ? toolOf(R.a).cat : R.n === 'cat' ? R.a : R.n === 'more' ? 'more' : null;
    const h = R.n, s = R.n === 'home' ? (S.sci ? 'sci' : 'basic') : sec, b = ['home', 'fav', 'history'].includes(R.n) ? R.n : ['settings', 'share', 'legal'].includes(R.n) ? '' : 'all';
    $$('[data-h]').forEach(a => a.classList.toggle('on', a.dataset.h === h));
    $$('[data-s]').forEach(a => a.classList.toggle('on', a.dataset.s === s));
    $$('[data-b]').forEach(a => a.classList.toggle('on', a.dataset.b === b));
  }

  /* ================= الصفحات ================= */
  const BASE_TITLE = document.title;   /* عنوان SEO الأصلي من index.html */
  const FS = {};            /* قيم الحقول المحفوظة أثناء الجلسة */
  let R = { n: 'home', a: '' }, curTool = null, lastText = '', ins = [];

  function homeView() {
    const qm = ['pct', 'fin', 'dt', 'units', 'eng', 'more'].map(id => { const c = catOf(id); return `<a href="#/${id === 'more' ? 'more' : 'cat/' + id}">${ic(c.ic)}<span>${t(c.s)}</span></a>`; }).join('');
    const fav = S.fav.filter(toolOf).slice(0, 12), rec = S.recent.filter(toolOf).slice(0, 8);
    return `<div class="home"><section><p class="welcome">${t('أهلاً بك في|Welcome to')} <b>CALCORA</b> — ${t('كل حساباتك في مكان واحد.|every calculation in one place.')}</p>
      <div class="msearch only-m"><div class="grow">${searchHTML()}</div><a class="hbtn pill sq50" href="#/cat/all" aria-label="${t('جميع الحاسبات|All calculators')}">${ic('grid')}</a></div>
      ${calcHTML()}</section>
      <aside class="side"><div class="card glass hc" id="hc">${histCard()}</div>
      <div class="card glass qc"><h3>${ic('bolt')}<span class="grow">${t('أدوات سريعة|Quick tools')}</span></h3><div class="qg">${QUICK.map(q => { const x = toolOf(q[0]); return `<a href="#/tool/${q[0]}">${ic(x.ic)}<span>${t(q[1])}</span></a>`; }).join('')}</div></div>
      <div class="qm">${qm}</div></aside></div>
    <section class="sec"><h2>${t('الأقسام|Sections')}</h2><div class="cats">${CATS.filter(c => !['basic', 'sci'].includes(c.id)).map(c => `<a class="cc glass" href="#/${c.id === 'more' ? 'more' : 'cat/' + c.id}">${ic(c.ic)}<span>${t(c.n)}<small>${c.id === 'more' ? t('عن المنصة والإعدادات|About & settings') : TL.filter(x => x.cat === c.id).length + ' ' + t('أداة|tools')}</small></span></a>`).join('')}</div></section>
    <section class="sec"><h2>${t('الأكثر استخداماً|Most used')}</h2><div class="chips">${mostUsed().map(chip).join('')}</div></section>
    <section class="sec"><h2>${t('آخر المستخدمة|Recently used')}</h2><div class="chips">${rec.length ? rec.map(chip).join('') : `<p class="empty">${t('ستظهر هنا الحاسبات التي تستخدمها.|Calculators you use will appear here.')}</p>`}</div></section>
    <section class="sec"><h2>${t('المفضلة|Favorites')}</h2><div class="chips">${fav.length ? fav.map(chip).join('') : `<p class="empty">${t('اضغط ♥ داخل أي حاسبة لإضافتها هنا.|Tap ♥ inside any calculator to add it here.')}</p>`}</div></section>
    <section class="sec about card glass"><h3>${t('عن المنصة|About')}</h3><p>${t('CALCORA منصة حاسبات مجانية تعمل بالكامل داخل جهازك: لا حسابات ولا خوادم ولا إنترنت بعد التحميل الأول، وبياناتك تبقى معك.|CALCORA is a free calculator platform that runs entirely on your device: no accounts, no servers, no internet after the first load, and your data stays with you.')}</p></section>`;
  }
  function catView(id) {
    if (id === 'all') {
      return `<h1 class="pt">${t('جميع الحاسبات|All calculators')}</h1><div class="msearch only-m">${searchHTML()}</div>
      <div class="tgrid">${['basic', 'sci'].map(i => { const c = catOf(i); return `<div class="tc glass"><a href="#/home" data-a="mode" data-v="${i}">${ic(c.ic)}<span>${t(c.n)}</span></a></div>`; }).join('')}</div>` +
        CATS.filter(c => TL.some(x => x.cat === c.id)).map(c => `<h2 class="gh">${t(c.n)}</h2><div class="tgrid">${TL.filter(x => x.cat === c.id).map(tcard).join('')}</div>`).join('');
    }
    const c = catOf(id); if (!c || !TL.some(x => x.cat === id)) { location.hash = '#/cat/all'; return ''; }
    const list = TL.filter(x => x.cat === id);
    const body = id === 'eng'
      ? `<h2 class="gh">${t('الهندسة الأساسية|Basic geometry')}</h2><div class="tgrid">${list.filter(x => x.grp === 'geo').map(tcard).join('')}</div><h2 class="gh">${t('الحسابات المعمارية|Architectural calculations')}</h2><div class="note">${t('تقديرات حسابية مبدئية وليست نتائج إنشائية معتمدة، ولا تغني عن مراجعة المهندس المختص.|Preliminary arithmetic estimates, not certified structural results. They do not replace a qualified engineer.')}</div><div class="tgrid">${list.filter(x => x.grp === 'arch').map(tcard).join('')}</div>`
      : `<div class="tgrid">${list.map(tcard).join('')}</div>`;
    return `<h1 class="pt">${ic(c.ic)} ${t(c.n)}</h1>${body}`;
  }
  const norm = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/٫/g, '.').replace(/\s+/g, '');
  function fHTML(f, val) {
    const lab = esc(t(f.l)) + (f.opt ? ` <i>(${t('اختياري|optional')})</i>` : '');
    const w = f.when ? ` data-when="${f.when[0]}=${[].concat(f.when[1]).join(',')}"` : '';
    if (f.t === 'c') return `<label class="f chk wide"${w}><input type="checkbox" data-id="${f.id}"${val ? ' checked' : ''}><span>${lab}</span></label>`;
    let inp;
    if (f.t === 's') inp = `<select data-id="${f.id}">${f.opts.map(o => `<option value="${o[0]}"${o[0] === val ? ' selected' : ''}>${esc(t(o[1]))}</option>`).join('')}</select>`;
    else if (f.t === 'l') inp = `<textarea data-id="${f.id}" rows="4" placeholder="${esc(f.ph)}">${esc(val || '')}</textarea>`;
    else if (f.t === 'd') inp = `<input type="date" data-id="${f.id}" value="${esc(val || '')}" min="1000-01-01" max="9999-12-31">`;
    else if (f.t === 'tm') inp = `<input type="time" data-id="${f.id}" value="${esc(val || '')}">`;
    else inp = `<input inputmode="${f.min < 0 ? 'text' : 'decimal'}" autocomplete="off" data-id="${f.id}" placeholder="${esc(f.ph)}" value="${esc(val ?? '')}">`;
    return `<label class="f${f.t === 'l' ? ' wide' : ''}"${w}><span>${lab}</span>${inp}</label>`;
  }
  function toolView(id) {
    const tl = toolOf(id); if (!tl) { location.hash = '#/cat/all'; return ''; }
    curTool = tl; const fs = FS[id] || (FS[id] = {});
    const val = f => fs[f.id] !== undefined ? fs[f.id] : (typeof f.v === 'function' ? f.v() : f.v);
    const fields = tl.fields.map(f => {
      const h = fHTML(f, val(f));
      return tl.swap && f.id === tl.swap[1] ? `<div class="f swap"><button type="button" class="ibtn" data-a="swap" aria-label="${t('تبديل|Swap')}">${ic('swap')}</button></div>` + h : h;
    }).join('');
    const unit = tl.unit ? fHTML({ id: 'unit', l: 'وحدة القياس|Unit of measure', t: 's', opts: Object.entries(C.U.len).map(([k, a]) => [k, a[1]]) }, fs.unit || 'm') : '';
    return `<section class="tool glass"><div class="th"><a class="back" href="#/cat/${tl.cat}" aria-label="${t('رجوع|Back')}">${ic('arrow')}</a><div><h1>${esc(t(tl.name))}</h1><small>${t(catOf(tl.cat).n)}</small></div><button type="button" class="ibtn ${isFav(id) ? 'on' : ''}" data-a="fav" data-id="${id}" aria-label="${t('المفضلة|Favorite')}">${ic('heart')}</button></div>
    ${tl.warn ? `<div class="note">${t(tl.warn)}</div>` : ''}${tl.note ? `<div class="note">${t(tl.note)}</div>` : ''}
    <div class="fg">${unit}${fields}</div>
    <div class="acts"><button type="button" class="btn pri" data-a="run">${t('احسب|Calculate')}</button><button type="button" class="btn" data-a="reset">${t('إعادة ضبط|Reset')}</button></div><div id="out" aria-live="polite"></div></section>`;
  }
  const applyWhen = () => $$('#main [data-when]').forEach(el => {
    const [k, vs] = el.dataset.when.split('='), src = $(`#main [data-id="${k}"]`); el.classList.toggle('hide', !src || !vs.split(',').includes(src.value));
  });
  /* قراءة المدخلات والتحقق منها — لا تُقبل قيم غير منطقية */
  function collect(tl) {
    const v = {}; ins = [];
    const fail = (f, m) => { throw new C.Err(t(f.l).replace(/\s*[(（].*$/, '') + ': ' + t(m)); };
    for (const f of tl.fields) {
      const el = $(`#main [data-id="${f.id}"]`), row = el.closest('.f'); if (row.classList.contains('hide')) continue;
      const lab = t(f.l).replace(/\s*[(（].*$/, '');
      if (f.t === 'c') { v[f.id] = el.checked; continue; }
      const raw = (el.value || '').trim();
      if (f.t === 's') { v[f.id] = raw; ins.push([lab, el.selectedOptions[0].textContent]); continue; }
      if (f.t === 'd' || f.t === 'tm') { if (!raw) fail(f, 'هذا الحقل مطلوب|This field is required'); v[f.id] = raw; ins.push([lab, raw]); continue; }
      if (f.t === 'l') {
        const a = raw.split(/[\s,;،؛]+/).filter(Boolean).map(x => Number(norm(x)));
        if (!a.length) fail(f, 'هذا الحقل مطلوب|This field is required');
        if (a.some(x => !isFinite(x) || x < 0 || x > 1e12)) fail(f, 'أدخل أرقاماً صحيحة غير سالبة|Enter valid non-negative numbers');
        v[f.id] = a; ins.push([lab, a.join(', ')]); continue;
      }
      if (raw === '') { if (f.opt) continue; fail(f, 'هذا الحقل مطلوب|This field is required'); }
      let s = norm(raw); if (s.includes(',') && s.includes('.')) s = s.replace(/,/g, ''); else s = s.replace(/[,،]/g, '.');
      if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) fail(f, 'أدخل رقماً صحيحاً|Enter a valid number');
      const n = Number(s);
      if (!isFinite(n)) fail(f, 'أدخل رقماً صحيحاً|Enter a valid number');
      if (f.pos && n <= 0) fail(f, 'يجب أن تكون القيمة أكبر من صفر|Must be greater than zero');
      if (f.min !== undefined && n < f.min) fail(f, f.min === 0 ? 'يجب ألا تكون القيمة سالبة|Must not be negative' : 'القيمة صغيرة جداً|Value is too small');
      if (n > (f.max ?? 1e12)) fail(f, f.max !== undefined ? t('يجب ألا تزيد القيمة عن|Must not exceed') + ' ' + f.max : 'القيمة كبيرة جداً|Value is too large');
      if (f.int && !Number.isInteger(n)) fail(f, 'يجب أن يكون عدداً صحيحاً|Must be a whole number');
      v[f.id] = n; ins.push([lab, norm(raw)]);
    }
    return v;
  }
  function runTool() {
    const tl = curTool, out = $('#out');
    try {
      const v = collect(tl), u = tl.unit ? $('#main [data-id="unit"]').value : null;
      const r = tl.run(v, u ? { u, f: C.U.len[u][0] } : {});
      const rows = r.rows, name = t(tl.name);
      lastText = ['CALCORA — ' + name, ...(tl.unit ? [`${t('الوحدة|Unit')}: ${u}`] : []), ...ins.map(x => `${x[0]}: ${x[1]}`), '—', ...rows.map(x => `${t(x[0])}: ${x[1]}`), '', r.f].join('\n');
      out.innerHTML = `<div class="res" id="res"><span class="bdg ${tl.est ? 'est' : 'ex'}">${tl.est ? t('تقدير تقريبي|Approximate estimate') : t('نتيجة حسابية|Calculated result')}</span><div class="rmain"><small>${t(rows[0][0])}</small><b>${esc(rows[0][1])}</b></div>${rows.slice(1).map(x => `<div class="rr"><span>${t(x[0])}</span><b>${esc(x[1])}</b></div>`).join('')}
      <h4>${t('المعادلة المستخدمة|Formula used')}</h4><code>${esc(r.f)}</code><h4>${t('طريقة الحساب|How it is calculated')}</h4><p>${t(r.n)}</p>${tl.est ? `<h4>${t('الافتراضات والحدود|Assumptions & limits')}</h4><p>${t(tl.est)}</p>` : ''}<p class="rnote">${t('الأرقام معروضة بعد التقريب.|Figures are shown rounded.')}</p>
      <div class="acts"><button type="button" class="btn sm" data-a="copyr">${ic('copy')}${t('نسخ النتيجة|Copy result')}</button><button type="button" class="btn sm" data-a="sharer">${ic('share')}${t('مشاركة|Share')}</button></div></div>`;
      addHist({ k: 't', tid: tl.id, title: name, main: `${t(rows[0][0])}: ${rows[0][1]}`, full: lastText }); useTool(tl.id);
      $('#res').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) {
      lastText = '';
      if (!(e instanceof C.Err)) console.error(e);
      out.innerHTML = `<div class="ebox" role="alert">${esc(e instanceof C.Err ? t(e.message) : t('تعذّر الحساب، راجع القيم|Could not calculate, please check the values'))}</div>`;
    }
  }
  function favView() {
    const l = S.fav.map(toolOf).filter(Boolean);
    return `<h1 class="pt">${ic('star')} ${t('المفضلة|Favorites')}</h1>` + (l.length ? `<div class="tgrid">${l.map(tcard).join('')}</div>` : `<div class="card glass"><img class="art" src="art-fav.svg" alt="" width="180" height="135"><p class="empty">${t('لا توجد حاسبات مفضلة بعد. افتح أي حاسبة واضغط أيقونة القلب لحفظها هنا.|No favorites yet. Open any calculator and tap the heart to save it here.')}</p><a class="btn pri" href="#/cat/all">${t('تصفح الحاسبات|Browse calculators')}</a></div>`);
  }
  function histView() {
    return `<h1 class="pt">${ic('clock')} ${t('سجل العمليات|History')}</h1><div class="card glass">${!S.saveHist ? `<div class="note">${t('حفظ السجل معطّل حالياً. يمكنك تفعيله من الإعدادات.|History saving is off. You can turn it on in Settings.')}</div>` : ''}
    ${S.hist.length ? S.hist.map((e, i) => hrow(e, i, true)).join('') + `<div class="acts"><button type="button" class="btn" data-a="copyall">${ic('copy')}${t('نسخ السجل كنص|Copy history as text')}</button><button type="button" class="btn dng" data-a="clearh">${ic('trash')}${t('مسح السجل بالكامل|Clear all history')}</button></div>` : `<img class="art" src="art-hist.svg" alt="" width="180" height="135"><p class="empty">${t('السجل فارغ.|History is empty.')}</p>`}</div>`;
  }
  const seg = (k, opts, cur) => `<div class="seg">${opts.map(o => `<button type="button" data-a="set" data-k="${k}" data-v="${o[0]}" class="${String(cur) === String(o[0]) ? 'on' : ''}">${t(o[1])}</button>`).join('')}</div>`;
  const sw = (k, on) => `<button type="button" class="sw" role="switch" aria-checked="${on}" data-a="toggle" data-k="${k}"></button>`;
  const instBtn = () => `<button type="button" class="dlb${installed ? ' done' : ''}" data-a="install" aria-label="${t('تثبيت التطبيق|Install app')}"><svg class="ring" viewBox="0 0 76 76"><circle cx="38" cy="38" r="36"/></svg><span class="sq"></span>${ic(installed ? 'check' : 'download')}</button>`;
  /* ================= الهوية الفريدة + العمل دون إنترنت ================= */
  const VER = self.CALCORA_VERSION || '0';
  const hs = x => { let h = 5381; for (let i = 0; i < x.length; i++) h = ((h * 33) ^ x.charCodeAt(i)) >>> 0; return h.toString(36); };
  const SCOPE = new URL('./', location.href).href;                 /* نطاق هذا التطبيق: يميّزه عن أي مستودع آخر على نفس الحساب */
  const CN = 'calcora-' + hs(SCOPE) + '-v' + VER;                  /* اسم الذاكرة المؤقتة: مطابق لما في sw.js */
  const FILES = ['index.html', 'style.css', 'version.js', 'boot.js', 'engine.js', 'i18n.js', 'legal.js', 'qr.js', 'tools.js', 'script.js', 'manifest.webmanifest', 'offline.html', 'offline.css', 'favicon.svg', 'art-fav.svg', 'art-hist.svg', 'art-offline.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
  async function offStatus() {
    const el = $('#offst'); if (!el) return;
    if (!('caches' in window)) { el.textContent = t('هذا المتصفح لا يدعم التخزين دون إنترنت.|This browser does not support offline storage.'); return; }
    try {
      const c = await caches.open(CN); let n = 0; for (const f of FILES) if (await c.match(f)) n++;
      el.textContent = (n === FILES.length ? t('جاهز للعمل دون إنترنت ✓|Ready to work offline ✓') : t('غير مكتمل — اضغط زر التحميل|Not complete — press the download button')) + ` (${n}/${FILES.length})`;
      el.classList.toggle('okk', n === FILES.length);
    } catch (e) { el.textContent = t('تعذّر فحص الحالة|Could not check the status'); }
  }
  async function offDownload() {
    const bar = $('#offbar'), btn = $('[data-a=offline]'); if (!('caches' in window)) return offStatus();
    if (btn) btn.disabled = true; if (bar) { bar.classList.remove('hide'); bar.value = 0; }
    try {
      const c = await caches.open(CN);
      for (let i = 0; i < FILES.length; i++) {
        const r = await fetch(FILES[i], { cache: 'reload' }); if (!r.ok) throw new Error('http');
        await c.put(FILES[i], r); if (bar) bar.value = (i + 1) / FILES.length * 100;
      }
      toast(t('تم التحميل — التطبيق يعمل الآن دون إنترنت ✓|Downloaded — the app now works offline ✓'));
    } catch (e) { toast(t('تعذّر التحميل، تأكد من الاتصال وحاول مجدداً|Download failed, check your connection and try again')); }
    if (btn) btn.disabled = false; if (bar) bar.classList.add('hide'); offStatus();
  }

  /* ================= المشاركة والتثبيت والنسخ و QR ================= */
  const appUrl = () => location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
  const repoUrl = () => { const m = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname), seg = location.pathname.split('/')[1]; return m && seg && !/\.html?$/i.test(seg) ? 'https://github.com/' + m[1] + '/' + seg : ''; };
  const shareCard = () => `<div class="card glass sc"><h3>${ic('share')}<span class="grow">${t('شارك وثبّت CALCORA|Share & install CALCORA')}</span></h3>
    <div class="qrw"><canvas id="qr" role="img" aria-label="${t('رمز QR لفتح CALCORA|QR code to open CALCORA')}"></canvas></div>
    <p class="url" dir="ltr">${esc(appUrl())}</p>
    <div class="acts center"><button type="button" class="btn pri" data-a="install">${ic(installed ? 'check' : 'download')}<span>${installed ? t('مثبّت ✓|Installed ✓') : t('تثبيت التطبيق|Install app')}</span></button><button type="button" class="btn" data-a="shareapp">${ic('share')}${t('مشاركة|Share')}</button><button type="button" class="btn" data-a="copylink">${ic('copy')}${t('نسخ الرابط|Copy link')}</button><button type="button" class="btn" data-a="dlqr">${ic('download')}${t('حفظ رمز QR|Save QR code')}</button></div></div>`;
  const offlineCard = () => `<div class="card glass"><h3>${ic('check')}<span class="grow">${t('العمل دون إنترنت|Work offline')}</span></h3>
    <p class="empty">${t('حمّل ملفات التطبيق على جهازك مرة واحدة لتعمل كل الحاسبات دون اتصال.|Download the app files to your device once so every calculator works without a connection.')}</p>
    <p id="offst" class="offst">…</p><progress id="offbar" max="100" value="0" class="hide"></progress>
    <div class="acts"><button type="button" class="btn pri" data-a="offline">${ic('download')}${t('تحميل للعمل دون إنترنت|Download for offline use')}</button></div></div>`;
  const drawQR = () => { const cv = $('#qr'); if (!cv) return; try { window.QR.draw(cv, appUrl()); } catch (e) { cv.classList.add('hide'); } };
  function dlQR() {
    const cv = $('#qr'); if (!cv || !cv.width) return;
    cv.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'calcora-qr.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t('تم حفظ الصورة ✓|Image saved ✓')); }, 'image/png');
  }
  function shareApp() {
    const d = { title: 'CALCORA', text: 'CALCORA — Every Calculation, One Place.', url: appUrl() };
    if (navigator.share) navigator.share(d).catch(() => { }); else copy(appUrl());
  }
  function exportData() {
    const b = new Blob([JSON.stringify({ app: 'calcora', v: 1, data: S }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'calcora-backup.json'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t('تم تصدير النسخة الاحتياطية ✓|Backup exported ✓'));
  }
  async function importData(f) {
    if (!f) return; if (f.size > 1e6) return toast(t('الملف كبير جداً|The file is too large'));
    try {
      const o = JSON.parse(await f.text()); if (!o || o.app !== 'calcora' || !o.data) throw new Error('bad');
      S = Object.assign(clone(DEF), S, sanitize(o.data)); save(); applyTheme(); shell(); view(); toast(t('تم الاستيراد ✓|Imported ✓'));
    } catch (e) { toast(t('ملف غير صالح|Invalid file')); }
  }

  /* ================= دليل التثبيت التفصيلي لكل نظام ================= */
  const GUIDES = [
    ['ios', 'iPhone / iPad — Safari', ['افتح الموقع في Safari (وليس داخل تطبيق آخر).|Open the site in Safari (not inside another app).', 'اضغط زر المشاركة (مربع وسهم لأعلى) أسفل الشاشة أو أعلاها.|Tap the Share button (square with an up arrow) at the bottom or top of the screen.', 'مرّر القائمة لأسفل واختر «إضافة إلى الشاشة الرئيسية».|Scroll down the sheet and choose “Add to Home Screen”.', 'اضغط «إضافة»، ثم افتح CALCORA من الشاشة الرئيسية.|Tap “Add”, then open CALCORA from your Home Screen.']],
    ['ios2', 'iPhone / iPad — Chrome / Edge / Firefox', ['اضغط زر المشاركة أو قائمة ⋯ في المتصفح.|Tap the Share button or the ⋯ menu in the browser.', 'اختر «إضافة إلى الشاشة الرئيسية» (يتطلب iOS 16.4 أو أحدث).|Choose “Add to Home Screen” (requires iOS 16.4 or later).', 'إن لم يظهر الخيار فافتح الرابط في Safari واتبع خطواته.|If the option is missing, open the link in Safari and follow its steps.']],
    ['android', 'Android — Chrome', ['اضغط قائمة ⋮ أعلى المتصفح.|Tap the ⋮ menu at the top of the browser.', 'اختر «تثبيت التطبيق» (أو «إضافة إلى الشاشة الرئيسية»).|Choose “Install app” (or “Add to Home screen”).', 'اضغط «تثبيت» وسيظهر CALCORA في قائمة تطبيقاتك.|Tap “Install”; CALCORA will appear in your apps.']],
    ['samsung', 'Android — Samsung Internet', ['اضغط قائمة ☰ في أسفل المتصفح.|Tap the ☰ menu at the bottom of the browser.', 'اختر «إضافة الصفحة إلى» ثم «الشاشة الرئيسية» (أو أيقونة التثبيت في شريط العنوان).|Choose “Add page to” then “Home screen” (or the install icon in the address bar).', 'أكّد بالضغط على «إضافة».|Confirm by tapping “Add”.']],
    ['androidff', 'Android — Firefox', ['اضغط قائمة ⋮.|Tap the ⋮ menu.', 'اختر «تثبيت» أو «إضافة إلى الشاشة الرئيسية».|Choose “Install” or “Add to Home screen”.', 'أكّد بالضغط على «إضافة».|Confirm by tapping “Add”.']],
    ['win', 'Windows / Linux / ChromeOS — Chrome / Edge', ['انظر إلى يمين شريط العنوان وابحث عن أيقونة التثبيت (شاشة بسهم).|Look at the right end of the address bar for the install icon (a screen with an arrow).', 'أو افتح القائمة ⋮ / ⋯ ثم «التطبيقات» ثم «تثبيت هذا الموقع كتطبيق» (Edge) أو «تثبيت CALCORA» (Chrome).|Or open the ⋮ / ⋯ menu, then “Apps” → “Install this site as an app” (Edge) or “Install CALCORA” (Chrome).', 'اضغط «تثبيت» وسيُفتح التطبيق في نافذته الخاصة.|Click “Install”; the app opens in its own window.']],
    ['mac', 'macOS — Safari 17+', ['من شريط القوائم اختر «ملف».|From the menu bar choose “File”.', 'اختر «إضافة إلى Dock».|Choose “Add to Dock”.', 'اضغط «إضافة» وافتح CALCORA من Dock.|Click “Add” and open CALCORA from the Dock.']],
    ['macc', 'macOS — Chrome / Edge', ['ابحث عن أيقونة التثبيت يمين شريط العنوان.|Find the install icon at the right of the address bar.', 'أو القائمة ⋮ / ⋯ ← «تثبيت CALCORA».|Or the ⋮ / ⋯ menu → “Install CALCORA”.', 'اضغط «تثبيت».|Click “Install”.']],
    ['ff', 'Firefox — سطح المكتب|Firefox — Desktop', ['Firefox على الكمبيوتر لا يدعم تثبيت تطبيقات الويب حالياً.|Firefox on desktop does not currently support installing web apps.', 'افتح الرابط في Chrome أو Edge ثم اتبع خطواتهما، أو أضف الصفحة إلى الإشارات المرجعية.|Open the link in Chrome or Edge and follow their steps, or bookmark the page.']]
  ];
  function guessOS() {
    const u = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return /CriOS|EdgiOS|FxiOS/.test(u) ? 'ios2' : 'ios';
    if (/Android/.test(u)) return /SamsungBrowser/.test(u) ? 'samsung' : /Firefox/.test(u) ? 'androidff' : 'android';
    if (/Macintosh/.test(u)) return /Chrome|Edg/.test(u) ? 'macc' : 'mac';
    return /Firefox/.test(u) ? 'ff' : 'win';
  }
  function installGuide() {
    const mine = guessOS();
    const items = [...GUIDES].sort((a, b) => (b[0] === mine) - (a[0] === mine)).map(g => `<details${g[0] === mine ? ' open' : ''}><summary>${esc(t(g[1]))}${g[0] === mine ? ' ★' : ''}</summary><ol>${g[2].map(s => `<li>${esc(t(s))}</li>`).join('')}</ol></details>`).join('');
    modal(`<h3>${t('كيف أثبّت CALCORA؟|How do I install CALCORA?')}</h3><p class="empty">${t('لم يعرض المتصفح نافذة التثبيت تلقائياً، فاتبع خطوات نظامك (★ = الأقرب لجهازك):|Your browser did not offer the install prompt automatically, so follow the steps for your system (★ = closest to your device):')}</p><div class="guide">${items}</div>
    <ul class="gnote"><li>${t('افتح الرابط في المتصفح نفسه عبر HTTPS، وليس من داخل تطبيقات مثل فيسبوك أو إنستغرام.|Open the HTTPS link in the real browser, not inside apps such as Facebook or Instagram.')}</li><li>${t('إن لم يظهر خيار التثبيت: أعد تحميل الصفحة وانتظر بضع ثوانٍ أو حدّث المتصفح.|If no install option appears: reload, wait a few seconds, or update the browser.')}</li></ul>`);
  }
  async function install(btn) {
    if (installed) { toast(t('التطبيق مثبّت بالفعل|The app is already installed')); return true; }
    if (deferred) {
      if (btn) btn.classList.add('busy'); deferred.prompt();
      const r = await deferred.userChoice.catch(() => ({})); deferred = null; if (btn) btn.classList.remove('busy');
      if (r.outcome === 'accepted') { installed = true; if (['settings', 'share', 'more'].includes(R.n)) view(); return true; }
      return false;
    }
    installGuide(); return false;
  }

  /* ================= الجولة التعريفية: تثبيت ← ترحيب ← المزايا ================= */
  let tour = null;
  function startTour(replay) {
    tour = { steps: [...(!replay && !installed ? ['install'] : []), 'welcome', 'f1', 'f2', 'f3', 'f4'], i: 0 }; renderTour();
  }
  const tourStep = n => { if (!tour) return; tour.i += n; if (tour.i >= tour.steps.length) return endTour(); if (tour.i < 0) tour.i = 0; renderTour(); };
  function endTour() { tour = null; S.onboarded = true; save(); const m = $('.modal.tour'); if (m) m.remove(); }
  function renderTour() {
    let m = $('.modal.tour'); if (!m) { m = document.createElement('div'); m.className = 'modal tour'; document.body.appendChild(m); }
    const id = tour.steps[tour.i], last = tour.i === tour.steps.length - 1, lg = LOGO.replace('id="lg"', 'id="lg2"').replace('url(#lg)', 'url(#lg2)');
    const F = { f1: ['calc', 'حاسبة قوية ودقيقة|A powerful, accurate calculator', 'أساسية وعلمية مع الأقواس والدوال والنسبة المئوية، وتدعم لوحة مفاتيح الكمبيوتر.|Basic and scientific, with brackets, functions and percentages, plus keyboard support.'], f2: ['grid', 'أدوات متخصصة|Specialised tools', 'نسب مئوية، مالية، تاريخ ووقت، وحدات، هندسة ومعمارية، مع شرح المعادلة وطريقة الحساب.|Percentages, finance, date & time, units, geometry & architecture, with the formula and method explained.'], f3: ['heart', 'مفضلتك وسجلك|Your favorites & history', 'احفظ حاسباتك المفضلة وارجع لعملياتك السابقة. كلها تبقى على جهازك فقط.|Save your favorite tools and revisit past calculations. Everything stays on your device only.'], f4: ['download', 'دون إنترنت، وسهلة المشاركة|Offline and easy to share', 'حمّل الملفات للعمل دون إنترنت من الإعدادات، وشارك التطبيق برابط أو رمز QR.|Download the files for offline use in Settings, and share the app with a link or QR code.'] };
    let body;
    if (id === 'install') body = `<div class="tbig">${ic('download')}</div><h3>${t('ثبّت CALCORA على جهازك|Install CALCORA on your device')}</h3><p>${t('ثبّته ليعمل كتطبيق مستقل بملء الشاشة، وحتى دون إنترنت.|Install it to run as a full-screen standalone app, even offline.')}</p><div class="acts center"><button type="button" class="btn pri" data-a="install">${ic('download')}${t('تثبيت التطبيق|Install app')}</button></div>`;
    else if (id === 'welcome') body = `<div class="tbig logo2">${lg}</div><h3>${t('أهلاً بك في CALCORA|Welcome to CALCORA')}</h3><p>${t('كل حساباتك في مكان واحد. اختر لغتك وتعرّف على أهم المزايا في دقيقة.|Every calculation in one place. Pick your language and see the key features in a minute.')}</p><div class="chips center">${C.LANGS.map(l => `<button type="button" class="chip${l[0] === S.lang ? ' on' : ''}" data-a="setlang" data-v="${l[0]}">${l[1]}</button>`).join('')}</div>`;
    else body = `<div class="tbig">${ic(F[id][0])}</div><h3>${t(F[id][1])}</h3><p>${t(F[id][2])}</p>`;
    m.innerHTML = `<div class="glass" role="dialog" aria-modal="true"><button type="button" class="ibtn tx" data-a="tourclose" aria-label="${t('إغلاق|Close')}">✕</button>${body}
      <div class="dotsrow">${tour.steps.map((_, i) => `<i class="${i === tour.i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="acts center">${tour.i > 0 ? `<button type="button" class="btn" data-a="tourback">${t('السابق|Back')}</button>` : ''}<button type="button" class="btn${id === 'install' ? '' : ' pri'}" data-a="tournext">${last ? t('ابدأ الاستخدام|Start using') : id === 'install' ? t('ليس الآن|Not now') : t('التالي|Next')}</button></div></div>`;
  }

  /* ================= الصفحات القانونية ================= */
  const LG = [['privacy', 'سياسة الخصوصية|Privacy Policy'], ['terms', 'شروط الاستخدام|Terms of Use'], ['disclaimer', 'إخلاء المسؤولية|Disclaimer'], ['ip', 'حقوق الملكية الفكرية|Intellectual Property'], ['contact', 'التواصل والإبلاغ|Contact & Reporting']];
  const legalLinks = () => LG.map(l => `<a href="#/legal/${l[0]}">${t(l[1])}</a>`).join(' · ');
  function legalView(id) {
    const L = C.LEGAL && C.LEGAL[id]; if (!L) { location.hash = '#/more'; return ''; }
    const lines = S.lang === 'ar' ? L.ar : L.en;
    let html = '', open = false;
    for (const ln of lines) {
      if (ln.startsWith('# ')) { if (open) html += '</ul>'; open = false; html += `<h2>${esc(ln.slice(2))}</h2>`; }
      else if (ln.startsWith('- ')) { if (!open) { html += '<ul>'; open = true; } html += `<li>${esc(ln.slice(2))}</li>`; }
      else { if (open) { html += '</ul>'; open = false; } html += `<p>${esc(ln)}</p>`; }
    }
    if (open) html += '</ul>';
    const repo = repoUrl();
    const extra = id === 'contact' ? `<div class="acts">${repo ? `<a class="btn pri" href="${esc(repo)}/issues/new" target="_blank" rel="noopener noreferrer">${t('فتح بلاغ على GitHub|Open a GitHub issue')}</a>` : `<p class="empty">${t('يُستضاف هذا النسخ على نطاق خاص؛ تواصل مع مالك الموقع عبر وسيلة التواصل المنشورة على النطاق نفسه.|This copy is hosted on a custom domain; contact the site owner through the contact method published on the same domain.')}</p>`}<button type="button" class="btn" data-a="copytpl">${ic('copy')}${t('نسخ قالب البلاغ|Copy report template')}</button></div>` : '';
    return `<h1 class="pt">${esc(t(LG.find(l => l[0] === id)[1]))}</h1><div class="card glass legal">${S.lang === 'ar' || S.lang === 'en' ? '' : `<div class="note">${t('النص القانوني متاح بالعربية والإنجليزية؛ تُعرض النسخة الإنجليزية.|The legal text is available in Arabic and English; the English version is shown.')}</div>`}${html}${extra}<p class="legnav">${legalLinks()}</p></div>`;
  }

  /* ================= الإعدادات والمزيد والمشاركة ================= */
  const segW = (k, opts, cur) => `<div class="seg wrap">${opts.map(o => `<button type="button" data-a="set" data-k="${k}" data-v="${o[0]}" class="${String(cur) === String(o[0]) ? 'on' : ''}">${esc(o[1])}</button>`).join('')}</div>`;
  const srow = (label, sub, ctl) => `<div class="sr"><div>${label}${sub ? `<small>${sub}</small>` : ''}</div>${ctl}</div>`;
  function settingsView() {
    const dots = ACC.map(a => `<button type="button" class="dot d-${a}${S.accent === a ? ' on' : ''}" data-a="set" data-k="accent" data-v="${a}" aria-label="${a}"></button>`).join('');
    return `<h1 class="pt">${ic('gear')} ${t('الإعدادات|Settings')}</h1><div class="set">${shareCard()}${offlineCard()}
    <div class="card glass"><h3>${t('المظهر|Appearance')}</h3>
      ${srow(t('السمة|Theme'), '', seg('theme', [['system', 'تلقائي|Auto'], ['dark', 'ليلي|Dark'], ['light', 'نهاري|Light']], S.theme))}
      ${srow(t('لون التمييز|Accent color'), '', `<div class="dots">${dots}</div>`)}
      ${srow(t('حجم الخط|Text size'), t('يكبّر النصوص في كل الصفحات|Scales text across the app'), seg('fs', [['s', 'صغير|Small'], ['m', 'عادي|Normal'], ['l', 'كبير|Large'], ['xl', 'كبير جداً|Extra large']], S.fs))}
      ${srow(t('تقليل الحركة|Reduce motion'), t('يوقف الحركات الانتقالية والخلفية المتحركة|Turns off transitions and the animated background'), sw('motion', S.motion))}</div>
    <div class="card glass"><h3>${t('اللغة والحساب|Language & calculation')}</h3>
      ${srow(t('اللغة|Language'), '', segW('lang', C.LANGS.map(l => [l[0], l[1]]), S.lang))}
      ${srow(t('دقة عرض النتائج|Result precision'), t('عدد الخانات العشرية في الأدوات (الآلة الحاسبة تعرض حتى 12 رقماً معنوياً)|Decimal places in the tools (the calculator shows up to 12 significant digits)'), segW('prec', [['auto', t('تلقائي|Auto')], ['2', '2'], ['4', '4'], ['6', '6'], ['8', '8']], S.prec))}
      ${srow(t('وحدة الزوايا الافتراضية|Default angle unit'), '', seg('deg', [[1, 'DEG|DEG'], [0, 'RAD|RAD']], S.deg ? 1 : 0))}</div>
    <div class="card glass"><h3>${t('التفاعل|Feedback')}</h3>
      ${srow(t('اهتزاز خفيف عند اللمس|Haptic feedback on keys'), t('على الأجهزة التي تدعمه|On supported devices'), sw('haptic', S.haptic))}
      ${srow(t('صوت النقر|Key click sound'), t('نغمة قصيرة يولّدها الجهاز، بلا ملفات صوتية|A short tone generated on-device; no audio files'), sw('sound', S.sound))}</div>
    <div class="card glass"><h3>${t('الخصوصية والبيانات|Privacy & data')}</h3>
      <p class="empty">${t('كل شيء يُحفظ على جهازك فقط ولا يُرسل لأي جهة: الإعدادات والمفضلة والسجل.|Everything is stored on your device only and never sent anywhere: settings, favorites and history.')}</p>
      ${srow(t('حفظ السجل والحاسبات المستخدمة|Save history & recent tools'), '', sw('saveHist', S.saveHist))}
      ${srow(t('نسخة احتياطية|Backup'), t('ملف JSON على جهازك|A JSON file on your device'), `<div class="acts"><button type="button" class="btn sm" data-a="export">${ic('download')}${t('تصدير|Export')}</button><button type="button" class="btn sm" data-a="import">${ic('copy')}${t('استيراد|Import')}</button></div>`)}
      ${srow(t('مسح السجل|Clear history'), '', `<button type="button" class="btn sm dng" data-a="clearh">${ic('trash')}${t('مسح|Clear')}</button>`)}
      ${srow(t('مسح المفضلة|Clear favorites'), '', `<button type="button" class="btn sm dng" data-a="clearf">${ic('trash')}${t('مسح|Clear')}</button>`)}
      ${srow(t('حذف كل بياناتي المحلية|Delete all my local data'), t('السجل والمفضلة والإعدادات|History, favorites and settings'), `<button type="button" class="btn sm dng" data-a="wipe">${ic('trash')}${t('حذف الكل|Delete all')}</button>`)}</div>
    <div class="card glass"><h3>${t('عن CALCORA|About CALCORA')}</h3>
      ${srow(t('الجولة التعريفية|Welcome tour'), '', `<button type="button" class="btn sm" data-a="tour">${t('عرض|Show')}</button>`)}
      <div class="sr links">${legalLinks()}</div><p class="empty">CALCORA v${VER}</p></div></div>
    <input type="file" id="impf" accept="application/json,.json" class="hide">`;
  }
  const shareView = () => `<h1 class="pt">${ic('share')} ${t('مشاركة وتثبيت|Share & install')}</h1><div class="set">${shareCard()}${offlineCard()}</div>`;
  function moreView() {
    return `<h1 class="pt">${ic('dots')} ${t('المزيد من الأدوات|More tools')}</h1><div class="set">
    <div class="card glass about"><h3>CALCORA — Every Calculation, One Place.</h3><p>${t('منصة حاسبات رقمية تضم الحاسبة الأساسية والعلمية، والنسب المئوية، والحاسبات المالية، والتاريخ والوقت، ومحوّل الوحدات، والحاسبات الهندسية والمعمارية.|A digital calculator platform with basic and scientific calculators, percentages, finance, date & time, unit conversion, and geometry & architecture tools.')}</p>
    <p>${t('كل العمليات تُنفَّذ داخل جهازك بمحلل رياضي آمن (دون eval) ولا تُرسل أي بيانات إلى أي خادم.|Every calculation runs on your device with a safe expression parser (no eval) and no data is sent to any server.')}</p></div>
    <div class="card glass"><div class="inst">${instBtn()}<div><b>${t('ثبّت التطبيق|Install the app')}</b><br><small class="mut">${t('للعمل بملء الشاشة ودون إنترنت.|For full-screen use and offline access.')}</small></div></div>
      <div class="acts"><a class="btn" href="#/share">${ic('share')}${t('مشاركة وتثبيت|Share & install')}</a><a class="btn" href="#/settings">${ic('gear')}${t('الإعدادات|Settings')}</a></div></div>
    <div class="card glass"><h3>${t('اختصارات لوحة المفاتيح|Keyboard shortcuts')}</h3><p><span class="kbd">0-9 + − * /</span><span class="kbd">( )</span><span class="kbd">^</span><span class="kbd">!</span><span class="kbd">%</span><span class="kbd">Enter</span> = <span class="kbd">Backspace</span> ⌫ <span class="kbd">Esc</span> C</p></div>
    <div class="card glass"><h3>${t('قانوني وشفافية|Legal & transparency')}</h3><div class="links">${legalLinks()}</div></div>
    <div class="card glass"><h3>${t('تنبيهات|Notes')}</h3><p class="empty">${t('الحاسبات المالية أدوات حسابية عامة وليست خدمات أو استشارات مالية. نتائج الحاسبات المعمارية تقديرات مبدئية ولا تغني عن مراجعة المهندس المختص.|The finance tools are general arithmetic, not financial services or advice. Architecture results are preliminary estimates and do not replace a qualified engineer.')}</p></div></div>`;
  }

  /* ================= التوجيه ================= */
  function parseHash() { const h = location.hash.replace(/^#\/?/, '').split('/'); R = { n: h[0] || 'home', a: decodeURIComponent(h.slice(1).join('/') || '') }; }
  function view() {
    const m = $('#main'); if (!m) return; let html;
    switch (R.n) {
      case 'cat': html = catView(R.a); break; case 'tool': html = toolView(R.a); break; case 'fav': html = favView(); break;
      case 'history': html = histView(); break; case 'settings': html = settingsView(); break; case 'more': html = moreView(); break; case 'share': html = shareView(); break; case 'legal': html = legalView(R.a); break;
      default: R.n = 'home'; html = homeView();
    }
    m.innerHTML = html; markActive(); applyWhen();
    if (R.n === 'share' || R.n === 'settings') { drawQR(); offStatus(); }
    if (R.n === 'home') paint();
    const nm = R.n === 'tool' && toolOf(R.a) ? t(toolOf(R.a).name) : R.n === 'cat' && catOf(R.a) ? t(catOf(R.a).n) : '';
    document.title = nm ? nm + ' — CALCORA' : BASE_TITLE;
  }
  function route() { parseHash(); view(); window.scrollTo(0, 0); }

  /* ================= البحث ================= */
  function search(q, box) {
    q = q.trim().toLowerCase(); if (!q) { box.classList.add('hide'); return; }
    const words = q.split(/\s+/);
    const pool = [...CATS.filter(c => !['basic', 'sci'].includes(c.id)).map(c => ({ href: c.id === 'more' ? '#/more' : '#/cat/' + c.id, ic: c.ic, n: c.n })), ...TL.map(x => ({ href: '#/tool/' + x.id, ic: x.ic, n: x.name, c: catOf(x.cat).n }))];
    const res = pool.filter(x => { const h = (x.n + ' ' + (x.c || '')).toLowerCase().replace(/\|/g, ' '); return words.every(w => h.includes(w)); }).slice(0, 8);
    box.innerHTML = res.length ? res.map(x => `<a href="${x.href}">${ic(x.ic)}<span>${esc(t(x.n))}</span></a>`).join('') : `<p>${t('لا توجد نتائج|No results')}</p>`;
    box.classList.remove('hide');
  }

  /* ================= التثبيت PWA ================= */
  let deferred = null, installed = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  addEventListener('appinstalled', () => { installed = true; deferred = null; if (R.n === 'settings' || R.n === 'more') view(); toast(t('تم تثبيت التطبيق ✓|App installed ✓')); });
  function modal(html) {
    const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="glass" role="dialog" aria-modal="true">${html}<button type="button" class="btn pri" data-a="closem">${t('حسناً|OK')}</button></div>`;
    document.body.appendChild(m); $('.btn', m).focus();
  }
    /* ================= الأحداث ================= */
  document.addEventListener('click', e => {
    if (e.target.id === 'cr' && cs.expr) { copy($('#cr').textContent); return; }
    if (!e.target.closest('.srch')) $$('.sres').forEach(b => b.classList.add('hide'));
    if (!e.target.closest('.lw')) $$('.lmenu').forEach(m => m.classList.add('hide'));
    const lab = e.target.closest('.srch label');
    if (lab && $('#body').classList.contains('col') && lab.closest('.sb')) { S.collapsed = false; save(); $('#body').classList.remove('col'); $('input', lab).focus(); return; }
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, d = b.dataset;
    switch (a) {
      case 'k': feedback(); press(d.k); break;
      case 'deg': S.deg = d.v === '1'; save(); $$('[data-a=deg]').forEach(x => x.classList.toggle('on', (x.dataset.v === '1') === S.deg)); paint(); break;
      case 'mode':
        if (d.v === 'more') { location.hash = '#/cat/all'; break; }
        S.sci = d.v === 'sci'; save(); if (R.n !== 'home') { /* الرابط نفسه ينقل للرئيسية */ } else { const c = $('#calc'); if (c) c.classList.toggle('sci', S.sci); $$('.modes [data-v]').forEach(x => x.classList.toggle('on', x.dataset.v === d.v)); markActive(); }
        break;
      case 'theme': S.theme = curTheme() === 'dark' ? 'light' : 'dark'; save(); applyTheme(); if (R.n === 'settings') view(); break;
      case 'langmenu': $('.lmenu').classList.toggle('hide'); break;
      case 'setlang': if (C.LANGS.some(l => l[0] === d.v)) { S.lang = d.v; save(); applyTheme(); shell(); view(); if (tour) renderTour(); } break;
      case 'shareapp': shareApp(); break;
      case 'copylink': copy(appUrl()); break;
      case 'dlqr': dlQR(); break;
      case 'offline': offDownload(); break;
      case 'export': exportData(); break;
      case 'import': $('#impf').click(); break;
      case 'tour': startTour(true); break;
      case 'tournext': tourStep(1); break;
      case 'tourback': tourStep(-1); break;
      case 'tourclose': endTour(); break;
      case 'copytpl': copy('CALCORA v' + VER + '\n' + t('نوع البلاغ (خطأ / ثغرة / ملكية فكرية / اقتراح):|Report type (bug / vulnerability / IP / suggestion):') + '\n' + t('الوصف:|Description:') + '\n' + t('خطوات إعادة المشكلة:|Steps to reproduce:') + '\n'); break;
      case 'collapse': S.collapsed = !S.collapsed; save(); $('#body').classList.toggle('col', S.collapsed); break;
      case 'fav': e.preventDefault(); toggleFav(d.id); break;
      case 'run': runTool(); break;
      case 'reset': delete FS[curTool.id]; view(); break;
      case 'swap': { const f = $('#main [data-id="' + curTool.swap[0] + '"]'), g = $('#main [data-id="' + curTool.swap[1] + '"]'), x = f.value; f.value = g.value; g.value = x; FS[curTool.id][curTool.swap[0]] = f.value; FS[curTool.id][curTool.swap[1]] = g.value; if ($('#res')) runTool(); break; }
      case 'copyr': copy(lastText); break;
      case 'sharer': share(lastText); break;
      case 'openh': { const h = S.hist[+d.i]; if (!h) break; if (h.k === 'c') { cs = { expr: h.expr, num: 0, lp: null, fresh: false, err: '' }; if (R.n === 'home') paint(); else location.hash = '#/home'; } else location.hash = '#/tool/' + h.tid; break; }
      case 'copyh': { const h = S.hist[+d.i]; if (h) copy(h.k === 'c' ? `${h.expr} = ${h.res}` : h.full); break; }
      case 'shareh': { const h = S.hist[+d.i]; if (h) share(h.k === 'c' ? `CALCORA\n${h.expr} = ${h.res}` : h.full); break; }
      case 'copyall': copy('CALCORA\n' + S.hist.map(h => h.k === 'c' ? `${h.expr} = ${h.res}` : `${h.title} → ${h.main}`).join('\n')); break;
      case 'delh': S.hist.splice(+d.i, 1); save(); view(); break;
      case 'clearh': if (confirm(t('مسح السجل بالكامل؟|Clear the entire history?'))) { S.hist = []; S.recent = []; S.stats = {}; save(); view(); toast(t('تم مسح السجل|History cleared')); } break;
      case 'clearf': if (confirm(t('مسح كل المفضلة؟|Clear all favorites?'))) { S.fav = []; save(); view(); toast(t('تم مسح المفضلة|Favorites cleared')); } break;
      case 'wipe': if (confirm(t('سيتم حذف السجل والمفضلة والإعدادات من هذا الجهاز. متابعة؟|History, favorites and settings will be deleted from this device. Continue?'))) { try { localStorage.removeItem(KEY); } catch (_) { } S = JSON.parse(JSON.stringify(DEF)); Object.keys(FS).forEach(k => delete FS[k]); cs = { expr: '', num: 0, lp: null, fresh: false, err: '' }; applyTheme(); shell(); view(); toast(t('تم حذف البيانات|Data deleted')); } break;
      case 'set': {
        const k = d.k, v = d.v; if (k === 'deg') S.deg = v === '1'; else if (['theme', 'accent', 'lang', 'fs', 'prec'].includes(k)) S[k] = v;
        save(); applyTheme(); if (k === 'lang') shell(); view(); break;
      }
      case 'toggle': if (['saveHist', 'haptic', 'sound', 'motion'].includes(d.k)) { S[d.k] = !S[d.k]; save(); applyTheme(); view(); } break;
      case 'install': install(b).then(ok => { if (ok && tour && tour.steps[tour.i] === 'install') tourStep(1); }); break;
      case 'closem': b.closest('.modal').remove(); break;
    }
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.a === 'srch') return search(el.value, el.closest('.srch').querySelector('.sres'));
    if (el.dataset.id && curTool && R.n === 'tool') { (FS[curTool.id] = FS[curTool.id] || {})[el.dataset.id] = el.type === 'checkbox' ? el.checked : el.value; if (el.tagName === 'SELECT') applyWhen(); }
  });
  document.addEventListener('keydown', e => {
    const el = e.target;
    if (el.dataset && el.dataset.a === 'srch') {
      if (e.key === 'Enter') { const a = $('a', el.closest('.srch').querySelector('.sres')); if (a) { e.preventDefault(); location.hash = a.getAttribute('href'); el.value = ''; $$('.sres').forEach(b => b.classList.add('hide')); } }
      if (e.key === 'Escape') { el.value = ''; $$('.sres').forEach(b => b.classList.add('hide')); }
    } else if (e.key === 'Enter' && R.n === 'tool' && el.matches && el.matches('.f input:not([type=checkbox]),.f select')) { e.preventDefault(); runTool(); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'impf') { const f = e.target.files[0]; e.target.value = ''; importData(f); return; }
    if (e.target.dataset && e.target.dataset.id && R.n === 'tool') { const el = e.target; (FS[curTool.id] = FS[curTool.id] || {})[el.dataset.id] = el.type === 'checkbox' ? el.checked : el.value; applyWhen(); } });
  /* إغلاق نتائج البحث عند اختيار نتيجة */
  document.addEventListener('click', e => { if (e.target.closest('.sres a')) { $$('.srch input').forEach(i => i.value = ''); $$('.sres').forEach(b => b.classList.add('hide')); } });
  addEventListener('hashchange', route);

  /* ================= Service Worker (مع إشعار تحديث) ================= */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const had = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloaded) return; reloaded = true; location.reload(); });
    addEventListener('load', () => navigator.serviceWorker.register('sw.js', { scope: './' }).then(reg => {
      reg.addEventListener('updatefound', () => { const nw = reg.installing; if (nw) nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) toast(t('يتوفر تحديث جديد|A new version is available'), { label: t('تحديث|Update'), fn: () => nw.postMessage('SKIP') }); }); });
    }).catch(() => { }));
  }

  /* ================= الإقلاع ================= */
  if (!matchMedia('(min-width:1100px)').matches && S.collapsed) { /* الحالة المطوية تخص الشاشات العريضة فقط */ }
  applyTheme(); shell(); route();
  /* بعد المقدمة (5 ثوانٍ) يبدأ الترحيب لأول زيارة: تثبيت ثم ترحيب ثم المزايا */
  const afterIntro = () => {
    if (window.__latest === 'timeout' || window.__latest === 'stale') toast(t('تعذّر التأكد من آخر نسخة؛ تعمل النسخة المحفوظة.|Could not confirm the latest version; the saved version is running.'));
    if (!S.onboarded) setTimeout(() => startTour(false), 250);
  };
  if (window.__introDone) afterIntro(); else addEventListener('calcora-intro-end', afterIntro, { once: true });
})();
