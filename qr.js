'use strict';
/* Chhota QR banane wala (version 1, ECC L, byte mode): 17 akshar tak (jaise A2Z-C-00012). ID card par QR chhapne ke liye. */
(function (root) {
  var EXP = [], LOG = [], i0, x0 = 1;
  for (i0 = 0; i0 < 255; i0++) { EXP[i0] = x0; LOG[x0] = i0; x0 <<= 1; if (x0 & 256) x0 ^= 0x11D; }
  function gmul(a, b) { return a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0; }
  function rs(data, n) {
    var gen = [1], i, j;
    for (i = 0; i < n; i++) { var ng = new Array(gen.length + 1).fill(0); for (j = 0; j < gen.length; j++) { ng[j] ^= gen[j]; ng[j + 1] ^= gmul(gen[j], EXP[i]); } gen = ng; }
    var res = new Array(n).fill(0);
    data.forEach(function (d) { var f = d ^ res.shift(); res.push(0); for (var k = 0; k < n; k++) res[k] ^= gmul(gen[k + 1], f); });
    return res;
  }
  function bch(data) { var G = 0x537, d = data << 10, dg = function (v) { var n = 0; while (v) { n++; v >>>= 1; } return n; }; while (dg(d) - dg(G) >= 0) d ^= G << (dg(d) - dg(G)); return ((data << 10) | d) ^ 0x5412; }
  var MASK = [function (i, j) { return (i + j) % 2 === 0; }, function (i) { return i % 2 === 0; }, function (i, j) { return j % 3 === 0; }, function (i, j) { return (i + j) % 3 === 0; }, function (i, j) { return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0; }, function (i, j) { return (i * j) % 2 + (i * j) % 3 === 0; }, function (i, j) { return ((i * j) % 2 + (i * j) % 3) % 2 === 0; }, function (i, j) { return ((i * j) % 3 + (i + j) % 2) % 2 === 0; }];
  function build(codes, mask) {
    var N = 21, m = [], i, j; for (i = 0; i < N; i++) { m.push(new Array(N).fill(null)); }
    function finder(r, c) { for (var y = -1; y <= 7; y++) for (var x = -1; x <= 7; x++) { var rr = r + y, cc = c + x; if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue; m[rr][cc] = (y >= 0 && y <= 6 && (x === 0 || x === 6)) || (x >= 0 && x <= 6 && (y === 0 || y === 6)) || (y >= 2 && y <= 4 && x >= 2 && x <= 4); } }
    finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
    for (i = 8; i < N - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
    var fmt = bch((1 << 3) | mask);
    for (i = 0; i < 15; i++) { var bit = ((fmt >> i) & 1) === 1;
      if (i < 6) m[i][8] = bit; else if (i < 8) m[i + 1][8] = bit; else m[N - 15 + i][8] = bit;
      if (i < 8) m[8][N - i - 1] = bit; else if (i < 9) m[8][15 - i - 1 + 1] = bit; else m[8][15 - i - 1] = bit; }
    m[N - 8][8] = true;
    var inc = -1, row = N - 1, bi = 7, by = 0, col, c;
    for (col = N - 1; col > 0; col -= 2) { if (col === 6) col--;
      for (;;) { for (c = 0; c < 2; c++) { if (m[row][col - c] === null) { var d = by < codes.length ? ((codes[by] >>> bi) & 1) === 1 : false; if (MASK[mask](row, col - c)) d = !d; m[row][col - c] = d; bi--; if (bi === -1) { by++; bi = 7; } } }
        row += inc; if (row < 0 || row >= N) { row -= inc; inc = -inc; break; } } }
    return m;
  }
  function penalty(m) {
    var N = m.length, p = 0, i, j, k, run, dark = 0;
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) { if (m[i][j]) dark++; }
    for (var t = 0; t < 2; t++) for (i = 0; i < N; i++) { run = 1; for (j = 1; j < N; j++) { var a = t ? m[j][i] : m[i][j], b = t ? m[j - 1][i] : m[i][j - 1]; if (a === b) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (i = 0; i < N - 1; i++) for (j = 0; j < N - 1; j++) { var s = m[i][j]; if (s === m[i + 1][j] && s === m[i][j + 1] && s === m[i + 1][j + 1]) p += 3; }
    var pat = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pat2 = pat.slice().reverse();
    for (var t2 = 0; t2 < 2; t2++) for (i = 0; i < N; i++) for (j = 0; j <= N - 11; j++) { var ok1 = true, ok2 = true; for (k = 0; k < 11; k++) { var v = (t2 ? m[j + k][i] : m[i][j + k]) ? 1 : 0; if (v !== pat[k]) ok1 = false; if (v !== pat2[k]) ok2 = false; } if (ok1) p += 40; if (ok2) p += 40; }
    p += Math.floor(Math.abs(dark * 100 / (N * N) - 50) / 5) * 10; return p;
  }
  /* text -> 21x21 bool matrix (ya null agar 17 akshar se zyada) */
  function make(text) {
    var b = []; text = String(text); for (var i = 0; i < text.length; i++) { var c = text.charCodeAt(i); if (c > 255) return null; b.push(c); }
    if (b.length > 17) return null;
    var bits = []; function put(v, n) { for (var k = n - 1; k >= 0; k--) bits.push((v >> k) & 1); }
    put(4, 4); put(b.length, 8); b.forEach(function (x) { put(x, 8); });
    for (var t = 0; t < 4 && bits.length < 152; t++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var codes = []; for (i = 0; i < bits.length; i += 8) { var v = 0; for (var k = 0; k < 8; k++) v = (v << 1) | bits[i + k]; codes.push(v); }
    for (var pd = 0; codes.length < 19; pd++) codes.push(pd % 2 ? 0x11 : 0xEC);
    codes = codes.concat(rs(codes, 7));
    var best = null, bp = 1e9; for (var mk = 0; mk < 8; mk++) { var m = build(codes, mk), pe = penalty(m); if (pe < bp) { bp = pe; best = m; } }
    return best;
  }
  /* canvas context par QR banana: (x, y) se size px */
  function draw(ctx, text, x, y, size) {
    var m = make(text); if (!m) return false; var q = 4, n = m.length + q * 2, u = size / n;
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size); ctx.fillStyle = '#000';
    for (var r = 0; r < m.length; r++) for (var c = 0; c < m.length; c++) if (m[r][c]) ctx.fillRect(x + (c + q) * u, y + (r + q) * u, Math.ceil(u), Math.ceil(u));
    return true;
  }
  var api = { make: make, draw: draw }; root.A2ZQR = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
