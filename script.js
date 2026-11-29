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
  const KEY = 'calcora.v1';
  const DEF = { theme: 'system', accent: 'cyan', lang: 'ar', saveHist: true, haptic: true, sci: false, deg: true, collapsed: false, fav: [], hist: [], recent: [], stats: {} };
  let S = JSON.parse(JSON.stringify(DEF));
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* التخزين غير متاح */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ممتلئ/ممنوع */ } };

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
    const d = curTheme(), h = document.documentElement;
    h.dataset.theme = d; h.dataset.ac = S.accent; h.lang = S.lang; h.dir = S.lang === 'ar' ? 'rtl' : 'ltr'; C.lang = S.lang;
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
    $$(`[data-a=fav][data-id="${id}"]`).forEach(b => b.classList.toggle('on', isFav(id)));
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
      if (!lone(c.expr)) addHist({ k: 'c', expr: c.expr, res: C.plain(r) });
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
    r.textContent = big; r.className = 'd-res' + (c.err ? ' err' : big.length > 16 ? ' s' : big.length > 10 ? ' m' : '');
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
    return `<div class="hrow"><button type="button" class="use" data-a="openh" data-i="${i}">${main}</button>${full ? `<small class="em" style="color:var(--mut);font-size:.78rem">${esc(when)}</small><button type="button" class="ibtn" data-a="shareh" data-i="${i}" aria-label="${t('مشاركة|Share')}">${ic('share')}</button>` : ''}<button type="button" class="ibtn" data-a="copyh" data-i="${i}" aria-label="${t('نسخ|Copy')}">${ic('copy')}</button>${full ? `<button type="button" class="ibtn" data-a="delh" data-i="${i}" aria-label="${t('حذف|Delete')}">${ic('trash')}</button>` : ''}</div>`;
  };
  const histCard = () => `<h3>${ic('clock')}<span style="flex:1">${t('سجل العمليات|History')}</span><a href="#/history">${t('عرض الكل|View all')}</a></h3>` + (S.hist.length ? S.hist.slice(0, 4).map((e, i) => hrow(e, i)).join('') : `<p class="empty">${t('لا توجد عمليات بعد. ابدأ بحساب شيء ما.|No calculations yet. Start calculating.')}</p>`);
  const chip = id => { const x = toolOf(id); return x ? `<a class="chip" href="#/tool/${id}">${ic(x.ic)}${esc(t(x.name))}</a>` : ''; };
  const tcard = x => `<div class="tc glass"><a href="#/tool/${x.id}">${ic(x.ic)}<span>${esc(t(x.name))}</span></a><button type="button" class="ibtn ${isFav(x.id) ? 'on' : ''}" data-a="fav" data-id="${x.id}" aria-label="${t('المفضلة|Favorite')}">${ic('heart')}</button></div>`;
  const searchHTML = () => `<div class="srch"><label>${ic('search')}<input type="search" data-a="srch" placeholder="${t('ابحث عن حاسبة...|Search calculators…')}" autocomplete="off" enterkeyhint="search" aria-label="${t('ابحث عن حاسبة|Search calculators')}"></label><div class="sres hide"></div></div>`;

  function shell() {
    const d = curTheme();
    const nav = [['home', 'home', 'الرئيسية|Home'], ['fav', 'star', 'المفضلة|Favorites'], ['history', 'clock', 'سجل العمليات|History'], ['settings', 'gear', 'الإعدادات|Settings']];
    const sb = [['all', 'grid', 'جميع الحاسبات|All calculators', '#/cat/all'], ...CATS.map(c => [c.id, c.ic, c.n, c.id === 'basic' || c.id === 'sci' ? '#/home' : '#/' + (c.id === 'more' ? 'more' : 'cat/' + c.id)])];
    $('#app').innerHTML = `
    <header class="hdr"><a class="logo" href="#/home" aria-label="CALCORA">${LOGO}<span><b>CALCORA</b><small>Every Calculation, One Place.</small></span></a>
      <nav class="nav only-d">${nav.map(n => `<a href="#/${n[0]}" data-h="${n[0]}">${ic(n[1])}<span>${t(n[2])}</span></a>`).join('')}</nav><span class="sp"></span>
      <button type="button" class="tg" role="switch" aria-checked="${d === 'dark'}" data-a="theme" aria-label="${t('تبديل الوضع الليلي/النهاري|Toggle dark/light mode')}"><i></i></button>
      <button type="button" class="lang only-d" data-a="lang">${ic('globe')}<span>${S.lang === 'ar' ? 'العربية' : 'English'}</span></button>
      <a class="gear pill only-m" href="#/settings" aria-label="${t('الإعدادات|Settings')}">${ic('gear')}</a></header>
    <div class="body${S.collapsed ? ' col' : ''}" id="body">
      <aside class="sb glass"><div class="sb-h"><b>${t('الحاسبات|Calculators')}</b><button type="button" data-a="collapse" aria-label="${t('طي/توسيع القائمة|Collapse menu')}">${ic('grid')}</button></div>${searchHTML()}
        <nav aria-label="${t('الأقسام|Sections')}">${sb.map(s => `<a href="${s[3]}" data-s="${s[0]}" ${s[0] === 'basic' || s[0] === 'sci' ? `data-a="mode" data-v="${s[0]}"` : ''} title="${esc(t(s[2]))}">${ic(s[1])}<span class="lbl">${t(s[2])}</span></a>`).join('')}</nav>
        <div class="promo"><b>${t('أسرع وأدق|Faster & more accurate')}</b><small>${t('في كل حساباتك|In all your calculations')}</small><a class="btn sm" href="#/more">${t('اكتشف المزيد|Discover more')}</a></div></aside>
      <main id="main"></main></div>
    <footer class="ftr glass only-d"><span class="ok">${ic('check')}${t('يعمل بدون إنترنت|Works offline')}</span><span>© CALCORA — ${t('كل حساباتك في مكان واحد|Every calculation, one place')}</span><span class="dv">${t('متوافق مع جميع الأجهزة|Works on all devices')} ${ic('monitor')}${ic('tablet')}${ic('phone')}</span></footer>
    <nav class="liquid" aria-label="${t('التنقل|Navigation')}">${[['home', 'home', 'الرئيسية|Home', '#/home'], ['fav', 'heart', 'المفضلة|Favorites', '#/fav'], ['history', 'clock', 'السجل|History', '#/history'], ['all', 'star', 'الأدوات|Tools', '#/cat/all']].map(n => `<a href="${n[3]}" data-b="${n[0]}">${ic(n[1])}<span>${t(n[2])}</span></a>`).join('')}</nav>`;
  }
  function markActive() {
    const sec = R.n === 'tool' && toolOf(R.a) ? toolOf(R.a).cat : R.n === 'cat' ? R.a : R.n === 'more' ? 'more' : null;
    const h = R.n, s = R.n === 'home' ? (S.sci ? 'sci' : 'basic') : sec, b = ['home', 'fav', 'history'].includes(R.n) ? R.n : R.n === 'settings' ? '' : 'all';
    $$('[data-h]').forEach(a => a.classList.toggle('on', a.dataset.h === h));
    $$('[data-s]').forEach(a => a.classList.toggle('on', a.dataset.s === s));
    $$('[data-b]').forEach(a => a.classList.toggle('on', a.dataset.b === b));
  }

  /* ================= الصفحات ================= */
  const FS = {};            /* قيم الحقول المحفوظة أثناء الجلسة */
  let R = { n: 'home', a: '' }, curTool = null, lastText = '', ins = [];

  function homeView() {
    const qm = ['pct', 'fin', 'dt', 'units', 'eng', 'more'].map(id => { const c = catOf(id); return `<a href="#/${id === 'more' ? 'more' : 'cat/' + id}">${ic(c.ic)}<span>${t(c.s)}</span></a>`; }).join('');
    const fav = S.fav.filter(toolOf).slice(0, 12), rec = S.recent.filter(toolOf).slice(0, 8);
    return `<div class="home"><section><p class="welcome">${t('أهلاً بك في|Welcome to')} <b>CALCORA</b> — ${t('كل حساباتك في مكان واحد.|every calculation in one place.')}</p>
      <div class="msearch only-m" style="gap:10px;align-items:center;margin-bottom:12px"><div style="flex:1">${searchHTML()}</div><a class="hbtn pill" style="width:50px;height:50px;border-radius:16px" href="#/cat/all" aria-label="${t('جميع الحاسبات|All calculators')}">${ic('grid')}</a></div>
      ${calcHTML()}</section>
      <aside class="side"><div class="card glass hc" id="hc">${histCard()}</div>
      <div class="card glass qc"><h3>${ic('bolt')}<span style="flex:1">${t('أدوات سريعة|Quick tools')}</span></h3><div class="qg">${QUICK.map(q => { const x = toolOf(q[0]); return `<a href="#/tool/${q[0]}">${ic(x.ic)}<span>${t(q[1])}</span></a>`; }).join('')}</div></div>
      <div class="qm">${qm}</div></aside></div>
    <section class="sec"><h2>${t('الأقسام|Sections')}</h2><div class="cats">${CATS.filter(c => !['basic', 'sci'].includes(c.id)).map(c => `<a class="cc glass" href="#/${c.id === 'more' ? 'more' : 'cat/' + c.id}">${ic(c.ic)}<span>${t(c.n)}<small>${c.id === 'more' ? t('عن المنصة والإعدادات|About & settings') : TL.filter(x => x.cat === c.id).length + ' ' + t('أداة|tools')}</small></span></a>`).join('')}</div></section>
    <section class="sec"><h2>${t('الأكثر استخداماً|Most used')}</h2><div class="chips">${mostUsed().map(chip).join('')}</div></section>
    <section class="sec"><h2>${t('آخر المستخدمة|Recently used')}</h2><div class="chips">${rec.length ? rec.map(chip).join('') : `<p class="empty">${t('ستظهر هنا الحاسبات التي تستخدمها.|Calculators you use will appear here.')}</p>`}</div></section>
    <section class="sec"><h2>${t('المفضلة|Favorites')}</h2><div class="chips">${fav.length ? fav.map(chip).join('') : `<p class="empty">${t('اضغط ♥ داخل أي حاسبة لإضافتها هنا.|Tap ♥ inside any calculator to add it here.')}</p>`}</div></section>
    <section class="sec about card glass"><h3>${t('عن المنصة|About')}</h3><p>${t('CALCORA منصة حاسبات مجانية تعمل بالكامل داخل جهازك: لا حسابات ولا خوادم ولا إنترنت بعد التحميل الأول، وبياناتك تبقى معك.|CALCORA is a free calculator platform that runs entirely on your device: no accounts, no servers, no internet after the first load, and your data stays with you.')}</p></section>`;
  }
  function catView(id) {
    if (id === 'all') {
      return `<h1 class="pt">${t('جميع الحاسبات|All calculators')}</h1><div class="msearch only-m" style="margin-bottom:12px">${searchHTML()}</div>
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
      out.innerHTML = `<div class="res" id="res"><div class="rmain"><small>${t(rows[0][0])}</small><b>${esc(rows[0][1])}</b></div>${rows.slice(1).map(x => `<div class="rr"><span>${t(x[0])}</span><b>${esc(x[1])}</b></div>`).join('')}
      <h4>${t('المعادلة المستخدمة|Formula used')}</h4><code>${esc(r.f)}</code><h4>${t('طريقة الحساب|How it is calculated')}</h4><p>${t(r.n)}</p>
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
    return `<h1 class="pt">${ic('star')} ${t('المفضلة|Favorites')}</h1>` + (l.length ? `<div class="tgrid">${l.map(tcard).join('')}</div>` : `<div class="card glass"><p class="empty">${t('لا توجد حاسبات مفضلة بعد. افتح أي حاسبة واضغط أيقونة القلب لحفظها هنا.|No favorites yet. Open any calculator and tap the heart to save it here.')}</p><a class="btn pri" href="#/cat/all">${t('تصفح الحاسبات|Browse calculators')}</a></div>`);
  }
  function histView() {
    return `<h1 class="pt">${ic('clock')} ${t('سجل العمليات|History')}</h1><div class="card glass">${!S.saveHist ? `<div class="note">${t('حفظ السجل معطّل حالياً. يمكنك تفعيله من الإعدادات.|History saving is off. You can turn it on in Settings.')}</div>` : ''}
    ${S.hist.length ? S.hist.map((e, i) => hrow(e, i, true)).join('') + `<div class="acts"><button type="button" class="btn" data-a="copyall">${ic('copy')}${t('نسخ السجل كنص|Copy history as text')}</button><button type="button" class="btn dng" data-a="clearh">${ic('trash')}${t('مسح السجل بالكامل|Clear all history')}</button></div>` : `<p class="empty">${t('السجل فارغ.|History is empty.')}</p>`}</div>`;
  }
  const seg = (k, opts, cur) => `<div class="seg">${opts.map(o => `<button type="button" data-a="set" data-k="${k}" data-v="${o[0]}" class="${String(cur) === String(o[0]) ? 'on' : ''}">${t(o[1])}</button>`).join('')}</div>`;
  const sw = (k, on) => `<button type="button" class="sw" role="switch" aria-checked="${on}" data-a="toggle" data-k="${k}"></button>`;
  const instBtn = () => `<button type="button" class="dlb${installed ? ' done' : ''}" data-a="install" aria-label="${t('تثبيت التطبيق|Install app')}"><svg class="ring" viewBox="0 0 76 76"><circle cx="38" cy="38" r="36"/></svg><span class="sq"></span>${ic(installed ? 'check' : 'download')}</button>`;
  function settingsView() {
    const dots = [['cyan', '#22b8ff', '#0a6cff'], ['violet', '#a78bfa', '#6d4aff'], ['emerald', '#2ee6a6', '#08a273'], ['amber', '#ffc43c', '#f08400']];
    return `<h1 class="pt">${ic('gear')} ${t('الإعدادات|Settings')}</h1><div class="set"><div class="card glass">
    <div class="sr"><div>${t('المظهر|Theme')}</div>${seg('theme', [['system', 'تلقائي|Auto'], ['dark', 'ليلي|Dark'], ['light', 'نهاري|Light']], S.theme)}</div>
    <div class="sr"><div>${t('لون التمييز|Accent color')}</div><div class="dots">${dots.map(d => `<button type="button" class="dot ${S.accent === d[0] ? 'on' : ''}" style="--c1:${d[1]};--c2:${d[2]}" data-a="set" data-k="accent" data-v="${d[0]}" aria-label="${d[0]}"></button>`).join('')}</div></div>
    <div class="sr"><div>${t('اللغة|Language')}</div>${seg('lang', [['ar', 'العربية|العربية'], ['en', 'English|English']], S.lang)}</div>
    <div class="sr"><div>${t('وحدة الزوايا الافتراضية|Default angle unit')}</div>${seg('deg', [[1, 'DEG|DEG'], [0, 'RAD|RAD']], S.deg ? 1 : 0)}</div>
    <div class="sr"><div>${t('اهتزاز خفيف عند اللمس|Haptic feedback on keys')}<small>${t('على الأجهزة التي تدعمه|On supported devices')}</small></div>${sw('haptic', S.haptic)}</div>
    <div class="sr"><div>${t('حفظ السجل والحاسبات المستخدمة|Save history & recent tools')}<small>${t('محلياً في جهازك فقط|Locally on your device only')}</small></div>${sw('saveHist', S.saveHist)}</div></div>
    <div class="card glass"><div class="sr"><div>${t('تثبيت CALCORA كتطبيق|Install CALCORA as an app')}<small>${installed ? t('التطبيق مثبّت|Installed') : t('يعمل بعدها دون إنترنت|Then it works offline')}</small></div>${instBtn()}</div></div>
    <div class="card glass"><div class="sr"><div>${t('مسح السجل|Clear history')}</div><button type="button" class="btn sm dng" data-a="clearh">${ic('trash')}${t('مسح|Clear')}</button></div>
    <div class="sr"><div>${t('مسح المفضلة|Clear favorites')}</div><button type="button" class="btn sm dng" data-a="clearf">${ic('trash')}${t('مسح|Clear')}</button></div>
    <div class="sr"><div>${t('حذف كل بياناتي المحلية|Delete all my local data')}<small>${t('السجل والمفضلة والإعدادات|History, favorites and settings')}</small></div><button type="button" class="btn sm dng" data-a="wipe">${ic('trash')}${t('حذف الكل|Delete all')}</button></div></div></div>`;
  }
  function moreView() {
    return `<h1 class="pt">${ic('dots')} ${t('المزيد من الأدوات|More tools')}</h1><div class="set">
    <div class="card glass about"><h3>CALCORA — Every Calculation, One Place.</h3><p>${t('منصة حاسبات رقمية تضم الحاسبة الأساسية والعلمية، والنسب المئوية، والحاسبات المالية، والتاريخ والوقت، ومحوّل الوحدات، والحاسبات الهندسية والمعمارية.|A digital calculator platform with basic and scientific calculators, percentages, finance, date & time, unit conversion, and geometry & architecture tools.')}</p>
    <p>${t('كل العمليات تُنفَّذ داخل جهازك بمحلل رياضي آمن (دون eval) ولا تُرسل أي بيانات إلى أي خادم.|Every calculation runs on your device with a safe expression parser (no eval) and no data is sent to any server.')}</p></div>
    <div class="card glass"><h3>${t('اختصارات لوحة المفاتيح|Keyboard shortcuts')}</h3><p><span class="kbd">0-9 + − * /</span><span class="kbd">( )</span><span class="kbd">^</span><span class="kbd">!</span><span class="kbd">%</span><span class="kbd">Enter</span> = <span class="kbd">Backspace</span> ⌫ <span class="kbd">Esc</span> C</p></div>
    <div class="card glass"><div class="inst">${instBtn()}<div><b>${t('ثبّت التطبيق|Install the app')}</b><br><small style="color:var(--mut)">${t('للعمل بملء الشاشة ودون إنترنت.|For full-screen use and offline access.')}</small></div></div></div>
    <div class="card glass"><h3>${t('تنبيهات|Notes')}</h3><p class="empty">${t('الحاسبات المالية أدوات حسابية عامة وليست خدمات أو استشارات مالية. نتائج الحاسبات المعمارية تقديرات مبدئية ولا تغني عن مراجعة المهندس المختص.|The finance tools are general arithmetic, not financial services or advice. Architecture results are preliminary estimates and do not replace a qualified engineer.')}</p></div></div>`;
  }

  /* ================= التوجيه ================= */
  function parseHash() { const h = location.hash.replace(/^#\/?/, '').split('/'); R = { n: h[0] || 'home', a: decodeURIComponent(h.slice(1).join('/') || '') }; }
  function view() {
    const m = $('#main'); if (!m) return; let html;
    switch (R.n) {
      case 'cat': html = catView(R.a); break; case 'tool': html = toolView(R.a); break; case 'fav': html = favView(); break;
      case 'history': html = histView(); break; case 'settings': html = settingsView(); break; case 'more': html = moreView(); break;
      default: R.n = 'home'; html = homeView();
    }
    m.innerHTML = html; markActive(); applyWhen();
    if (R.n === 'home') paint();
    const nm = R.n === 'tool' && toolOf(R.a) ? t(toolOf(R.a).name) : R.n === 'cat' && catOf(R.a) ? t(catOf(R.a).n) : '';
    document.title = (nm ? nm + ' — ' : '') + 'CALCORA';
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
  async function install(btn) {
    if (installed) return toast(t('التطبيق مثبّت بالفعل|The app is already installed'));
    if (deferred) {
      btn.classList.add('busy'); deferred.prompt();
      const r = await deferred.userChoice.catch(() => ({})); deferred = null; btn.classList.remove('busy');
      if (r.outcome === 'accepted') { btn.classList.add('done'); installed = true; }
      return;
    }
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    modal(`<h3>${t('تثبيت CALCORA|Install CALCORA')}</h3><ol>${ios ? `<li>${t('اضغط زر المشاركة في Safari.|Tap the Share button in Safari.')}</li><li>${t('اختر «إضافة إلى الشاشة الرئيسية».|Choose “Add to Home Screen”.')}</li>` : `<li>${t('افتح قائمة المتصفح (⋮ أو ⋯).|Open the browser menu (⋮ or ⋯).')}</li><li>${t('اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».|Choose “Install app” or “Add to Home screen”.')}</li>`}</ol>`);
  }

  /* ================= الأحداث ================= */
  document.addEventListener('click', e => {
    if (e.target.id === 'cr' && cs.expr) { copy($('#cr').textContent); return; }
    if (!e.target.closest('.srch')) $$('.sres').forEach(b => b.classList.add('hide'));
    const lab = e.target.closest('.srch label');
    if (lab && $('#body').classList.contains('col') && lab.closest('.sb')) { S.collapsed = false; save(); $('#body').classList.remove('col'); $('input', lab).focus(); return; }
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, d = b.dataset;
    switch (a) {
      case 'k': if (S.haptic && navigator.vibrate) navigator.vibrate(8); press(d.k); break;
      case 'deg': S.deg = d.v === '1'; save(); $$('[data-a=deg]').forEach(x => x.classList.toggle('on', (x.dataset.v === '1') === S.deg)); paint(); break;
      case 'mode':
        if (d.v === 'more') { location.hash = '#/cat/all'; break; }
        S.sci = d.v === 'sci'; save(); if (R.n !== 'home') { /* الرابط نفسه ينقل للرئيسية */ } else { const c = $('#calc'); if (c) c.classList.toggle('sci', S.sci); $$('.modes [data-v]').forEach(x => x.classList.toggle('on', x.dataset.v === d.v)); markActive(); }
        break;
      case 'theme': S.theme = curTheme() === 'dark' ? 'light' : 'dark'; save(); applyTheme(); if (R.n === 'settings') view(); break;
      case 'lang': S.lang = S.lang === 'ar' ? 'en' : 'ar'; save(); applyTheme(); shell(); view(); break;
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
        const k = d.k, v = d.v; if (k === 'deg') S.deg = v === '1'; else S[k] = v;
        save(); applyTheme(); if (k === 'lang') shell(); view(); break;
      }
      case 'toggle': S[d.k] = !S[d.k]; save(); view(); break;
      case 'install': install(b); break;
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
  document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.id && R.n === 'tool') { const el = e.target; (FS[curTool.id] = FS[curTool.id] || {})[el.dataset.id] = el.type === 'checkbox' ? el.checked : el.value; applyWhen(); } });
  /* إغلاق نتائج البحث عند اختيار نتيجة */
  document.addEventListener('click', e => { if (e.target.closest('.sres a')) { $$('.srch input').forEach(i => i.value = ''); $$('.sres').forEach(b => b.classList.add('hide')); } });
  addEventListener('hashchange', route);

  /* ================= Service Worker (مع إشعار تحديث) ================= */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const had = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloaded) return; reloaded = true; location.reload(); });
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => { const nw = reg.installing; if (nw) nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) toast(t('يتوفر تحديث جديد|A new version is available'), { label: t('تحديث|Update'), fn: () => nw.postMessage('SKIP') }); }); });
    }).catch(() => { }));
  }

  /* ================= الإقلاع ================= */
  if (!matchMedia('(min-width:1100px)').matches && S.collapsed) { /* الحالة المطوية تخص الشاشات العريضة فقط */ }
  applyTheme(); shell(); route();
})();
