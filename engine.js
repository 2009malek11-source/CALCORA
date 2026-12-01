/* =====================================================================
   CALCORA — engine.js
   المحرك: محلل تعبيرات رياضية آمن (بدون eval) + تنسيق الأرقام + الوحدات + التواريخ
   نصوص ثنائية اللغة بصيغة  'عربي|English'  تُحلّ عبر CALC.T()
   ===================================================================== */
(function (root) {
  'use strict';
  const C = { lang: 'ar' };

  /* ---------- اللغات: العربية والإنجليزية داخل النص، وغيرهما عبر قاموس مفتاحه النص الإنجليزي ---------- */
  C.LANGS = [['ar', 'العربية', 'rtl', 'ar'], ['en', 'English', 'ltr', 'en-US'], ['fr', 'Français', 'ltr', 'fr-FR'], ['es', 'Español', 'ltr', 'es-ES'], ['tr', 'Türkçe', 'ltr', 'tr-TR']];
  C.DICT = {};
  C.prec = null;                       /* دقة العرض العشرية المختارة (null = تلقائي) */
  C.T = s => {
    if (typeof s !== 'string') return s;
    const i = s.indexOf('|');
    if (i < 0) return s;
    if (C.lang === 'ar') return s.slice(0, i);
    const en = s.slice(i + 1);
    if (C.lang === 'en') return en;
    const d = C.DICT[C.lang];
    return (d && d[en]) || en;          /* ما لا ترجمة له يظهر بالإنجليزية */
  };
  const lc = () => (C.LANGS.find(l => l[0] === C.lang) || C.LANGS[1])[3];

  /* ---------- الأخطاء الحسابية ---------- */
  class CalcErr extends Error {}
  C.Err = CalcErr;
  const E = {
    syntax: 'صيغة غير صحيحة|Invalid expression',
    div0: 'لا يمكن القسمة على صفر|Cannot divide by zero',
    domain: 'عملية غير معرّفة رياضياً|Mathematically undefined',
    big: 'الناتج كبير جداً|Result is too large',
    fact: 'العاملي يتطلب عدداً صحيحاً من 0 إلى 170|Factorial needs an integer from 0 to 170'
  };
  C.E = E;

  /* تقريب إلى 12 رقماً معنوياً لإزالة ضجيج الفاصلة العائمة (0.1+0.2 = 0.3) */
  const clean = n => { const r = parseFloat(n.toPrecision(12)); return r === 0 ? 0 : r; };
  C.clean = clean;
  /* فحص: يمنع NaN و Infinity من الظهور للمستخدم */
  const chk = r => {
    if (Number.isNaN(r)) throw new CalcErr(E.domain);
    if (!Number.isFinite(r)) throw new CalcErr(E.big);
    return clean(r);
  };

  /* ---------- المحلل اللفظي ---------- */
  const NAMES = ['asin', 'acos', 'atan', 'sqrt', 'cbrt', 'sin', 'cos', 'tan', 'log', 'ln', 'abs', 'exp', 'pi', 'π', 'e', '√'];
  const FN = new Set(['asin', 'acos', 'atan', 'sqrt', 'cbrt', 'sin', 'cos', 'tan', 'log', 'ln', 'abs', 'exp', '√']);

  function tokenize(src) {
    const s = src
      .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632)
      .replace(/[×✕]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-')
      .replace(/٫/g, '.');
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      const rest = s.slice(i);
      let m = /^(\d+\.?\d*|\.\d+)/.exec(rest);
      if (m) { out.push({ t: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      const low = rest.toLowerCase();
      const nm = NAMES.find(n => low.startsWith(n));
      if (nm) { out.push(FN.has(nm) ? { t: 'f', v: nm } : { t: 'c', v: nm === 'e' ? Math.E : Math.PI }); i += nm.length; continue; }
      if ('+-*/^()!%'.includes(c)) { out.push({ t: c }); i++; continue; }
      throw new CalcErr(E.syntax);
    }
    return out;
  }

  /* ---------- المقيّم (نزول تعاودي) مع أولويات العمليات ---------- */
  C.evaluate = function (src, o = {}) {
    const deg = o.deg !== false;
    const T = tokenize(src);
    if (!T.length) throw new CalcErr(E.syntax);
    let p = 0;
    const tp = () => T[p] && T[p].t;
    const toR = x => deg ? x * Math.PI / 180 : x;
    const fromR = x => deg ? x * 180 / Math.PI : x;
    const z = x => Math.abs(x) < 1e-14 ? 0 : x;
    const dom = () => { throw new CalcErr(E.domain); };
    const F = {
      sin: x => z(Math.sin(toR(x))),
      cos: x => z(Math.cos(toR(x))),
      tan: x => { const a = toR(x); if (Math.abs(Math.cos(a)) < 1e-12) dom(); return z(Math.tan(a)); },
      asin: x => { if (Math.abs(x) > 1) dom(); return fromR(Math.asin(x)); },
      acos: x => { if (Math.abs(x) > 1) dom(); return fromR(Math.acos(x)); },
      atan: x => fromR(Math.atan(x)),
      log: x => { if (x <= 0) dom(); return Math.log10(x); },
      ln: x => { if (x <= 0) dom(); return Math.log(x); },
      sqrt: x => { if (x < 0) dom(); return Math.sqrt(x); },
      cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp
    };
    F['√'] = F.sqrt;

    const expr = () => {
      let v = term();
      while (tp() === '+' || tp() === '-') {
        const op = T[p++].t, s = p;
        let r = term();
        /* 200+10%  =>  200 + (10% من 200) */
        if (p - s === 2 && T[p - 1].t === '%' && T[s].t === 'n') r = v * r;
        v = chk(op === '+' ? v + r : v - r);
      }
      return v;
    };
    const term = () => {
      let v = unary();
      for (;;) {
        const t = T[p]; if (!t) break;
        if (t.t === '*' || t.t === '/') {
          p++; const r = unary();
          if (t.t === '/') { if (r === 0) throw new CalcErr(E.div0); v = chk(v / r); } else v = chk(v * r);
        } else if (t.t === '(' || t.t === 'f' || t.t === 'c' || (t.t === 'n' && [')', '!', '%', 'c'].includes(T[p - 1].t))) {
          v = chk(v * unary());                       /* ضرب ضمني: 2(3) 2π 3sin(x) */
        } else break;
      }
      return v;
    };
    const unary = () => {
      if (tp() === '-') { p++; return -unary(); }
      if (tp() === '+') { p++; return unary(); }
      return pw();
    };
    const pw = () => {
      const b = post();
      if (tp() === '^') {
        p++; const e = unary();
        if (b === 0 && e < 0) throw new CalcErr(E.div0);
        return chk(Math.pow(b, e));
      }
      return b;
    };
    const post = () => {
      let v = prim();
      while (tp() === '!' || tp() === '%') {
        if (T[p++].t === '!') {
          if (!Number.isInteger(v) || v < 0 || v > 170) throw new CalcErr(E.fact);
          let r = 1; for (let i = 2; i <= v; i++) r *= i; v = chk(r);
        } else v = chk(v / 100);
      }
      return v;
    };
    const close = () => { if (tp() === ')') p++; else if (p < T.length) throw new CalcErr(E.syntax); };
    const prim = () => {
      const t = T[p++];
      if (!t) throw new CalcErr(E.syntax);
      if (t.t === 'n' || t.t === 'c') return t.v;
      if (t.t === '(') { const v = expr(); close(); return v; }
      if (t.t === 'f') {
        let a;
        if (tp() === '(') { p++; a = expr(); close(); } else a = post();
        return chk(F[t.v](a));
      }
      throw new CalcErr(E.syntax);
    };
    const r = expr();
    if (p < T.length) throw new CalcErr(E.syntax);
    return clean(r);
  };

  /* ---------- تنسيق الأرقام ---------- */
  const loc = () => lc() + '-u-nu-latn';
  /* نص قابل للقراءة مرة أخرى بالمحلل (بدون فواصل آلاف) */
  C.plain = n => {
    n = clean(n); const a = Math.abs(n);
    if (a >= 1e15 || (a > 0 && a < 1e-9)) {
      const [m, e] = n.toExponential(11).split('e');
      return (parseFloat(m) + '×10^' + parseInt(e, 10)).replace(/-/g, '−');
    }
    return new Intl.NumberFormat('en-US', { useGrouping: false, maximumFractionDigits: 20 }).format(n).replace('-', '−');
  };
  /* تنسيق للعرض مع فواصل الآلاف */
  C.fmt = (n, dec = 4) => new Intl.NumberFormat(loc(), { maximumFractionDigits: dec > 0 && C.prec != null ? C.prec : dec }).format(clean(+n));
  /* تنسيق بعدد أرقام معنوية (للمحوّل) */
  C.fsig = (n, s = 10) => new Intl.NumberFormat(loc(), { maximumSignificantDigits: s }).format(+n);

  /* ---------- الوحدات: [المعامل إلى الوحدة الأساس, الاسم] ---------- */
  C.U = {
    len: { m: [1, 'متر (m)|Meter (m)'], cm: [0.01, 'سنتيمتر (cm)|Centimeter (cm)'], mm: [0.001, 'مليمتر (mm)|Millimeter (mm)'], km: [1000, 'كيلومتر (km)|Kilometer (km)'], in: [0.0254, 'بوصة (in)|Inch (in)'], ft: [0.3048, 'قدم (ft)|Foot (ft)'], yd: [0.9144, 'ياردة (yd)|Yard (yd)'], mi: [1609.344, 'ميل (mi)|Mile (mi)'] },
    area: { m2: [1, 'متر مربع (m²)|Square meter (m²)'], cm2: [1e-4, 'سنتيمتر مربع (cm²)|Square centimeter (cm²)'], km2: [1e6, 'كيلومتر مربع (km²)|Square kilometer (km²)'], ha: [1e4, 'هكتار (ha)|Hectare (ha)'], fed: [4200.833, 'فدان مصري/سوداني (4200.833 م²)|Feddan, Egypt/Sudan (4200.833 m²)'], ac: [4046.8564224, 'فدان إنجليزي/أكر (4046.856 م²)|Acre, US/UK (4046.856 m²)'], ft2: [0.09290304, 'قدم مربع (ft²)|Square foot (ft²)'] },
    mass: { g: [0.001, 'جرام (g)|Gram (g)'], kg: [1, 'كيلوجرام (kg)|Kilogram (kg)'], t: [1000, 'طن (t)|Metric ton (t)'], lb: [0.45359237, 'رطل (lb)|Pound (lb)'], oz: [0.028349523125, 'أونصة (oz)|Ounce (oz)'] },
    vol: { L: [1, 'لتر (L)|Liter (L)'], mL: [0.001, 'مليلتر (mL)|Milliliter (mL)'], m3: [1000, 'متر مكعب (m³)|Cubic meter (m³)'], cm3: [0.001, 'سنتيمتر مكعب (cm³)|Cubic centimeter (cm³)'] },
    temp: { C: [1, 'سيليزيوس (°C)|Celsius (°C)'], F: [1, 'فهرنهايت (°F)|Fahrenheit (°F)'], K: [1, 'كلفن (K)|Kelvin (K)'] }
  };
  C.tempConv = (v, a, b) => {
    const c = a === 'C' ? v : a === 'F' ? (v - 32) * 5 / 9 : v - 273.15;
    return b === 'C' ? c : b === 'F' ? c * 9 / 5 + 32 : c + 273.15;
  };

  /* ---------- التواريخ (UTC لتفادي مشاكل التوقيت الصيفي) ---------- */
  C.pd = s => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1000) return null;
    const t = Date.UTC(y, mo - 1, d), D = new Date(t);
    if (D.getUTCFullYear() !== y || D.getUTCMonth() !== mo - 1 || D.getUTCDate() !== d) return null;
    return { y, m: mo, d, t };
  };
  C.dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  C.dfor = (y, m, d) => Date.UTC(y, m - 1, Math.min(d, C.dim(y, m)));
  /* الفرق بين تاريخين بالسنوات والأشهر والأيام (a ≤ b) */
  C.ymd = (a, b) => {
    let mo = (b.y - a.y) * 12 + b.m - a.m; if (b.d < a.d) mo--;
    const ay = a.y + Math.floor((a.m - 1 + mo) / 12), am = (a.m - 1 + mo) % 12 + 1;
    const anchor = Date.UTC(ay, am - 1, Math.min(a.d, C.dim(ay, am)));
    return { y: Math.floor(mo / 12), m: mo % 12, d: Math.round((b.t - anchor) / 864e5) };
  };
  C.todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  C.fd = (t, o) => new Intl.DateTimeFormat(lc() + '-u-ca-gregory-nu-latn', Object.assign({ weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }, o)).format(new Date(t));

  root.CALC = C;
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
