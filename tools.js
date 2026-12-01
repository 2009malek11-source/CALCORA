/* =====================================================================
   CALCORA — tools.js
   سجل الحاسبات: كل أداة = حقول + دالة run تُرجع {rows, f, n}
   rows: صفوف النتيجة (الأول هو الرئيسي) | f: المعادلة | n: شرح مختصر
   ===================================================================== */
(function (root) {
  'use strict';
  const C = root.CALC, t = s => C.T(s), fmt = C.fmt, Err = C.Err, U = C.U;

  /* ---- منشئو الحقول: ph = مثال يظهر كنص إرشادي، v = قيمة مبدئية حقيقية ---- */
  const N = (id, l, ph, o = {}) => ({ id, l, t: 'n', ph: String(ph), pos: true, ...o });       // رقم > 0
  const Z = (id, l, ph, o = {}) => N(id, l, ph, { pos: false, min: 0, ...o });                  // رقم ≥ 0
  const G = (id, l, ph, o = {}) => N(id, l, ph, { pos: false, min: -1e12, ...o });              // أي رقم
  const S = (id, l, opts, o = {}) => ({ id, l, t: 's', opts, v: opts[0][0], ...o });            // قائمة
  const D = (id, l, o = {}) => ({ id, l, t: 'd', ...o });                                       // تاريخ
  const bad = m => { throw new Err(m); };
  const tools = [];
  const add = (id, cat, ic, name, o) => tools.push({ id, cat, ic, name, ...o });
  const OUT = 'النتيجة|Result';
  const ok = (rows, f, n) => ({ rows, f, n });

  /* دوال عرض الأطوال والمساحات والأحجام بوحدة المستخدم + المتر */
  const Ln = (x, c) => fmt(x) + ' ' + c.u;
  const Ar = (x, c) => fmt(x) + ' ' + c.u + '²' + (c.u === 'm' ? '' : '  ≈ ' + fmt(x * c.f * c.f) + ' m²');
  const Vo = (x, c) => fmt(x) + ' ' + c.u + '³' + (c.u === 'm' ? '' : '  ≈ ' + fmt(x * c.f ** 3) + ' m³');
  const WARN = 'تقديرات حسابية مبدئية وليست نتائج إنشائية معتمدة، ولا تغني عن مراجعة المهندس المختص.|Preliminary arithmetic estimates, not certified structural results. They do not replace a qualified engineer.';
  const INV = 'أدخل تاريخاً صحيحاً|Enter a valid date';
  const tri = (a, b, c) => { if (a + b <= c || a + c <= b || b + c <= a) bad('لا يمكن تكوين مثلث بهذه الأضلاع|These sides cannot form a triangle'); };
  const LU = { unit: 'len' };

  /* ======================= النسب المئوية ======================= */
  add('pctOf', 'pct', 'percent', 'نسبة مئوية من رقم|Percentage of a number', {
    fields: [Z('p', 'النسبة (%)|Percentage (%)', 15, { max: 1e6 }), G('x', 'الرقم|Number', 200)],
    run: v => { const r = v.p * v.x / 100; return ok([[OUT, fmt(r)]], `${fmt(v.p)}% × ${fmt(v.x)} ÷ 100 = ${fmt(r)}`, 'نضرب النسبة في الرقم ثم نقسم الناتج على 100.|Multiply the percentage by the number, then divide by 100.'); }
  });
  add('pctWhat', 'pct', 'percent', 'كم تساوي النسبة (س من ص)|What percent is X of Y', {
    fields: [Z('x', 'الجزء (س)|Part (X)', 30), N('y', 'الكل (ص)|Whole (Y)', 120)],
    run: v => { const r = v.x / v.y * 100; return ok([['النسبة المئوية|Percentage', fmt(r) + '%']], `(${fmt(v.x)} ÷ ${fmt(v.y)}) × 100 = ${fmt(r)}%`, 'نقسم الجزء على الكل ثم نضرب في 100.|Divide the part by the whole, then multiply by 100.'); }
  });
  add('pctInc', 'pct', 'percent', 'نسبة الزيادة|Percentage increase', {
    fields: [Z('v', 'القيمة الأصلية|Original value', 250), Z('p', 'نسبة الزيادة (%)|Increase (%)', 12, { max: 1e6 })],
    run: v => { const a = v.v * v.p / 100, r = v.v + a; return ok([['القيمة بعد الزيادة|Value after increase', fmt(r)], ['مقدار الزيادة|Increase amount', fmt(a)]], `${fmt(v.v)} × (1 + ${fmt(v.p)} ÷ 100) = ${fmt(r)}`, 'نحسب مقدار الزيادة (القيمة × النسبة ÷ 100) ثم نضيفه إلى القيمة الأصلية.|Compute the increase (value × percent ÷ 100) and add it to the original.'); }
  });
  add('pctDec', 'pct', 'percent', 'نسبة الانخفاض|Percentage decrease', {
    fields: [Z('v', 'القيمة الأصلية|Original value', 250), Z('p', 'نسبة الانخفاض (%)|Decrease (%)', 12, { max: 100 })],
    run: v => { const a = v.v * v.p / 100, r = v.v - a; return ok([['القيمة بعد الانخفاض|Value after decrease', fmt(r)], ['مقدار الانخفاض|Decrease amount', fmt(a)]], `${fmt(v.v)} × (1 − ${fmt(v.p)} ÷ 100) = ${fmt(r)}`, 'نحسب مقدار الانخفاض ثم نطرحه من القيمة الأصلية.|Compute the decrease and subtract it from the original.'); }
  });
  add('discount', 'pct', 'percent', 'الخصومات|Discounts', {
    fields: [N('p', 'السعر قبل الخصم|Price before discount', 500), Z('d', 'نسبة الخصم (%)|Discount (%)', 20, { max: 100 })],
    run: v => { const s = v.p * v.d / 100, r = v.p - s; return ok([['السعر بعد الخصم|Price after discount', fmt(r, 2)], ['قيمة الخصم (التوفير)|You save', fmt(s, 2)]], `${fmt(v.p)} − (${fmt(v.p)} × ${fmt(v.d)} ÷ 100) = ${fmt(r, 2)}`, 'قيمة الخصم = السعر × النسبة ÷ 100، ثم نطرحها من السعر.|Discount = price × percent ÷ 100, then subtract it from the price.'); }
  });
  add('pctDiff', 'pct', 'percent', 'الفرق النسبي بين قيمتين|Relative difference', {
    fields: [Z('a', 'القيمة الأولى (القديمة)|First (old) value', 80), Z('b', 'القيمة الثانية (الجديدة)|Second (new) value', 100)],
    run: v => {
      if (v.a === 0) bad('القيمة الأولى لا يمكن أن تكون صفراً لحساب نسبة التغير|The first value cannot be zero for a percent change');
      const ch = (v.b - v.a) / v.a * 100, avg = (v.a + v.b) / 2, sym = avg === 0 ? 0 : Math.abs(v.b - v.a) / avg * 100;
      return ok([[ch >= 0 ? 'نسبة الزيادة|Percent increase' : 'نسبة الانخفاض|Percent decrease', fmt(Math.abs(ch)) + '%'], ['الفرق النسبي المتماثل|Symmetric relative difference', fmt(sym) + '%']],
        `(${fmt(v.b)} − ${fmt(v.a)}) ÷ ${fmt(v.a)} × 100 = ${fmt(ch)}%\n|${fmt(v.b)} − ${fmt(v.a)}| ÷ ((${fmt(v.a)} + ${fmt(v.b)}) ÷ 2) × 100 = ${fmt(sym)}%`.replace('\n|', '\n'),
        'نسبة التغير تقيس الفرق مقارنة بالقيمة القديمة، أما الفرق المتماثل فيقيسه مقارنة بمتوسط القيمتين.|Percent change compares to the old value; the symmetric difference compares to the average of both.');
    }
  });
  add('pctCmp', 'pct', 'percent', 'مقارنة نسبتين|Compare two ratios', {
    fields: [Z('a', 'الجزء الأول|First part', 45), N('b', 'الكل الأول|First whole', 60), Z('c', 'الجزء الثاني|Second part', 70), N('d', 'الكل الثاني|Second whole', 90)],
    run: v => {
      const p = v.a / v.b * 100, q = v.c / v.d * 100, df = p - q;
      const w = Math.abs(df) < 1e-9 ? 'النسبتان متساويتان|The ratios are equal' : df > 0 ? 'النسبة الأولى أكبر|The first ratio is higher' : 'النسبة الثانية أكبر|The second ratio is higher';
      return ok([['المقارنة|Comparison', t(w)], ['النسبة الأولى|First ratio', fmt(p) + '%'], ['النسبة الثانية|Second ratio', fmt(q) + '%'], ['الفرق (نقطة مئوية)|Difference (points)', fmt(Math.abs(df))]],
        `${fmt(v.a)} ÷ ${fmt(v.b)} × 100 = ${fmt(p)}%\n${fmt(v.c)} ÷ ${fmt(v.d)} × 100 = ${fmt(q)}%`, 'نحوّل كل نسبة إلى مئوية ثم نقارن بينهما.|Convert each ratio to a percentage and compare.');
    }
  });

  /* ======================= الحاسبات المالية (حسابية عامة) ======================= */
  const FNOTE = 'أدوات حسابية عامة وليست خدمات مالية أو استشارة.|General arithmetic tools, not financial services or advice.';
  add('profit', 'fin', 'coins', 'الأرباح والخسائر|Profit & loss', {
    note: FNOTE, fields: [N('c', 'سعر التكلفة|Cost price', 800), Z('s', 'سعر البيع|Selling price', 1000)],
    run: v => {
      const p = v.s - v.c, pc = p / v.c * 100, pm = v.s > 0 ? p / v.s * 100 : 0;
      return ok([[p > 0 ? 'الربح|Profit' : p < 0 ? 'الخسارة|Loss' : 'لا ربح ولا خسارة|Break-even', fmt(Math.abs(p), 2)], ['النسبة من التكلفة|% of cost', fmt(Math.abs(pc)) + '%'], ['هامش الربح من سعر البيع|Margin on selling price', fmt(pm) + '%']],
        `${fmt(v.s)} − ${fmt(v.c)} = ${fmt(p, 2)}\n${fmt(p, 2)} ÷ ${fmt(v.c)} × 100 = ${fmt(pc)}%`, 'الربح = سعر البيع − التكلفة. تُحسب النسبة بالقسمة على التكلفة، والهامش بالقسمة على سعر البيع.|Profit = selling price − cost. The percentage divides by cost; the margin divides by selling price.');
    }
  });
  add('expenses', 'fin', 'coins', 'المصروفات|Expenses', {
    note: FNOTE, fields: [{ id: 'list', l: 'المصروفات (قيمة في كل سطر أو مفصولة بفاصلة)|Expenses (one per line or comma-separated)', t: 'l', ph: '120\n45.5\n300' }, Z('inc', 'الدخل (اختياري)|Income (optional)', 1000, { opt: true })],
    run: v => {
      const a = v.list; const sum = a.reduce((x, y) => x + y, 0);
      const rows = [['إجمالي المصروفات|Total expenses', fmt(sum, 2)], ['عدد البنود|Items', fmt(a.length, 0)], ['المتوسط|Average', fmt(sum / a.length, 2)], ['الأكبر|Largest', fmt(Math.max(...a), 2)], ['الأصغر|Smallest', fmt(Math.min(...a), 2)]];
      if (v.inc !== undefined) rows.push(['المتبقي من الدخل|Remaining income', fmt(v.inc - sum, 2)]);
      return ok(rows, `${a.map(x => fmt(x)).join(' + ')} = ${fmt(sum, 2)}`, 'نجمع كل البنود ثم نقسم على عددها للمتوسط.|Add all items; divide by the count for the average.');
    }
  });
  add('budget', 'fin', 'coins', 'الميزانية|Budget', {
    note: FNOTE, fields: [N('i', 'الدخل الشهري|Monthly income', 3000), Z('e', 'إجمالي المصروفات|Total expenses', 2100), Z('g', 'هدف الادخار (% من الدخل)|Savings goal (% of income)', 15, { max: 100 })],
    run: v => {
      const bal = v.i - v.e, goal = v.i * v.g / 100, gap = bal - goal;
      return ok([['المتبقي بعد المصروفات|Balance after expenses', fmt(bal, 2)], ['نسبة المصروفات من الدخل|Expenses as % of income', fmt(v.e / v.i * 100) + '%'], ['مبلغ هدف الادخار|Savings goal amount', fmt(goal, 2)], [gap >= 0 ? 'فائض عن الهدف|Above goal by' : 'عجز عن الهدف|Short of goal by', fmt(Math.abs(gap), 2)]],
        `${fmt(v.i)} − ${fmt(v.e)} = ${fmt(bal, 2)}\n${fmt(v.i)} × ${fmt(v.g)}% = ${fmt(goal, 2)}`, 'المتبقي = الدخل − المصروفات، ثم نقارنه بمبلغ هدف الادخار.|Balance = income − expenses, then compare it with the savings goal.');
    }
  });
  add('split', 'fin', 'coins', 'تقسيم المبالغ|Split an amount', {
    note: FNOTE, fields: [N('a', 'المبلغ الإجمالي|Total amount', 450), N('n', 'عدد الأشخاص|Number of people', 4, { int: true, max: 10000 }), Z('s', 'رسوم الخدمة/البقشيش (%)|Service/tip (%)', 0, { v: '0', max: 1000 })],
    run: v => {
      const tot = v.a * (1 + v.s / 100), per = tot / v.n, r = Math.round(per * 100) / 100, rem = tot - r * v.n;
      return ok([['نصيب كل شخص|Each person pays', fmt(per, 2)], ['الإجمالي بعد الرسوم|Total with service', fmt(tot, 2)], ['فرق التقريب (لأقرب قرش)|Rounding remainder', fmt(rem, 2)]],
        `${fmt(v.a)} × (1 + ${fmt(v.s)}%) ÷ ${fmt(v.n, 0)} = ${fmt(per, 2)}`, 'نضيف رسوم الخدمة إن وُجدت ثم نقسم الإجمالي على عدد الأشخاص.|Add the service charge if any, then divide by the number of people.');
    }
  });
  add('simple', 'fin', 'coins', 'الفائدة البسيطة (حساب عام)|Simple interest (general math)', {
    note: FNOTE, fields: [N('p', 'المبلغ الأصلي|Principal', 5000), Z('r', 'النسبة السنوية (%)|Yearly rate (%)', 4, { max: 1000 }), N('t', 'المدة|Duration', 3), S('u', 'وحدة المدة|Duration unit', [['y', 'سنوات|Years'], ['m', 'أشهر|Months'], ['d', 'أيام|Days']])],
    run: v => {
      const yrs = v.t / (v.u === 'y' ? 1 : v.u === 'm' ? 12 : 365), i = v.p * v.r / 100 * yrs;
      return ok([['مقدار الزيادة الحسابي|Computed amount', fmt(i, 2)], ['الإجمالي (الأصل + الناتج)|Total (principal + result)', fmt(v.p + i, 2)], ['المدة بالسنوات|Duration in years', fmt(yrs, 6)]],
        `I = P × r × t = ${fmt(v.p)} × ${fmt(v.r)}% × ${fmt(yrs, 6)} = ${fmt(i, 2)}`, 'الفائدة البسيطة = المبلغ × النسبة السنوية × المدة بالسنوات (بدون تراكم).|Simple interest = principal × yearly rate × years (no compounding).');
    }
  });
  add('tax', 'fin', 'coins', 'الضرائب|Tax', {
    note: FNOTE, fields: [N('a', 'المبلغ|Amount', 1000), Z('r', 'نسبة الضريبة (%)|Tax rate (%)', 15, { max: 1000 }), S('m', 'نوع الحساب|Mode', [['add', 'إضافة الضريبة للمبلغ|Add tax to amount'], ['ext', 'المبلغ شامل الضريبة (استخراجها)|Amount includes tax (extract)']])],
    run: v => {
      let net, tax, tot;
      if (v.m === 'add') { net = v.a; tax = v.a * v.r / 100; tot = net + tax; } else { tot = v.a; net = tot / (1 + v.r / 100); tax = tot - net; }
      return ok([['الإجمالي|Total', fmt(tot, 2)], ['المبلغ قبل الضريبة|Amount before tax', fmt(net, 2)], ['قيمة الضريبة|Tax amount', fmt(tax, 2)]],
        v.m === 'add' ? `${fmt(net)} × ${fmt(v.r)}% = ${fmt(tax, 2)}` : `${fmt(tot)} ÷ (1 + ${fmt(v.r)}%) = ${fmt(net, 2)}`, 'عند الإضافة: الضريبة = المبلغ × النسبة. وعند الاستخراج: المبلغ قبل الضريبة = الإجمالي ÷ (1 + النسبة).|Adding: tax = amount × rate. Extracting: net = total ÷ (1 + rate).');
    }
  });

  /* ======================= التاريخ والوقت ======================= */
  const TODAY = () => C.todayISO();
  const YMD = r => `${r.y} ${t('سنة|y')}  ${r.m} ${t('شهر|m')}  ${r.d} ${t('يوم|d')}`;
  add('age', 'dt', 'calendar', 'حساب العمر|Age calculator', {
    fields: [D('b', 'تاريخ الميلاد|Date of birth'), D('a', 'الحساب حتى تاريخ|Calculate up to', { v: TODAY })],
    run: v => {
      const b = C.pd(v.b), a = C.pd(v.a); if (!b || !a) bad(INV);
      if (b.t > a.t) bad('تاريخ الميلاد بعد تاريخ الحساب|Birth date is after the calculation date');
      const r = C.ymd(b, a), days = Math.round((a.t - b.t) / 864e5);
      let ny = a.y, nb = C.dfor(ny, b.m, b.d); if (nb < a.t) { ny++; nb = C.dfor(ny, b.m, b.d); }
      const dn = Math.round((nb - a.t) / 864e5);
      return ok([['العمر|Age', YMD(r)], ['إجمالي الأيام|Total days', fmt(days, 0)], ['إجمالي الأشهر|Total months', fmt(r.y * 12 + r.m, 0)], ['إجمالي الأسابيع|Total weeks', fmt(Math.floor(days / 7), 0)], ['وُلد يوم|Born on', C.fd(b.t, { year: undefined, month: undefined, day: undefined })], ['عيد الميلاد القادم|Next birthday', dn === 0 ? t('اليوم 🎉|Today 🎉') : dn + ' ' + t('يوم|days')]],
        `${v.a} − ${v.b}`, 'نحسب السنوات والأشهر الكاملة بين التاريخين ثم الأيام المتبقية.|We count the whole years and months between the dates, then the remaining days.');
    }
  });
  add('dateDiff', 'dt', 'calendar', 'الفرق بين تاريخين|Difference between dates', {
    fields: [D('d1', 'التاريخ الأول|First date'), D('d2', 'التاريخ الثاني|Second date')],
    run: v => {
      let a = C.pd(v.d1), b = C.pd(v.d2); if (!a || !b) bad(INV); if (a.t > b.t) [a, b] = [b, a];
      const r = C.ymd(a, b), days = Math.round((b.t - a.t) / 864e5);
      return ok([['الفرق|Difference', YMD(r)], ['إجمالي الأيام|Total days', fmt(days, 0)], ['بالأسابيع|In weeks', fmt(Math.floor(days / 7), 0) + ' ' + t('أسبوع و|wk') + ' ' + (days % 7) + ' ' + t('يوم|d')], ['إجمالي الأشهر|Total months', fmt(r.y * 12 + r.m, 0)]],
        `${C.fd(b.t, { weekday: undefined })} − ${C.fd(a.t, { weekday: undefined })}`, 'يُرتَّب التاريخان تلقائياً، ثم نحسب الفرق بالسنوات والأشهر والأيام.|The dates are ordered automatically, then the difference is expressed in years, months and days.');
    }
  });
  const addSub = (id, sign, name) => add(id, 'dt', 'calendar', name, {
    fields: [D('d', 'التاريخ|Date'), Z('n', 'عدد الأيام|Number of days', 30, { int: true, max: 365000 })],
    run: v => {
      const d = C.pd(v.d); if (!d) bad(INV);
      const r = d.t + sign * v.n * 864e5;
      return ok([['التاريخ الناتج|Resulting date', C.fd(r)]], `${v.d} ${sign > 0 ? '+' : '−'} ${fmt(v.n, 0)}`, sign > 0 ? 'نضيف عدد الأيام إلى التاريخ مع مراعاة أطوال الأشهر والسنوات الكبيسة.|Days are added accounting for month lengths and leap years.' : 'نطرح عدد الأيام من التاريخ مع مراعاة أطوال الأشهر والسنوات الكبيسة.|Days are subtracted accounting for month lengths and leap years.');
    }
  });
  addSub('addDays', 1, 'إضافة أيام إلى تاريخ|Add days to a date');
  addSub('subDays', -1, 'طرح أيام من تاريخ|Subtract days from a date');
  add('daysBetween', 'dt', 'calendar', 'عدد الأيام بين تاريخين|Days between dates', {
    fields: [D('d1', 'من تاريخ|From'), D('d2', 'إلى تاريخ|To'), { id: 'inc', l: 'احتساب يوم النهاية|Include the end day', t: 'c' }, S('w', 'عطلة نهاية الأسبوع|Weekend', [['fs', 'الجمعة والسبت|Friday & Saturday'], ['ss', 'السبت والأحد|Saturday & Sunday']])],
    run: v => {
      let a = C.pd(v.d1), b = C.pd(v.d2); if (!a || !b) bad(INV); if (a.t > b.t) [a, b] = [b, a];
      const span = Math.round((b.t - a.t) / 864e5), total = span + (v.inc ? 1 : 0), we = v.w === 'fs' ? [5, 6] : [6, 0];
      let work = 0; const n = span + (v.inc ? 1 : 0);
      for (let i = 0; i < n; i++) if (!we.includes(new Date(a.t + i * 864e5).getUTCDay())) work++;
      return ok([['عدد الأيام|Number of days', fmt(total, 0)], ['أيام العمل (بدون العطلة)|Working days', fmt(work, 0)], ['أيام العطلة|Weekend days', fmt(total - work, 0)]],
        `${fmt(span, 0)}${v.inc ? ' + 1' : ''} = ${fmt(total, 0)}`, 'نطرح التاريخين، ونضيف يوماً إن اخترت احتساب يوم النهاية، ثم نستثني أيام العطلة المحددة.|Subtract the dates, add one day if the end day is included, then exclude the chosen weekend days.');
    }
  });
  add('timeConv', 'dt', 'calendar', 'تحويل الساعات والدقائق والثواني|Hours, minutes & seconds', {
    fields: [Z('h', 'ساعات|Hours', 2, { opt: true, max: 1e7 }), Z('m', 'دقائق|Minutes', 30, { opt: true, max: 1e9 }), Z('s', 'ثوانٍ|Seconds', 45, { opt: true, max: 1e11 })],
    run: v => {
      const h = v.h || 0, m = v.m || 0, s = v.s || 0, tot = h * 3600 + m * 60 + s; if (tot === 0) bad('أدخل قيمة واحدة على الأقل|Enter at least one value');
      const p = x => String(Math.floor(x)).padStart(2, '0');
      return ok([['إجمالي الثواني|Total seconds', fmt(tot, 2)], ['إجمالي الدقائق|Total minutes', fmt(tot / 60, 4)], ['إجمالي الساعات|Total hours', fmt(tot / 3600, 6)], ['بالأيام|In days', fmt(tot / 86400, 8)], ['بصيغة ساعة:دقيقة:ثانية|As hh:mm:ss', `${Math.floor(tot / 3600)}:${p(tot % 3600 / 60)}:${p(tot % 60)}`]],
        `${fmt(h)} × 3600 + ${fmt(m)} × 60 + ${fmt(s)} = ${fmt(tot, 2)}`, 'نحوّل كل مكوّن إلى ثوانٍ (ساعة = 3600، دقيقة = 60) ثم نجمع.|Convert each part to seconds (hour = 3600, minute = 60) and add.');
    }
  });
  add('workHours', 'dt', 'calendar', 'مدة العمل|Work duration', {
    fields: [{ id: 's', l: 'بداية العمل|Start time', t: 'tm' }, { id: 'e', l: 'نهاية العمل|End time', t: 'tm' }, Z('b', 'الاستراحة (دقائق)|Break (minutes)', 30, { v: '0', max: 1440 }), N('d', 'عدد الأيام|Number of days', 1, { v: '1', int: true, max: 3650 })],
    run: v => {
      const P = x => { const m = /^(\d{2}):(\d{2})$/.exec(x || ''); if (!m) bad('أدخل وقتاً صحيحاً|Enter a valid time'); return +m[1] * 60 + +m[2]; };
      const s = P(v.s), e = P(v.e); if (s === e) bad('وقت البداية يساوي وقت النهاية|Start and end are the same');
      const dur = (e - s + 1440) % 1440, net = dur - v.b; if (net <= 0) bad('الاستراحة أطول من مدة العمل|The break is longer than the work time');
      const hm = x => `${Math.floor(x / 60)} ${t('ساعة|h')} ${x % 60} ${t('دقيقة|min')}`;
      return ok([['صافي مدة العمل لليوم|Net work per day', hm(net)], ['بالساعات العشرية|Decimal hours', fmt(net / 60, 4)], ['الإجمالي لكل الأيام|Total for all days', hm(net * v.d)], ['إجمالي الساعات العشرية|Total decimal hours', fmt(net * v.d / 60, 4)]],
        `(${v.e} − ${v.s}) − ${fmt(v.b, 0)} min = ${hm(net)}`, 'نحسب الفرق بين النهاية والبداية (مع عبور منتصف الليل إن لزم) ثم نطرح الاستراحة.|Subtract start from end (crossing midnight if needed), then deduct the break.');
    }
  });

  /* ======================= محوّل الوحدات ======================= */
  const unitTool = (id, key, name, from, to, ph) => add(id, 'units', 'swap', name, {
    swap: ['f', 't'],
    fields: [G('x', 'القيمة|Value', ph), S('f', 'من|From', Object.entries(U[key]).map(([k, a]) => [k, a[1]]), { v: from }), S('t', 'إلى|To', Object.entries(U[key]).map(([k, a]) => [k, a[1]]), { v: to })],
    run: v => {
      let r, f;
      if (key === 'temp') {
        const lim = { C: -273.15, F: -459.67, K: 0 }; if (v.x < lim[v.f]) bad('القيمة أقل من الصفر المطلق|Value is below absolute zero');
        r = C.tempConv(v.x, v.f, v.t); f = v.f === v.t ? 'x' : `°${v.f} → °${v.t}`;
      } else { const a = U[key][v.f][0], b = U[key][v.t][0]; r = v.x * a / b; f = `${C.fsig(v.x)} × (${C.fsig(a)} ÷ ${C.fsig(b)})`; }
      const nm = k => t(U[key][k][1]);
      return ok([[OUT, `${C.fsig(r)}`], ['التحويل|Conversion', `${C.fsig(v.x)} ${nm(v.f)} = ${C.fsig(r)} ${nm(v.t)}`]], f,
        key === 'temp' ? 'نحوّل أولاً إلى سيليزيوس ثم إلى الوحدة المطلوبة: F = C × 9/5 + 32 و K = C + 273.15.|Convert to Celsius first, then to the target: F = C × 9/5 + 32, K = C + 273.15.' : 'نضرب القيمة في معامل وحدة المصدر ونقسم على معامل وحدة الهدف (بالنسبة لوحدة أساس مشتركة).|Multiply by the source unit factor and divide by the target unit factor (relative to a common base unit).');
    }
  });
  unitTool('u-len', 'len', 'تحويل الأطوال|Length converter', 'm', 'cm', 5);
  unitTool('u-area', 'area', 'تحويل المساحات|Area converter', 'm2', 'fed', 10000);
  unitTool('u-mass', 'mass', 'تحويل الأوزان|Weight converter', 'kg', 'lb', 70);
  unitTool('u-vol', 'vol', 'تحويل الأحجام|Volume converter', 'L', 'mL', 2.5);
  unitTool('u-temp', 'temp', 'تحويل درجات الحرارة|Temperature converter', 'C', 'F', 25);

  /* ======================= الهندسة الأساسية ======================= */
  const G1 = 'geo';
  add('square', 'eng', 'ruler', 'مساحة المربع|Square area', {
    grp: G1, ...LU, fields: [N('a', 'طول الضلع|Side length', 5)],
    run: (v, c) => ok([['المساحة|Area', Ar(v.a * v.a, c)], ['المحيط|Perimeter', Ln(4 * v.a, c)], ['القطر|Diagonal', Ln(v.a * Math.SQRT2, c)]], 'A = a²\nP = 4a\nd = a√2', 'مساحة المربع = الضلع × الضلع.|Square area = side × side.')
  });
  add('rect', 'eng', 'ruler', 'مساحة المستطيل|Rectangle area', {
    grp: G1, ...LU, fields: [N('l', 'الطول|Length', 8), N('w', 'العرض|Width', 5)],
    run: (v, c) => ok([['المساحة|Area', Ar(v.l * v.w, c)], ['المحيط|Perimeter', Ln(2 * (v.l + v.w), c)], ['القطر|Diagonal', Ln(Math.hypot(v.l, v.w), c)]], 'A = l × w\nP = 2(l + w)\nd = √(l² + w²)', 'المساحة = الطول × العرض.|Area = length × width.')
  });
  add('triangle', 'eng', 'ruler', 'مساحة المثلث|Triangle area', {
    grp: G1, ...LU, fields: [S('m', 'طريقة الحساب|Method', [['bh', 'القاعدة والارتفاع|Base & height'], ['he', 'ثلاثة أضلاع (هيرون)|Three sides (Heron)']]), N('b', 'القاعدة|Base', 6, { when: ['m', 'bh'] }), N('h', 'الارتفاع|Height', 4, { when: ['m', 'bh'] }), N('a', 'الضلع a|Side a', 5, { when: ['m', 'he'] }), N('b2', 'الضلع b|Side b', 6, { when: ['m', 'he'] }), N('c', 'الضلع c|Side c', 7, { when: ['m', 'he'] })],
    run: (v, c) => {
      if (v.m === 'bh') return ok([['المساحة|Area', Ar(v.b * v.h / 2, c)]], 'A = ½ × b × h', 'المساحة = نصف القاعدة × الارتفاع.|Area = ½ × base × height.');
      tri(v.a, v.b2, v.c); const s = (v.a + v.b2 + v.c) / 2, A = Math.sqrt(s * (s - v.a) * (s - v.b2) * (s - v.c));
      return ok([['المساحة|Area', Ar(A, c)], ['المحيط|Perimeter', Ln(2 * s, c)]], 's = (a + b + c) ÷ 2\nA = √(s(s−a)(s−b)(s−c))', 'صيغة هيرون: نحسب نصف المحيط s ثم نطبق الجذر.|Heron’s formula: compute the semi-perimeter s, then apply the square root.');
    }
  });
  add('circle', 'eng', 'ruler', 'مساحة الدائرة|Circle area', {
    grp: G1, ...LU, fields: [N('r', 'نصف القطر|Radius', 3)],
    run: (v, c) => ok([['المساحة|Area', Ar(Math.PI * v.r ** 2, c)], ['المحيط|Circumference', Ln(2 * Math.PI * v.r, c)], ['القطر|Diameter', Ln(2 * v.r, c)]], 'A = π r²\nC = 2π r', 'المساحة = π × مربع نصف القطر.|Area = π × radius squared.')
  });
  add('trapezoid', 'eng', 'ruler', 'مساحة شبه المنحرف|Trapezoid area', {
    grp: G1, ...LU, fields: [N('a', 'القاعدة الأولى|Base a', 8), N('b', 'القاعدة الثانية|Base b', 5), N('h', 'الارتفاع|Height', 4), N('c', 'الساق c (اختياري للمحيط)|Leg c (optional, for perimeter)', 4.5, { opt: true }), N('d', 'الساق d (اختياري للمحيط)|Leg d (optional, for perimeter)', 4.5, { opt: true })],
    run: (v, c) => {
      const rows = [['المساحة|Area', Ar((v.a + v.b) / 2 * v.h, c)]];
      if (v.c !== undefined && v.d !== undefined) rows.push(['المحيط|Perimeter', Ln(v.a + v.b + v.c + v.d, c)]);
      return ok(rows, 'A = ½ × (a + b) × h', 'المساحة = نصف مجموع القاعدتين × الارتفاع.|Area = half the sum of the bases × height.');
    }
  });
  add('perimeter', 'eng', 'ruler', 'محيط الأشكال الهندسية|Perimeter of shapes', {
    grp: G1, ...LU, fields: [S('sh', 'الشكل|Shape', [['sq', 'مربع|Square'], ['rc', 'مستطيل|Rectangle'], ['tr', 'مثلث|Triangle'], ['ci', 'دائرة|Circle'], ['tz', 'شبه منحرف|Trapezoid'], ['pg', 'مضلع منتظم|Regular polygon']]),
      N('sa', 'طول الضلع|Side', 5, { when: ['sh', 'sq'] }), N('ra', 'الطول|Length', 8, { when: ['sh', 'rc'] }), N('rb', 'العرض|Width', 5, { when: ['sh', 'rc'] }),
      N('ta', 'الضلع a|Side a', 5, { when: ['sh', 'tr'] }), N('tb', 'الضلع b|Side b', 6, { when: ['sh', 'tr'] }), N('tc', 'الضلع c|Side c', 7, { when: ['sh', 'tr'] }),
      N('cr', 'نصف القطر|Radius', 3, { when: ['sh', 'ci'] }),
      N('za', 'القاعدة a|Base a', 8, { when: ['sh', 'tz'] }), N('zb', 'القاعدة b|Base b', 5, { when: ['sh', 'tz'] }), N('zc', 'الساق c|Leg c', 4, { when: ['sh', 'tz'] }), N('zd', 'الساق d|Leg d', 4, { when: ['sh', 'tz'] }),
      N('pn', 'عدد الأضلاع|Number of sides', 6, { int: true, min: 3, max: 1000, when: ['sh', 'pg'] }), N('pa', 'طول الضلع|Side length', 4, { when: ['sh', 'pg'] })],
    run: (v, c) => {
      let p, f;
      switch (v.sh) {
        case 'sq': p = 4 * v.sa; f = 'P = 4a'; break;
        case 'rc': p = 2 * (v.ra + v.rb); f = 'P = 2(l + w)'; break;
        case 'tr': tri(v.ta, v.tb, v.tc); p = v.ta + v.tb + v.tc; f = 'P = a + b + c'; break;
        case 'ci': p = 2 * Math.PI * v.cr; f = 'C = 2π r'; break;
        case 'tz': p = v.za + v.zb + v.zc + v.zd; f = 'P = a + b + c + d'; break;
        default: p = v.pn * v.pa; f = 'P = n × a';
      }
      return ok([['المحيط|Perimeter', Ln(p, c)]], f, 'المحيط هو مجموع أطوال أضلاع الشكل (أو طول محيط الدائرة).|The perimeter is the total length around the shape.');
    }
  });
  add('cube', 'eng', 'cube', 'حجم المكعب|Cube volume', {
    grp: G1, ...LU, fields: [N('a', 'طول الضلع|Edge length', 4)],
    run: (v, c) => ok([['الحجم|Volume', Vo(v.a ** 3, c)], ['المساحة السطحية|Surface area', Ar(6 * v.a * v.a, c)], ['القطر الداخلي|Space diagonal', Ln(v.a * Math.sqrt(3), c)]], 'V = a³\nS = 6a²', 'الحجم = الضلع × الضلع × الضلع.|Volume = edge × edge × edge.')
  });
  add('cuboid', 'eng', 'cube', 'حجم متوازي المستطيلات|Cuboid volume', {
    grp: G1, ...LU, fields: [N('l', 'الطول|Length', 6), N('w', 'العرض|Width', 4), N('h', 'الارتفاع|Height', 3)],
    run: (v, c) => ok([['الحجم|Volume', Vo(v.l * v.w * v.h, c)], ['المساحة السطحية|Surface area', Ar(2 * (v.l * v.w + v.l * v.h + v.w * v.h), c)]], 'V = l × w × h\nS = 2(lw + lh + wh)', 'الحجم = الطول × العرض × الارتفاع.|Volume = length × width × height.')
  });
  add('cylinder', 'eng', 'cube', 'حجم الأسطوانة|Cylinder volume', {
    grp: G1, ...LU, fields: [N('r', 'نصف القطر|Radius', 2), N('h', 'الارتفاع|Height', 5)],
    run: (v, c) => {
      const V = Math.PI * v.r ** 2 * v.h, rows = [['الحجم|Volume', Vo(V, c)]];
      if (c.u === 'm') rows.push(['الحجم باللتر|Volume in liters', fmt(V * 1000) + ' L']);
      rows.push(['المساحة الجانبية|Lateral area', Ar(2 * Math.PI * v.r * v.h, c)], ['المساحة الكلية|Total surface area', Ar(2 * Math.PI * v.r * (v.r + v.h), c)]);
      return ok(rows, 'V = π r² h\nL = 2π r h\nS = 2π r (r + h)', 'الحجم = مساحة القاعدة الدائرية × الارتفاع.|Volume = circular base area × height.');
    }
  });

  /* ======================= الحسابات المعمارية ======================= */
  const A1 = 'arch';
  add('room', 'eng', 'ruler', 'مساحة الغرفة|Room area', {
    grp: A1, ...LU, warn: WARN, fields: [N('l', 'الطول|Length', 5), N('w', 'العرض|Width', 4)],
    run: (v, c) => ok([['مساحة الأرضية|Floor area', Ar(v.l * v.w, c)], ['محيط الغرفة|Room perimeter', Ln(2 * (v.l + v.w), c)]], 'A = l × w\nP = 2(l + w)', 'مساحة الأرضية = الطول × العرض.|Floor area = length × width.')
  });
  add('land', 'eng', 'ruler', 'مساحة الأرض|Land area', {
    grp: A1, ...LU, warn: WARN, fields: [S('m', 'شكل الأرض|Plot shape', [['rc', 'مستطيلة|Rectangular'], ['tr', 'مثلثة|Triangular'], ['tz', 'شبه منحرف|Trapezoid']]),
      N('l', 'الطول|Length', 30, { when: ['m', 'rc'] }), N('w', 'العرض|Width', 20, { when: ['m', 'rc'] }), N('b', 'القاعدة|Base', 30, { when: ['m', 'tr'] }), N('h', 'الارتفاع|Height', 18, { when: ['m', 'tr'] }),
      N('a', 'القاعدة الأولى|Base a', 30, { when: ['m', 'tz'] }), N('b2', 'القاعدة الثانية|Base b', 22, { when: ['m', 'tz'] }), N('h2', 'الارتفاع|Height', 15, { when: ['m', 'tz'] })],
    run: (v, c) => {
      const A = v.m === 'rc' ? v.l * v.w : v.m === 'tr' ? v.b * v.h / 2 : (v.a + v.b2) / 2 * v.h2, m2 = A * c.f * c.f;
      return ok([['مساحة الأرض|Land area', Ar(A, c)], ['بالهكتار|In hectares', fmt(m2 / 1e4, 6) + ' ha'], ['بالفدان المصري|In Egyptian feddan', fmt(m2 / 4200.833, 6)]],
        v.m === 'rc' ? 'A = l × w' : v.m === 'tr' ? 'A = ½ × b × h' : 'A = ½ × (a + b) × h', 'نطبق قانون المساحة المناسب لشكل الأرض.|Apply the area formula that matches the plot shape.');
    }
  });
  add('walls', 'eng', 'ruler', 'مساحة الجدران|Wall area', {
    grp: A1, ...LU, warn: WARN, fields: [N('l', 'طول الغرفة|Room length', 5), N('w', 'عرض الغرفة|Room width', 4), N('h', 'ارتفاع الجدار|Wall height', 3), Z('o', 'مساحة الفتحات (أبواب ونوافذ) بنفس الوحدة²|Openings area (doors & windows), same unit²', 4, { v: '0' })],
    run: (v, c) => {
      const g = 2 * (v.l + v.w) * v.h, net = g - v.o; if (net <= 0) bad('مساحة الفتحات أكبر من مساحة الجدران|Openings exceed the wall area');
      return ok([['صافي مساحة الجدران|Net wall area', Ar(net, c)], ['المساحة الإجمالية|Gross wall area', Ar(g, c)], ['الفتحات|Openings', Ar(v.o, c)]], 'Gross = 2(l + w) × h\nNet = Gross − Openings', 'مساحة الجدران = محيط الغرفة × الارتفاع، ثم نطرح الفتحات.|Wall area = room perimeter × height, minus openings.');
    }
  });
  add('ceiling', 'eng', 'ruler', 'مساحة السقف|Ceiling area', {
    grp: A1, ...LU, warn: WARN, fields: [N('l', 'الطول|Length', 5), N('w', 'العرض|Width', 4)],
    run: (v, c) => ok([['مساحة السقف (مسطح)|Ceiling area (flat)', Ar(v.l * v.w, c)], ['طول حواف السقف|Edge length', Ln(2 * (v.l + v.w), c)]], 'A = l × w', 'يفترض الحساب سقفاً مسطحاً؛ للأسقف المائلة تزداد المساحة الفعلية.|Assumes a flat ceiling; sloped ceilings have a larger real area.')
  });
  add('concrete', 'eng', 'cube', 'حجم الخرسانة|Concrete volume', { est: 'يفترض صبّاً منتظم الأبعاد دون فاقد خاص أو تسليح أو أساسات غير منتظمة؛ ليس تصميماً إنشائياً.|Assumes a regular pour with no special losses, reinforcement or irregular foundations; not a structural design.',
    grp: A1, ...LU, warn: WARN, fields: [N('l', 'الطول|Length', 6), N('w', 'العرض|Width', 4), N('th', 'السماكة (سم)|Thickness (cm)', 15), Z('ws', 'نسبة الهدر (%)|Waste (%)', 5, { v: '5', max: 100 })],
    run: (v, c) => {
      const V = v.l * c.f * v.w * c.f * v.th / 100, Vw = V * (1 + v.ws / 100);
      return ok([['الحجم مع الهدر|Volume incl. waste', fmt(Vw, 3) + ' m³'], ['الحجم الصافي|Net volume', fmt(V, 3) + ' m³'], ['بالأمتار المكعبة → لتر|In liters', fmt(Vw * 1000, 0) + ' L']], 'V = l × w × (thickness ÷ 100)\nV₍waste₎ = V × (1 + waste%)', 'نحوّل الأبعاد إلى أمتار، ونضرب مساحة الصب في السماكة، ثم نضيف نسبة الهدر.|Convert to meters, multiply the pour area by thickness, then add waste.');
    }
  });
  add('excavation', 'eng', 'cube', 'حجم الحفر|Excavation volume', { est: 'يفترض حفرة منتظمة بجوانب رأسية؛ لا يشمل ميل الجوانب الآمن ولا طبيعة التربة الفعلية ولا أعمال الدعم.|Assumes a regular pit with vertical sides; excludes safe side slopes, actual soil behaviour and shoring.',
    grp: A1, ...LU, warn: WARN, fields: [N('l', 'الطول|Length', 10), N('w', 'العرض|Width', 6), N('d', 'العمق|Depth', 1.5), Z('sw', 'نسبة انتفاخ التربة بعد الحفر (%)|Soil swell after digging (%)', 25, { v: '0', max: 100 })],
    run: (v, c) => {
      const V = v.l * v.w * v.d * c.f ** 3;
      return ok([['حجم الحفر (في الموقع)|Bank volume', fmt(V, 3) + ' m³'], ['حجم التربة بعد الانتفاخ|Loose volume', fmt(V * (1 + v.sw / 100), 3) + ' m³']], 'V = l × w × d\nV₍loose₎ = V × (1 + swell%)', 'حجم الحفر = الطول × العرض × العمق؛ وتزداد التربة حجماً بعد الحفر بنسبة الانتفاخ.|Excavation = length × width × depth; soil expands after digging by the swell percentage.');
    }
  });
  add('tileArea', 'eng', 'ruler', 'كمية البلاط التقريبية|Approximate tile quantity', { est: 'يفترض سطحاً مستطيلاً بلا قطع أو فتحات؛ نسبة الهدر تقديرية وتختلف حسب نمط التركيب.|Assumes a rectangular surface with no cut-outs; waste is an estimate and depends on the layout pattern.',
    grp: A1, ...LU, warn: WARN, fields: [N('l', 'طول المساحة|Area length', 5), N('w', 'عرض المساحة|Area width', 4), Z('ws', 'نسبة الهدر (%)|Waste (%)', 10, { v: '10', max: 100 }), N('bx', 'تغطية العلبة (م²) – اختياري|Box coverage (m²) – optional', 1.44, { opt: true })],
    run: (v, c) => {
      const A = v.l * v.w * c.f * c.f, Aw = A * (1 + v.ws / 100), rows = [['المساحة المطلوب شراؤها|Area to buy', fmt(Aw, 2) + ' m²'], ['المساحة الصافية|Net area', fmt(A, 2) + ' m²']];
      if (v.bx !== undefined) rows.push(['عدد العلب|Boxes', fmt(Math.ceil(Aw / v.bx - 1e-9), 0)]);
      return ok(rows, 'A × (1 + waste%)', 'المساحة × (1 + نسبة الهدر)، وتُقرَّب العلب لأعلى.|Area × (1 + waste), boxes rounded up.');
    }
  });
  add('tileCount', 'eng', 'ruler', 'عدد البلاطات|Number of tiles', { est: 'يفترض سطحاً مستطيلاً وبلاطاً منتظماً؛ الهدر وأنماط القص تقديرية.|Assumes a rectangular surface and regular tiles; waste and cutting patterns are estimates.',
    grp: A1, ...LU, warn: WARN, fields: [N('l', 'طول المساحة|Area length', 5), N('w', 'عرض المساحة|Area width', 4), N('tl', 'طول البلاطة (سم)|Tile length (cm)', 60), N('tw', 'عرض البلاطة (سم)|Tile width (cm)', 60), Z('g', 'عرض الفاصل (مم)|Joint width (mm)', 3, { v: '0', max: 50 }), Z('ws', 'نسبة الهدر (%)|Waste (%)', 10, { v: '10', max: 100 })],
    run: (v, c) => {
      const A = v.l * v.w * c.f * c.f, pa = (v.tl + v.g / 10) * (v.tw + v.g / 10) / 1e4, n = Math.ceil(A / pa - 1e-9), nw = Math.ceil(n * (1 + v.ws / 100) - 1e-9);
      return ok([['العدد مع الهدر|Count incl. waste', fmt(nw, 0)], ['العدد الصافي|Net count', fmt(n, 0)], ['المساحة|Area', fmt(A, 2) + ' m²']], 'n = ⌈ A ÷ (tile + joint)² ⌉\nn × (1 + waste%)', 'نقسم المساحة على مساحة البلاطة مع الفاصل ونقرّب لأعلى ثم نضيف الهدر.|Divide the area by the tile area including joints, round up, then add waste.');
    }
  });
  add('paint', 'eng', 'ruler', 'كمية الدهان التقريبية|Approximate paint quantity', { est: 'تختلف التغطية بين المنتجات والأسطح؛ راجع بيانات المصنّع.|Coverage varies by product and surface; check the manufacturer’s data.',
    grp: A1, ...LU, warn: WARN, fields: [N('l', 'طول الغرفة|Room length', 5), N('w', 'عرض الغرفة|Room width', 4), N('h', 'ارتفاع الجدار|Wall height', 3), Z('o', 'مساحة الفتحات بنفس الوحدة²|Openings area, same unit²', 4, { v: '0' }), S('s', 'الأسطح|Surfaces', [['w', 'الجدران فقط|Walls only'], ['wc', 'الجدران والسقف|Walls + ceiling']]), N('k', 'عدد الطبقات|Coats', 2, { v: '2', int: true, max: 10 }), N('cv', 'تغطية اللتر (م²/لتر)|Coverage (m²/L)', 10, { v: '10', max: 100 }), Z('ws', 'نسبة الهدر (%)|Waste (%)', 10, { v: '10', max: 100 })],
    run: (v, c) => {
      const A = 2 * (v.l + v.w) * v.h + (v.s === 'wc' ? v.l * v.w : 0) - v.o; if (A <= 0) bad('مساحة الفتحات أكبر من مساحة الأسطح|Openings exceed the surface area');
      const m2 = A * c.f * c.f, L = m2 * v.k / v.cv * (1 + v.ws / 100);
      return ok([['كمية الدهان|Paint needed', fmt(L, 2) + ' L'], ['بالتقريب لأعلى|Rounded up', fmt(Math.ceil(L - 1e-9), 0) + ' L'], ['المساحة المدهونة|Painted area', fmt(m2, 2) + ' m²']], 'L = Area × coats ÷ coverage × (1 + waste%)', 'نحسب مساحة الأسطح بعد خصم الفتحات ثم نضربها في عدد الطبقات ونقسم على تغطية اللتر.|Compute the surface minus openings, multiply by coats and divide by coverage per liter.');
    }
  });
  add('slope', 'eng', 'ruler', 'الميل والانحدار|Slope & gradient', {
    grp: A1, warn: WARN, fields: [Z('r', 'الارتفاع الرأسي (بنفس وحدة المسافة)|Rise (same unit as run)', 1), N('n', 'المسافة الأفقية|Run', 20)],
    run: v => {
      const s = v.r / v.n, ang = Math.atan(s) * 180 / Math.PI;
      return ok([['الميل (%)|Slope (%)', fmt(s * 100) + '%'], ['زاوية الميل|Angle', fmt(ang) + '°'], ['النسبة|Ratio', v.r > 0 ? '1 : ' + fmt(v.n / v.r, 2) : '—']], 'slope% = rise ÷ run × 100\nangle = atan(rise ÷ run)', 'الميل = الارتفاع الرأسي ÷ المسافة الأفقية، والزاوية = ظل الزاوية العكسي.|Slope = rise ÷ run; the angle is the inverse tangent.');
    }
  });
  add('stairs', 'eng', 'ruler', 'أبعاد الدرج|Stair dimensions', { est: 'أبعاد مبدئية وفق معيارك أنت؛ ليست تصميماً إنشائياً ولا التزاماً بكود بناء محدد.|Preliminary dimensions based on your own criteria; not a structural design nor compliance with any building code.',
    grp: A1, warn: WARN, fields: [N('H', 'الارتفاع الكلي بين الطابقين (سم)|Total rise (cm)', 300), N('R', 'ارتفاع القائمة المطلوب (سم)|Target riser height (cm)', 17, { v: '17' }), N('T', 'عمق النائمة (سم)|Tread depth (cm)', 28, { v: '28' }), Z('mn', 'أدنى قيمة لـ 2R+T تحددها (سم)|Your minimum 2R+T (cm)', 60, { v: '60' }), Z('mx', 'أعلى قيمة لـ 2R+T تحددها (سم)|Your maximum 2R+T (cm)', 64, { v: '64' })],
    run: v => {
      if (v.mx < v.mn) bad('الحد الأعلى أقل من الحد الأدنى|Maximum is below minimum');
      const n = Math.max(1, Math.round(v.H / v.R)), Ra = v.H / n, tr = n - 1, run = tr * v.T, ang = Math.atan(Ra / v.T) * 180 / Math.PI, bl = 2 * Ra + v.T, inr = bl >= v.mn && bl <= v.mx;
      return ok([['عدد القوائم|Number of risers', fmt(n, 0)], ['ارتفاع القائمة الفعلي|Actual riser height', fmt(Ra, 2) + ' cm'], ['عدد النائمات|Number of treads', fmt(tr, 0)], ['الامتداد الأفقي الكلي|Total run', fmt(run, 1) + ' cm'], ['زاوية الدرج|Stair angle', fmt(ang) + '°'], ['2R + T', fmt(bl, 1) + ' cm — ' + t(inr ? 'ضمن نطاقك ✓|within your range ✓' : 'خارج نطاقك ✗|outside your range ✗')]],
        'n = round(H ÷ R)\nR₍actual₎ = H ÷ n\ntreads = n − 1\nrun = treads × T', 'نقسم الارتفاع الكلي على القائمة المطلوبة ونقرّب لأقرب عدد صحيح، ثم نعيد حساب القائمة الفعلية، ونقارن 2R+T بالنطاق الذي حددته أنت.|Divide the total rise by the target riser and round, recompute the actual riser, then compare 2R+T to the range you set.');
    }
  });

  C.tools = tools;
  if (typeof module !== 'undefined' && module.exports) module.exports = tools;
})(typeof window !== 'undefined' ? window : globalThis);
