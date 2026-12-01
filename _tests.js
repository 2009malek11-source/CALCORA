/* اختبارات CALCORA — تشغيل:  node tests.js */
const C = require('./engine.js'); const tools = require('./tools.js');
let pass = 0, fail = 0;
const eq = (name, got, exp) => { const ok = (typeof exp === 'number') ? Math.abs(got - exp) < 1e-9 : got === exp; ok ? pass++ : (fail++, console.log('FAIL', name, 'got', got, 'expected', exp)); };
const ev = (s, deg = true) => { try { return C.evaluate(s, { deg }); } catch (e) { return 'ERR:' + e.message.split('|')[0]; } };
/* الحسابات الأساسية والأولويات */
eq('prec', ev('2+3×4'), 14); eq('paren', ev('(125+75)×2'), 400); eq('0.1+0.2', ev('0.1+0.2'), 0.3);
eq('pow', ev('2^3^2'), 512); eq('neg pow', ev('−2^2'), -4); eq('pow neg', ev('2^−2'), 0.25);
eq('implicit', ev('2(3+1)'), 8); eq('implicit pi', ev('2π'), 2 * Math.PI); eq('sqrt', ev('√(144)'), 12); eq('sqrt no paren', ev('√9'), 3);
eq('percent', ev('50%'), 0.5); eq('200+10%', ev('200+10%'), 220); eq('200-10%', ev('200−10%'), 180); eq('autoclose', ev('(2+3'), 5);
eq('fact', ev('5!'), 120); eq('fact0', ev('0!'), 1); eq('fact170', isFinite(ev('170!')), true);
eq('div0', ev('5÷0'), 'ERR:لا يمكن القسمة على صفر'); eq('0^-1', ev('0^−1'), 'ERR:لا يمكن القسمة على صفر');
eq('sqrt neg', ev('√(−4)'), 'ERR:عملية غير معرّفة رياضياً'); eq('log0', ev('log(0)'), 'ERR:عملية غير معرّفة رياضياً'); eq('ln-1', ev('ln(−1)'), 'ERR:عملية غير معرّفة رياضياً');
eq('fact frac', ev('2.5!'), 'ERR:العاملي يتطلب عدداً صحيحاً من 0 إلى 170'); eq('fact171', ev('171!'), 'ERR:العاملي يتطلب عدداً صحيحاً من 0 إلى 170');
eq('overflow', ev('10^400'), 'ERR:الناتج كبير جداً'); eq('(-8)^0.5', ev('(−8)^0.5'), 'ERR:عملية غير معرّفة رياضياً');
eq('syntax', ev('5+'), 'ERR:صيغة غير صحيحة'); eq('syntax2', ev('2)'), 'ERR:صيغة غير صحيحة'); eq('syntax3', ev('abc'), 'ERR:صيغة غير صحيحة'); eq('empty', ev(''), 'ERR:صيغة غير صحيحة');
eq('inj', ev('alert(1)'), 'ERR:صيغة غير صحيحة'); eq('inj2', ev('constructor'), 'ERR:صيغة غير صحيحة');
/* الدوال العلمية */
eq('sin30', ev('sin(30)'), 0.5); eq('cos60', ev('cos(60)'), 0.5); eq('sin180', ev('sin(180)'), 0); eq('cos90', ev('cos(90)'), 0); eq('tan45', ev('tan(45)'), 1);
eq('tan90', ev('tan(90)'), 'ERR:عملية غير معرّفة رياضياً'); eq('asin1', ev('asin(1)'), 90); eq('acos0', ev('acos(0)'), 90); eq('atan1', ev('atan(1)'), 45);
eq('asin2', ev('asin(2)'), 'ERR:عملية غير معرّفة رياضياً'); eq('rad sin', ev('sin(π÷2)', false), 1); eq('rad atan', ev('atan(1)', false), Math.PI / 4);
eq('log1000', ev('log(1000)'), 3); eq('ln e', ev('ln(e)'), 1); eq('abs', ev('abs(−7.5)'), 7.5); eq('exp', ev('exp(0)'), 1); eq('10^', ev('5×10^3'), 5000);
eq('mix', ev('sin(30)^2+cos(30)^2'), 1); eq('x3', ev('3^3'), 27);
eq('arabic digits', ev('٣×٤'), 12);
/* التنسيق */
C.lang = 'en'; eq('plain', C.plain(0.1 + 0.2), '0.3'); eq('plain big', C.plain(1e21), '1×10^21'); eq('plain small', C.plain(1.5e-10), '1.5×10^−10');
eq('plain neg', C.plain(-5), '−5'); eq('roundtrip', ev(C.plain(1.5e-10)), 1.5e-10); eq('fmt', C.fmt(1234567.891), '1,234,567.891'); eq('fmt ar', (C.lang = 'ar', C.fmt(1234.5)), '1,234.5'); C.lang = 'ar';
/* التواريخ */
const d = (s) => C.pd(s);
eq('pd bad', d('2023-02-30'), null); eq('pd ok', d('2024-02-29').d, 29); eq('ymd', JSON.stringify(C.ymd(d('2000-01-15'), d('2024-03-20'))), '{"y":24,"m":2,"d":5}');
eq('ymd 31', JSON.stringify(C.ymd(d('2024-01-31'), d('2024-03-01'))), '{"y":0,"m":1,"d":1}'); eq('ymd same', JSON.stringify(C.ymd(d('2024-05-05'), d('2024-05-05'))), '{"y":0,"m":0,"d":0}');
/* درجات الحرارة */
eq('c->f', C.tempConv(100, 'C', 'F'), 212); eq('f->c', C.tempConv(32, 'F', 'C'), 0); eq('k->c', C.tempConv(273.15, 'K', 'C'), 0);
/* تشغيل كل أداة بقيمها الافتراضية وبكل خيارات القوائم */
const ctxOf = u => ({ u, f: C.U.len[u][0] });
const ex = { b: '1990-06-15', a: '2026-11-29', d1: '2026-01-01', d2: '2026-12-31', d: '2026-11-29', s: '08:30', e: '16:45', list: [120, 45.5, 300] };
const vals = (tl, over = {}) => {
  const v = {};
  for (const f of tl.fields) {
    if (f.when) { const w = f.when[1]; const cur = over[f.when[0]] ?? tl.fields.find(x => x.id === f.when[0]).v; if (!(Array.isArray(w) ? w.includes(cur) : w === cur)) continue; }
    if (f.t === 'n') v[f.id] = +(f.v ?? f.ph); else if (f.t === 's') v[f.id] = f.v; else if (f.t === 'c') v[f.id] = true;
    else if (f.id === 'list') v.list = ex.list; else v[f.id] = ex[f.id] ?? ex[f.id];
  }
  return Object.assign(v, over);
};
const runOne = (tl, over, u) => {
  try {
    const r = tl.run(vals(tl, over), ctxOf(u || 'm'));
    const txt = JSON.stringify(r);
    if (/NaN|Infinity|undefined/.test(txt)) { fail++; console.log('FAIL bad text', tl.id, over, txt); } else pass++;
    return r;
  } catch (e) { fail++; console.log('FAIL throw', tl.id, over, e.message); }
};
for (const lang of ['ar', 'en']) {
  C.lang = lang;
  for (const tl of tools) {
    runOne(tl, {}, 'm');
    if (tl.unit) runOne(tl, {}, 'cm');
    for (const f of tl.fields) if (f.t === 's') for (const [o] of f.opts) runOne(tl, { [f.id]: o }, 'ft');
  }
}
C.lang = 'ar';
/* قيم محددة */
const T = id => tools.find(x => x.id === id), row = (r, i = 0) => r.rows[i][1];
const num = s => parseFloat(String(s).replace(/[^\d.\-]/g, ''));
eq('pctOf', row(T('pctOf').run({ p: 15, x: 200 })), '30'); eq('discount', row(T('discount').run({ p: 500, d: 20 })), '400');
eq('circle', num(row(T('circle').run({ r: 3 }, ctxOf('m')))), 28.2743); eq('cube', num(row(T('cube').run({ a: 4 }, ctxOf('m')))), 64);
eq('tri heron', num(row(T('triangle').run({ m: 'he', a: 3, b2: 4, c: 5 }, ctxOf('m')))), 6);
eq('area cm in m2', Math.round(num(row(T('rect').run({ l: 200, w: 100 }, ctxOf('cm'))).split('≈')[1]) * 100) / 100, 2);
eq('age', T('age').run({ b: '2000-01-15', a: '2024-03-20' }).rows[1][1].replace(/[^\d]/g, ''), '8831');
eq('addDays leap', T('addDays').run({ d: '2024-02-28', n: 2 }).rows[0][1].includes('1'), true);
eq('days incl', T('daysBetween').run({ d1: '2026-01-01', d2: '2026-01-10', inc: true, w: 'fs' }).rows[0][1], '10');
eq('workHours overnight', T('workHours').run({ s: '22:00', e: '06:00', b: 0, d: 1 }).rows[1][1], '8');
eq('feddan', num(row(T('u-area').run({ x: 4200.833, f: 'm2', t: 'fed' }))), 1);
eq('temp', row(T('u-temp').run({ x: 100, f: 'C', t: 'F' })), '212');
/* رفض القيم غير المنطقية */
const thr = (fn) => { try { fn(); return false; } catch (e) { return true; } };
eq('tri invalid', thr(() => T('triangle').run({ m: 'he', a: 1, b2: 2, c: 10 }, ctxOf('m'))), true);
eq('walls openings', thr(() => T('walls').run({ l: 1, w: 1, h: 1, o: 100 }, ctxOf('m'))), true);
eq('age future', thr(() => T('age').run({ b: '2030-01-01', a: '2026-01-01' })), true);
eq('pctDiff zero', thr(() => T('pctDiff').run({ a: 0, b: 5 })), true);
eq('below abs zero', thr(() => T('u-temp').run({ x: -300, f: 'C', t: 'F' })), true);


