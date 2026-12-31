'use strict';
/* NAKSHA (Drawing): 1) kisi bhi civil drawing ki photo padhkar samjhana (AI)  2) plot ke naap se ghar ka naya naksha banana (rule-based, SVG / PNG).
 * Naksha banane ka kaam poori tarah browser me hota hai (internet / AI ki zaroorat nahi); drawing padhne ke liye AI chalta hai.
 * Ye sirf CONCEPT (shuruaati) naksha hai: nirman se pehle engineer / architect se jaanch aur naksha pass karwana zaruri hai. */
(function (root) {
  var MIN = { living: 10, dining: 8, bed: 9, kitchen: 7, bath: 4, pooja: 3, store: 4, passage: 3 };
  function sn(v) { return Math.round(v * 2) / 2; }
  function rnd(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }

  /* do rect ki saajhi deewar: {o:'v'|'h', x,y (shuru), len, a:pos} ya null */
  function shared(a, b) {
    var e = 0.01, y0, y1, x0, x1;
    if (Math.abs(a.x + a.w - b.x) < e || Math.abs(b.x + b.w - a.x) < e) {
      y0 = Math.max(a.y, b.y); y1 = Math.min(a.y + a.h, b.y + b.h);
      if (y1 - y0 > e) return { o: 'v', x: Math.abs(a.x + a.w - b.x) < e ? b.x : a.x, y: y0, len: y1 - y0 };
    }
    if (Math.abs(a.y + a.h - b.y) < e || Math.abs(b.y + b.h - a.y) < e) {
      x0 = Math.max(a.x, b.x); x1 = Math.min(a.x + a.w, b.x + b.w);
      if (x1 - x0 > e) return { o: 'h', y: Math.abs(a.y + a.h - b.y) < e ? b.y : a.y, x: x0, len: x1 - x0 };
    }
    return null;
  }
  function touchLen(a, b) { var s = shared(a, b); return s ? s.len : 0; }

  /* o: {W, L, bed, bath, kitchen, dining, front:'none'|'ver'|'park', pooja, store, passage:'auto'|'yes'|'no', setF, setB, setS, road:'S'|'N'|'E'|'W', seed} */
  var KAR = 2.4, KMIN = 1;
  var DBG = { n: 0, v: 0, s: 0, c: 0 };
  function plan(o) {
    KAR = 2.4; KMIN = 1;
    var W = +o.W, L = +o.L, nb = Math.max(1, Math.min(5, +o.bed || 1)), nba = Math.max(1, Math.min(6, +o.bath || 1)), nk = Math.max(1, Math.min(2, +o.kitchen || 1));
    if (!(W >= 15 && W <= 200 && L >= 15 && L <= 200)) return { ok: false, error: 'Plot ki chaudai aur lambai 15 se 200 feet ke beech likhein.' };
    var sF = Math.max(0, +o.setF || 0), sB = Math.max(0, +o.setB || 0), sS = Math.max(0, +o.setS || 0);
    var fd = o.front === 'park' ? 10 : o.front === 'ver' ? 5 : 0;
    var ux = sS, uw = W - 2 * sS, uy = sF + fd, uh = L - sF - sB - fd;
    if (uw < 12 || uh < 12) return { ok: false, error: 'Setback / verandah ke baad jagah bahut kam bachti hai. Setback ya parking kam karein.' };
    var A = uw * uh, attached = Math.min(nb, nba), common = nba - attached;
    var T = [], T0 = { living: 150, dining: 90, kitchen: 80, bedM: 140, bed: 110, bathA: 36, bathC: 32, pooja: 28, store: 36, passage: 0 };
    var units = [];
    units.push({ id: 'living', kind: 'living', name: 'Living / Drawing', t: T0.living, hub: true });
    if (o.dining) units.push({ id: 'dining', kind: 'dining', name: 'Dining', t: T0.dining, hub: true });
    for (var i = 0; i < nb; i++) units.push({ id: 'bed' + i, kind: 'bed', name: i === 0 ? 'Master Bedroom' : 'Bedroom ' + (i + 1), t: (i === 0 ? T0.bedM : T0.bed) + (i < attached ? T0.bathA : 0), bedA: i === 0 ? T0.bedM : T0.bed, att: i < attached });
    for (i = 0; i < nk; i++) units.push({ id: 'k' + i, kind: 'kitchen', name: nk > 1 ? 'Kitchen ' + (i + 1) : 'Kitchen', t: T0.kitchen });
    for (i = 0; i < common; i++) units.push({ id: 'cb' + i, kind: 'bath', name: common > 1 ? 'Bath ' + (i + 1) : 'Bath / WC', t: T0.bathC });
    if (o.pooja) units.push({ id: 'pooja', kind: 'pooja', name: 'Pooja', t: T0.pooja });
    if (o.store) units.push({ id: 'store', kind: 'store', name: 'Store', t: T0.store });
    var needPass = o.passage === 'yes' ? 1 : o.passage === 'no' ? 0 : (units.length >= 8 ? 1 : 0);
    var variants = needPass === 1 ? [1] : (o.passage === 'no' ? [0] : [0, 1]);
    var sum0 = units.reduce(function (s, u) { return s + u.t; }, 0), warn = [];
    var scale0 = A / (sum0 + 30);
    if (scale0 < 0.8) warn.push('Plot chhota hai: rooms apne aam naap se chhote aa rahe hain. Room kam karne par better naksha milega.');
    if (scale0 > 1.9) warn.push('Plot bada hai: rooms bade ban gaye. Extra room / garden / parking jod sakte hain.');
    var win = { f: true, b: true, l: sS >= 3, r: sS >= 3 };    // khidki kin deewar par laga sakte hain (setback ke bina side ki khidki nahi)
    var R = rnd(+o.seed || 7), best = [], seen = {};
    function mnU(u) { return u.kind === 'bed' ? (u.att ? 9.5 : 9) : u.kind === 'passage' ? 3 : u.kind === 'bath' ? 4.5 : u.kind === 'pooja' ? 4 : u.kind === 'store' ? 4 : (MIN[u.kind] || 4); }
    /* min-aware baantna: har cheez ko kam se kam jagah, baaki anupaat se */
    function split(ws, mins, total) {
      var n = ws.length, out2 = new Array(n), fixed = {}, rem = total, it2, i5;
      for (it2 = 0; it2 < n; it2++) {
        var sw = 0; for (i5 = 0; i5 < n; i5++) if (!fixed[i5]) sw += ws[i5];
        var again = false;
        for (i5 = 0; i5 < n; i5++) if (!fixed[i5]) { var v = rem * ws[i5] / sw; if (v < mins[i5]) { out2[i5] = mins[i5]; fixed[i5] = 1; rem -= mins[i5]; again = true; } }
        if (!again) { for (i5 = 0; i5 < n; i5++) if (!fixed[i5]) out2[i5] = rem * ws[i5] / sw; break; }
      }
      if (rem < -0.01) return null;
      return out2;
    }
    function build(order, cuts, pass) {
      var us = order.slice(), PH = pass ? 3.5 : 0;
      us.forEach(function (u) { u.w8 = u.t * (0.8 + 0.5 * R()); });
      var rows = [], idx = 0;
      cuts.forEach(function (c) { rows.push(us.slice(idx, idx + c)); idx += c; });
      if (pass && rows.length < 2) return [];
      var pk = pass ? (rows.length > 2 && R() < 0.35 ? 1 : 0) : -1;                           // passage pehli (ya doosri) row ke baad
      var rh = split(rows.map(function (r4) { return r4.reduce(function (a, u) { return a + u.w8; }, 0); }), rows.map(function (r4) { return Math.max.apply(null, r4.map(mnU)); }), uh - PH);
      if (!rh) return [];
      var rects = [], y = 0, acc = 0;
      for (var r = 0; r < rows.length; r++) {
        var h = r === rows.length - 1 ? uh - PH - acc : sn(rh[r]); acc += h;
        var cw = split(rows[r].map(function (u) { return u.w8; }), rows[r].map(mnU), uw); if (!cw) return [];
        var x = 0;
        for (var c = 0; c < rows[r].length; c++) { var w = c === rows[r].length - 1 ? uw - x : sn(cw[c]); rects.push({ u: rows[r][c], x: ux + x, y: uy + y, w: w, h: h, row: r }); x += w; }
        y += h;
        if (r === pk) { rects.push({ u: { id: 'pass', kind: 'passage', name: 'Passage', t: 0, hub: true }, x: ux, y: uy + y, w: uw, h: PH, row: -1 }); y += PH; }
      }
      return rects;
    }
    function valid(rects) {
      var living = null, hubs = [], i2;
      for (i2 = 0; i2 < rects.length; i2++) {
        var q = rects[i2], u = q.u, mn = Math.min(q.w, q.h), mx = Math.max(q.w, q.h), ar = mx / Math.max(0.1, mn);
        if (u.kind === 'passage') { if (mn < MIN.passage) return null; } 
        else {
          var m = (MIN[u.kind] || 3) * KMIN; if (u.kind === 'bath') { if (mn < MIN.bath * KMIN || ar > 2.7 + (KAR - 2.4)) { DBG.bath_x = (DBG.bath_x || 0) + 1; return null; } continue; }
          if (mn < m || ar > ((u.kind === 'pooja' || u.kind === 'store') ? 4 : KAR) || (u.kind === 'kitchen' && q.w * q.h < 48)) { DBG[u.kind + (mn < m ? '_min' : ar > 2.4 ? '_ar' : '_ka')] = (DBG[u.kind + (mn < m ? '_min' : ar > 2.4 ? '_ar' : '_ka')] || 0) + 1; return null; }
        }
        if (u.kind === 'living') living = q; if (u.hub) hubs.push(q);
      }
      if (!living || Math.abs(living.y - uy) > 0.01) { DBG.liv = (DBG.liv || 0) + 1; return null; }                      // living saamne (road ki taraf) ho
      return { living: living, hubs: hubs };
    }
    function hubTouch(q, hubs) { var t = 0; hubs.forEach(function (h) { if (h !== q) t = Math.max(t, touchLen(q, h)); }); return t; }
    function score(rects, vi) {
      var s = 0, hubs = vi.hubs, kit = [], bd = [], din = null, cb = [], i3, q;
      for (i3 = 0; i3 < rects.length; i3++) {
        q = rects[i3]; var u = q.u, a = q.w * q.h, mx = Math.max(q.w, q.h) / Math.min(q.w, q.h);
        if (u.kind !== 'passage') s += Math.pow(mx - 1, 2) * 8 + Math.abs(a - u.t * (uw * uh / (sum0 + (hubs.some(function (h) { return h.u.kind === 'passage'; }) ? 3.5 * uw * 0.5 : 0)))) / Math.max(20, u.t) * 5;
        if (!u.hub) { var t = hubTouch(q, hubs); if (t < 3) { if (u.kind === 'bath' && cb.indexOf(q) < 0) { /* common bath: kisi bhi room se lage */ } else return Infinity; } }
        var front = Math.abs(q.y - uy) < 0.01, back = Math.abs(q.y + q.h - (uy + uh)) < 0.01, lef = Math.abs(q.x - ux) < 0.01, rig = Math.abs(q.x + q.w - (ux + uw)) < 0.01;
        q.ext = { f: front, b: back, l: lef, r: rig };
        var hasWin = (front && win.f) || (back && win.b) || (lef && win.l) || (rig && win.r);
        if ((u.kind === 'bed' || u.kind === 'living' || u.kind === 'kitchen' || u.kind === 'dining') && !hasWin) s += 40;
        if (u.kind === 'kitchen') { kit.push(q); if (front) s += 8; }
        if (u.kind === 'bath' && front) s += 7;
        if (u.kind === 'bed') bd.push(q);
        if (u.kind === 'dining') din = q;
        if (u.kind === 'bath') cb.push(q);
      }
      if (din && touchLen(din, vi.living) < 3) return Infinity;
      if (hubs.length > 1) { var okc = true; hubs.forEach(function (h) { if (h !== vi.living && !hubs.some(function (g) { return g !== h && touchLen(g, h) >= 2.5; })) okc = false; }); if (!okc) return Infinity; }
      kit.forEach(function (k) { if (din) { if (touchLen(k, din) < 3) s += 6; } else if (touchLen(k, vi.living) < 3) s += 2; cb.forEach(function (c) { if (touchLen(k, c) >= 3) s -= 2; }); if (bd[0] && touchLen(k, bd[0]) > 0) s += 3; });
      return s;
    }
    var base = units.slice(1), tries = 30000, np;
    function search() {
    for (var it = 0; it < tries; it++) {
      var ord = base.slice(); for (var j = ord.length - 1; j > 0; j--) { var kx = Math.floor(R() * (j + 1)), tmp = ord[j]; ord[j] = ord[kx]; ord[kx] = tmp; }
      ord.unshift(units[0]); np = variants[Math.floor(R() * variants.length)];
      var cnt = ord.length, maxR = Math.max(1, Math.min(cnt, Math.floor(uh / 7))), nrMin = Math.min(maxR, Math.ceil(cnt / Math.max(1, Math.floor(uw / 8)))), nr = nrMin + Math.floor(R() * (maxR - nrMin + 1)), cuts = [], left = cnt, wts = ord.map(function (u) { return u.t; });
      var mm = ord.map(mnU);
      var tw = wts.reduce(function (a, b) { return a + b; }, 0), acc = 0, cntRow = 0, rr = 0, msum = 0;
      cuts = [];
      for (var q2 = 0; q2 < cnt; q2++) {
        if (cntRow && msum + mm[q2] > uw) { cuts.push(cntRow); cntRow = 0; msum = 0; acc = 0; rr++; }
        acc += wts[q2]; cntRow++; msum += mm[q2];
        var unitsLeft = cnt - q2 - 1;
        if (unitsLeft > 0 && (acc >= tw / nr * (0.75 + 0.5 * R()) || (msum + mm[q2 + 1] > uw))) { cuts.push(cntRow); cntRow = 0; msum = 0; acc = 0; rr++; }
      }
      if (cntRow) cuts.push(cntRow);
      var rects = build(ord, cuts, np), vi = rects.length ? valid(rects) : null; DBG.n++; if (!vi) { DBG.v++; continue; }
      var sc = score(rects, vi); if (sc === Infinity) { DBG.s++; continue; }
      var car = carve(rects, vi); if (!car) { DBG.c++; continue; }
      best.push({ s: sc + cuts.length * 1.5, rects: car, sig: cuts.join('-') + '/' + np, np: np });
    }
    }
    search();
    if (!best.length) { KAR = 3.1; KMIN = 0.88; search(); if (best.length) warn.push('Is naap me room thode tang / lambe aaye hain (relaxed naksha). Plot ya room ki ginti badal kar behtar option mil sakta hai.'); }
    if (!best.length) return { ok: false, error: 'Is naap me ye sab room achhe se nahi baith rahe. Bedroom / bathroom / kitchen kam karke ya plot ka naap jaanch kar dobara try karein.' };
    best.sort(function (a, b) { return a.s - b.s; });
    var picks = [], sigs = {};
    best.forEach(function (b) { var key = b.rects.filter(function (r) { return r.u.kind !== 'bath' || !r.parent; }).map(function (r) { return r.u.id + '@' + Math.round(r.x / 4) + ',' + Math.round(r.y / 4); }).join(';'); if (picks.length < 3 && !sigs[key]) { sigs[key] = 1; picks.push(b); } });
    var out = picks.map(function (b, ix) { return finish(b, ix); });
    return { ok: true, W: W, L: L, road: o.road || 'S', setF: sF, setB: sB, setS: sS, fd: fd, front: o.front || 'none', warn: warn, options: out, plot: { ux: ux, uy: uy, uw: uw, uh: uh } };

    /* bedroom ke andar attached bath kaatna */
    function carve(rects, vi) {
      var out2 = [], hubs = vi.hubs;
      for (var i4 = 0; i4 < rects.length; i4++) {
        var q = rects[i4]; if (!(q.u.kind === 'bed' && q.u.att)) { out2.push(q); continue; }
        var bA = T0.bathA, cands = [], sides = ['l', 'r', 't', 'b'];
        for (var si = 0; si < 4; si++) {
          var sd = sides[si], dimv = (sd === 'l' || sd === 'r') ? q.h : q.w, t = Math.max(4.5, Math.min(7, sn(bA / dimv)));
          var bath, bed;
          if (sd === 'l') { bath = { x: q.x, y: q.y, w: t, h: q.h }; bed = { x: q.x + t, y: q.y, w: q.w - t, h: q.h }; }
          else if (sd === 'r') { bath = { x: q.x + q.w - t, y: q.y, w: t, h: q.h }; bed = { x: q.x, y: q.y, w: q.w - t, h: q.h }; }
          else if (sd === 't') { bath = { x: q.x, y: q.y, w: q.w, h: t }; bed = { x: q.x, y: q.y + t, w: q.w, h: q.h - t }; }
          else { bath = { x: q.x, y: q.y + q.h - t, w: q.w, h: t }; bed = { x: q.x, y: q.y, w: q.w, h: q.h - t }; }
          if (Math.min(bed.w, bed.h) < MIN.bed * KMIN || Math.max(bed.w, bed.h) / Math.min(bed.w, bed.h) > 2.2 + (KAR - 2.4)) continue;
          if (Math.min(bath.w, bath.h) < 4 || Math.max(bath.w, bath.h) / Math.min(bath.w, bath.h) > 2.7) continue;
          var bh = 0; hubs.forEach(function (h) { bh = Math.max(bh, touchLen(bed, h)); }); if (bh < 3) continue;
          var ex = 0; var pr = { x: q.x, y: q.y, w: q.w, h: q.h };
          if (Math.abs(bath.x - ux) < .01 || Math.abs(bath.x + bath.w - (ux + uw)) < .01 || Math.abs(bath.y - uy) < .01 || Math.abs(bath.y + bath.h - (uy + uh)) < .01) ex = 1;
          var bathHub = 0; hubs.forEach(function (h) { bathHub = Math.max(bathHub, touchLen(bath, h)); });
          var bw = (Math.abs(bed.y - uy) < .01 && win.f) || (Math.abs(bed.y + bed.h - (uy + uh)) < .01 && win.b) || (Math.abs(bed.x - ux) < .01 && win.l) || (Math.abs(bed.x + bed.w - (ux + uw)) < .01 && win.r);
          cands.push({ bath: bath, bed: bed, sc: (bw ? 0 : 40) + (ex ? 0 : 3) + (bathHub > 0 ? 4 : 0) + Math.abs(bath.w * bath.h - bA) / 10 });
        }
        if (!cands.length) return null;
        cands.sort(function (a, b) { return a.sc - b.sc; });
        var cb2 = cands[0];
        out2.push({ u: q.u, x: cb2.bed.x, y: cb2.bed.y, w: cb2.bed.w, h: cb2.bed.h, row: q.row });
        out2.push({ u: { id: q.u.id + 'b', kind: 'bath', name: 'Attached Bath', t: bA, att: true, of: q.u.id }, x: cb2.bath.x, y: cb2.bath.y, w: cb2.bath.w, h: cb2.bath.h, row: q.row, parent: q.u.id });
      }
      return out2;
    }
    function finish(b, ix) {
      var rooms = b.rects.map(function (q) { return { id: q.u.id, kind: q.u.kind, name: q.u.name, x: q.x, y: q.y, w: q.w, h: q.h, hub: !!q.u.hub, of: q.u.of || '' }; });
      var hubs = rooms.filter(function (r) { return r.hub; }), doors = [], wins = [];
      rooms.forEach(function (r) {
        if (r.kind === 'living') { var fx = r.x + Math.min(r.w - 3.5, Math.max(1, sn(r.w / 2 - 1.5))); doors.push({ o: 'h', x: fx, y: r.y, len: 3.5, room: r.id, into: 1, main: true }); return; }
        if (r.hub) return;
        var best2 = null, tgt = r.of ? rooms.filter(function (z) { return z.id === r.of; }) : hubs;
        tgt.forEach(function (h) { var sh = shared(r, h); if (sh && (!best2 || sh.len > best2.len)) best2 = sh; });
        if (!best2) { rooms.forEach(function (z) { if (z !== r && !best2) { var sh2 = shared(r, z); if (sh2 && sh2.len >= 3) best2 = sh2; } }); }
        if (best2) { var dw = r.kind === 'bath' ? 2.5 : 3, pos = best2.len >= dw + 1 ? sn(best2.len / 2 - dw / 2) : 0; doors.push({ o: best2.o, x: best2.o === 'h' ? best2.x + pos : best2.x, y: best2.o === 'v' ? best2.y + pos : best2.y, len: Math.min(dw, best2.len), room: r.id, sh: best2 }); }
      });
      rooms.forEach(function (r) {
        var ex = { f: Math.abs(r.y - uy) < .01, b: Math.abs(r.y + r.h - (uy + uh)) < .01, l: Math.abs(r.x - ux) < .01, r: Math.abs(r.x + r.w - (ux + uw)) < .01 };
        var wl = r.kind === 'bath' ? 1.5 : r.kind === 'store' || r.kind === 'pooja' ? 2 : r.kind === 'passage' ? 0 : r.kind === 'kitchen' ? 3 : 4;
        if (!wl) return; var done = 0;
        if (ex.f && win.f && r.kind !== 'living' && !done) { wins.push({ o: 'h', x: r.x + r.w / 2 - wl / 2, y: r.y, len: wl }); done = 1; }
        else if (ex.f && win.f && r.kind === 'living') { wins.push({ o: 'h', x: r.x + 1, y: r.y, len: Math.min(wl, 3.5) }); done = 1; }
        if (!done && ex.b && win.b) { wins.push({ o: 'h', x: r.x + r.w / 2 - wl / 2, y: r.y + r.h, len: wl }); done = 1; }
        if (!done && ex.l && win.l) { wins.push({ o: 'v', x: r.x, y: r.y + r.h / 2 - wl / 2, len: wl }); done = 1; }
        if (!done && ex.r && win.r) { wins.push({ o: 'v', x: r.x + r.w, y: r.y + r.h / 2 - wl / 2, len: wl }); done = 1; }
        if (!done && r.kind !== 'bath' && r.kind !== 'store' && r.kind !== 'pooja') r.noWin = true;
        if (!done && (r.kind === 'bath')) r.noWin = false;
      });
      var carpet = rooms.reduce(function (s, r) { return s + r.w * r.h; }, 0);
      return { name: 'Option ' + 'ABC'[ix], rooms: rooms, doors: doors, wins: wins, carpet: carpet, score: Math.round(b.s * 10) / 10 };
    }
  }

  /* ---------------- SVG ---------------- */
  var COL = { living: '#fdf0d5', dining: '#fbe3b9', bed: '#dcecf9', bath: '#d7f0ee', kitchen: '#fde0d8', pooja: '#f5e6ff', store: '#ececec', passage: '#f7f7f7' };
  function svg(P, opt) {
    var sc = Math.min(700 / P.W, 520 / P.L), M = 70, pw = P.W * sc, ph = P.L * sc, VW = Math.max(pw + M * 2, 780), VH = ph + M * 2 + 64, OX = (VW - pw) / 2;
    function X(x) { return OX + x * sc; } function Y(y) { return M + (P.L - y) * sc; }      // y=0 saamne (road) = neeche
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f1(VW) + ' ' + f1(VH) + '" width="100%" font-family="Arial, Helvetica, sans-serif">';
    s += '<rect x="0" y="0" width="' + f1(VW) + '" height="' + f1(VH) + '" fill="#ffffff"/>';
    s += '<rect x="' + f1(X(0)) + '" y="' + f1(Y(P.L)) + '" width="' + f1(pw) + '" height="' + f1(ph) + '" fill="#fafaf5" stroke="#555" stroke-width="1.2" stroke-dasharray="6 4"/>';
    var u = P.plot;
    s += '<rect x="' + f1(X(u.ux)) + '" y="' + f1(Y(u.uy + u.uh)) + '" width="' + f1(u.uw * sc) + '" height="' + f1(u.uh * sc) + '" fill="#ffffff" stroke="none"/>';
    if (P.fd) {
      s += '<rect x="' + f1(X(u.ux)) + '" y="' + f1(Y(u.uy)) + '" width="' + f1(u.uw * sc) + '" height="' + f1(P.fd * sc) + '" fill="#eef6ea" stroke="#444" stroke-width="1"/>';
      s += '<text x="' + f1(X(u.ux + u.uw / 2)) + '" y="' + f1(Y(u.uy - P.fd / 2) + 4) + '" font-size="12" text-anchor="middle" fill="#456">' + (P.front === 'park' ? 'Parking' : 'Verandah') + ' ' + f1(u.uw) + ' x ' + f1(P.fd) + ' ft</text>';
    }
    var o = P.opt;
    o.rooms.forEach(function (r) {
      s += '<rect x="' + f1(X(r.x)) + '" y="' + f1(Y(r.y + r.h)) + '" width="' + f1(r.w * sc) + '" height="' + f1(r.h * sc) + '" fill="' + (COL[r.kind] || '#fff') + '" stroke="#222" stroke-width="1.6"/>';
    });
    s += '<rect x="' + f1(X(u.ux)) + '" y="' + f1(Y(u.uy + u.uh)) + '" width="' + f1(u.uw * sc) + '" height="' + f1((u.uh) * sc) + '" fill="none" stroke="#111" stroke-width="5"/>';
    o.wins.forEach(function (w) {
      if (w.o === 'h') s += '<line x1="' + f1(X(w.x)) + '" y1="' + f1(Y(w.y)) + '" x2="' + f1(X(w.x + w.len)) + '" y2="' + f1(Y(w.y)) + '" stroke="#ffffff" stroke-width="6"/><line x1="' + f1(X(w.x)) + '" y1="' + f1(Y(w.y) - 2) + '" x2="' + f1(X(w.x + w.len)) + '" y2="' + f1(Y(w.y) - 2) + '" stroke="#1976d2" stroke-width="1.5"/><line x1="' + f1(X(w.x)) + '" y1="' + f1(Y(w.y) + 2) + '" x2="' + f1(X(w.x + w.len)) + '" y2="' + f1(Y(w.y) + 2) + '" stroke="#1976d2" stroke-width="1.5"/>';
      else s += '<line x1="' + f1(X(w.x)) + '" y1="' + f1(Y(w.y)) + '" x2="' + f1(X(w.x)) + '" y2="' + f1(Y(w.y + w.len)) + '" stroke="#ffffff" stroke-width="6"/><line x1="' + f1(X(w.x) - 2) + '" y1="' + f1(Y(w.y)) + '" x2="' + f1(X(w.x) - 2) + '" y2="' + f1(Y(w.y + w.len)) + '" stroke="#1976d2" stroke-width="1.5"/><line x1="' + f1(X(w.x) + 2) + '" y1="' + f1(Y(w.y)) + '" x2="' + f1(X(w.x) + 2) + '" y2="' + f1(Y(w.y + w.len)) + '" stroke="#1976d2" stroke-width="1.5"/>';
    });
    o.doors.forEach(function (d) {
      var L2 = d.len * sc;
      if (d.o === 'h') {
        var x1 = X(d.x), x2 = X(d.x + d.len), y = Y(d.y), up = d.main ? -1 : (d.sh && d.sh.y === d.y && d.roomUp ? 1 : -1);
        var room = o.rooms.filter(function (r) { return r.id === d.room; })[0], dir = room && room.y + room.h / 2 > d.y ? -1 : 1;   // room upar (y bada) ho to svg me upar
        s += '<line x1="' + f1(x1) + '" y1="' + f1(y) + '" x2="' + f1(x2) + '" y2="' + f1(y) + '" stroke="#ffffff" stroke-width="6"/>';
        s += '<line x1="' + f1(x1) + '" y1="' + f1(y) + '" x2="' + f1(x1) + '" y2="' + f1(y + dir * L2) + '" stroke="#8a4b08" stroke-width="1.4"/>';
        s += '<path d="M' + f1(x1) + ' ' + f1(y + dir * L2) + ' A' + f1(L2) + ' ' + f1(L2) + ' 0 0 ' + (dir < 0 ? 1 : 0) + ' ' + f1(x2) + ' ' + f1(y) + '" fill="none" stroke="#8a4b08" stroke-width="1" stroke-dasharray="3 2"/>';
      } else {
        var xx = X(d.x), y1 = Y(d.y + d.len), y2 = Y(d.y), rm = o.rooms.filter(function (r) { return r.id === d.room; })[0], dx = rm && rm.x + rm.w / 2 > d.x ? 1 : -1;
        s += '<line x1="' + f1(xx) + '" y1="' + f1(y1) + '" x2="' + f1(xx) + '" y2="' + f1(y2) + '" stroke="#ffffff" stroke-width="6"/>';
        s += '<line x1="' + f1(xx) + '" y1="' + f1(y2) + '" x2="' + f1(xx + dx * L2) + '" y2="' + f1(y2) + '" stroke="#8a4b08" stroke-width="1.4"/>';
        s += '<path d="M' + f1(xx + dx * L2) + ' ' + f1(y2) + ' A' + f1(L2) + ' ' + f1(L2) + ' 0 0 ' + (dx > 0 ? 0 : 1) + ' ' + f1(xx) + ' ' + f1(y1) + '" fill="none" stroke="#8a4b08" stroke-width="1" stroke-dasharray="3 2"/>';
      }
    });
    o.rooms.forEach(function (r) {
      if (r.kind === 'passage') { s += '<text x="' + f1(X(r.x + r.w / 2)) + '" y="' + f1(Y(r.y + r.h / 2) + 3) + '" font-size="9" text-anchor="middle" fill="#666">Passage ' + f1(r.w) + ' x ' + f1(r.h) + '</text>'; return; }
      var cx = X(r.x + r.w / 2), cy = Y(r.y + r.h / 2), fs = Math.max(8, Math.min(12, Math.min(r.w, r.h) * sc / 6.5));
      s += '<text x="' + f1(cx) + '" y="' + f1(cy - 2) + '" font-size="' + f1(fs) + '" font-weight="bold" text-anchor="middle" fill="#1a1a1a">' + esc(r.name) + '</text>';
      s += '<text x="' + f1(cx) + '" y="' + f1(cy + fs) + '" font-size="' + f1(Math.max(7, fs - 1.5)) + '" text-anchor="middle" fill="#333">' + f1(r.w) + "' x " + f1(r.h) + "'</text>";
      if (r.noWin) s += '<text x="' + f1(cx) + '" y="' + f1(cy + fs * 2) + '" font-size="8" text-anchor="middle" fill="#b00020">khidki nahi</text>';
    });
    // naap ki lakeeren
    s += '<line x1="' + f1(X(0)) + '" y1="' + f1(Y(0) + 34) + '" x2="' + f1(X(P.W)) + '" y2="' + f1(Y(0) + 34) + '" stroke="#444" stroke-width="1"/><text x="' + f1(X(P.W / 2)) + '" y="' + f1(Y(0) + 28) + '" font-size="12" text-anchor="middle" fill="#222">' + f1(P.W) + ' ft</text>';
    s += '<line x1="' + f1(X(0) - 34) + '" y1="' + f1(Y(P.L)) + '" x2="' + f1(X(0) - 34) + '" y2="' + f1(Y(0)) + '" stroke="#444" stroke-width="1"/><text x="' + f1(X(0) - 40) + '" y="' + f1(Y(P.L / 2)) + '" font-size="12" text-anchor="middle" fill="#222" transform="rotate(-90 ' + f1(X(0) - 40) + ' ' + f1(Y(P.L / 2)) + ')">' + f1(P.L) + ' ft</text>';
    s += '<rect x="' + f1(X(0)) + '" y="' + f1(Y(0) + 40) + '" width="' + f1(pw) + '" height="16" fill="#ddd"/><text x="' + f1(X(P.W / 2)) + '" y="' + f1(Y(0) + 52) + '" font-size="11" text-anchor="middle" fill="#333">ROAD (' + ({ N: 'Uttar', S: 'Dakshin', E: 'Poorv', W: 'Paschim' }[P.road] || '') + ' taraf)</text>';
    // uttar disha
    var nd = { S: 0, N: 180, E: 90, W: -90 }[P.road] || 0, nx = VW - 40, ny = 46;
    s += '<g transform="rotate(' + nd + ' ' + nx + ' ' + ny + ')"><polygon points="' + nx + ',' + (ny - 24) + ' ' + (nx - 8) + ',' + (ny + 10) + ' ' + nx + ',' + (ny + 4) + ' ' + (nx + 8) + ',' + (ny + 10) + '" fill="#222"/></g><text x="' + nx + '" y="' + (ny + 30) + '" font-size="10" text-anchor="middle" fill="#222">N (Uttar)</text>';
    s += '<text x="30" y="24" font-size="15" font-weight="bold" fill="#111">A2Z Build Tech - Concept Plan (' + esc(o.name) + ')</text><text x="30" y="42" font-size="11" fill="#444">Plot ' + f1(P.W) + ' x ' + f1(P.L) + ' ft = ' + f1(P.W * P.L) + ' sq ft | Rooms ka kul area ' + f1(o.carpet) + ' sq ft</text><text x="30" y="57" font-size="10" fill="#777">Shuruaati naksha: nirman se pehle engineer / architect se jaanch karayein</text>';
    return s + '</svg>';
  }
  function table(P) {
    var rows = P.opt.rooms.filter(function (r) { return r.kind !== 'passage'; }).map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td>' + f1(r.w) + ' x ' + f1(r.h) + ' ft</td><td class="n">' + f1(r.w * r.h) + '</td><td class="n">' + f1(r.w * r.h * 0.092903) + '</td></tr>'; }).join('');
    return '<table><thead><tr><th>Room</th><th>Naap</th><th class="n">Sq ft</th><th class="n">Sq m</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }


  /* ---------------- MECHANICAL: dimension waali shuruaati drawing + cutting list + vajan (mm) ---------------- */
  var RHO = 7.85e-6;   // steel kg / mm3
  function n0(v) { return Math.round(v * 10) / 10; }
  function dimH(x1, x2, y, t, sc) { return '<line x1="' + f1(x1) + '" y1="' + f1(y) + '" x2="' + f1(x2) + '" y2="' + f1(y) + '" stroke="#b00020" stroke-width="1"/><line x1="' + f1(x1) + '" y1="' + f1(y - 5) + '" x2="' + f1(x1) + '" y2="' + f1(y + 5) + '" stroke="#b00020"/><line x1="' + f1(x2) + '" y1="' + f1(y - 5) + '" x2="' + f1(x2) + '" y2="' + f1(y + 5) + '" stroke="#b00020"/><text x="' + f1((x1 + x2) / 2) + '" y="' + f1(y - 4) + '" font-size="11" text-anchor="middle" fill="#b00020">' + esc(t) + '</text>'; }
  function dimV(y1, y2, x, t) { return '<line x1="' + f1(x) + '" y1="' + f1(y1) + '" x2="' + f1(x) + '" y2="' + f1(y2) + '" stroke="#b00020" stroke-width="1"/><line x1="' + f1(x - 5) + '" y1="' + f1(y1) + '" x2="' + f1(x + 5) + '" y2="' + f1(y1) + '" stroke="#b00020"/><line x1="' + f1(x - 5) + '" y1="' + f1(y2) + '" x2="' + f1(x + 5) + '" y2="' + f1(y2) + '" stroke="#b00020"/><text x="' + f1(x - 6) + '" y="' + f1((y1 + y2) / 2) + '" font-size="11" text-anchor="middle" fill="#b00020" transform="rotate(-90 ' + f1(x - 6) + ' ' + f1((y1 + y2) / 2) + ')">' + esc(t) + '</text>'; }
  function frame(inner, title, sub) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 520" width="100%" font-family="Arial, Helvetica, sans-serif"><rect width="780" height="520" fill="#fff"/><text x="24" y="26" font-size="15" font-weight="bold" fill="#111">A2Z Build Tech - ' + esc(title) + '</text><text x="24" y="44" font-size="11" fill="#444">' + esc(sub) + '</text>' + inner + '<text x="24" y="508" font-size="10" fill="#777">Shuruaati drawing: naap mm me. Banane se pehle engineer se jaanch karayein.</text></svg>'; }
  function mech(kind, o) {
    var v = function (k, d) { var x = +o[k]; return isFinite(x) && x > 0 ? x : d; }, bad = function (m) { return { ok: false, error: m }; }, rows = [], tot = 0, inner = '', title = '', sc, i;
    if (kind === 'plate') {
      var L = v('L', 0), Wd = v('W', 0), t = v('t', 0), d = v('d', 0), nx = Math.round(v('nx', 2)), ny = Math.round(v('ny', 2)), e = v('e', 0);
      if (!(L >= 20 && Wd >= 20 && t >= 1)) return bad('Plate ki lambai, chaudai (kam se kam 20 mm) aur motai likhein.');
      if (d && (!e || e * 2 + d > Math.min(L, Wd) || nx < 1 || ny < 1 || nx > 20 || ny > 20)) return bad('Hole ka kinara (edge distance) aur ginti plate ke andar baithni chahiye.');
      sc = Math.min(520 / L, 330 / Wd); var x0 = 130, y0 = 90, pw = L * sc, ph = Wd * sc, nh = d ? nx * ny : 0;
      inner += '<rect x="' + x0 + '" y="' + y0 + '" width="' + f1(pw) + '" height="' + f1(ph) + '" fill="#e9eef3" stroke="#111" stroke-width="2"/>';
      for (i = 0; i < nh; i++) { var cx = nx === 1 ? L / 2 : e + (L - 2 * e) * (i % nx) / (nx - 1), cy = ny === 1 ? Wd / 2 : e + (Wd - 2 * e) * Math.floor(i / nx) / (ny - 1); inner += '<circle cx="' + f1(x0 + cx * sc) + '" cy="' + f1(y0 + cy * sc) + '" r="' + f1(d / 2 * sc) + '" fill="#fff" stroke="#111" stroke-width="1.5"/>'; }
      inner += dimH(x0, x0 + pw, y0 - 14, L + ' mm') + dimV(y0, y0 + ph, x0 - 22, Wd + ' mm');
      if (nh) { inner += '<text x="' + x0 + '" y="' + f1(y0 + ph + 30) + '" font-size="12" fill="#111">' + nh + ' hole(s) dia ' + d + ' mm, kinare se ' + e + ' mm' + (nx > 1 ? ', pitch ' + n0((L - 2 * e) / (nx - 1)) + ' x ' + (ny > 1 ? n0((Wd - 2 * e) / (ny - 1)) : '-') + ' mm' : '') + '</text>'; }
      inner += '<text x="' + x0 + '" y="' + f1(y0 + ph + 48) + '" font-size="12" fill="#111">Motai (thickness): ' + t + ' mm</text>';
      var wt = L * Wd * t * RHO - nh * Math.PI / 4 * d * d * t * RHO; rows.push(['MS Plate ' + L + ' x ' + Wd + ' x ' + t + (nh ? ' (' + nh + ' hole)' : ''), 1, n0(wt)]); tot = wt; title = 'Base / MS Plate';
    } else if (kind === 'shaft') {
      var secs = []; for (i = 1; i <= 4; i++) { var dd = +o['d' + i], ll = +o['l' + i]; if (dd > 0 && ll > 0) secs.push({ d: dd, l: ll }); }
      if (!secs.length) return bad('Shaft ke kam se kam ek hisse ka diameter aur lambai likhein.');
      var TL = secs.reduce(function (a, x) { return a + x.l; }, 0), MD = Math.max.apply(null, secs.map(function (x) { return x.d; }));
      sc = Math.min(600 / TL, 200 / MD); var xx = 90, cy2 = 230; inner += '<line x1="70" y1="' + cy2 + '" x2="' + f1(90 + TL * sc + 20) + '" y2="' + cy2 + '" stroke="#888" stroke-dasharray="10 3 2 3"/>';
      secs.forEach(function (x, k) { var w = x.l * sc, h = x.d * sc; inner += '<rect x="' + f1(xx) + '" y="' + f1(cy2 - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" fill="#e9eef3" stroke="#111" stroke-width="2"/>' + dimH(xx, xx + w, cy2 + MD * sc / 2 + 30 + (k % 2) * 16, x.l + ''); inner += '<text x="' + f1(xx + w / 2) + '" y="' + f1(cy2 - h / 2 - 8) + '" font-size="11" text-anchor="middle" fill="#111">dia ' + x.d + '</text>'; var wk = Math.PI / 4 * x.d * x.d * x.l * RHO; tot += wk; rows.push(['Hissa ' + (k + 1) + ': dia ' + x.d + ' x ' + x.l + ' mm', 1, n0(wk)]); xx += w; });
      inner += dimH(90, 90 + TL * sc, cy2 + MD * sc / 2 + 80, 'Kul lambai ' + TL + ' mm'); title = 'Stepped Shaft';
    } else if (kind === 'flange') {
      var OD = v('od', 0), ID = v('id', 0), PCD = v('pcd', 0), nb = Math.round(v('nb', 0)), bd = v('bd', 0), ft = v('ft', 0);
      if (!(OD > ID && ID > 0 && ft > 0)) return bad('Flange ka bahari (OD), andar (ID) diameter aur motai sahi likhein (OD, ID se bada ho).');
      if (nb && (!(PCD > ID && PCD < OD) || !(bd > 0) || nb < 2 || nb > 48)) return bad('Bolt circle (PCD) ID aur OD ke beech ho, bolt ki ginti 2 se 48 aur bolt hole ka naap likhein.');
      sc = 330 / OD; var cx2 = 390, cy3 = 250;
      inner += '<circle cx="' + cx2 + '" cy="' + cy3 + '" r="' + f1(OD / 2 * sc) + '" fill="#e9eef3" stroke="#111" stroke-width="2"/><circle cx="' + cx2 + '" cy="' + cy3 + '" r="' + f1(ID / 2 * sc) + '" fill="#fff" stroke="#111" stroke-width="2"/>';
      if (nb) { inner += '<circle cx="' + cx2 + '" cy="' + cy3 + '" r="' + f1(PCD / 2 * sc) + '" fill="none" stroke="#888" stroke-dasharray="8 3 2 3"/>'; for (i = 0; i < nb; i++) { var a = i * 2 * Math.PI / nb - Math.PI / 2; inner += '<circle cx="' + f1(cx2 + Math.cos(a) * PCD / 2 * sc) + '" cy="' + f1(cy3 + Math.sin(a) * PCD / 2 * sc) + '" r="' + f1(bd / 2 * sc) + '" fill="#fff" stroke="#111" stroke-width="1.5"/>'; } }
      inner += dimH(cx2 - OD / 2 * sc, cx2 + OD / 2 * sc, cy3 - OD / 2 * sc - 14, 'OD ' + OD + ' mm') + '<text x="24" y="470" font-size="12" fill="#111">ID ' + ID + ' mm' + (nb ? ' | PCD ' + PCD + ' mm | ' + nb + ' bolt hole x dia ' + bd + ' mm' : '') + ' | Motai ' + ft + ' mm</text>';
      var wf = Math.PI / 4 * (OD * OD - ID * ID) * ft * RHO - nb * Math.PI / 4 * bd * bd * ft * RHO; rows.push(['Flange OD ' + OD + ' / ID ' + ID + ' x ' + ft, 1, n0(wf)]); tot = wf; title = 'Flange';
    } else if (kind === 'frame') {
      var FL = v('L', 0), FW = v('W', 0), FH = v('H', 0), ts = v('s', 0), tt = v('tt', 0), low = Math.round(v('low', 0)), top = v('top', 0);
      if (!(FL >= 200 && FW >= 200 && FH >= 200 && ts >= 15 && tt >= 1 && tt * 2 < ts)) return bad('Frame ki lambai, chaudai, unchai (kam se kam 200 mm), tube ka size aur motai sahi likhein.');
      sc = Math.min(560 / FL, 330 / FH); var fx = 110, fy = 100, w2 = FL * sc, h2 = FH * sc, sw = Math.max(5, ts * sc), lowY = fy + h2 - 0.3 * h2;
      inner += '<rect x="' + f1(fx) + '" y="' + f1(fy) + '" width="' + f1(sw) + '" height="' + f1(h2) + '" fill="#cfd8e0" stroke="#111" stroke-width="1.5"/><rect x="' + f1(fx + w2 - sw) + '" y="' + f1(fy) + '" width="' + f1(sw) + '" height="' + f1(h2) + '" fill="#cfd8e0" stroke="#111" stroke-width="1.5"/><rect x="' + f1(fx) + '" y="' + f1(fy) + '" width="' + f1(w2) + '" height="' + f1(sw) + '" fill="#b8c6d3" stroke="#111" stroke-width="1.5"/>';
      if (low) inner += '<rect x="' + f1(fx + sw) + '" y="' + f1(lowY) + '" width="' + f1(w2 - 2 * sw) + '" height="' + f1(sw) + '" fill="#b8c6d3" stroke="#111" stroke-width="1.5"/>';
      inner += dimH(fx, fx + w2, fy - 16, FL + ' mm') + dimV(fy, fy + h2, fx - 24, FH + ' mm') + '<text x="' + f1(fx) + '" y="' + f1(fy + h2 + 34) + '" font-size="12" fill="#111">Chaudai (peeche ki taraf): ' + FW + ' mm | Tube ' + ts + 'x' + ts + 'x' + tt + ' mm' + (top ? ' | Upar sheet ' + top + ' mm' : '') + '</text>';
      var kgm = (ts * ts - (ts - 2 * tt) * (ts - 2 * tt)) * RHO, parts = [['Pair (Leg) ' + 'tube', 4, FH - 0], ['Upar lambi rail', 2, FL - 2 * ts], ['Upar chhoti rail', 2, FW - 2 * ts]];
      if (low) { parts.push(['Neeche lambi rail', 2, FL - 2 * ts]); parts.push(['Neeche chhoti rail', 2, FW - 2 * ts]); }
      parts[0][0] = 'Leg (khambha)';
      parts.forEach(function (pp) { var wk = pp[1] * pp[2] * kgm; tot += wk; rows.push([pp[0] + ' - ' + n0(pp[2]) + ' mm', pp[1], n0(wk)]); });
      if (top) { var ws = FL * FW * top * RHO; tot += ws; rows.push(['Upar ki sheet ' + FL + ' x ' + FW + ' x ' + top, 1, n0(ws)]); }
      title = 'Steel Frame / Table Stand'; rows.push(['Tube ka vajan: ' + n0(kgm * 1000) + ' kg/m', '', '']);
    } else return bad('Template chuniye.');
    var html = '<table><thead><tr><th>Hissa / cutting list</th><th class="n">Ginti</th><th class="n">Vajan (kg)</th></tr></thead><tbody>' + rows.map(function (r4) { return '<tr><td>' + esc(r4[0]) + '</td><td class="n">' + r4[1] + '</td><td class="n">' + r4[2] + '</td></tr>'; }).join('') + '<tr><th>Kul (steel, 7850 kg/m3)</th><th></th><th class="n">' + n0(tot) + '</th></tr></tbody></table>';
    return { ok: true, svg: frame(inner, title, 'Naap mm me | Material: mild steel (vajan 7.85 g/cm3) | Welding / kharch alag'), html: html, total: n0(tot), rows: rows };
  }

  /* ---------------- MATERIAL KA ANDAZA (BOQ): civil aur mechanical ---------------- */
  /* Ye sab "thumb rule" (aam tay hisaab) se andaza hai, +-15-20% tak farak ho sakta hai. Bhav har shahar me alag: party ke saamne badal sakte hain. */
  var FT3 = 0.0283168, FT2 = 0.092903;
  var RATE = {
    cement: ['Cement (50 kg bag)', 'bag', 400], sand: ['Ret (sand)', 'm3', 1600], agg: ['Gitti 20 mm', 'm3', 1500], brick: ['Eent (brick)', 'nos', 8], steel: ['Saria (TMT)', 'kg', 65], bwire: ['Binding wire', 'kg', 80], soil: ['Mitti bharai', 'm3', 400],
    tileF: ['Floor tile (vitrified)', 'sq ft', 60], tileB: ['Bathroom floor tile', 'sq ft', 40], tileW: ['Wall tile (bath / kitchen)', 'sq ft', 45], skirt: ['Skirting', 'ft', 25],
    putty: ['Wall putty', 'kg', 28], primer: ['Primer', 'L', 220], emul: ['Emulsion paint (andar)', 'L', 380], ext: ['Exterior paint', 'L', 450],
    doorM: ['Main darwaza (chaukhat ke saath)', 'nos', 15000], doorR: ['Room ka darwaza', 'nos', 6000], doorB: ['Bathroom ka darwaza (PVC)', 'nos', 3000], win: ['Khidki (frame + glass)', 'sq ft', 600], grill: ['Khidki ki grill', 'sq ft', 180],
    wire15: ['Wire 1.5 sq mm', 'm', 18], wire25: ['Wire 2.5 sq mm', 'm', 28], conduit: ['Conduit pipe (3 m)', 'nos', 90], fit: ['Switch / socket / fitting (per point)', 'nos', 300], db: ['DB box + MCB', 'nos', 3500],
    wc: ['WC (commode) set', 'nos', 6000], basin: ['Wash basin', 'nos', 3500], shower: ['Shower + mixer set', 'nos', 2500], tap: ['Tap / bib cock', 'nos', 500], sink: ['Kitchen sink', 'nos', 4500], pipeW: ['Paani ka pipe 20 mm', 'm', 90], pipeD: ['Nikasi pipe 110 mm (4 inch)', 'm', 220], tank: ['Paani ki tanki', 'L', 8],
    mplate: ['MS plate / sheet', 'kg', 62], mround: ['Round bar', 'kg', 70], mtube: ['MS tube / pipe', 'kg', 72], elec: ['Welding electrode', 'kg', 160], cdisc: ['Cutting disc', 'nos', 55], gdisc: ['Grinding disc', 'nos', 85],
    gate: ['MS gate (bana hua, paint ke saath)', 'sq ft', 650], gatefit: ['Gate ka lock / kunda / roller set', 'nos', 2500], mprimer: ['Primer (red oxide)', 'L', 250], menamel: ['Enamel paint', 'L', 380], thin: ['Thinner', 'L', 120], bolt: ['Bolt + nut + washer set', 'nos', 35], foot: ['Leveling foot', 'nos', 40], gasket: ['Gasket', 'nos', 150]
  };
  function qd(v, d) { var m = Math.pow(10, d == null ? 1 : d); return Math.round(v * m) / m; }
  function mortar(wetM3, n) { var dry = wetM3 * 1.27; return { c: dry / (1 + n) * 28.8, s: dry * n / (1 + n) }; }   // 1 m3 cement = 1440 kg = 28.8 bags
  function boqCivil(P, op, o) {
    o = o || {};
    var fl = Math.max(1, Math.min(3, Math.round(+o.floors || 1))), H = +o.ht > 0 ? +o.ht : 10, sl = +o.slab > 0 ? +o.slab : 5;
    if (!(H >= 8 && H <= 14)) return { ok: false, error: 'Deewar ki unchai 8 se 14 feet ke beech likhein.' };
    if (!(sl >= 4 && sl <= 8)) return { ok: false, error: 'Slab ki motai 4 se 8 inch ke beech likhein.' };
    var pl = P.plot, A = pl.uw * pl.uh, rooms = op.rooms, per = rooms.reduce(function (s, r) { return s + 2 * (r.w + r.h); }, 0), outer = 2 * (pl.uw + pl.uh), inner = Math.max(0, (per - outer) / 2);
    var roomOf = {}; rooms.forEach(function (r) { roomOf[r.id] = r; });
    var aOO = 0, aIO = 0, nMain = 0, nRoom = 0, nBath = 0, winG = {}, winA = 0, nWin = 0, dLen = 0;
    op.doors.forEach(function (d) { var rm = roomOf[d.room]; dLen += d.len; if (d.main) { aOO += d.len * 7; nMain++; } else { aIO += d.len * 7; if (rm && rm.kind === 'bath') nBath++; else nRoom++; } });
    op.wins.forEach(function (w) { aOO += w.len * 4; winA += w.len * 4; nWin++; var k = f1(w.len); winG[k] = (winG[k] || 0) + 1; });
    var U = [], rows = [], sec = function (t) { rows.push({ h: t }); }, add = function (n, q, u, k, note) { rows.push({ n: n, q: q, u: u, k: k, note: note || '' }); };
    /* --- deewar (eent) --- */
    var bw = ((outer * H - aOO) * 0.75 + (inner * H - aIO) * 0.375) * fl + outer * 3 * 0.375;      // ft3 (9 inch bahar, 4.5 inch andar, upar 3 ft parapet)
    var bwM = bw * FT3, bricks = bwM * 500 * 1.05, mb = mortar(bwM * 0.25, 6);
    U.push({ u: 'eent ka jod', c: mb.c, s: mb.s, g: 0 });
    /* --- plaster --- */
    var carpet = op.carpet, aIn = ((outer + 2 * inner) * H - aOO - 2 * aIO) * fl, aEx = (outer * H - aOO) * fl + outer * 3, aCe = carpet * fl;
    var bathRooms = rooms.filter(function (r) { return r.kind === 'bath'; }), kit = rooms.filter(function (r) { return r.kind === 'kitchen'; }), dry = rooms.filter(function (r) { return r.kind !== 'bath'; });
    var bathFloor = bathRooms.reduce(function (s, r) { return s + r.w * r.h; }, 0), dryFloor = dry.reduce(function (s, r) { return s + r.w * r.h; }, 0);
    var bathWall = bathRooms.reduce(function (s, r) { return s + Math.max(0, 2 * (r.w + r.h) * 7 - 2.5 * 7); }, 0) * fl, kitDado = kit.reduce(function (s, r) { return s + 2 * (r.w + r.h) * 2 * 0.6; }, 0) * fl, wallTile = bathWall + kitDado;
    var pIn = mortar(aIn * FT2 * 0.012, 6), pEx = mortar(aEx * FT2 * 0.015, 4), pCe = mortar(aCe * FT2 * 0.010, 4);
    U.push({ u: 'andar ka plaster', c: pIn.c, s: pIn.s, g: 0 }); U.push({ u: 'bahar ka plaster', c: pEx.c, s: pEx.s, g: 0 }); U.push({ u: 'chhat ka plaster', c: pCe.c, s: pCe.s, g: 0 });
    /* --- RCC --- */
    var nCol = Math.max(4, Math.round(A / 100)), fs = fl < 3 ? 4 : 5, ft = fl < 3 ? 1 : 1.25, colH = 3 + fl * (H + 0.5), colA = fl < 3 ? 0.5625 : 0.75;
    var vF = nCol * fs * fs * ft * FT3, vC = nCol * colA * colH * FT3, vB = (outer + inner) * 0.75 * (fl + 1) * FT3, vS = A * (sl / 12) * fl * FT3, vT = vF + vC + vB + vS;
    U.push({ u: 'RCC (neev, khambha, beam, slab)', c: vT * 8.07, s: vT * 0.42, g: vT * 0.84 });
    /* --- floor --- */
    var fArea = (dryFloor + bathFloor) * fl, bed = mortar(fArea * FT2 * 0.025 + wallTile * FT2 * 0.012, 4);
    U.push({ u: 'tile ki bedding', c: bed.c, s: bed.s, g: 0 });
    var tc = 0, ts = 0, tg = 0; U.forEach(function (x) { tc += x.c; ts += x.s; tg += x.g; });
    var cemT = Math.ceil(tc * 1.05), sandT = qd(ts * 1.05, 1), aggT = qd(tg * 1.05, 1), brk = U.map(function (x) { return x.u + ' ' + Math.round(x.c) + ' bag'; }).join(', ');
    /* --- steel --- */
    var st = { 8: 0, 10: 0, 12: 0, 16: 0 }, cm = fl < 3 ? 12 : 16;
    st[8] += vS * 95 * 0.5; st[10] += vS * 95 * 0.5; st[12] += vB * 155 * 0.55; st[8] += vB * 155 * 0.45; st[cm] += vC * 190 * 0.65; st[8] += vC * 190 * 0.35; st[fl < 3 ? 10 : 12] += vF * 80;
    var steelT = st[8] + st[10] + st[12] + st[16];
    /* ---- tiyaar karo ---- */
    sec('1. Neev aur mitti ka kaam');
    add('Khudai (column ke gadde)', qd(nCol * Math.pow(fs + 1, 2) * 4.5 * FT3, 1), 'm3', '', nCol + ' gadde, har ek ' + (fs + 1) + ' x ' + (fs + 1) + ' ft, 4.5 ft gehra (majdoori me judta hai)');
    add('Mitti bharai (plinth ke andar)', qd(A * 1.5 * FT3, 1), 'm3', 'soil', 'Plinth 1.5 ft ooncha');
    add('Footing ki sankhya / size', nCol, 'nos', '', fs + ' x ' + fs + ' x ' + ft + ' ft footing; khambhe 9 x ' + (fl < 3 ? '9' : '12') + ' inch');
    sec('2. Cement, ret, gitti (kul, 5% bachat mila kar)');
    add('Cement', cemT, 'bag', 'cement', brk);
    add('Ret (sand)', sandT, 'm3', 'sand', '1 m3 = lagbhag 35 cubic ft');
    add('Gitti (20 mm)', aggT, 'm3', 'agg', 'Sirf RCC ke liye (M20 = 1 : 1.5 : 3)');
    sec('3. Eent aur deewar');
    add('Eent (9 x 4.5 x 3 inch)', Math.ceil(bricks), 'nos', 'brick', 'Deewar ' + qd(bwM, 1) + ' m3: bahar 9", andar 4.5", 5% tootan; ' + qd(outer, 1) + ' ft bahari + ' + qd(inner, 1) + ' ft andar ki deewar, unchai ' + H + ' ft');
    sec('4. Concrete (RCC) ka maap');
    add('Footing', qd(vF, 2), 'm3', '', 'M20'); add('Khambhe (column)', qd(vC, 2), 'm3', '', 'M20'); add('Beam (plinth + chhat)', qd(vB, 2), 'm3', '', '9 x 12 inch, sabhi deewaron par'); add('Slab ' + sl + ' inch', qd(vS, 2), 'm3', '', qd(A * fl, 0) + ' sq ft'); add('Kul concrete', qd(vT, 2), 'm3', '', '');
    sec('5. Sariya (steel) - naap ke hisaab se');
    [8, 10, 12, 16].forEach(function (d) { if (st[d] > 0) add('Saria ' + d + ' mm', Math.ceil(st[d] * 1.03), 'kg', 'steel', '~ ' + Math.ceil(st[d] * 1.03 / (d * d / 162 * 12)) + ' rod (12 m ki), 3% katai; ' + ({ 8: 'ring / slab ke chhote bar', 10: 'slab / footing', 12: 'khambhe / beam ke mote bar', 16: 'khambhe ke mote bar' })[d]); });
    add('Kul saria', Math.ceil(steelT * 1.03), 'kg', '', qd(steelT * 1.03 / 1000, 2) + ' tonne; ~' + qd(steelT * 1.03 / (A * fl), 1) + ' kg / sq ft');
    add('Binding wire', Math.ceil(steelT * 0.009), 'kg', 'bwire', 'saria ka lagbhag 0.9%');
    sec('6. Flooring aur tiles');
    add('Floor tile 2 x 2 ft (room, kitchen, passage)', Math.ceil(dryFloor * fl * 1.1), 'sq ft', 'tileF', '= ' + Math.ceil(dryFloor * fl * 1.1 / 4) + ' tile; 10% tootan');
    add('Bathroom floor tile (anti-skid 1 x 1 ft)', Math.ceil(bathFloor * fl * 1.1), 'sq ft', 'tileB', '= ' + Math.ceil(bathFloor * fl * 1.1) + ' tile');
    add('Wall tile (bathroom 7 ft + kitchen dado)', Math.ceil(wallTile * 1.1), 'sq ft', 'tileW', '1 x 1.5 ft ke ~' + Math.ceil(wallTile * 1.1 / 1.5) + ' tile; bath 7 ft, kitchen platform ke upar 2 ft');
    add('Skirting (4 inch)', Math.ceil(dry.reduce(function (s, r) { return s + 2 * (r.w + r.h); }, 0) * fl - dLen * fl), 'ft', 'skirt', 'room ki deewar ke neeche');
    sec('7. Rang (paint)');
    var pI = Math.max(0, aIn + aCe - wallTile);
    add('Wall putty (2 coat)', Math.ceil(pI / 18), 'kg', 'putty', '1 kg ~ 18 sq ft; andar ' + Math.round(pI) + ' sq ft');
    add('Primer', qd((pI + aEx) / 100, 1), 'L', 'primer', '1 L ~ 100 sq ft (1 coat), andar + bahar');
    add('Emulsion (andar, 2 coat)', qd(pI * 2 / 120, 1), 'L', 'emul', '1 L ~ 120 sq ft per coat');
    add('Exterior paint (bahar, 2 coat)', qd(aEx * 2 / 90, 1), 'L', 'ext', 'bahar ' + Math.round(aEx) + ' sq ft; 1 L ~ 90 sq ft per coat');
    sec('8. Darwaza aur khidki');
    add('Main darwaza', nMain, 'nos', 'doorM', '3.5 ft x 7 ft');
    add('Room ke darwaze (flush door)', nRoom * fl, 'nos', 'doorR', '3 ft x 7 ft');
    add('Bathroom ke darwaze (PVC)', nBath * fl, 'nos', 'doorB', '2.5 ft x 7 ft');
    Object.keys(winG).sort(function (a, b) { return a - b; }).forEach(function (k) { add('Khidki ' + k + ' x 4 ft', winG[k] * fl, 'nos', '', 'frame + glass + grill'); });
    add('Khidki ka kul naap', qd(winA * fl, 1), 'sq ft', 'win', nWin * fl + ' khidki');
    add('Khidki ki grill', qd(winA * fl, 1), 'sq ft', 'grill', 'steel grill');
    /* --- bijli --- */
    var E = { L: 0, F: 0, X: 0, S: 0, P: 0 }, E0 = { living: [3, 2, 0, 4, 0], dining: [2, 1, 0, 3, 0], bed: [2, 1, 0, 3, 1], kitchen: [2, 0, 1, 4, 1], bath: [1, 0, 1, 0, 1], pooja: [1, 0, 0, 1, 0], store: [1, 0, 0, 1, 0], passage: [1, 0, 0, 0, 0] };
    rooms.forEach(function (r) { var e = E0[r.kind] || [1, 0, 0, 1, 0]; E.L += e[0]; E.F += e[1]; E.X += e[2]; E.S += e[3]; E.P += e[4]; });
    E.L = E.L * fl + 2; E.F *= fl; E.X *= fl; E.S *= fl; E.P *= fl; var pts = E.L + E.F + E.X + E.S + E.P, w15 = (E.L + E.F + E.X) * 12, w25 = (E.S + E.P) * 15, conduitM = pts * 5.5;
    sec('9. Bijli (electrical)');
    add('Light point', E.L, 'nos', '', 'sab rooms + 2 bahar ki light'); add('Fan point', E.F, 'nos', '', ''); add('Exhaust fan point', E.X, 'nos', '', 'kitchen + bathroom'); add('Socket point', E.S, 'nos', '', 'TV / charger / plug'); add('Power point (AC / geyser / fridge)', E.P, 'nos', '', '15 amp');
    add('Wire 1.5 sq mm', Math.ceil(w15), 'm', 'wire15', 'light, fan, exhaust: 12 m per point'); add('Wire 2.5 sq mm', Math.ceil(w25), 'm', 'wire25', 'socket, power: 15 m per point');
    add('Conduit pipe (3 m ki)', Math.ceil(conduitM / 3), 'nos', 'conduit', '~' + Math.ceil(conduitM) + ' m');
    add('Switch / socket / fitting', pts, 'nos', 'fit', 'har point par ek'); add('DB box + MCB', fl, 'nos', 'db', 'har manzil par ek');
    /* --- plumbing --- */
    var nb = bathRooms.length * fl, nk = kit.length * fl, people = (+o.bed || rooms.filter(function (r) { return r.kind === 'bed'; }).length) * 2 + 2, tankL = Math.max(500, Math.ceil(people * 135 / 500) * 500);
    sec('10. Plumbing (paani aur nikasi)');
    add('WC (commode) set', nb, 'nos', 'wc', 'har bathroom me ek'); add('Wash basin', nb, 'nos', 'basin', ''); add('Shower + mixer', nb, 'nos', 'shower', ''); add('Tap / bib cock / health faucet', nb * 2 + nk + 1, 'nos', 'tap', 'bath 2, kitchen 1, bahar 1');
    add('Kitchen sink', nk, 'nos', 'sink', 'steel');
    add('Paani ka pipe 20 mm (CPVC / uPVC)', Math.ceil(nb * 12 + nk * 8 + 10), 'm', 'pipeW', 'bath 12 m, kitchen 8 m, baaki 10 m');
    add('Nikasi pipe 110 mm', Math.ceil(nb * 8 + nk * 5 + 6), 'm', 'pipeD', 'bath 8 m, kitchen 5 m, septic tak 6 m');
    add('Paani ki tanki (chhat par)', tankL, 'L', 'tank', people + ' log x 135 L');
    add('Septic tank', qd(Math.max(1.5, people * 0.3), 1), 'm3', '', 'sirf andaza (kam se kam 1.5 m3); site ke hisaab se alag design');
    var notes = ['Ye hisaab seedhi thumb-rule se bana andaza hai (+-15-20% farak ho sakta hai). Final order se pehle structural engineer se drawing ke hisaab se maap zaroor milayein.'];
    if (fl > 1) notes.push('Seedhi (staircase) aur uski jagah, upar ki manzil ke liye alag se jodein: is hisaab me nahi hai.');
    notes.push('Bhav aam andaza hain, apne shahar ke hisaab se neeche badalein. Kul rakam me JAMIN, naksha pass, bijli connection, furniture, boundary wall aur majdoori ke alawa kharch nahi hain.');
    return { ok: true, kind: 'civil', rows: rows, notes: notes, sum: { floors: fl, A: A, built: A * fl, outer: outer, inner: inner, bricks: Math.ceil(bricks), cement: cemT, sand: sandT, agg: aggT, steel: Math.ceil(steelT * 1.03), concrete: vT, cols: nCol, points: pts, tank: tankL, wallVol: bwM } };
  }
  /* boundary wall + gate ka alag andaza (3D me jo dikhti hai wahi). Ghar ke BOQ ke total me nahi judta. */
  function boqBoundary(P, o) {
    o = o || {}; if (!P || !P.plot || o.boundary === false) return { ok: false, error: '' };
    var pl = P.plot, W = P.W, Ln = P.L, sF = P.setF || 0, gapL = pl.ux, gapR = W - (pl.ux + pl.uw), gapB = Ln - (pl.uy + pl.uh), gw = Math.min(10, Math.max(8, W * 0.3)), len = 0, front = sF >= 2;
    if (front) len += Math.max(0, W - gw); if (gapL >= 1.5) len += Ln; if (gapR >= 1.5) len += Ln; if (gapB >= 1.5) len += W;
    if (len < 3) return { ok: false, error: '' };
    var H = 5, T = 0.75, pil = Math.ceil(len / 10) + (front ? 2 : 0), wallV = len * H * T + len * 1.0 * 1.5, pilV = pil * 1.5 * 1.5 * 6.5, vol = (wallV + pilV) * FT3, bricks = vol * 500 * 1.05;
    var mb = mortar(vol * 0.25, 6), plA = len * H * 2 + pil * 4 * 1.5 * 6.5 * 0.5, pm = mortar(plA * FT2 * 0.012, 4), cem = Math.ceil(mb.c + pm.c), snd = qd(mb.s + pm.s, 1), rows = [], sec = function (t) { rows.push({ h: t }); }, add = function (n, q, u, k, note) { rows.push({ n: n, q: q, u: u, k: k, note: note || '' }); };
    var gA = front ? gw * 5.5 : 0;
    sec('1. Boundary wall (' + qd(len, 1) + ' ft lambai, ' + H + ' ft unchi, 9 inch moti)');
    add('Eent (neev ke saath)', Math.ceil(bricks), 'nos', 'brick', 'deewar + 1 ft gehri neev + ' + pil + ' khambhe (1.5 x 1.5 ft); 5% tootan');
    add('Cement', cem, 'bag', 'cement', 'jod (1:6) + dono taraf plaster 12 mm (1:4)');
    add('Ret (sand)', snd, 'm3', 'sand', '');
    add('Exterior paint (2 coat)', qd(plA * 2 / 90, 1), 'L', 'ext', 'plaster ka kshetra ' + Math.round(plA) + ' sq ft');
    if (front) { sec('2. Gate (' + qd(gw, 1) + ' ft chaudai x 5.5 ft unchai)'); add('MS gate (frame + jaali / patti, paint ke saath)', qd(gA, 1), 'sq ft', 'gate', 'bana-banaya / fabricate karwa kar'); add('Lock / kunda / roller set', 1, 'nos', 'gatefit', ''); }
    return { ok: true, kind: 'civil', title: 'Boundary wall + gate ka alag andaza', rows: rows, notes: ['Ye ghar ke BOQ ke kul me nahi judta, alag se dekhein. Khodai, PCC, khambho ka saria aur ghar ke saamne ka floor (parking / raasta) isme nahi hain.'], sum: { len: len, bricks: Math.ceil(bricks), cement: cem, sand: snd, pillars: pil, gate: gA } };
  }
  function boqMech(kind, o, R) {
    if (!R || !R.ok) return { ok: false, error: 'Pehle drawing banayein.' };
    var v = function (k, d) { var x = +o[k]; return isFinite(x) && x > 0 ? x : d; }, rows = [], net = R.total, area = 0, order = 0, welded = false, sec = function (t) { rows.push({ h: t }); }, add = function (n, q, u, k, note) { rows.push({ n: n, q: q, u: u, k: k, note: note || '' }); };
    sec('1. Kaccha maal (order karne ka vajan)');
    if (kind === 'plate') {
      var L = v('L', 0), Wd = v('W', 0), t = v('t', 0), d = v('d', 0), nx = Math.round(v('nx', 2)), ny = Math.round(v('ny', 2)); order = net * 1.05; area = (2 * L * Wd + 2 * (L + Wd) * t) / 1e6;
      add('MS plate ' + L + ' x ' + Wd + ' x ' + t + ' mm', qd(order, 1), 'kg', 'mplate', 'tayyar vajan ' + qd(net, 1) + ' kg + 5% katai; 8 x 4 ft sheet ka ~' + qd(L * Wd / (2440 * 1220) / 0.85 * 100, 1) + '% hissa');
      if (d) { add('Bolt + nut + washer set (M' + Math.max(6, Math.round(d - 2)) + ')', nx * ny, 'nos', 'bolt', 'har hole ke liye ek'); add('Drill bit ' + d + ' mm', 1, 'nos', '', 'holes: ' + nx * ny); }
    } else if (kind === 'shaft') {
      var secs = []; for (var i = 1; i <= 4; i++) { var dd = +o['d' + i], ll = +o['l' + i]; if (dd > 0 && ll > 0) secs.push({ d: dd, l: ll }); }
      var TL = secs.reduce(function (a, x) { return a + x.l; }, 0), MD = Math.max.apply(null, secs.map(function (x) { return x.d; }));
      order = Math.PI / 4 * (MD + 3) * (MD + 3) * (TL + 10) * RHO; area = secs.reduce(function (a, x) { return a + Math.PI * x.d * x.l; }, 0) / 1e6;
      add('Round bar dia ' + (MD + 3) + ' mm x ' + (TL + 10) + ' mm', qd(order, 1), 'kg', 'mround', 'turning ke liye 3 mm dia + 10 mm lambai zyada; tayyar vajan ' + qd(net, 1) + ' kg');
      add('Turning me nikla scrap', qd(order - net, 1), 'kg', '', 'chips / katai ka vajan (scrap bechne se kuch rakam wapas)'); add('Turning ke step', secs.length, 'nos', '', 'lathe par alag dia ke hisse');
    } else if (kind === 'flange') {
      var OD = v('od', 0), ID = v('id', 0), nb = Math.round(v('nb', 0)), bd = v('bd', 0), ft = v('ft', 0); order = (OD + 10) * (OD + 10) * ft * RHO; area = (Math.PI / 2 * (OD * OD - ID * ID) + Math.PI * (OD + ID) * ft) / 1e6;
      add('MS plate ' + (OD + 10) + ' x ' + (OD + 10) + ' x ' + ft + ' mm (flange ka blank)', qd(order, 1), 'kg', 'mplate', 'tayyar vajan ' + qd(net, 1) + ' kg; baaki katai / scrap');
      if (nb) add('Bolt + nut + washer set (M' + Math.max(6, Math.round(bd - 2)) + ')', nb, 'nos', 'bolt', 'har hole ke liye ek'); add('Gasket', 1, 'nos', 'gasket', 'OD ' + OD + ' / ID ' + ID);
    } else if (kind === 'frame') {
      var FL = v('L', 0), FW = v('W', 0), FH = v('H', 0), ts = v('s', 0), tt = v('tt', 0), low = Math.round(v('low', 0)), top = v('top', 0), kgm = (ts * ts - (ts - 2 * tt) * (ts - 2 * tt)) * RHO;
      var tubeLen = 4 * FH + 2 * (FL - 2 * ts) + 2 * (FW - 2 * ts) + (low ? 2 * (FL - 2 * ts) + 2 * (FW - 2 * ts) : 0), tubeKg = kgm * tubeLen, sheetKg = top ? FL * FW * top * RHO : 0; welded = true; order = tubeKg * 1.05;
      var joints = 8 + (low ? 8 : 0); area = tubeLen * 4 * ts / 1e6 + (top ? 2 * FL * FW / 1e6 : 0);
      add('MS tube ' + ts + ' x ' + ts + ' x ' + tt + ' mm', qd(order, 1), 'kg', 'mtube', qd(tubeLen / 1000, 1) + ' m kul lambai = ' + Math.ceil(tubeLen / (6000 * 0.95)) + ' tube (6 m ki); 5% katai');
      if (top) { add('MS sheet ' + FL + ' x ' + FW + ' x ' + top + ' mm (upar ka top)', qd(sheetKg * 1.05, 1), 'kg', 'mplate', '5% katai'); order += sheetKg * 1.05; }
      add('Leveling foot', 4, 'nos', 'foot', 'chaaron pair ke neeche'); add('Welding joints', joints, 'nos', '', 'har joint ~' + Math.round(4 * ts) + ' mm; kul weld ~' + qd(joints * 4 * ts / 1000, 1) + ' m');
    } else return { ok: false, error: 'Template chuniye.' };
    sec('2. Welding, katai aur finishing ka saman');
    if (welded) add('Welding electrode', qd(Math.max(0.5, net * 0.04), 1), 'kg', 'elec', 'tayyar vajan ka ~4%');
    add('Cutting disc', Math.max(1, Math.ceil(order / 40)), 'nos', 'cdisc', '~1 disc per 40 kg'); add('Grinding disc', Math.max(1, Math.ceil(order / 25)), 'nos', 'gdisc', '~1 disc per 25 kg');
    if (kind === 'shaft') { add('Rust preventive oil / grease', 0.2, 'L', '', 'machined shaft par paint nahi lagta'); }
    else { var pr = qd(area / 8, 2), en = qd(area * 2 / 12, 2); add('Red oxide primer', Math.max(0.25, pr), 'L', 'mprimer', 'rangne ka kshetra ' + qd(area, 2) + ' m2; 1 L ~ 8 m2'); add('Enamel paint (2 coat)', Math.max(0.25, en), 'L', 'menamel', '1 L ~ 12 m2 per coat'); add('Thinner', Math.max(0.25, qd((pr + en) * 0.2, 2)), 'L', 'thin', 'paint ka ~20%'); }
    return { ok: true, kind: 'mech', rows: rows, notes: ['Ye andaza hai: material ki grade (MS / EN8 / SS) drawing ke hisaab se alag ho sakti hai. Katai ka nuksaan 5% mana gaya hai.', 'Bhav aam andaza hain, apne supplier ke hisaab se neeche badalein. Machining / welding ki majdoori alag se, neeche % me judti hai.'], sum: { net: net, order: order, area: area } };
  }
  /* bhav + rakam: rows ke saath. rates = {key: value}, lab = majdoori % */
  function boqCost(B, rates, lab) {
    var tot = 0, out = B.rows.map(function (r) {
      if (r.h) return r; var k = r.k, rt = null, amt = null;
      if (k && RATE[k]) { rt = rates && rates[k] !== undefined && rates[k] !== '' && isFinite(+rates[k]) ? +rates[k] : RATE[k][2]; amt = Math.round(r.q * rt); tot += amt; }
      return { n: r.n, q: r.q, u: r.u, k: k, note: r.note, rt: rt, amt: amt };
    });
    var lp = isFinite(+lab) && lab !== '' && lab !== null && lab !== undefined ? Math.max(0, +lab) : (B.kind === 'civil' ? 40 : 40), lc = Math.round(tot * lp / 100);
    return { rows: out, material: tot, labour: lc, labourPct: lp, total: tot + lc };
  }
  function inr(n) { return Number(n).toLocaleString('en-IN'); }
  function boqHtml(B, rates, lab, host, skip) {
    skip = skip || {}; var C = boqCost(B, rates, lab), keys = [], seen = {};
    C.rows.forEach(function (r) { if (r.k && !seen[r.k]) { seen[r.k] = 1; if (!skip[r.k]) keys.push(r.k); } });
    var body = C.rows.map(function (r) { return r.h ? '<tr><th colspan="6">' + esc(r.h) + '</th></tr>' : '<tr><td>' + esc(r.n) + '</td><td class="n">' + inr(r.q) + '</td><td>' + esc(r.u) + '</td><td class="n">' + (r.rt == null ? '' : inr(r.rt)) + '</td><td class="n">' + (r.amt == null ? '' : inr(r.amt)) + '</td><td class="sm">' + esc(r.note) + '</td></tr>'; }).join('');
    var rt = keys.map(function (k) { var cur = rates && rates[k] !== undefined && rates[k] !== '' ? rates[k] : RATE[k][2]; return '<label>' + esc(RATE[k][0]) + ' (Rs / ' + esc(RATE[k][1]) + ')<input data-nr="' + k + '" type="number" min="0" step="any" inputmode="decimal" value="' + esc(cur) + '"></label>'; }).join('');
    return '<h3>' + esc(B.title || 'Material ka andaza (BOQ)') + '</h3><div class="note">' + B.notes.map(esc).join('<br>') + '</div><table><thead><tr><th>Samaan</th><th class="n">Matra</th><th>Ikai</th><th class="n">Bhav (Rs)</th><th class="n">Rakam (Rs)</th><th>Hisaab ka aadhaar</th></tr></thead><tbody>' + body + '</tbody></table>' +
      '<div class="row"><b>Material ki kul rakam: Rs ' + inr(C.material) + '</b></div><div class="row">' + (B.title ? '' : '<label>Majdoori (labour) % <input data-nr="lab" type="number" min="0" max="200" step="any" value="' + esc(C.labourPct) + '"></label>') + '<b>Majdoori' + (B.title ? ' (' + esc(C.labourPct) + '%)' : '') + ': Rs ' + inr(C.labour) + '</b></div><div class="row"><b class="big-serial">Kul andaza: Rs ' + inr(C.total) + '</b></div>' +
      (rt ? '<fieldset class="card noprint"><legend>Bhav (rate) badlein</legend><div class="grid">' + rt + '</div></fieldset>' : '') + '<div class="row noprint"><button class="btn sec" data-nb="' + host + '">Excel (CSV) me download</button><button class="btn sec" data-nb="print">Print</button></div>';
  }
  function boqCsv(B, rates, lab) {
    var C = boqCost(B, rates, lab), q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; }, L = ['Samaan,Matra,Ikai,Bhav,Rakam,Aadhaar'];
    C.rows.forEach(function (r) { L.push(r.h ? q(r.h) + ',,,,,' : [q(r.n), r.q, q(r.u), r.rt == null ? '' : r.rt, r.amt == null ? '' : r.amt, q(r.note)].join(',')); });
    L.push(q('Material kul') + ',,,,' + C.material + ','); L.push(q('Majdoori ' + C.labourPct + '%') + ',,,,' + C.labour + ','); L.push(q('Kul andaza') + ',,,,' + C.total + ',');
    return L.join('\r\n');
  }

  /* ---------------- PARTY KA NAKSHA: party ne naksha diya ho to uske room ke naap se wahi drawing / material / 3D ---------------- */
  var KINDS = { living: 'Living / Drawing', dining: 'Dining', bed: 'Bedroom', kitchen: 'Kitchen', bath: 'Bathroom', pooja: 'Pooja', store: 'Store', passage: 'Passage' };
  function r2(v) { return Math.round(v * 100) / 100; }
  function kindOf(k, nm) {
    k = String(k || '').toLowerCase().trim(); if (KINDS[k]) return k;
    var t = (k + ' ' + String(nm || '')).toLowerCase();
    if (/bath|toilet|wc|washroom|latrine|shauch/.test(t)) return 'bath'; if (/kitchen|rasoi/.test(t)) return 'kitchen'; if (/pooja|puja|mandir|temple/.test(t)) return 'pooja';
    if (/store|godown|storage/.test(t)) return 'store'; if (/passage|gali|corridor|lobby|galiyara|lobby/.test(t)) return 'passage'; if (/dining|dinner/.test(t)) return 'dining';
    if (/living|hall|drawing|lounge|baithak/.test(t)) return 'living'; if (/bed|sleep|master|kid|guest/.test(t)) return 'bed'; return 'store';
  }
  function partyPlan(o) {
    o = o || {}; var W = +o.W, L = +o.L, rs = o.rooms || [], i, j, warn = [];
    if (!(W >= 10 && W <= 200 && L >= 10 && L <= 200)) return { ok: false, error: 'Plot ki chaudai aur lambai 10 se 200 ft ke beech likhein.' };
    if (!rs.length) return { ok: false, error: 'Kam se kam ek room jodein.' };
    if (rs.length > 24) return { ok: false, error: 'Ek baar me 24 se zyada room nahi ban sakte.' };
    var rooms = [];
    for (i = 0; i < rs.length; i++) {
      var q = rs[i], x = r2(+q.x), y = r2(+q.y), w = r2(+q.w), h = r2(+q.h), nm = String(q.name || '').trim().slice(0, 40) || KINDS[q.kind] || ('Room ' + (i + 1)), lab = '"' + nm + '" (room ' + (i + 1) + ')';
      if (!KINDS[q.kind]) return { ok: false, error: lab + ' ka type (kind) chuniye.' };
      if (![x, y, w, h].every(isFinite) || q.x === '' || q.y === '' || q.w === '' || q.h === '') return { ok: false, error: lab + ' ke naap (x, y, chaudai, lambai) poore likhein.' };
      if (w < 2 || h < 2) return { ok: false, error: lab + ' ki chaudai / lambai kam se kam 2 ft honi chahiye.' };
      if (x < -0.01 || y < -0.01 || x + w > W + 0.01 || y + h > L + 0.01) return { ok: false, error: lab + ' plot (' + W + ' x ' + L + ' ft) se bahar ja raha hai. x + chaudai <= ' + W + ' aur y + lambai <= ' + L + ' hona chahiye.' };
      rooms.push({ id: 'p' + i, kind: q.kind, name: nm, x: Math.max(0, x), y: Math.max(0, y), w: w, h: h, hub: q.kind === 'living' || q.kind === 'passage' || q.kind === 'dining', of: '' });
    }
    for (i = 0; i < rooms.length; i++) for (j = i + 1; j < rooms.length; j++) {
      var a = rooms[i], b = rooms[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 0.05 && oy > 0.05) return { ok: false, error: '"' + a.name + '" aur "' + b.name + '" ek doosre par chadh rahe hain. Unke x, y ya naap sudharein.' };
    }
    var ux = Infinity, uy = Infinity, mx = 0, my = 0; rooms.forEach(function (r) { ux = Math.min(ux, r.x); uy = Math.min(uy, r.y); mx = Math.max(mx, r.x + r.w); my = Math.max(my, r.y + r.h); });
    var uw = r2(mx - ux), uh = r2(my - uy), doors = [], wins = [], E = 0.01;
    var area = rooms.reduce(function (s, r) { return s + r.w * r.h; }, 0);
    if (area < uw * uh * 0.8) warn.push('Rooms ke beech khali jagah hai (rooms bounding box ka ' + Math.round(area / (uw * uh) * 100) + '% hi bharte hain). Bahar ki deewar / material ka hisaab bounding box (' + f1(uw) + ' x ' + f1(uh) + ' ft) ke hisaab se hai.');
    /* main darwaza: saamne (y chhota) ki deewar par, living room me, nahi to sabse chaudai wale room me */
    var front = rooms.filter(function (r) { return Math.abs(r.y - uy) < E; }), mainR = front.filter(function (r) { return r.kind === 'living'; })[0] || front.filter(function (r) { return r.kind !== 'bath' && r.kind !== 'store' && r.kind !== 'pooja' && r.kind !== 'kitchen'; }).sort(function (p1, p2) { return p2.w - p1.w; })[0] || front[0], mainDoor = null;
    if (mainR) {
      var dl = Math.min(3.5, mainR.w - 0.5), fx = mainR.x + Math.min(Math.max(0, mainR.w - dl), Math.max(0.5, Math.round((mainR.w / 2 - dl / 2) * 2) / 2)); mainDoor = { o: 'h', x: fx, y: mainR.y, len: dl, room: mainR.id, into: 1, main: true }; doors.push(mainDoor);
      if (mainR.kind !== 'living') warn.push('"Living" room saamne nahi mila, isliye main darwaza "' + mainR.name + '" me lagaya gaya hai.');
    } else warn.push('Saamne (road ki taraf, y = ' + f1(uy) + ') koi room nahi mila, main darwaza nahi lagaya gaya.');
    rooms.forEach(function (r) {
      if (mainDoor && r.id === mainDoor.room) return;
      var cand = rooms.filter(function (z) { return z !== r && (r.kind === 'bath' ? z.kind === 'bed' : z.hub); }), best = null;
      function pick(list, minLen) { list.forEach(function (z) { var sh = shared(r, z); if (sh && sh.len >= minLen && (!best || sh.len > best.len)) best = sh; }); }
      pick(cand, 2.5); if (!best && r.kind === 'bath') pick(rooms.filter(function (z) { return z !== r && z.hub; }), 2.5);
      if (!best) pick(rooms.filter(function (z) { return z !== r; }), 3); if (!best) pick(rooms.filter(function (z) { return z !== r; }), 1.5);
      if (best) { var dw = r.kind === 'bath' ? 2.5 : 3, ln = Math.min(dw, best.len), pos = best.len >= dw + 1 ? Math.round((best.len / 2 - dw / 2) * 2) / 2 : 0; doors.push({ o: best.o, x: best.o === 'h' ? best.x + pos : best.x, y: best.o === 'v' ? best.y + pos : best.y, len: ln, room: r.id, sh: best }); }
      else warn.push('"' + r.name + '" ki koi deewar kisi room se nahi judti, isliye uska darwaza nahi laga.');
    });
    rooms.forEach(function (r) {
      var ex = { f: Math.abs(r.y - uy) < E, b: Math.abs(r.y + r.h - my) < E, l: Math.abs(r.x - ux) < E, r: Math.abs(r.x + r.w - mx) < E };
      var wl = r.kind === 'bath' ? 1.5 : r.kind === 'store' || r.kind === 'pooja' ? 2 : r.kind === 'passage' ? 0 : r.kind === 'kitchen' ? 3 : 4; if (!wl) return; wl = Math.min(wl, Math.max(1, Math.min(r.w, r.h) - 1)); var done = 0;
      if (ex.f) {
        if (mainDoor && r.id === mainDoor.room) { var rt = r.x + r.w - (mainDoor.x + mainDoor.len), lf = mainDoor.x - r.x; if (rt >= wl + 0.6) { wins.push({ o: 'h', x: mainDoor.x + mainDoor.len + 0.4, y: r.y, len: wl }); done = 1; } else if (lf >= wl + 0.6) { wins.push({ o: 'h', x: r.x + 0.3, y: r.y, len: wl }); done = 1; } }
        else { wins.push({ o: 'h', x: r.x + r.w / 2 - wl / 2, y: r.y, len: wl }); done = 1; }
      }
      if (!done && ex.b) { wins.push({ o: 'h', x: r.x + r.w / 2 - wl / 2, y: r.y + r.h, len: wl }); done = 1; }
      if (!done && ex.l) { wins.push({ o: 'v', x: r.x, y: r.y + r.h / 2 - wl / 2, len: wl }); done = 1; }
      if (!done && ex.r) { wins.push({ o: 'v', x: r.x + r.w, y: r.y + r.h / 2 - wl / 2, len: wl }); done = 1; }
      if (!done && r.kind !== 'bath' && r.kind !== 'store' && r.kind !== 'pooja') r.noWin = true;
    });
    warn.push('Darwaze aur khidki apne-aap laga diye gaye hain (andaza). Party ke asli naksha se milayein. Side me padosi ki deewar ho to wahan ki khidki hata dein.');
    return { ok: true, party: true, W: W, L: L, road: 'S', setF: uy, setB: r2(L - my), setS: r2(Math.min(ux, W - mx)), fd: 0, front: 'none', warn: warn, options: [{ name: 'Party ka naksha', rooms: rooms, doors: doors, wins: wins, carpet: area, score: 0 }], plot: { ux: ux, uy: uy, uw: uw, uh: uh } };
  }
  /* AI ka jawab (JSON) -> room list. Galat / adhoora hissa chhod deta hai */
  function parseRooms(text) {
    var t = String(text || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```[a-z]*/gi, ''), a = t.indexOf('{'), b = t.lastIndexOf('}'), J, out = [];
    if (a < 0 || b <= a) return { ok: false, error: 'AI se room ki list nahi mili. Dusri saaf photo try karein ya room khud likhein.' };
    try { J = JSON.parse(t.slice(a, b + 1)); } catch (e) { return { ok: false, error: 'AI ka jawab samajh nahi aaya. Dobara try karein ya room khud likhein.' }; }
    (Array.isArray(J && J.rooms) ? J.rooms : []).slice(0, 24).forEach(function (q) {
      if (!q) return; var x = +q.x, y = +q.y, w = +q.w, h = +q.h; if (![x, y, w, h].every(isFinite) || w <= 0 || h <= 0 || x < 0 || y < 0) return;
      out.push({ name: String(q.name || '').replace(/[<>]/g, '').slice(0, 40), kind: kindOf(q.kind, q.name), x: r2(x), y: r2(y), w: r2(w), h: r2(h) });
    });
    if (!out.length) return { ok: false, error: 'AI ko photo me room ke naap nahi mile. Naksha ki saaf photo dalein ya room khud likhein.' };
    return { ok: true, W: +J.plotW > 0 && +J.plotW < 500 ? r2(+J.plotW) : null, L: +J.plotL > 0 && +J.plotL < 500 ? r2(+J.plotL) : null, rooms: out };
  }

  /* ---------------- screen (admin aur staff dono) ---------------- */
  var NKS = null;
  function mount(el, host) {
    if (!el) return;
    el.classList.add('nkroot');
    var S = NKS = NKS || { m: { tpl: 'plate', R: null, v: { L: 500, W: 300, t: 10, d: 16, nx: 2, ny: 2, e: 40, d1: 40, l1: 100, d2: 30, l2: 200, d3: 25, l3: 50, d4: '', l4: '', od: 200, id: 100, pcd: 150, nb: 6, bd: 18, ft: 16, tt: 2, H: 800, s: 40, low: 1, top: 0 } }, kind: '', rates: {}, lab: '', P: null, sel: 0, img: '', read: '', busy: false, f: { W: 30, L: 25, road: 'S', bed: 2, bath: 2, kitchen: 1, dining: 0, front: 'none', pooja: 0, store: 0, passage: 'auto', setF: 0, setB: 0, setS: 0, floors: 1, ht: 10, slab: 5 } };
    function nf(k, label, o) { o = o || {}; return '<label>' + label + '<input data-nk="' + k + '" type="number" min="' + (o.min == null ? 0 : o.min) + '" max="' + (o.max || 200) + '" step="' + (o.step || 'any') + '" inputmode="decimal" value="' + esc(S.f[k]) + '"></label>'; }
    function sl(k, label, opts) { return '<label>' + label + '<select data-nk="' + k + '">' + opts.map(function (x) { return '<option value="' + x[0] + '"' + (String(S.f[k]) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>'; }
    var yn = [[0, 'Nahi'], [1, 'Haan']];
    S.v3 = S.v3 || { view: 'corner', wall: 'cream', trim: 'brown', time: 'day', garden: 1, boundary: 1, room: '', yaw: null, pitch: null, zoom: 1 }; S.m3 = S.m3 || { view: 'iso', yaw: null, pitch: null, zoom: 1 };
    S.pt = S.pt || { W: 30, L: 22, rooms: [{ name: 'Living', kind: 'living', x: 0, y: 0, w: 14, h: 12 }, { name: 'Bedroom 1', kind: 'bed', x: 14, y: 0, w: 16, h: 12 }, { name: 'Kitchen', kind: 'kitchen', x: 0, y: 12, w: 10, h: 10 }, { name: 'Bathroom', kind: 'bath', x: 10, y: 12, w: 6, h: 10 }, { name: 'Bedroom 2', kind: 'bed', x: 16, y: 12, w: 14, h: 10 }] };
    el.innerHTML = '<h2>Naksha (Drawing) - Civil aur Mechanical</h2><div class="note">Yahan teen kaam hain (naksha / drawing ke saath <b>material ka andaza bhi milta hai</b>: cement, ret, gitti, eent, saria, tiles, paint, bijli, plumbing, aur kharch): <b>1) Civil: naya naksha</b> (plot ka naap likhein, room batayein, 3 option), <b>2) Mechanical: naya drawing</b> (plate, shaft, flange, steel frame: naap ke saath cutting list aur vajan), <b>3) Drawing ki photo padhwayein</b> (civil ya mechanical, AutoCAD ya hath ki drawing, AI detail me samjhayega). Ye <b>shuruaati (concept)</b> drawing hain, banane se pehle engineer / architect se jaanch zaruri hai.</div>' +
      '<div class="card"><h3>1) Civil: naya naksha banayein (ghar ka plan)</h3><div class="grid">' + nf('W', 'Plot ki chaudai (ft) - road ki taraf', { min: 15 }) + nf('L', 'Plot ki lambai (ft) - road se andar', { min: 15 }) +
      sl('road', 'Road kis taraf hai', [['S', 'Dakshin (South)'], ['N', 'Uttar (North)'], ['E', 'Poorv (East)'], ['W', 'Paschim (West)']]) + sl('bed', 'Bedroom', [1, 2, 3, 4, 5].map(function (n) { return [n, n]; })) + sl('bath', 'Bathroom', [1, 2, 3, 4, 5, 6].map(function (n) { return [n, n]; })) + sl('kitchen', 'Kitchen', [[1, '1'], [2, '2']]) +
      sl('dining', 'Dining', yn) + sl('front', 'Saamne', [['none', 'Kuch nahi'], ['ver', 'Verandah (5 ft)'], ['park', 'Parking (10 ft)']]) + sl('pooja', 'Pooja room', yn) + sl('store', 'Store room', yn) + sl('passage', 'Passage (galiyara)', [['auto', 'Apne-aap'], ['yes', 'Haan'], ['no', 'Nahi']]) + sl('floors', 'Kitni manzil (material ke hisaab ke liye)', [[1, '1 (Ground)'], [2, '2 (G + 1)'], [3, '3 (G + 2)']]) + nf('ht', 'Deewar ki unchai (ft)', { min: 8, max: 14 }) + nf('slab', 'Slab ki motai (inch)', { min: 4, max: 8 }) +
      nf('setF', 'Saamne chhodi jagah (ft)', { max: 30 }) + nf('setB', 'Peeche chhodi jagah (ft)', { max: 30 }) + nf('setS', 'Dono side chhodi jagah (ft)', { max: 15 }) + '</div><div class="row"><button class="btn" data-nb="make">Naksha banayein</button></div><div class="msg" id="nkMsg" role="alert"></div><div id="nkOut"></div></div>' +
      '<div class="card"><h3>2) Mechanical: naya drawing banayein</h3><div class="grid"><label>Kya banana hai<select data-nm="tpl">' + [['plate', 'Plate (base plate, holes ke saath)'], ['shaft', 'Shaft (alag-alag motai ke hisse)'], ['flange', 'Flange (bolt holes ke saath)'], ['frame', 'Steel frame / table stand (tube se)']].map(function (x) { return '<option value="' + x[0] + '"' + (S.m.tpl === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' + mfields() + '</div><div class="row"><button class="btn" data-nb="mmake">Drawing banayein</button></div><div class="msg" id="nkMMsg" role="alert"></div><div id="nkMOut"></div></div>' +
      '<div class="card"><h3>3) Drawing padhwayein (photo se, civil ya mechanical)</h3><div class="note">Drawing ki saaf photo, <b>PDF, Word, Excel, PowerPoint ya text file</b> dalein (ek saath kai file bhi). Galat file chadh jaye to uske saamne <b>Hatayein</b> dabayein. Photo / PDF ko AI <b>dekh kar</b> padhta hai, Word / Excel / PowerPoint / text ka <b>likha hua</b> padhta hai. DWG, DXF, purani .doc jaisi file list me rakh sakte hain par AI unhe padh nahi sakta (unhe PDF bana kar dalein). Ek baar me zyada se zyada 6 file, har ek 12 MB tak; PDF ke pehle 3 page padhe jate hain. AI batata hai ki ye kaunsi drawing hai, kaun sa room kitna bada hai, kya likha hai, aur kya jaanchna chahiye. AI kabhi galat bhi padh sakta hai: naap hamesha khud milayein.</div>' +
      '<div class="grid"><label>Drawing kis tarah ki hai<select data-nk="kind"><option value="">Apne-aap pehchane</option><option value="civil"' + (S.kind === 'civil' ? ' selected' : '') + '>Civil (ghar / structure)</option><option value="mech"' + (S.kind === 'mech' ? ' selected' : '') + '>Mechanical (part / fabrication / piping)</option></select></label><label>Drawing / file (photo, PDF, Word, Excel, PowerPoint, text)<input type="file" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.dwg,.dxf,application/pdf" data-nk="file"></label><label>Koi khaas sawal (zaruri nahi)<input data-nk="q" maxlength="300" placeholder="jaise: kul area kitna hai? column kahan hain?"></label></div><div id="nkPrev"></div><div class="row"><button class="btn" data-nb="read">Drawing padhkar samjhayein</button></div><div class="msg" id="nkRMsg" role="alert"></div><div id="nkRead"></div>' + (host.files ? '<h4>Save ki hui file (Google Drive, private folder "A2Z Naksha Files")</h4><div class="note">"Drive me save" dabane par file aapke Google Drive ke <b>private</b> folder <b>A2Z Naksha Files</b> me chali jati hai (sirf aap dekh sakte ho; Sheet ke "NakshaFiles" tab me sirf naam, party aur note ki entry rehti hai). Har file 2 MB se chhoti honi chahiye. Yahin se kabhi bhi download ya hata sakte ho.</div><div id="nkSaved"></div>' : '') + '</div>' +
      '<div class="card"><h3>4) Party ka naksha: uske naap se 3D, material aur drawing</h3><div class="note">Agar party ne apna naksha diya hai to uske room ke naap yahan likhein (ya photo se AI se bharwayein). Phir wahi saaf drawing, <b>material ka andaza</b> aur <b>3D (bahar + andar)</b> mil jayega. Naksha aise sochein ki <b>road neeche ho</b>: <b>x</b> = baayein se daayein ki doori, <b>y</b> = road (saamne) se andar ki doori, sab feet me. Har room ka x, y uska neeche-baayein kona hai.</div><div id="nkPT"></div><div class="msg" id="nkPMsg" role="alert"></div></div>';
    function mfields() {
      var F = { plate: [['L', 'Lambai (mm)'], ['W', 'Chaudai (mm)'], ['t', 'Motai (mm)'], ['d', 'Hole ka dia (mm, 0 = koi nahi)'], ['nx', 'Holes lambai me'], ['ny', 'Holes chaudai me'], ['e', 'Hole kinare se (mm)']], shaft: [['d1', 'Hissa 1 dia'], ['l1', 'Hissa 1 lambai'], ['d2', 'Hissa 2 dia'], ['l2', 'Hissa 2 lambai'], ['d3', 'Hissa 3 dia'], ['l3', 'Hissa 3 lambai'], ['d4', 'Hissa 4 dia'], ['l4', 'Hissa 4 lambai']], flange: [['od', 'Bahari dia OD (mm)'], ['id', 'Andar dia ID (mm)'], ['ft', 'Flange motai (mm)'], ['pcd', 'Bolt circle PCD (mm)'], ['nb', 'Bolt ginti'], ['bd', 'Bolt hole dia (mm)']], frame: [['L', 'Lambai (mm)'], ['W', 'Chaudai (mm)'], ['H', 'Unchai (mm)'], ['s', 'Square tube size (mm)'], ['tt', 'Tube ki motai (mm)'], ['low', 'Neeche ki rail (1 = haan, 0 = nahi)'], ['top', 'Upar sheet motai (mm, 0 = nahi)']] };
      return F[S.m.tpl].map(function (f) { return '<label>' + f[1] + '<input data-nm="' + f[0] + '" type="number" min="0" step="any" inputmode="decimal" value="' + esc(S.m.v[f[0]]) + '"></label>'; }).join('');
    }
    function mpaint() { var o = el.querySelector('#nkMOut'); if (!o) return; var R = S.m.R; o.innerHTML = R ? '<div class="nkdraw" id="nkMSvg">' + R.svg + '</div><div class="row noprint"><button class="btn sec" data-nb="mdsvg">SVG download</button><button class="btn sec" data-nb="mdpng">PNG download</button><button class="btn sec" data-nb="print">Print</button></div><div class="card scroll">' + R.html + '</div><div class="note">Vajan sirf steel ka hai (7850 kg/m3), welding / kharch / machining alag. Naap production se pehle engineer se jaanch lein.</div>' + m3Block() + mboqBlock() : ''; if (R) m3draw(); }
    paint(); mpaint(); ptPaint(); fileList(); readPaint(); savedLoad();

    /* ---- 3D: civil ---- */
    function V3() { return window.A2ZView3D; }
    function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function btnRow(list, cur, act) { return list.map(function (x) { return '<button class="btn sm' + (x[0] === cur ? '' : ' sec') + '" data-nb="' + act + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join(''); }
    function o3(k, label, list, cur) { return '<label>' + label + '<select data-n3="' + k + '">' + list.map(function (x) { return '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>'; }
    function v3Block(P, op) {
      var v = S.v3; if (!V3() || !op.rooms.length) return '';
      if (!op.rooms.some(function (r) { return r.id === v.room; })) v.room = (op.rooms.filter(function (r) { return r.kind === 'living'; })[0] || op.rooms[0]).id;
      return '<div class="card" id="nk3d"><h3>3D: taiyar hone ke baad kaisa dikhega (bahar aur andar)</h3><div class="note">Ye naksha ke naap se bana <b>computer 3D model</b> hai (asli photo nahi). Neeche ke button se saamne / daayein / peeche / baayein / upar / kone se dekhein, <b>Andar</b> se kisi bhi room ke andar ka drishya dekhein. Ghumane ke liye tasveer par ungli / mouse se kheenchein. Rang, samay (din / shaam / raat), bagicha aur boundary wall + gate badal kar dekh sakte hain.</div>' +
        '<div class="row noprint">' + btnRow([['front', 'Saamne'], ['right', 'Daayein'], ['back', 'Peeche'], ['left', 'Baayein'], ['top', 'Upar se'], ['corner', 'Kone se'], ['in', 'Andar']], v.view, 'v3') + '</div>' +
        '<div class="grid noprint">' + o3('wall', 'Deewar ka rang', [['cream', 'Cream'], ['white', 'Safed'], ['yellow', 'Peela'], ['grey', 'Grey'], ['terra', 'Terracotta'], ['green', 'Halka hara'], ['blue', 'Halka neela']], v.wall) + o3('trim', 'Darwaza / patti ka rang', [['brown', 'Brown'], ['white', 'Safed'], ['grey', 'Grey'], ['red', 'Laal'], ['blue', 'Neela']], v.trim) +
        o3('time', 'Samay', [['day', 'Din'], ['eve', 'Shaam'], ['night', 'Raat']], v.time) + o3('garden', 'Bagicha / paudhe', [[1, 'Haan'], [0, 'Nahi']], v.garden) + o3('boundary', 'Boundary wall + gate', [[1, 'Haan'], [0, 'Nahi']], v.boundary) +
        o3('room', 'Andar ka room', op.rooms.map(function (r) { return [r.id, r.name]; }), v.room) + '</div>' +
        '<canvas class="nk3d" id="nk3dC" width="900" height="560" aria-label="3D view"></canvas><div class="msg" id="nk3dMsg" role="alert"></div>' +
        '<div class="row noprint"><button class="btn sec sm" data-nb="v3z" data-d="1">Zoom +</button><button class="btn sec sm" data-nb="v3z" data-d="-1">Zoom -</button><button class="btn sec sm" data-nb="v3reset">Seedha karein</button><button class="btn sec sm" data-nb="v3png">3D PNG download</button></div></div>';
    }
    function v3draw() {
      var cv = el.querySelector('#nk3dC'), V = V3(); if (!cv || !V || !S.P) return;
      var v = S.v3, P = S.P, op = P.opt || P.options[S.sel] || P.options[0], f = S.f, mm = el.querySelector('#nk3dMsg');
      try {
        if (mm) mm.textContent = '';
        if (v.view === 'in') { var Mi = V.buildInterior(P, op, v.room, { time: v.time, ht: +f.ht }); if (Mi) V.drawInterior(cv, Mi, { zoom: v.zoom }); return; }
        var key = JSON.stringify([op.name, P.W, P.L, P.plot, +f.floors, +f.ht, v.wall, v.trim, v.time, v.garden, v.boundary, op.rooms.map(function (r) { return [r.x, r.y, r.w, r.h]; }), op.doors.length, op.wins.length]);
        if (!S.c3 || S.c3.key !== key) S.c3 = { key: key, M: V.buildCivil(P, op, { floors: +f.floors, ht: +f.ht, wall: v.wall, trim: v.trim, time: v.time, garden: +v.garden === 1, boundary: +v.boundary === 1 }) };
        V.drawCivil(cv, S.c3.M, v.view, { yaw: v.yaw, pitch: v.pitch, zoom: v.zoom, caption: (P.party ? 'Party ka naksha' : op.name) + ' | Plot ' + f1(P.W) + ' x ' + f1(P.L) + ' ft | ' + clampN(Math.round(+f.floors || 1), 1, 3) + ' manzil' });
      } catch (x) { if (mm) mm.textContent = '3D nahi ban paya: ' + (x && x.message ? x.message : 'koi dikkat'); }
    }
    /* ---- 3D: mechanical ---- */
    function m3Block() {
      if (!V3()) return '';
      return '<div class="card" id="nkM3"><h3>3D: banne ke baad kaisa dikhega</h3><div class="note">Ye drawing ke naap se bana <b>computer 3D model</b> hai (asli photo nahi). Ghumane ke liye tasveer par ungli / mouse se kheenchein.</div><div class="row noprint">' + btnRow([['iso', '3D (kone se)'], ['front', 'Saamne'], ['right', 'Daayein'], ['back', 'Peeche'], ['left', 'Baayein'], ['top', 'Upar se']], S.m3.view, 'm3v') + '</div>' +
        '<canvas class="nk3d" id="nkM3C" width="900" height="560" aria-label="3D view"></canvas><div class="row noprint"><button class="btn sec sm" data-nb="m3z" data-d="1">Zoom +</button><button class="btn sec sm" data-nb="m3z" data-d="-1">Zoom -</button><button class="btn sec sm" data-nb="m3reset">Seedha karein</button><button class="btn sec sm" data-nb="m3png">3D PNG download</button></div></div>';
    }
    function m3draw() {
      var cv = el.querySelector('#nkM3C'), V = V3(); if (!cv || !V || !S.m.R) return;
      try { var M = V.buildMech(S.m.tpl, S.m.snap || S.m.v); if (M) V.drawMech(cv, M, S.m3.view, { yaw: S.m3.yaw, pitch: S.m3.pitch, zoom: S.m3.zoom, caption: ({ plate: 'Plate', shaft: 'Shaft', flange: 'Flange', frame: 'Steel frame' }[S.m.tpl] || '3D') + ' (mm)' }); } catch (x) { /* chhoti dikkat par tasveer nahi, baaki page chalta rahe */ }
    }
    function actBtns(sel, cur) { var a = el.querySelectorAll(sel); for (var i = 0; i < a.length; i++) a[i].className = 'btn sm' + (a[i].getAttribute('data-v') === cur ? '' : ' sec'); }
    var drag = null, raf = 0;
    el.onpointerdown = function (e) {
      var cv = e.target, V = V3(); if (!V || !cv || (cv.id !== 'nk3dC' && cv.id !== 'nkM3C')) return; var civil = cv.id === 'nk3dC', st = civil ? S.v3 : S.m3; if (civil && st.view === 'in') return;
      var base = (civil ? V.VIEWS : V.MVIEWS)[st.view] || [0, 10]; drag = { civil: civil, x: e.clientX, y: e.clientY, yaw: st.yaw != null ? st.yaw : base[0], pitch: st.pitch != null ? st.pitch : base[1] }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
    };
    el.onpointermove = function (e) {
      if (!drag) return; var st = drag.civil ? S.v3 : S.m3; st.yaw = drag.yaw - (e.clientX - drag.x) * 0.5; st.pitch = clampN(drag.pitch + (e.clientY - drag.y) * 0.35, 2, 88);
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (drag && drag.civil) v3draw(); else m3draw(); });
    };
    el.onpointerup = el.onpointercancel = function () { drag = null; };

    /* ---- party ka naksha ---- */
    function ptSet(t, key) { var i = t.getAttribute('data-i'); if (i === null || i === undefined) S.pt[key] = t.value; else { var r = S.pt.rooms[+i]; if (r) r[key] = t.value; } }
    function ptPaint() {
      var c = el.querySelector('#nkPT'); if (!c) return; var T = S.pt;
      var rows = T.rooms.map(function (r, i) {
        return '<tr><td><input data-np="name" data-i="' + i + '" maxlength="40" value="' + esc(r.name) + '" aria-label="Room ka naam"></td><td><select data-np="kind" data-i="' + i + '" aria-label="Room ka type">' + Object.keys(KINDS).map(function (k) { return '<option value="' + k + '"' + (r.kind === k ? ' selected' : '') + '>' + KINDS[k] + '</option>'; }).join('') + '</select></td>' +
          ['x', 'y', 'w', 'h'].map(function (k) { return '<td><input data-np="' + k + '" data-i="' + i + '" type="number" min="0" step="any" inputmode="decimal" value="' + esc(r[k]) + '" aria-label="' + k + '"></td>'; }).join('') + '<td><button class="btn sec sm" data-nb="prm" data-i="' + i + '" aria-label="Room hatayein">Hatayein</button></td></tr>';
      }).join('');
      c.innerHTML = '<div class="grid"><label>Plot ki chaudai (ft)<input data-np="W" type="number" min="10" max="200" step="any" inputmode="decimal" value="' + esc(T.W) + '"></label><label>Plot ki lambai (ft) - road se andar<input data-np="L" type="number" min="10" max="200" step="any" inputmode="decimal" value="' + esc(T.L) + '"></label><label>Naksha ki photo (AI se bharwane ke liye)<input type="file" accept="image/*,.pdf,application/pdf" data-np="file"></label></div>' +
        '<div id="nkPPrev">' + (S.pimg ? '<img class="nkprev" src="' + S.pimg + '" alt="Party ke naksha ki photo">' : '') + '</div><div class="scroll"><table class="nkpt"><thead><tr><th>Room ka naam</th><th>Type</th><th>x (ft)</th><th>y (ft)</th><th>Chaudai (ft)</th><th>Lambai (ft)</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div class="row"><button class="btn sec" data-nb="padd">Room jodein</button><button class="btn sec" data-nb="pai">Photo se AI se bharwayein</button><button class="btn" data-nb="pmake">Naksha, material aur 3D banayein</button></div>';
    }
    function shrinkImg(file, ok, bad) {
      var fr = new FileReader(); fr.onload = function () {
        var im = new Image(); im.onload = function () { var m = 1500, sc = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); var u = c.toDataURL('image/jpeg', 0.78); for (var qq = 0.65; u.length > 2400000 && qq > 0.25; qq -= 0.15) u = c.toDataURL('image/jpeg', qq); ok(u); };
        im.onerror = bad; im.src = fr.result;
      }; fr.onerror = bad; fr.readAsDataURL(file);
    }
    function fileList() {
      var pv = el.querySelector('#nkPrev'); if (!pv) return; var F = S.files || [];
      if (!F.length) { pv.innerHTML = ''; return; }
      pv.innerHTML = '<div class="nkfiles">' + F.map(function (f) { return '<div class="nkfile"><span class="nkfi">' + (f.thumb ? '<img class="nkth" src="' + f.thumb + '" alt="">' : esc(f.label)) + '</span><span class="nkfn"><b>' + esc(f.name) + '</b><span class="xs mu"> ' + esc(f.label) + ' \u00b7 ' + Math.max(1, Math.round(f.size / 1024)) + ' KB' + (f.kind === 'other' ? ' \u00b7 AI nahi padh sakta' : '') + '</span></span>' + (host.files ? (f.saved ? '<span class="pill good">Drive me save</span>' : '<button type="button" class="btn sm" data-nb="fsave" data-i="' + f.id + '">Drive me save</button>') : '') + '<button type="button" class="btn sm sec" data-nb="fdel" data-i="' + f.id + '">Hatayein</button></div>'; }).join('') + '</div>' + (host.files ? '<div class="grid"><label>Kis party ki file hai (zaruri nahi)<select data-nk="fparty"><option value="">— koi nahi —</option>' + host.files.parties().map(function (p) { return '<option value="' + esc(p.id) + '"' + (S.fparty === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label><label>Note (zaruri nahi)<input data-nk="fnote" maxlength="200" value="' + esc(S.fnote || '') + '" placeholder="jaise: ground floor ka plan"></label></div>' : '') + '<div class="row">' + (host.files ? '<button type="button" class="btn sm" data-nb="fsaveall">Sab Drive me save karein</button>' : '') + '<button type="button" class="btn sm sec" data-nb="fclear">Sab file hatayein</button></div>';
    }
    function b64Of(file) { return new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(String(r.result)); }; r.onerror = function () { bad(new Error('File khul nahi payi')); }; r.readAsDataURL(file); }); }
    async function saveOne(o) {
      var name = o.name, data;
      if (o.kind === 'image' && o.img) { data = o.img; name = name.replace(/\.[^.]*$/, '') + '.jpg'; }
      else { if (o.size > 2000000) throw new Error(o.name + ': Drive me save karne ke liye file 2 MB se chhoti honi chahiye (AI se padhwa sakte hain)'); data = await b64Of(o.file); }
      var r = await host.files.save({ name: name, data: data, partyId: S.fparty || '', note: S.fnote || '' }); o.saved = r.file.id; return r.file;
    }
    function savedPaint() {
      var h = el.querySelector('#nkSaved'); if (!h || !host.files) return; var L = S.saved;
      if (!L) { h.innerHTML = '<div class="mu sm">Save ki hui file dekh raha hu...</div>'; return; }
      var pn = {}; host.files.parties().forEach(function (p) { pn[p.id] = p.name; });
      h.innerHTML = L.length ? '<div class="scroll"><table><thead><tr><th>File</th><th>Party</th><th>Note</th><th>Kisne / kab</th><th></th></tr></thead><tbody>' + L.map(function (x) { return '<tr><td><b>' + esc(x.name) + '</b><div class="xs mu">' + Math.max(1, Math.round(x.size / 1024)) + ' KB</div></td><td>' + esc(pn[x.partyId] || '') + '</td><td>' + esc(x.note) + '</td><td class="xs">' + esc(x.by) + '<br>' + esc(String(x.at || '').slice(0, 16)) + '</td><td><button type="button" class="btn sm sec" data-nb="sget" data-id="' + esc(x.id) + '">Download</button> <button type="button" class="btn sm sec" data-nb="sdel" data-id="' + esc(x.id) + '">Hatayein</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="mu sm">Abhi koi file save nahi hai.</div>';
    }
    async function savedLoad() { if (!host.files) return; try { var r = await host.files.list({}); S.saved = r.files || []; } catch (x) { S.saved = []; } savedPaint(); }
    async function addFiles(list) {
      var N = window.A2ZNkFiles, rm = el.querySelector('#nkRMsg'), bad = [];
      S.files = S.files || []; S.fid = S.fid || 0;
      for (var i = 0; i < list.length; i++) {
        var f = list[i];
        if (S.files.length >= 6) { bad.push('Sirf 6 file tak (' + f.name + ' chhod di)'); continue; }
        if (f.size > N.MAX_BYTES) { bad.push(f.name + ': 12 MB se badi hai'); continue; }
        var k = N.kind(f), o = { id: ++S.fid, file: f, name: f.name, size: f.size, kind: k, label: N.label(k), thumb: '' };
        if (k === 'image') { try { o.img = await N.imageOf(f); o.thumb = o.img; } catch (x) { bad.push(f.name + ': ' + x.message); continue; } }
        S.files.push(o);
      }
      fileList(); if (rm) rm.textContent = bad.join(' | ');
    }
    function msg(t) { var m = el.querySelector('#nkMsg'); if (m) m.textContent = t || ''; }
    function boqOf(op) { var f = S.f; return boqCivil(S.P, op, { floors: +f.floors, ht: +f.ht, slab: +f.slab, bed: S.P.party ? 0 : +f.bed }); }
    function boqBlock(op) { var B = boqOf(op); if (!B.ok) return '<div class="note warn">' + esc(B.error) + '</div>'; S.B = B; return '<div class="card scroll" id="nkBoq">' + boqHtml(B, S.rates, S.lab, 'boqcsv') + '</div>'; }
    var BSKIP = { cement: 1, sand: 1, brick: 1, ext: 1 };
    function bndBlock() { S.BD = null; if (!S.P || +S.v3.boundary !== 1) return ''; var B = boqBoundary(S.P, { boundary: true }); if (!B.ok) return ''; S.BD = B; return '<div class="card scroll" id="nkBnd">' + boqHtml(B, S.rates, S.lab, 'bndcsv', BSKIP) + '</div>'; }
    function mboqBlock() { var B = S.m.R && S.m.R.ok ? boqMech(S.m.tpl, S.m.snap || S.m.v, S.m.R) : null; if (!B || !B.ok) return ''; S.MB = B; return '<div class="card scroll" id="nkMBoq">' + boqHtml(B, S.rates, S.lab, 'mboqcsv') + '</div>'; }
    function boqRepaint() { var c = el.querySelector('#nkBoq'), m = el.querySelector('#nkMBoq'), bd = el.querySelector('#nkBnd'); if (bd && S.BD) bd.innerHTML = boqHtml(S.BD, S.rates, S.lab, 'bndcsv', BSKIP); if (c && S.B) c.innerHTML = boqHtml(S.B, S.rates, S.lab, 'boqcsv'); if (m && S.MB) m.innerHTML = boqHtml(S.MB, S.rates, S.lab, 'mboqcsv'); }
    function paint() {
      var out = el.querySelector('#nkOut'); if (!out) return;
      if (!S.P) { out.innerHTML = ''; return; }
      var P = S.P, op = P.options[S.sel] || P.options[0]; P.opt = op;
      out.innerHTML = (P.party ? '<h3>Party ka naksha (aapke diye naap se)</h3>' : '') + '<div class="row">' + P.options.map(function (o, i) { return '<button class="btn ' + (i === S.sel ? '' : 'sec') + ' sm" data-nb="opt" data-i="' + i + '">' + esc(o.name) + '</button>'; }).join('') + '</div>' + (P.warn.length ? '<div class="note warn">' + P.warn.map(esc).join('<br>') + '</div>' : '') +
        '<div class="nkdraw" id="nkSvg">' + svg(P) + '</div><div class="row noprint"><button class="btn sec" data-nb="dsvg">SVG download</button><button class="btn sec" data-nb="dpng">PNG download</button><button class="btn sec" data-nb="print">Print</button></div><div class="card scroll">' + table(P) + '</div>' + v3Block(P, op) + boqBlock(op) + bndBlock() + (op.rooms.some(function (r) { return r.noWin; }) ? '<div class="note warn">Laal "khidki nahi" wale room ko hawa / roshni ke liye dusra option dekhein ya naap badlein.</div>' : '') +
        '<div class="note">Neeli patti = khidki, bhoori chaap = darwaza. Side me setback na ho to side ki khidki nahi lagayi gayi. Beam / column / neev ka design isme nahi hai, wo structural engineer se karwayein.</div>'; v3draw();
    }
    /* AI ka padha hua jawab: screen se hatega nahi (sirf "Saaf karein" se), copy ho sakta hai aur Notepad (.txt) me download */
    function readPaint() {
      var ro = el.querySelector('#nkRead'); if (!ro) return; var R = S.reads || [];
      if (!R.length) { ro.innerHTML = ''; return; }
      ro.innerHTML = '<div class="row nkact"><button type="button" class="btn sm" data-nb="rcopyall">Sab copy karein</button><button type="button" class="btn sm" data-nb="rtxt">Notepad (.txt) me download</button><button type="button" class="btn sm sec" data-nb="rclear">Saaf karein</button></div>' +
        R.map(function (x, i) { return '<h4>' + esc(x.title) + '</h4>' + (x.text != null ? '<div class="card nkread" tabindex="0">' + esc(x.text).replace(/\n/g, '<br>') + '</div><div class="row"><button type="button" class="btn sm sec" data-nb="rcopy" data-i="' + i + '">Ye copy karein</button></div>' : '<div class="note ' + (x.bad ? 'bad' : 'warn') + '">' + esc(x.note) + '</div>'); }).join('') +
        '<div class="note warn">AI ka padha hua andaza hai. Naap aur kharch ka hisaab karne se pehle original drawing se milayein. Ye jawab tab tak yahin rahega jab tak aap "Saaf karein" na dabayein.</div>';
    }
    function copyText(t) {
      var fb = function () { var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.className = 'nkghost'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok; };
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return fb(); });
      return Promise.resolve(fb());
    }
    function allText() {
      var d = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; }, hd = 'A2Z Build Tech - Naksha / drawing ki padhai (AI)\r\nTarikh: ' + d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + (S.q ? '\r\nSawal: ' + S.q : '') + '\r\n';
      return hd + (S.reads || []).map(function (x) { return '\r\n==============================\r\n' + x.title + '\r\n==============================\r\n' + String(x.text != null ? x.text : x.note).replace(/\r?\n/g, '\r\n'); }).join('\r\n') + '\r\n\r\n(AI ka andaza hai: naap / kharch original drawing se milayein.)\r\n';
    }
    function dl(name, href) { var a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
    function pngOf(cb, sel) {
      var s = el.querySelector(sel || '#nkSvg svg').outerHTML, img = new Image();
      img.onload = function () { var c = document.createElement('canvas'), w = 1600, h = Math.round(1600 * img.height / img.width) || 1200; c.width = w; c.height = h; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); cb(c.toDataURL('image/png')); };
      img.onerror = function () { msg('PNG nahi ban paya, SVG download karein.'); };
      var vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s); img.width = Math.round(+vb[1]); img.height = Math.round(+vb[2]);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('width="100%"', 'width="' + vb[1] + '" height="' + vb[2] + '"'));
    }
    el.oninput = function (e) { var pk0 = e.target.getAttribute && e.target.getAttribute('data-np'); if (pk0) { if (pk0 !== 'file') ptSet(e.target, pk0); return; } var rk = e.target.getAttribute && e.target.getAttribute('data-nr'); if (rk) { if (rk === 'lab') S.lab = e.target.value; else S.rates[rk] = e.target.value; return; } var mk = e.target.getAttribute && e.target.getAttribute('data-nm'); if (mk && mk !== 'tpl') { S.m.v[mk] = e.target.value; return; } var k = e.target.getAttribute && e.target.getAttribute('data-nk'); if (k && k !== 'file' && k !== 'q') S.f[k] = e.target.value; if (k === 'q') S.q = e.target.value; };
    el.onchange = function (e) {
      var pk = e.target.getAttribute && e.target.getAttribute('data-np');
      if (pk) {
        if (pk === 'file') { var pf = e.target.files && e.target.files[0], pm0 = el.querySelector('#nkPMsg'); if (pf) (window.A2ZNkFiles && window.A2ZNkFiles.kind(pf) === 'pdf' ? window.A2ZNkFiles.pdfImages(pf).then(function (r) { return r.images[0]; }) : window.A2ZNkFiles ? window.A2ZNkFiles.imageOf(pf) : new Promise(function (ok, no) { shrinkImg(pf, ok, no); })).then(function (u) { S.pimg = u; var pv = el.querySelector('#nkPPrev'); if (pv) pv.innerHTML = '<img class="nkprev" src="' + u + '" alt="Party ke naksha ki photo">'; }, function (x) { if (pm0) pm0.textContent = (x && x.message) || 'Ye photo khul nahi payi. JPG / PNG photo ya PDF dalein.'; }); }
        else ptSet(e.target, pk);
        return;
      }
      var k3 = e.target.getAttribute && e.target.getAttribute('data-n3');
      if (k3) { S.v3[k3] = e.target.value; if (k3 === 'room') { S.v3.view = 'in'; actBtns('[data-nb="v3"]', 'in'); } if (k3 === 'boundary') { paint(); return; } v3draw(); return; }
      if (e.target.getAttribute && e.target.getAttribute('data-nr')) { boqRepaint(); return; }
      if (e.target.getAttribute && e.target.getAttribute('data-nm') === 'tpl') { S.m.tpl = e.target.value; S.m.R = null; mount(el, host); return; }
      var k = e.target.getAttribute && e.target.getAttribute('data-nk'); if (k && k !== 'file' && k !== 'q' && k !== 'kind') S.f[k] = e.target.value;
      if (k === 'kind') S.kind = e.target.value;
      if (k === 'fparty') S.fparty = e.target.value;
      if (k === 'fnote') S.fnote = e.target.value;
      if (S.P && (k === 'floors' || k === 'ht' || k === 'slab')) paint();
      if (k === 'file' && e.target.files && e.target.files[0]) { var picked = Array.prototype.slice.call(e.target.files); e.target.value = ''; addFiles(picked); }
    };
    el.onclick = async function (e) {
      var b = e.target.closest && e.target.closest('[data-nb]'); if (!b) return; var w = b.getAttribute('data-nb');
      if (w === 'make') {
        var f = S.f, P = plan({ W: +f.W, L: +f.L, road: f.road, bed: +f.bed, bath: +f.bath, kitchen: +f.kitchen, dining: +f.dining, front: f.front, pooja: +f.pooja, store: +f.store, passage: f.passage, setF: +f.setF, setB: +f.setB, setS: +f.setS, seed: 7 });
        if (!P.ok) { S.P = null; paint(); msg(P.error); return; } msg(''); S.P = P; S.sel = 0; paint();
      } else if (w === 'opt') { S.sel = +b.getAttribute('data-i'); paint(); }
      else if (w === 'dsvg') { var sv = el.querySelector('#nkSvg svg').outerHTML.replace('width="100%"', 'width="1400"'); dl('naksha-' + f1(S.P.W) + 'x' + f1(S.P.L) + '.svg', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv)); }
      else if (w === 'dpng') pngOf(function (u) { dl('naksha-' + f1(S.P.W) + 'x' + f1(S.P.L) + '.png', u); });
      else if (w === 'mmake') { var mr = mech(S.m.tpl, S.m.v), mm2 = el.querySelector('#nkMMsg'); if (!mr.ok) { S.m.R = null; mpaint(); mm2.textContent = mr.error; return; } mm2.textContent = ''; S.m.R = mr; S.m.snap = JSON.parse(JSON.stringify(S.m.v)); S.m3.yaw = S.m3.pitch = null; S.m3.zoom = 1; mpaint(); }
      else if (w === 'mdsvg') dl('mech-' + S.m.tpl + '.svg', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(el.querySelector('#nkMSvg svg').outerHTML.replace('width="100%"', 'width="1400"')));
      else if (w === 'mdpng') pngOf(function (u) { dl('mech-' + S.m.tpl + '.png', u); }, '#nkMSvg svg');
      else if (w === 'boqcsv' && S.B) dl('material-andaza.csv', 'data:text/csv;charset=utf-8,' + encodeURIComponent('\ufeff' + boqCsv(S.B, S.rates, S.lab)));
      else if (w === 'bndcsv' && S.BD) dl('boundary-gate-andaza.csv', 'data:text/csv;charset=utf-8,' + encodeURIComponent('\ufeff' + boqCsv(S.BD, S.rates, S.lab)));
      else if (w === 'mboqcsv' && S.MB) dl('mech-material-andaza.csv', 'data:text/csv;charset=utf-8,' + encodeURIComponent('\ufeff' + boqCsv(S.MB, S.rates, S.lab)));
      else if (w === 'print') window.print();
      else if (w === 'v3') { S.v3.view = b.getAttribute('data-v'); S.v3.yaw = S.v3.pitch = null; S.v3.zoom = 1; actBtns('[data-nb="v3"]', S.v3.view); v3draw(); }
      else if (w === 'v3z') { S.v3.zoom = clampN(S.v3.zoom * (+b.getAttribute('data-d') > 0 ? 1.2 : 1 / 1.2), 0.5, 4); v3draw(); }
      else if (w === 'v3reset') { S.v3.yaw = S.v3.pitch = null; S.v3.zoom = 1; v3draw(); }
      else if (w === 'v3png') { var c3 = el.querySelector('#nk3dC'); if (c3) dl('3d-' + (S.v3.view === 'in' ? 'andar' : S.v3.view) + '.png', c3.toDataURL('image/png')); }
      else if (w === 'm3v') { S.m3.view = b.getAttribute('data-v'); S.m3.yaw = S.m3.pitch = null; S.m3.zoom = 1; actBtns('[data-nb="m3v"]', S.m3.view); m3draw(); }
      else if (w === 'm3z') { S.m3.zoom = clampN(S.m3.zoom * (+b.getAttribute('data-d') > 0 ? 1.2 : 1 / 1.2), 0.5, 4); m3draw(); }
      else if (w === 'm3reset') { S.m3.yaw = S.m3.pitch = null; S.m3.zoom = 1; m3draw(); }
      else if (w === 'm3png') { var c4 = el.querySelector('#nkM3C'); if (c4) dl('3d-' + S.m.tpl + '-' + S.m3.view + '.png', c4.toDataURL('image/png')); }
      else if (w === 'padd') { if (S.pt.rooms.length >= 24) { el.querySelector('#nkPMsg').textContent = 'Ek baar me 24 se zyada room nahi.'; return; } S.pt.rooms.push({ name: '', kind: 'bed', x: '', y: '', w: '', h: '' }); ptPaint(); }
      else if (w === 'prm') { S.pt.rooms.splice(+b.getAttribute('data-i'), 1); ptPaint(); }
      else if (w === 'pmake') {
        var pm = el.querySelector('#nkPMsg'), PP = partyPlan({ W: S.pt.W, L: S.pt.L, rooms: S.pt.rooms });
        if (!PP.ok) { pm.textContent = PP.error; return; }
        pm.textContent = 'Ho gaya: naksha, 3D aur material ka andaza upar "1) Civil" card ke neeche dikh raha hai.'; S.P = PP; S.sel = 0; S.c3 = null; paint(); var po = el.querySelector('#nkOut'); if (po && po.scrollIntoView) { try { po.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { /* ok */ } }
      }
      else if (w === 'pai') {
        var pm2 = el.querySelector('#nkPMsg');
        if (!host || !host.read) { pm2.textContent = 'AI abhi chalu nahi hai.'; return; }
        if (!S.pimg) { pm2.textContent = 'Pehle naksha ki photo chuniye.'; return; }
        b.disabled = true; pm2.textContent = 'AI naksha padh raha hai (kuch second lagenge)...';
        try {
          var rr = await host.read({ image: S.pimg, q: '', kind: 'rooms' }), pr = parseRooms(rr && rr.text);
          if (!pr.ok) pm2.textContent = pr.error;
          else { S.pt.rooms = pr.rooms; if (pr.W) S.pt.W = pr.W; if (pr.L) S.pt.L = pr.L; var n2 = pr.rooms.length; ptPaint(); pm2 = el.querySelector('#nkPMsg'); pm2.textContent = 'AI ne ' + n2 + ' room bhare. AI naap galat bhi padh sakta hai: har room ka naap original naksha se milakar sudharein, phir "Naksha, material aur 3D banayein" dabayein.'; }
        } catch (x) { pm2.textContent = x && x.message ? x.message : 'Naksha padha nahi ja saka'; }
        b.disabled = false;
      }
      else if (w === 'fdel') { var di = +b.getAttribute('data-i'); S.files = (S.files || []).filter(function (x) { return x.id !== di; }); fileList(); }
      else if (w === 'rcopy' || w === 'rcopyall') {
        var R2 = S.reads || [], tx2 = w === 'rcopy' ? String((R2[+b.getAttribute('data-i')] || {}).text || '') : allText().replace(/\r\n/g, '\n'), m5 = el.querySelector('#nkRMsg');
        copyText(tx2).then(function (ok) { if (m5) m5.textContent = ok ? 'Copy ho gaya. Ab kahin bhi paste kar sakte hain.' : 'Copy nahi ho paya. Likhe hue par mouse se select karke Ctrl+C dabayein.'; });
      }
      else if (w === 'rtxt') { var bl = new Blob(['\ufeff' + allText()], { type: 'text/plain;charset=utf-8' }), u2 = URL.createObjectURL(bl), dd = new Date(); dl('Naksha-padhai-' + dd.getFullYear() + '-' + ('0' + (dd.getMonth() + 1)).slice(-2) + '-' + ('0' + dd.getDate()).slice(-2) + '.txt', u2); setTimeout(function () { URL.revokeObjectURL(u2); }, 4000); }
      else if (w === 'rclear') { if (!window.confirm('Padha hua jawab saaf kar dein? Download / copy nahi kiya ho to wo chala jayega.')) return; S.reads = []; readPaint(); }
      else if (w === 'fclear') { S.files = []; fileList(); }
      else if (w === 'fsave' || w === 'fsaveall') {
        var rm2 = el.querySelector('#nkRMsg'), todo = (S.files || []).filter(function (x) { return (w === 'fsaveall' || x.id === +b.getAttribute('data-i')) && !x.saved; }), errs = [], okn = 0;
        b.disabled = true;
        for (var si = 0; si < todo.length; si++) { try { rm2.textContent = 'Drive me save ho rahi hai: ' + todo[si].name + '...'; await saveOne(todo[si]); okn++; } catch (x) { errs.push(x && x.message ? x.message : todo[si].name + ' save nahi hui'); } }
        fileList(); rm2.textContent = (okn ? okn + ' file Drive me save ho gayi. ' : '') + errs.join(' | '); await savedLoad();
      }
      else if (w === 'sget') { b.disabled = true; try { var gr = await host.files.get(b.getAttribute('data-id')); dl(gr.name, 'data:' + (gr.mime || 'application/octet-stream') + ';base64,' + gr.data); } catch (x) { var m3 = el.querySelector('#nkRMsg'); if (m3) m3.textContent = x && x.message ? x.message : 'File nahi khuli'; } b.disabled = false; }
      else if (w === 'sdel') { if (!window.confirm('Ye file Drive se bhi hat jayegi. Pakka hatayein?')) return; b.disabled = true; try { await host.files.del(b.getAttribute('data-id')); } catch (x) { var m4 = el.querySelector('#nkRMsg'); if (m4) m4.textContent = x && x.message ? x.message : 'File nahi hati'; } await savedLoad(); }
      else if (w === 'read') {
        var rm = el.querySelector('#nkRMsg'), ro = el.querySelector('#nkRead');
        var FL = S.files || [], NK = window.A2ZNkFiles;
        if (!FL.length) { rm.textContent = 'Pehle koi file (photo / PDF / Word...) chuniye.'; return; }
        b.disabled = true; S.reads = []; readPaint(); var calls = 0, skipped = [];
        for (var fi = 0; fi < FL.length; fi++) {
          var fo = FL[fi];
          if (fo.kind === 'other') { S.reads.push({ title: fo.name, note: 'Is tarah ki file ko AI padh nahi sakta. Isko PDF ya photo bana kar dalein.' }); readPaint(); continue; }
          try {
            var jobs = [];
            if (fo.kind === 'image') jobs.push({ image: fo.img, tag: '' });
            else if (fo.kind === 'pdf') { rm.textContent = 'PDF khol raha hu: ' + fo.name + '...'; var pr0 = await NK.pdfImages(fo.file); pr0.images.forEach(function (u, ii) { jobs.push({ image: u, tag: 'Page ' + (ii + 1) + ' / ' + pr0.pages }); }); }
            else { rm.textContent = 'File padh raha hu: ' + fo.name + '...'; var tx = await NK.textOf(fo.file); jobs.push({ text: tx.text, tag: '' }); }
            for (var ji = 0; ji < jobs.length; ji++) {
              if (calls >= 6) { skipped.push(fo.name + (jobs[ji].tag ? ' ' + jobs[ji].tag : '')); continue; }
              calls++; rm.textContent = 'AI padh raha hai: ' + fo.name + (jobs[ji].tag ? ' (' + jobs[ji].tag + ')' : '') + ' - kuch second lagenge...';
              var body = { q: S.q || '', kind: S.kind || '' }; if (jobs[ji].image) body.image = jobs[ji].image; else { body.text = jobs[ji].text; body.fname = fo.name; }
              var r = await host.read(body);
              S.reads.push({ title: fo.name + (jobs[ji].tag ? ' - ' + jobs[ji].tag : ''), text: String(r.text || '') }); readPaint();
            }
          } catch (x) { S.reads.push({ title: fo.name, bad: true, note: x && x.message ? x.message : 'Ye file padhi nahi ja saki' }); readPaint(); }
        }
        rm.textContent = skipped.length ? 'Ek baar me 6 padhai ki seema hai. Ye abhi nahi padhi: ' + skipped.join(', ') + '. Inhe alag se padhwayein.' : '';
        readPaint(); b.disabled = false;
      }
    };
  }
  var api = { DBG: DBG, mech: mech, plan: plan, svg: svg, table: table, mount: mount, boqCivil: boqCivil, boqMech: boqMech, boqCost: boqCost, boqHtml: boqHtml, boqCsv: boqCsv, boqBoundary: boqBoundary, RATE: RATE, partyPlan: partyPlan, parseRooms: parseRooms, KINDS: KINDS };
  root.A2ZNaksha = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
