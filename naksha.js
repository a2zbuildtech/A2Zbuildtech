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

  /* ---------------- screen (admin aur staff dono) ---------------- */
  var NKS = null;
  function mount(el, host) {
    if (!el) return;
    var S = NKS = NKS || { m: { tpl: 'plate', R: null, v: { L: 500, W: 300, t: 10, d: 16, nx: 2, ny: 2, e: 40, d1: 40, l1: 100, d2: 30, l2: 200, d3: 25, l3: 50, d4: '', l4: '', od: 200, id: 100, pcd: 150, nb: 6, bd: 18, ft: 16, tt: 2, H: 800, s: 40, low: 1, top: 0 } }, kind: '', P: null, sel: 0, img: '', read: '', busy: false, f: { W: 30, L: 25, road: 'S', bed: 2, bath: 2, kitchen: 1, dining: 0, front: 'none', pooja: 0, store: 0, passage: 'auto', setF: 0, setB: 0, setS: 0 } };
    function nf(k, label, o) { o = o || {}; return '<label>' + label + '<input data-nk="' + k + '" type="number" min="' + (o.min == null ? 0 : o.min) + '" max="' + (o.max || 200) + '" step="' + (o.step || 'any') + '" inputmode="decimal" value="' + esc(S.f[k]) + '"></label>'; }
    function sl(k, label, opts) { return '<label>' + label + '<select data-nk="' + k + '">' + opts.map(function (x) { return '<option value="' + x[0] + '"' + (String(S.f[k]) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>'; }
    var yn = [[0, 'Nahi'], [1, 'Haan']];
    el.innerHTML = '<h2>Naksha (Drawing) - Civil aur Mechanical</h2><div class="note">Yahan teen kaam hain: <b>1) Civil: naya naksha</b> (plot ka naap likhein, room batayein, 3 option), <b>2) Mechanical: naya drawing</b> (plate, shaft, flange, steel frame: naap ke saath cutting list aur vajan), <b>3) Drawing ki photo padhwayein</b> (civil ya mechanical, AutoCAD ya hath ki drawing, AI detail me samjhayega). Ye <b>shuruaati (concept)</b> drawing hain, banane se pehle engineer / architect se jaanch zaruri hai.</div>' +
      '<div class="card"><h3>1) Civil: naya naksha banayein (ghar ka plan)</h3><div class="grid">' + nf('W', 'Plot ki chaudai (ft) - road ki taraf', { min: 15 }) + nf('L', 'Plot ki lambai (ft) - road se andar', { min: 15 }) +
      sl('road', 'Road kis taraf hai', [['S', 'Dakshin (South)'], ['N', 'Uttar (North)'], ['E', 'Poorv (East)'], ['W', 'Paschim (West)']]) + sl('bed', 'Bedroom', [1, 2, 3, 4, 5].map(function (n) { return [n, n]; })) + sl('bath', 'Bathroom', [1, 2, 3, 4, 5, 6].map(function (n) { return [n, n]; })) + sl('kitchen', 'Kitchen', [[1, '1'], [2, '2']]) +
      sl('dining', 'Dining', yn) + sl('front', 'Saamne', [['none', 'Kuch nahi'], ['ver', 'Verandah (5 ft)'], ['park', 'Parking (10 ft)']]) + sl('pooja', 'Pooja room', yn) + sl('store', 'Store room', yn) + sl('passage', 'Passage (galiyara)', [['auto', 'Apne-aap'], ['yes', 'Haan'], ['no', 'Nahi']]) +
      nf('setF', 'Saamne chhodi jagah (ft)', { max: 30 }) + nf('setB', 'Peeche chhodi jagah (ft)', { max: 30 }) + nf('setS', 'Dono side chhodi jagah (ft)', { max: 15 }) + '</div><div class="row"><button class="btn" data-nb="make">Naksha banayein</button></div><div class="msg" id="nkMsg" role="alert"></div><div id="nkOut"></div></div>' +
      '<div class="card"><h3>2) Mechanical: naya drawing banayein</h3><div class="grid"><label>Kya banana hai<select data-nm="tpl">' + [['plate', 'Plate (base plate, holes ke saath)'], ['shaft', 'Shaft (alag-alag motai ke hisse)'], ['flange', 'Flange (bolt holes ke saath)'], ['frame', 'Steel frame / table stand (tube se)']].map(function (x) { return '<option value="' + x[0] + '"' + (S.m.tpl === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' + mfields() + '</div><div class="row"><button class="btn" data-nb="mmake">Drawing banayein</button></div><div class="msg" id="nkMMsg" role="alert"></div><div id="nkMOut"></div></div>' +
      '<div class="card"><h3>3) Drawing padhwayein (photo se, civil ya mechanical)</h3><div class="note">Drawing ki saaf photo dalein (seedhi, roshni me). AI batata hai ki ye kaunsi drawing hai, kaun sa room kitna bada hai, kya likha hai, aur kya jaanchna chahiye. AI kabhi galat bhi padh sakta hai: naap hamesha khud milayein.</div>' +
      '<div class="grid"><label>Drawing kis tarah ki hai<select data-nk="kind"><option value="">Apne-aap pehchane</option><option value="civil"' + (S.kind === 'civil' ? ' selected' : '') + '>Civil (ghar / structure)</option><option value="mech"' + (S.kind === 'mech' ? ' selected' : '') + '>Mechanical (part / fabrication / piping)</option></select></label><label>Drawing ki photo<input type="file" accept="image/*" data-nk="file"></label><label>Koi khaas sawal (zaruri nahi)<input data-nk="q" maxlength="300" placeholder="jaise: kul area kitna hai? column kahan hain?"></label></div><div id="nkPrev"></div><div class="row"><button class="btn" data-nb="read">Drawing padhkar samjhayein</button></div><div class="msg" id="nkRMsg" role="alert"></div><div id="nkRead"></div></div>';
    function mfields() {
      var F = { plate: [['L', 'Lambai (mm)'], ['W', 'Chaudai (mm)'], ['t', 'Motai (mm)'], ['d', 'Hole ka dia (mm, 0 = koi nahi)'], ['nx', 'Holes lambai me'], ['ny', 'Holes chaudai me'], ['e', 'Hole kinare se (mm)']], shaft: [['d1', 'Hissa 1 dia'], ['l1', 'Hissa 1 lambai'], ['d2', 'Hissa 2 dia'], ['l2', 'Hissa 2 lambai'], ['d3', 'Hissa 3 dia'], ['l3', 'Hissa 3 lambai'], ['d4', 'Hissa 4 dia'], ['l4', 'Hissa 4 lambai']], flange: [['od', 'Bahari dia OD (mm)'], ['id', 'Andar dia ID (mm)'], ['ft', 'Flange motai (mm)'], ['pcd', 'Bolt circle PCD (mm)'], ['nb', 'Bolt ginti'], ['bd', 'Bolt hole dia (mm)']], frame: [['L', 'Lambai (mm)'], ['W', 'Chaudai (mm)'], ['H', 'Unchai (mm)'], ['s', 'Square tube size (mm)'], ['tt', 'Tube ki motai (mm)'], ['low', 'Neeche ki rail (1 = haan, 0 = nahi)'], ['top', 'Upar sheet motai (mm, 0 = nahi)']] };
      return F[S.m.tpl].map(function (f) { return '<label>' + f[1] + '<input data-nm="' + f[0] + '" type="number" min="0" step="any" inputmode="decimal" value="' + esc(S.m.v[f[0]]) + '"></label>'; }).join('');
    }
    function mpaint() { var o = el.querySelector('#nkMOut'); if (!o) return; var R = S.m.R; o.innerHTML = R ? '<div class="nkdraw" id="nkMSvg">' + R.svg + '</div><div class="row noprint"><button class="btn sec" data-nb="mdsvg">SVG download</button><button class="btn sec" data-nb="mdpng">PNG download</button><button class="btn sec" data-nb="print">Print</button></div><div class="card scroll">' + R.html + '</div><div class="note">Vajan sirf steel ka hai (7850 kg/m3), welding / kharch / machining alag. Naap production se pehle engineer se jaanch lein.</div>' : ''; }
    paint(); mpaint();
    function msg(t) { var m = el.querySelector('#nkMsg'); if (m) m.textContent = t || ''; }
    function paint() {
      var out = el.querySelector('#nkOut'); if (!out) return;
      if (!S.P) { out.innerHTML = ''; return; }
      var P = S.P, op = P.options[S.sel] || P.options[0]; P.opt = op;
      out.innerHTML = '<div class="row">' + P.options.map(function (o, i) { return '<button class="btn ' + (i === S.sel ? '' : 'sec') + ' sm" data-nb="opt" data-i="' + i + '">' + esc(o.name) + '</button>'; }).join('') + '</div>' + (P.warn.length ? '<div class="note warn">' + P.warn.map(esc).join('<br>') + '</div>' : '') +
        '<div class="nkdraw" id="nkSvg">' + svg(P) + '</div><div class="row noprint"><button class="btn sec" data-nb="dsvg">SVG download</button><button class="btn sec" data-nb="dpng">PNG download</button><button class="btn sec" data-nb="print">Print</button></div><div class="card scroll">' + table(P) + '</div>' + (op.rooms.some(function (r) { return r.noWin; }) ? '<div class="note warn">Laal "khidki nahi" wale room ko hawa / roshni ke liye dusra option dekhein ya naap badlein.</div>' : '') +
        '<div class="note">Neeli patti = khidki, bhoori chaap = darwaza. Side me setback na ho to side ki khidki nahi lagayi gayi. Beam / column / neev ka design isme nahi hai, wo structural engineer se karwayein.</div>';
    }
    function dl(name, href) { var a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
    function pngOf(cb, sel) {
      var s = el.querySelector(sel || '#nkSvg svg').outerHTML, img = new Image();
      img.onload = function () { var c = document.createElement('canvas'), w = 1600, h = Math.round(1600 * img.height / img.width) || 1200; c.width = w; c.height = h; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); cb(c.toDataURL('image/png')); };
      img.onerror = function () { msg('PNG nahi ban paya, SVG download karein.'); };
      var vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s); img.width = Math.round(+vb[1]); img.height = Math.round(+vb[2]);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('width="100%"', 'width="' + vb[1] + '" height="' + vb[2] + '"'));
    }
    el.oninput = function (e) { var mk = e.target.getAttribute && e.target.getAttribute('data-nm'); if (mk && mk !== 'tpl') { S.m.v[mk] = e.target.value; return; } var k = e.target.getAttribute && e.target.getAttribute('data-nk'); if (k && k !== 'file' && k !== 'q') S.f[k] = e.target.value; if (k === 'q') S.q = e.target.value; };
    el.onchange = function (e) {
      if (e.target.getAttribute && e.target.getAttribute('data-nm') === 'tpl') { S.m.tpl = e.target.value; S.m.R = null; mount(el, host); return; }
      var k = e.target.getAttribute && e.target.getAttribute('data-nk'); if (k && k !== 'file' && k !== 'q' && k !== 'kind') S.f[k] = e.target.value;
      if (k === 'kind') S.kind = e.target.value;
      if (k === 'file' && e.target.files && e.target.files[0]) {
        var fr = new FileReader(); fr.onload = function () {
          var im = new Image(); im.onload = function () { var m = 1500, sc = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); S.img = c.toDataURL('image/jpeg', 0.78); for (var qq = 0.65; S.img.length > 2400000 && qq > 0.25; qq -= 0.15) S.img = c.toDataURL('image/jpeg', qq); var pv = el.querySelector('#nkPrev'); if (pv) pv.innerHTML = '<img class="nkprev" src="' + S.img + '" alt="Drawing ki photo">'; };
          im.onerror = function () { var r = el.querySelector('#nkRMsg'); if (r) r.textContent = 'Ye photo khul nahi payi. JPG / PNG photo dalein.'; }; im.src = fr.result;
        }; fr.readAsDataURL(e.target.files[0]);
      }
    };
    el.onclick = async function (e) {
      var b = e.target.closest && e.target.closest('[data-nb]'); if (!b) return; var w = b.getAttribute('data-nb');
      if (w === 'make') {
        var f = S.f, P = plan({ W: +f.W, L: +f.L, road: f.road, bed: +f.bed, bath: +f.bath, kitchen: +f.kitchen, dining: +f.dining, front: f.front, pooja: +f.pooja, store: +f.store, passage: f.passage, setF: +f.setF, setB: +f.setB, setS: +f.setS, seed: 7 });
        if (!P.ok) { S.P = null; paint(); msg(P.error); return; } msg(''); S.P = P; S.sel = 0; paint();
      } else if (w === 'opt') { S.sel = +b.getAttribute('data-i'); paint(); }
      else if (w === 'dsvg') { var sv = el.querySelector('#nkSvg svg').outerHTML.replace('width="100%"', 'width="1400"'); dl('naksha-' + f1(S.P.W) + 'x' + f1(S.P.L) + '.svg', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv)); }
      else if (w === 'dpng') pngOf(function (u) { dl('naksha-' + f1(S.P.W) + 'x' + f1(S.P.L) + '.png', u); });
      else if (w === 'mmake') { var mr = mech(S.m.tpl, S.m.v), mm2 = el.querySelector('#nkMMsg'); if (!mr.ok) { S.m.R = null; mpaint(); mm2.textContent = mr.error; return; } mm2.textContent = ''; S.m.R = mr; mpaint(); }
      else if (w === 'mdsvg') dl('mech-' + S.m.tpl + '.svg', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(el.querySelector('#nkMSvg svg').outerHTML.replace('width="100%"', 'width="1400"')));
      else if (w === 'mdpng') pngOf(function (u) { dl('mech-' + S.m.tpl + '.png', u); }, '#nkMSvg svg');
      else if (w === 'print') window.print();
      else if (w === 'read') {
        var rm = el.querySelector('#nkRMsg'), ro = el.querySelector('#nkRead');
        if (!S.img) { rm.textContent = 'Pehle drawing ki photo chuniye.'; return; }
        b.disabled = true; rm.textContent = 'AI drawing padh raha hai (kuch second lagenge)...'; ro.innerHTML = '';
        try { var r = await host.read({ image: S.img, q: S.q || '', kind: S.kind || '' }); rm.textContent = ''; ro.innerHTML = '<div class="card nkread">' + esc(r.text).replace(/\n/g, '<br>') + '</div><div class="note warn">AI ka padha hua andaza hai. Naap aur kharch ka hisaab karne se pehle original drawing se milayein.</div>'; }
        catch (x) { rm.textContent = x && x.message ? x.message : 'Drawing padhi nahi ja saki'; }
        b.disabled = false;
      }
    };
  }
  var api = { DBG: DBG, mech: mech, plan: plan, svg: svg, table: table, mount: mount };
  root.A2ZNaksha = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