/* ---- اختبارات إضافية: القاموس، القانوني، QR ---- */
globalThis.window = globalThis; require('./i18n.js'); require('./legal.js'); const QR = require('./qr.js');
for (const lg of ['fr', 'es', 'tr']) { const d = C.DICT[lg]; eq('dict ' + lg + ' size', Object.keys(d).length >= 530, true); eq('dict ' + lg + ' no empty', Object.values(d).every(x => x && x.trim()), true); }
C.lang = 'fr'; eq('T fr', C.T('النتيجة|Result'), 'Résultat'); eq('T fr fallback', C.T('ليس له ترجمة|No translation here'), 'No translation here'); C.lang = 'ar';
for (const id of ['privacy', 'terms', 'disclaimer', 'ip', 'contact']) { const L = C.LEGAL[id]; eq('legal ' + id, L.ar.length > 3 && L.en.length === L.ar.length, true); }
for (const u of ['https://2009malek11-source.github.io/CALCORA/', 'https://a.io/', 'https://x.example.com/' + 'a'.repeat(100)]) { const q = QR.matrix(u); eq('qr size ' + u.length, q.n === 17 + 4 * q.v, true); }
let tooLong = false; try { QR.matrix('x'.repeat(400)); } catch (e) { tooLong = true; } eq('qr too long throws', tooLong, true);
console.log(`\nنجح: ${pass}  فشل: ${fail}`); process.exit(fail ? 1 : 0);
