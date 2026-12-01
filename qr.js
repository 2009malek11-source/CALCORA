/* =====================================================================
   CALCORA — qr.js : مولّد رمز QR محلي (بايت، تصحيح أخطاء H) + رسم فاخر على Canvas
   مكتوب من مواصفة ISO/IEC 18004 المنشورة؛ لا يتصل بأي خدمة خارجية.
   QR Code هي علامة مسجلة لشركة DENSO WAVE INCORPORATED.
   ===================================================================== */
(function (root) {
  'use strict';
  /* [بايتات التصحيح لكل كتلة, [عدد كتل المجموعة1, بيانات, عدد كتل المجموعة2, بيانات]] — مستوى H، الإصدارات 1–12 */
  const EC = [0, [17, [1, 9]], [28, [1, 16]], [22, [2, 13]], [16, [4, 9]], [22, [2, 11, 2, 12]], [28, [4, 15]], [26, [4, 13, 1, 14]], [26, [4, 14, 2, 15]], [24, [4, 12, 4, 13]], [28, [6, 15, 2, 16]], [24, [3, 12, 8, 13]], [28, [7, 14, 4, 15]]];
  const AL = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58]];
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
  const mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;
  function rsEnc(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); } g = ng; }
    const r = new Array(n).fill(0);
    for (const d of data) { const f = d ^ r.shift(); r.push(0); if (f) for (let i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f); }
    return r;
  }
  const dcw = v => { const s = EC[v][1]; return s[0] * s[1] + (s[2] ? s[2] * s[3] : 0); };

  /* ترميز النص UTF-8 إلى كلمات بيانات + تصحيح أخطاء متشابك */
  function encode(text) {
    const bytes = [...new TextEncoder().encode(text)];
    let v = 1; for (; v <= 12; v++) if (Math.ceil((4 + (v < 10 ? 8 : 16) + 8 * bytes.length) / 8) <= dcw(v)) break;
    if (v > 12) throw new Error('too long');
    const bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    const cap = dcw(v) * 8; put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0xEC; data.length < dcw(v); p ^= 0xEC ^ 0x11) data.push(p);
    const [ecl, sp] = EC[v], blocks = []; let o = 0;
    for (let g = 0; g < sp.length; g += 2) for (let k = 0; k < sp[g]; k++) { const d = data.slice(o, o + sp[g + 1]); o += sp[g + 1]; blocks.push({ d, e: rsEnc(d, ecl) }); }
    const out = [], maxd = Math.max(...blocks.map(b => b.d.length));
    for (let i = 0; i < maxd; i++) blocks.forEach(b => { if (i < b.d.length) out.push(b.d[i]); });
    for (let i = 0; i < ecl; i++) blocks.forEach(b => out.push(b.e[i]));
    return { v, cw: out };
  }

  /* بناء المصفوفة مع اختيار أفضل قناع */
  function matrix(text) {
    const { v, cw } = encode(text), n = 17 + 4 * v;
    const m = Array.from({ length: n }, () => Array(n).fill(false)), f = Array.from({ length: n }, () => Array(n).fill(false));
    const set = (x, y, d) => { if (x >= 0 && x < n && y >= 0 && y < n) { m[y][x] = d; f[y][x] = true; } };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); } };
    finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
    const ap = AL[v], na = ap.length;
    for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    const fmt = mask => {
      const data = (2 << 3) | mask; let r = data; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((data << 10) | r) ^ 0x5412, bit = i => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i)); set(8, n - 8, true);
    };
    fmt(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const bt = ((b >>> i) & 1) !== 0, a = n - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bt); set(c, a, bt); } }
    let i = 0;
    for (let right = n - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - vert : vert; if (!f[y][x] && i < cw.length * 8) { m[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++; } } }
    const cond = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const apply = k => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!f[y][x] && cond[k](x, y)) m[y][x] = !m[y][x]; };
    const penalty = () => {
      let p = 0; const lines = [];
      for (let y = 0; y < n; y++) lines.push(m[y].map(b => +b).join(''));
      for (let x = 0; x < n; x++) lines.push(m.map(r => +r[x]).join(''));
      for (const l of lines) { for (const r of l.match(/0+|1+/g)) if (r.length >= 5) p += 3 + r.length - 5; p += 40 * ((l.match(/(?=10111010000|00001011101)/g) || []).length); }
      for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
      let d = 0; for (const r of m) for (const b of r) if (b) d++;
      return p + 10 * Math.floor(Math.abs(d * 20 - n * n * 10) / (n * n));
    };
    let best = 0, bp = Infinity;
    for (let k = 0; k < 8; k++) { apply(k); fmt(k); const p = penalty(); if (p < bp) { bp = p; best = k; } apply(k); }
    apply(best); fmt(best);
    return { n, v, m, f };
  }

  /* رسم بطاقة فاخرة: خلفية كونية + لوحة فاتحة قابلة للمسح + نقاط متدرجة بنفسجي→أزرق + شعار ∞ في المنتصف */
  function draw(cv, text, o = {}) {
    const q = matrix(text), N = q.n, W = 1024, H = 1200, ctx = cv.getContext('2d');
    cv.width = W; cv.height = H;
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
    /* الخلفية الكونية */
    ctx.save(); rr(0, 0, W, H, 96); ctx.clip();
    let g = ctx.createRadialGradient(W / 2, H * 0.35, 80, W / 2, H / 2, H * 0.8); g.addColorStop(0, '#1c1560'); g.addColorStop(.55, '#0a1040'); g.addColorStop(1, '#03061a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    [[130, 150, 420, '#7c3aed'], [W - 90, H - 140, 470, '#1d6fe8'], [W - 120, 120, 300, '#22b8ff'], [90, H - 260, 300, '#a855f7']].forEach(([x, y, r, c]) => { const n = ctx.createRadialGradient(x, y, 0, x, y, r); n.addColorStop(0, c + '66'); n.addColorStop(1, c + '00'); ctx.fillStyle = n; ctx.fillRect(0, 0, W, H); });
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 170; i++) { ctx.globalAlpha = .25 + rnd() * .7; ctx.fillStyle = rnd() > .8 ? '#9fdcff' : '#fff'; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, .6 + rnd() * 1.8, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.restore();
    ctx.lineWidth = 8; g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#a78bfa'); g.addColorStop(1, '#22b8ff'); ctx.strokeStyle = g; rr(4, 4, W - 8, H - 8, 92); ctx.stroke();
    /* اللوحة الفاتحة */
    const P = 84, ps = W - 2 * P, px = P, py = P; ctx.save(); ctx.shadowColor = 'rgba(138,107,255,.85)'; ctx.shadowBlur = 60; ctx.fillStyle = '#f8f6ff'; rr(px, py, ps, ps, 64); ctx.fill(); ctx.restore();
    const cell = ps / (N + 4), ox = px + 2 * cell, oy = py + 2 * cell;
    const mg = ctx.createLinearGradient(px, py, px + ps, py + ps); mg.addColorStop(0, '#6d28d9'); mg.addColorStop(.5, '#4338ca'); mg.addColorStop(1, '#1d63e0');
    const L = (() => { let l = Math.round(N * (o.logo || 0.22)); if (l % 2 === 0) l++; return o.nologo ? 0 : Math.max(o.minlogo || 5, l); })(), c0 = Math.floor((N - L) / 2);
    const inLogo = (x, y) => L > 0 && x >= c0 && x < c0 + L && y >= c0 && y < c0 + L;
    const inFinder = (x, y) => (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
    ctx.fillStyle = mg;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (q.m[y][x] && !inFinder(x, y) && !inLogo(x, y)) { const k = o.dot === undefined ? .5 : o.dot; if (o.sq) { rr(ox + x * cell + cell * (.5 - k), oy + y * cell + cell * (.5 - k), cell * 2 * k, cell * 2 * k, cell * o.sq); ctx.fill(); } else { ctx.beginPath(); ctx.arc(ox + (x + .5) * cell, oy + (y + .5) * cell, cell * k, 0, 7); ctx.fill(); } }
    [[0, 0], [N - 7, 0], [0, N - 7]].forEach(([fx, fy]) => {
      const x = ox + fx * cell, y = oy + fy * cell;
      ctx.fillStyle = mg; rr(x, y, 7 * cell, 7 * cell, cell * (o.fr === undefined ? .2 : o.fr)); ctx.fill();
      ctx.fillStyle = '#f8f6ff'; rr(x + cell, y + cell, 5 * cell, 5 * cell, cell * (o.fr === undefined ? .14 : o.fr * .7)); ctx.fill();
      ctx.fillStyle = mg; rr(x + 2 * cell, y + 2 * cell, 3 * cell, 3 * cell, cell * (o.fr === undefined ? .09 : o.fr * .45)); ctx.fill();
    });
    if (L > 0) {
    /* الشعار في المنتصف */
    const ls = L * cell, lx = ox + c0 * cell, ly = oy + c0 * cell;
    ctx.save(); ctx.shadowColor = 'rgba(34,184,255,.7)'; ctx.shadowBlur = 24; const lg = ctx.createLinearGradient(lx, ly, lx + ls, ly + ls); lg.addColorStop(0, '#1a1260'); lg.addColorStop(1, '#0a2a7a'); ctx.fillStyle = lg; rr(lx, ly, ls, ls, ls * .26); ctx.fill(); ctx.restore();
    ctx.lineWidth = ls * .035; const rg = ctx.createLinearGradient(lx, ly, lx + ls, ly + ls); rg.addColorStop(0, '#a78bfa'); rg.addColorStop(1, '#22e3ff'); ctx.strokeStyle = rg; rr(lx + ls * .03, ly + ls * .03, ls * .94, ls * .94, ls * .24); ctx.stroke();
    ctx.save(); ctx.translate(lx + ls * .14, ly + ls * .2); const sc = ls * .72 / 74; ctx.scale(sc, sc); ctx.translate(-8, -4);
    const ig = ctx.createLinearGradient(8, 0, 80, 0); ig.addColorStop(0, '#22e3ff'); ig.addColorStop(.55, '#1a8cff'); ig.addColorStop(1, '#a78bfa');
    ctx.strokeStyle = ig; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    ctx.moveTo(44, 28); ctx.bezierCurveTo(36, 14, 18, 12, 14, 28); ctx.bezierCurveTo(11, 42, 34, 46, 44, 28); ctx.bezierCurveTo(54, 10, 77, 14, 74, 28); ctx.bezierCurveTo(70, 44, 52, 42, 44, 28); ctx.stroke(); ctx.restore();
    }
    /* النص السفلي */
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '600 78px system-ui,Segoe UI,Arial,sans-serif'; if ('letterSpacing' in ctx) ctx.letterSpacing = '14px'; ctx.fillText('CALCORA', W / 2, py + ps + 135);
    ctx.fillStyle = '#9db6e6'; ctx.font = '34px system-ui,Segoe UI,Arial,sans-serif'; if ('letterSpacing' in ctx) ctx.letterSpacing = '4px'; ctx.fillText(o.caption || 'Every Calculation, One Place.', W / 2, py + ps + 200);
    return q;
  }
  root.QR = { matrix, draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.QR;
})(typeof window !== 'undefined' ? window : globalThis);
