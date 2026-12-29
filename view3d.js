'use strict';
/* 3D VIEW: naksha / drawing ke naap se "taiyar hone ke baad kaisa dikhega" (civil aur mechanical).
 * Ye asli photo nahi, naap se bana saaf 3D model hai (canvas par apna chhota 3D engine, bahar se koi library nahi).
 * Plan ke nishan: x = daayein, z = andar (plan ka y, road se door), y = upar. Sab naap feet me; mechanical me mm. */
(function (root) {
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function nrm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function hex(h) { h = String(h).replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- camera ---------- */
  function camera(pos, target, f, W, H) {
    var fw = nrm(sub(target, pos)), r = nrm(cross([0, 1, 0], fw)), u = cross(fw, r);
    return { pos: pos, fw: fw, r: r, u: u, f: f, cx: W / 2, cy: H / 2 };
  }
  function toCam(c, p) { var d = sub(p, c.pos); return [dot(d, c.r), dot(d, c.u), dot(d, c.fw)]; }
  function project(c, p) { var q = toCam(c, p); return q[2] <= 0.0001 ? null : [c.cx + c.f * q[0] / q[2], c.cy - c.f * q[1] / q[2], q[2]]; }
  function orbit(target, dist, yawDeg, pitchDeg) {
    var y = yawDeg * Math.PI / 180, p = pitchDeg * Math.PI / 180;
    return [target[0] + dist * Math.sin(y) * Math.cos(p), target[1] + dist * Math.sin(p), target[2] - dist * Math.cos(y) * Math.cos(p)];
  }
  function clipNear(qs, near) {
    var out = [], n = qs.length, i;
    for (i = 0; i < n; i++) { var a = qs[i], b = qs[(i + 1) % n], ai = a[2] >= near, bi = b[2] >= near; if (ai) out.push(a); if (ai !== bi) { var t = (near - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]); } }
    return out;
  }

  /* ---------- scene ---------- */
  function Scene() { this.items = []; }
  /* pts: [[x,y,z]..]; o: n (bahar ki taraf normal, culling ke liye), layer, glow, stroke, lit */
  Scene.prototype.poly = function (pts, col, o) {
    o = o || {}; var it = { pts: pts, col: typeof col === 'string' ? hex(col) : col, n: o.n || null, layer: o.layer == null ? 1 : o.layer, glow: !!o.glow, stroke: o.stroke === undefined ? 1 : o.stroke, kids: [], k: o.k || 0 };
    this.items.push(it); return it;
  };
  Scene.prototype.kid = function (parent, pts, col, o) { o = o || {}; parent.kids.push({ pts: pts, col: typeof col === 'string' ? hex(col) : col, glow: !!o.glow, stroke: o.stroke === undefined ? 0.8 : o.stroke, lit: o.lit !== false }); };
  /* seedha dabba (axis-aligned): 5 ya 6 face, har ek ki apni bahar ki normal */
  Scene.prototype.box = function (x0, y0, z0, x1, y1, z1, col, o) {
    o = o || {}; var s = this, L = o.layer == null ? 1 : o.layer, mk = function (p, n, c) { return s.poly(p, c || col, { n: n, layer: L, stroke: o.stroke, glow: o.glow, k: o.k }); };
    var top = o.top || col;
    mk([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], top);
    mk([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]);
    mk([[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], [0, 0, 1]);
    mk([[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], [-1, 0, 0]);
    mk([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]);
    if (!o.noBottom) mk([[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], [0, -1, 0]);
  };
  /* khada gol (y axis) - sides + top; r2 ho to cone / patla upar */
  Scene.prototype.cylY = function (cx, cz, r, y0, y1, col, o) {
    o = o || {}; var n = o.n || 14, r2 = o.r2 == null ? r : o.r2, i, a0, a1, m, L = o.layer == null ? 1 : o.layer;
    for (i = 0; i < n; i++) {
      a0 = i / n * 2 * Math.PI; a1 = (i + 1) / n * 2 * Math.PI; m = (a0 + a1) / 2;
      this.poly([[cx + r * Math.cos(a0), y0, cz + r * Math.sin(a0)], [cx + r * Math.cos(a1), y0, cz + r * Math.sin(a1)], [cx + r2 * Math.cos(a1), y1, cz + r2 * Math.sin(a1)], [cx + r2 * Math.cos(a0), y1, cz + r2 * Math.sin(a0)]], col, { n: [Math.cos(m), 0.15, Math.sin(m)], layer: L, stroke: o.stroke == null ? 0 : o.stroke });
    }
    if (!o.noTop && r2 > 0.01) { var tp = []; for (i = 0; i < n; i++) tp.push([cx + r2 * Math.cos(i / n * 2 * Math.PI), y1, cz + r2 * Math.sin(i / n * 2 * Math.PI)]); this.poly(tp, o.top || col, { n: [0, 1, 0], layer: L, stroke: o.stroke == null ? 0 : o.stroke }); }
  };
  /* aada gol (x axis) - shaft ke liye */
  Scene.prototype.cylX = function (x0, x1, cy, cz, r, col, o) {
    o = o || {}; var n = o.n || 28, i, a0, a1, m;
    for (i = 0; i < n; i++) {
      a0 = i / n * 2 * Math.PI; a1 = (i + 1) / n * 2 * Math.PI; m = (a0 + a1) / 2;
      this.poly([[x0, cy + r * Math.cos(a0), cz + r * Math.sin(a0)], [x1, cy + r * Math.cos(a0), cz + r * Math.sin(a0)], [x1, cy + r * Math.cos(a1), cz + r * Math.sin(a1)], [x0, cy + r * Math.cos(a1), cz + r * Math.sin(a1)]], col, { n: [0, Math.cos(m), Math.sin(m)], stroke: 0.4 });
    }
    var e0 = [], e1 = []; for (i = 0; i < n; i++) { var a = i / n * 2 * Math.PI; e0.push([x0, cy + r * Math.cos(a), cz + r * Math.sin(a)]); e1.push([x1, cy + r * Math.cos(a), cz + r * Math.sin(a)]); }
    this.poly(e0, col, { n: [-1, 0, 0] }); this.poly(e1.slice().reverse(), col, { n: [1, 0, 0] });
  };

  /* ---------- render ---------- */
  function light(n, L, amb, dif) { var d = n ? Math.max(0, dot(nrm(n), L)) : 0.5; return amb + dif * d; }
  function render(canvas, sc, cam, opt) {
    opt = opt || {}; var W = canvas.width, H = canvas.height, g = canvas.getContext('2d'), L = nrm(opt.light || [-0.45, 0.8, -0.4]), amb = opt.amb == null ? 0.55 : opt.amb, dif = opt.dif == null ? 0.5 : opt.dif, tint = opt.tint || [1, 1, 1], near = 0.3 * (opt.scale || 1);
    var bg = g.createLinearGradient(0, 0, 0, H); (opt.sky || ['#9fcdf0', '#e8f3fb']).forEach(function (c, i, a) { bg.addColorStop(a.length === 1 ? 0 : i / (a.length - 1), c); }); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var vis = [], eye = cam.pos;
    sc.items.forEach(function (it) {
      var cx = 0, cy = 0, cz = 0, k, n = it.pts.length; for (k = 0; k < n; k++) { cx += it.pts[k][0]; cy += it.pts[k][1]; cz += it.pts[k][2]; } cx /= n; cy /= n; cz /= n;
      if (it.n && dot(it.n, sub(eye, [cx, cy, cz])) <= 0) return;      // peeche ki taraf: nahi dikhegi
      var q = toCam(cam, [cx, cy, cz]); it.d = q[2]; vis.push(it);
    });
    vis.sort(function (a, b) { return a.layer - b.layer || b.d - a.d; });
    function paint(pts, col, o2, nrmv, lit) {
      var qs = pts.map(function (p) { return toCam(cam, p); }); qs = clipNear(qs, near); if (qs.length < 3) return;
      var ps = qs.map(function (q) { return [cam.cx + cam.f * q[0] / q[2], cam.cy - cam.f * q[1] / q[2]]; }), k2, c = col;
      if (!o2.glow && lit !== false) { var I = light(nrmv, L, amb, dif); c = [clamp(col[0] * I * tint[0], 0, 255), clamp(col[1] * I * tint[1], 0, 255), clamp(col[2] * I * tint[2], 0, 255)]; }
      g.beginPath(); g.moveTo(ps[0][0], ps[0][1]); for (k2 = 1; k2 < ps.length; k2++) g.lineTo(ps[k2][0], ps[k2][1]); g.closePath();
      g.fillStyle = 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; g.fill();
      if (o2.stroke) { g.strokeStyle = 'rgba(0,0,0,' + (0.28 * Math.min(1, o2.stroke)).toFixed(2) + ')'; g.lineWidth = o2.stroke > 1 ? 1.2 : 0.8; g.stroke(); }
      else { g.strokeStyle = g.fillStyle; g.lineWidth = 0.6; g.stroke(); }   // chhoti darar na dikhe
    }
    vis.forEach(function (it) { paint(it.pts, it.col, it, it.n, true); it.kids.forEach(function (kd) { paint(kd.pts, kd.col, kd, it.n, kd.lit); }); });
    if (opt.after) opt.after(g, W, H);
    return vis.length;
  }

  /* ---------- civil: ghar ----------  */
  var WALLS = { cream: '#f1e6cf', white: '#f4f4f1', yellow: '#f2dc8f', grey: '#c9ccd0', terra: '#d99a73', green: '#bfd8b0', blue: '#b9d3ea' };
  var TRIM = { brown: '#6b4a2f', white: '#fafafa', grey: '#6f7378', red: '#9b3d2f', blue: '#2f5d86' };
  var TIMES = {
    day: { sky: ['#8ec5f0', '#e6f2fb'], light: [-0.45, 0.8, -0.4], amb: 0.58, dif: 0.5, tint: [1, 1, 1], glass: '#7fb4d8', glow: false },
    eve: { sky: ['#f6a45a', '#ffe0a8'], light: [-0.9, 0.35, -0.2], amb: 0.5, dif: 0.55, tint: [1.08, 0.92, 0.8], glass: '#e6b27c', glow: false },
    night: { sky: ['#0d1a33', '#2c3f66'], light: [-0.2, 0.6, -0.5], amb: 0.3, dif: 0.22, tint: [0.75, 0.82, 1.05], glass: '#ffd27a', glow: true }
  };
  function near(a, b) { return Math.abs(a - b) < 0.06; }
  /* is rectangle ke aaspaas darwaze / khidki jo room ki deewar par hain (andar ke view ke liye) */
  function onEdge(o, r) {
    var side = -1, a0 = 0, a1 = 0;
    if (o.o === 'h') { if (near(o.y, r.y) && o.x >= r.x - 0.06 && o.x + o.len <= r.x + r.w + 0.06) { side = 0; a0 = o.x - r.x; a1 = a0 + o.len; } else if (near(o.y, r.y + r.h) && o.x >= r.x - 0.06 && o.x + o.len <= r.x + r.w + 0.06) { side = 1; a0 = r.x + r.w - (o.x + o.len); a1 = a0 + o.len; } }
    else { if (near(o.x, r.x) && o.y >= r.y - 0.06 && o.y + o.len <= r.y + r.h + 0.06) { side = 2; a0 = r.y + r.h - (o.y + o.len); a1 = a0 + o.len; } else if (near(o.x, r.x + r.w) && o.y >= r.y - 0.06 && o.y + o.len <= r.y + r.h + 0.06) { side = 3; a0 = o.y - r.y; a1 = a0 + o.len; } }
    return side < 0 ? null : { side: side, a0: a0, a1: a1 };
  }

  function buildCivil(P, op, o) {
    o = o || {}; var sc = new Scene(), T = TIMES[o.time] || TIMES.day, wallC = WALLS[o.wall] || WALLS.cream, trimC = TRIM[o.trim] || TRIM.brown;
    var pl = P.plot, ux = pl.ux, uy = pl.uy, uw = pl.uw, uh = pl.uh, fl = clamp(Math.round(+o.floors || 1), 1, 3), H = +o.ht > 0 ? +o.ht : 10, PL = 1.5, SL = 0.5, TOT = fl * H + (fl - 1) * SL, TOP = PL + TOT, x1 = ux + uw, z1 = uy + uh;
    var W = P.W, Ln = P.L, big = Math.max(W, Ln) * 3 + 80;
    /* zameen, sadak, plot */
    sc.poly([[-big, 0, -big], [big, 0, -big], [big, 0, big], [-big, 0, big]], o.garden === false ? '#b6ae98' : '#86a863', { n: [0, 1, 0], layer: 0, stroke: 0 });
    sc.poly([[-big, 0.02, -26], [big, 0.02, -26], [big, 0.02, -2], [-big, 0.02, -2]], '#4b4b4e', { n: [0, 1, 0], layer: 0, stroke: 0 });
    sc.poly([[-big, 0.03, -14.4], [big, 0.03, -14.4], [big, 0.03, -13.6], [-big, 0.03, -13.6]], '#d8d8d0', { n: [0, 1, 0], layer: 0, stroke: 0 });
    sc.poly([[-big, 0.02, -2], [big, 0.02, -2], [big, 0.02, 0], [-big, 0.02, 0]], '#9c9a92', { n: [0, 1, 0], layer: 0, stroke: 0 });
    sc.poly([[0, 0.04, 0], [W, 0.04, 0], [W, 0.04, Ln], [0, 0.04, Ln]], o.garden === false ? '#c9c2ae' : '#9dbd78', { n: [0, 1, 0], layer: 0, stroke: 0 });
    /* ghar ka plinth aur deewarein */
    sc.box(ux, 0, uy, x1, PL, z1, '#8d8a85', { noBottom: true, top: '#8d8a85' });
    var main = op.doors.filter(function (d) { return d.main; })[0], doorX = main ? main.x + main.len / 2 : ux + uw / 2;
    function wallGroup(side) {
      var p, n, nm;
      if (side === 'F') { p = [[ux, PL, uy], [x1, PL, uy], [x1, TOP, uy], [ux, TOP, uy]]; n = [0, 0, -1]; }
      else if (side === 'B') { p = [[x1, PL, z1], [ux, PL, z1], [ux, TOP, z1], [x1, TOP, z1]]; n = [0, 0, 1]; }
      else if (side === 'L') { p = [[ux, PL, z1], [ux, PL, uy], [ux, TOP, uy], [ux, TOP, z1]]; n = [-1, 0, 0]; }
      else { p = [[x1, PL, uy], [x1, PL, z1], [x1, TOP, z1], [x1, TOP, uy]]; n = [1, 0, 0]; }
      return sc.poly(p, wallC, { n: n, stroke: 0.6 });
    }
    var WG = { F: wallGroup('F'), B: wallGroup('B'), L: wallGroup('L'), R: wallGroup('R') };
    /* wall par kisi hisse ka rectangle (a: wall ke saath ki doori, y: upar) - bahar ki taraf thoda aage */
    function rect(side, a0, a1, y0, y1, off) {
      if (side === 'F') return [[ux + a0, y0, uy - off], [ux + a1, y0, uy - off], [ux + a1, y1, uy - off], [ux + a0, y1, uy - off]];
      if (side === 'B') return [[ux + a0, y0, z1 + off], [ux + a1, y0, z1 + off], [ux + a1, y1, z1 + off], [ux + a0, y1, z1 + off]];
      if (side === 'L') return [[ux - off, y0, uy + a0], [ux - off, y0, uy + a1], [ux - off, y1, uy + a1], [ux - off, y1, uy + a0]];
      return [[x1 + off, y0, uy + a0], [x1 + off, y0, uy + a1], [x1 + off, y1, uy + a1], [x1 + off, y1, uy + a0]];
    }
    function sideOf(w) {
      if (w.o === 'h') return near(w.y, uy) ? 'F' : near(w.y, z1) ? 'B' : null;
      return near(w.x, ux) ? 'L' : near(w.x, x1) ? 'R' : null;
    }
    function aOf(w, side) { return (side === 'F' || side === 'B') ? w.x - ux : w.y - uy; }
    /* manzil ki patti (slab band) */
    for (var f = 1; f < fl; f++) { var yb = PL + f * (H + SL) - SL; sc.box(ux - 0.3, yb, uy - 0.3, x1 + 0.3, yb + 0.35, z1 + 0.3, trimC, { noBottom: true }); }
    /* khidkiyan (har manzil par) */
    var glassCol = T.glass;
    op.wins.forEach(function (w) {
      var side = sideOf(w); if (!side) return; var a0 = aOf(w, side), a1 = a0 + w.len;
      for (var k = 0; k < fl; k++) {
        var yb = PL + k * (H + SL) + 3, yt = yb + 4, g = WG[side];
        sc.kid(g, rect(side, a0 - 0.2, a1 + 0.2, yb - 0.2, yt + 0.2, 0.04), '#f5f5f2', { stroke: 1.2 });
        sc.kid(g, rect(side, a0, a1, yb, yt, 0.07), glassCol, { glow: T.glow, stroke: 1 });
        sc.kid(g, rect(side, (a0 + a1) / 2 - 0.05, (a0 + a1) / 2 + 0.05, yb, yt, 0.08), '#e8e8e4', { stroke: 0.5 });
        sc.kid(g, rect(side, a0, a1, (yb + yt) / 2 - 0.04, (yb + yt) / 2 + 0.04, 0.08), '#e8e8e4', { stroke: 0.5 });
        var cx0 = side === 'F' ? [ux + a0 - 0.3, uy - 1.2, ux + a1 + 0.3, uy] : null;       // chhajja (khidki ke upar chhota chhajja)
        if (side === 'F') sc.box(ux + a0 - 0.3, yt + 0.25, uy - 1.2, ux + a1 + 0.3, yt + 0.5, uy, trimC, { noBottom: false });
        else if (side === 'B') sc.box(ux + a0 - 0.3, yt + 0.25, z1, ux + a1 + 0.3, yt + 0.5, z1 + 1.2, trimC);
        else if (side === 'L') sc.box(ux - 1.2, yt + 0.25, uy + a0 - 0.3, ux, yt + 0.5, uy + a1 + 0.3, trimC);
        else sc.box(x1, yt + 0.25, uy + a0 - 0.3, x1 + 1.2, yt + 0.5, uy + a1 + 0.3, trimC);
        void cx0;
      }
    });
    /* main darwaza */
    var dd = main || { x: ux + uw / 2 - 1.75, len: 3.5 }, da = dd.x - ux, db = da + dd.len;
    sc.kid(WG.F, rect('F', da - 0.25, db + 0.25, PL, PL + 7.3, 0.04), trimC, { stroke: 1.2 });
    sc.kid(WG.F, rect('F', da, db, PL, PL + 7, 0.07), '#6b3f1d', { stroke: 1 });
    sc.kid(WG.F, rect('F', da + dd.len / 2 - 0.04, da + dd.len / 2 + 0.04, PL, PL + 7, 0.08), '#4a2a12', { stroke: 0.5 });
    sc.kid(WG.F, rect('F', db - 0.5, db - 0.35, PL + 3, PL + 3.4, 0.09), '#e8c25c', { stroke: 0.5 });
    /* seedhiyan */
    var stepZ = uy - (P.fd || 0);
    sc.box(ux + da - 0.8, 0, stepZ - 1.4, ux + db + 0.8, 0.75, stepZ, '#a8a49c', { noBottom: true }); sc.box(ux + da - 0.5, 0, stepZ - 0.7, ux + db + 0.5, 1.1, stepZ, '#b8b4ac', { noBottom: true });
    /* chhat aur parapet */
    sc.poly([[ux, TOP, uy], [x1, TOP, uy], [x1, TOP, z1], [ux, TOP, z1]], '#a7a6a0', { n: [0, 1, 0], stroke: 0.3 });
    var PH = 3, PT = 0.45;
    sc.box(ux - 0.2, TOP, uy - 0.2, x1 + 0.2, TOP + PH, uy - 0.2 + PT, wallC, { top: trimC }); sc.box(ux - 0.2, TOP, z1 - PT + 0.2, x1 + 0.2, TOP + PH, z1 + 0.2, wallC, { top: trimC });
    sc.box(ux - 0.2, TOP, uy - 0.2 + PT, ux - 0.2 + PT, TOP + PH, z1 - PT + 0.2, wallC, { top: trimC }); sc.box(x1 + 0.2 - PT, TOP, uy - 0.2 + PT, x1 + 0.2, TOP + PH, z1 - PT + 0.2, wallC, { top: trimC });
    sc.cylY(x1 - 3, z1 - 3, 1.5, TOP, TOP + 3.6, '#262c34', { n: 16 }); sc.cylY(x1 - 3, z1 - 3, 1.55, TOP + 3.6, TOP + 3.8, '#3a424d', { n: 16 });
    /* saamne verandah / parking */
    var fd = P.fd || 0;
    if (fd > 0) {
      sc.box(ux, 0, uy - fd, x1, 0.4, uy, '#b9b5ac', { noBottom: true });
      var vy = PL + 9;
      sc.box(ux - 0.3, vy, uy - fd - 0.3, x1 + 0.3, vy + 0.5, uy, wallC, { top: '#a7a6a0' });
      [[ux + 0.2, uy - fd + 0.4], [x1 - 0.8, uy - fd + 0.4]].forEach(function (c) { sc.box(c[0], 0.4, c[1], c[0] + 0.7, vy, c[1] + 0.7, trimC); });
      if (P.front === 'ver' && uw > 14) sc.box(ux + uw / 2 - 0.35, 0.4, uy - fd + 0.4, ux + uw / 2 + 0.35, vy, uy - fd + 1.1, trimC);
      if (P.front === 'park') {
        var cxr = ux + uw * 0.3, czr = uy - fd / 2;                                                  // gaadi (saamne mukh karke, lambai x ke saath)
        sc.box(cxr - 7, 0.6, czr - 2.9, cxr + 7, 2.6, czr + 2.9, '#b23b3b'); sc.box(cxr - 3.6, 2.6, czr - 2.5, cxr + 3.2, 4.2, czr + 2.5, '#9fb4c4');
        [[-4.6, -2.9], [4.6, -2.9], [-4.6, 2.5], [4.6, 2.5]].forEach(function (w) { sc.box(cxr + w[0] - 0.9, 0, czr + w[1], cxr + w[0] + 0.9, 1.8, czr + w[1] + 0.4, '#1d1d1d'); });
      }
    }
    /* boundary wall aur gate */
    var sF = P.setF || 0, gapL = ux, gapR = W - x1, gapB = Ln - z1, BH = 5, BT = 0.75, bcol = '#cfc3a8';
    if (o.boundary !== false) {
      var gw = Math.min(10, Math.max(8, W * 0.3)), gx0 = clamp(doorX - gw / 2, 1.5, W - gw - 1.5);
      if (sF >= 2) {
        for (var s0 = 0; s0 < gx0; s0 += 6) sc.box(s0, 0, 0, Math.min(s0 + 6, gx0), BH, BT, bcol, { top: '#8d8a85', noBottom: true });
        for (var s1 = gx0 + gw; s1 < W; s1 += 6) sc.box(s1, 0, 0, Math.min(s1 + 6, W), BH, BT, bcol, { top: '#8d8a85', noBottom: true });
        sc.box(gx0 - 0.9, 0, -0.1, gx0 + 0.1, 6.6, 0.9, '#a89b80', { top: '#6f6a5e', noBottom: true }); sc.box(gx0 + gw - 0.1, 0, -0.1, gx0 + gw + 0.9, 6.6, 0.9, '#a89b80', { top: '#6f6a5e', noBottom: true });
        var gate = sc.poly([[gx0 + gw, 0.2, 0.2], [gx0, 0.2, 0.2], [gx0, 5.6, 0.2], [gx0 + gw, 5.6, 0.2]], '#2a2f36', { n: [0, 0, -1], stroke: 0.6 });
        for (var b = 1; b < 14; b++) { var bx = gx0 + gw * b / 14; sc.kid(gate, [[bx - 0.06, 0.4, 0.15], [bx + 0.06, 0.4, 0.15], [bx + 0.06, 5.4, 0.15], [bx - 0.06, 5.4, 0.15]], '#9aa3ad', { stroke: 0 }); }
        sc.poly([[gx0 + gw / 2 - 0.5, 0.05, -1.2], [gx0 + gw / 2 + 0.5, 0.05, -1.2], [gx0 + gw / 2 + 0.5, 0.05, 0.1], [gx0 + gw / 2 - 0.5, 0.05, 0.1]], '#1b1b1b', { layer: 0, stroke: 0 });
        sc.poly([[Math.min(gx0 + gw / 2, doorX) - 1.2, 0.06, 0], [Math.max(gx0 + gw / 2, doorX) + 1.2, 0.06, 0], [doorX + 1.2, 0.06, stepZ], [doorX - 1.2, 0.06, stepZ]], '#c9c4b8', { n: [0, 1, 0], layer: 0, stroke: 0 });   // gate se darwaze tak raasta
      }
      if (gapL >= 1.5) for (var s2 = 0; s2 < Ln; s2 += 6) sc.box(0, 0, s2, BT, BH, Math.min(s2 + 6, Ln), bcol, { top: '#8d8a85', noBottom: true });
      if (gapR >= 1.5) for (var s3 = 0; s3 < Ln; s3 += 6) sc.box(W - BT, 0, s3, W, BH, Math.min(s3 + 6, Ln), bcol, { top: '#8d8a85', noBottom: true });
      if (gapB >= 1.5) for (var s4 = 0; s4 < W; s4 += 6) sc.box(s4, 0, Ln - BT, Math.min(s4 + 6, W), BH, Ln, bcol, { top: '#8d8a85', noBottom: true });
    }
    /* paudhe */
    if (o.garden !== false) {
      var spots = [];
      if (sF >= 5) { spots.push([ux * 0.5 + 1.5, sF * 0.5]); spots.push([W - 1.5 - Math.min(gapR, 4) * 0.5, sF * 0.5]); }
      if (gapL >= 4) spots.push([gapL / 2, uy + uh * 0.6]);
      if (gapR >= 4) spots.push([W - gapR / 2, uy + uh * 0.35]);
      if (gapB >= 5) spots.push([W * 0.3, Ln - gapB / 2]);
      spots.slice(0, 5).forEach(function (t) { sc.cylY(t[0], t[1], 0.3, 0, 4.2, '#5a3d24', { n: 6, noTop: true }); sc.cylY(t[0], t[1], 2.6, 3.2, 6.4, '#3e7d32', { n: 10, r2: 1.4 }); sc.cylY(t[0], t[1], 2.0, 5.4, 8.2, '#4a9140', { n: 10, r2: 0.2 }); });
    }
    var cx = ux + uw / 2, cz = uy + uh / 2, R = Math.max(uw, uh * 0.9, TOT * 1.7) * 0.78 + 8;
    return { sc: sc, T: T, target: [cx, PL + TOT * 0.42, cz], R: R, top: TOP, W: W, L: Ln, ux: ux, uy: uy, uw: uw, uh: uh };
  }
  var VIEWS = { front: [0, 9], right: [90, 9], back: [180, 9], left: [270, 9], top: [0, 82], corner: [32, 24] };
  function drawCivil(canvas, M, view, o) {
    o = o || {}; var W = canvas.width, H = canvas.height, v = VIEWS[view] || VIEWS.corner, yaw = o.yaw != null ? o.yaw : v[0], pitch = o.pitch != null ? o.pitch : v[1], T = M.T;
    var wide = (view === 'front' || view === 'back') ? M.uw : (view === 'left' || view === 'right') ? M.uh : Math.max(M.uw, M.uh), R = (view === 'top' ? Math.max(M.uw, M.uh) * 0.85 : Math.max(wide * 0.78, M.top * 1.5)) + 6;
    var f = W * 1.05, dist = R * (o.zoom ? 2.4 / o.zoom : 2.4); if (view === 'top') dist = (Math.max(M.uh * f / H, M.uw * f / W) * 1.55 + M.top) / (o.zoom || 1); var tg = view === 'top' ? [M.ux + M.uw / 2, 0, M.uy + M.uh / 2] : M.target, cam = camera(orbit(tg, dist, yaw, pitch), tg, f, W, H);
    return render(canvas, M.sc, cam, { sky: T.sky, light: T.light, amb: T.amb, dif: T.dif, tint: T.tint, after: function (g, w, h) { caption(g, w, h, o.caption || '3D View'); } });
  }
  function caption(g, w, h, txt) {
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, h - 30, w, 30); g.fillStyle = '#fff'; g.font = '13px Arial, sans-serif'; g.textBaseline = 'middle';
    g.fillText('A2Z Build Tech | ' + txt, 12, h - 15); g.textAlign = 'right'; g.fillText('Concept 3D (asli photo nahi)', w - 12, h - 15); g.textAlign = 'left';
  }

  /* ---------- civil: andar ka view ---------- */
  var FLOORC = { living: ['#e9e0cf', '#ddd2bd'], dining: ['#e9e0cf', '#ddd2bd'], bed: ['#c89b6a', '#bb8e5d'], kitchen: ['#cfd2d4', '#bfc3c6'], bath: ['#b9d4d6', '#a8c7ca'], pooja: ['#efe3d0', '#e4d6bd'], store: ['#cfcfcf', '#c2c2c2'], passage: ['#e3dccd', '#d8d0bd'] };
  var ROOMWALL = { living: '#f2e6cc', dining: '#f6e7c8', bed: '#d9e6f2', kitchen: '#f6e1d8', bath: '#e9f1f1', pooja: '#f5e8ff', store: '#ececec', passage: '#f4f1ea' };
  function buildInterior(P, op, roomId, o) {
    o = o || {}; var r = op.rooms.filter(function (x) { return x.id === roomId; })[0] || op.rooms[0]; if (!r) return null;
    var sc = new Scene(), T = TIMES[o.time] || TIMES.day, H = +o.ht > 0 ? +o.ht : 10, x0 = r.x, x1 = r.x + r.w, z0 = r.y, z1 = r.y + r.h, wc = ROOMWALL[r.kind] || '#f1ece0', fc = FLOORC[r.kind] || FLOORC.living, i, j;
    var kindIsWet = r.kind === 'bath' || r.kind === 'kitchen';
    /* floor tiles */
    var ts = r.kind === 'bath' ? 1 : 2;
    for (i = 0; x0 + i * ts < x1 - 0.001; i++) for (j = 0; z0 + j * ts < z1 - 0.001; j++) { var ax = x0 + i * ts, bx = Math.min(ax + ts, x1), az = z0 + j * ts, bz = Math.min(az + ts, z1); sc.poly([[ax, 0, az], [bx, 0, az], [bx, 0, bz], [ax, 0, bz]], fc[(i + j) % 2], { n: [0, 1, 0], layer: 0, stroke: 0.4 }); }
    sc.poly([[x0, H, z1], [x1, H, z1], [x1, H, z0], [x0, H, z0]], '#f8f8f5', { n: [0, -1, 0], layer: 0, stroke: 0 });
    /* deewarein */
    var walls = [
      { p: [[x0, 0, z0], [x1, 0, z0], [x1, H, z0], [x0, H, z0]], n: [0, 0, 1], len: r.w, pt: function (a, y) { return [x0 + a, y, z0]; }, off: function (a, y, d) { return [x0 + a, y, z0 + d]; } },
      { p: [[x1, 0, z1], [x0, 0, z1], [x0, H, z1], [x1, H, z1]], n: [0, 0, -1], len: r.w, pt: function (a, y) { return [x1 - a, y, z1]; }, off: function (a, y, d) { return [x1 - a, y, z1 - d]; } },
      { p: [[x0, 0, z1], [x0, 0, z0], [x0, H, z0], [x0, H, z1]], n: [1, 0, 0], len: r.h, pt: function (a, y) { return [x0, y, z1 - a]; }, off: function (a, y, d) { return [x0 + d, y, z1 - a]; } },
      { p: [[x1, 0, z0], [x1, 0, z1], [x1, H, z1], [x1, H, z0]], n: [-1, 0, 0], len: r.h, pt: function (a, y) { return [x1, y, z0 + a]; }, off: function (a, y, d) { return [x1 - d, y, z0 + a]; } }
    ], ops = [[], [], [], []];
    var all = op.doors.map(function (d) { return { d: d, t: 'door' }; }).concat(op.wins.map(function (w) { return { d: w, t: 'win' }; }));
    all.forEach(function (e) { var m = onEdge(e.d, r); if (m) ops[m.side].push({ t: e.t, a0: m.a0, a1: m.a1, main: !!e.d.main }); });
    walls.forEach(function (w, wi) {
      var poly = sc.poly(w.p, wc, { n: w.n, layer: 1, stroke: 0.5 });
      if (kindIsWet) { var dado = r.kind === 'bath' ? 7 : 3; sc.kid(poly, [w.pt(0, 0.02), w.pt(w.len, 0.02), w.pt(w.len, dado), w.pt(0, dado)].map(function (p, k) { return w.off(k === 0 || k === 3 ? 0 : w.len, k < 2 ? 0.02 : dado, 0.02); }), r.kind === 'bath' ? '#a9d0d8' : '#e8d9b8', { stroke: 0.6 }); }
      sc.kid(poly, [w.off(0, 0, 0.02), w.off(w.len, 0, 0.02), w.off(w.len, 0.4, 0.02), w.off(0, 0.4, 0.02)], '#6d5a46', { stroke: 0.3 });
      ops[wi].forEach(function (e) {
        if (e.t === 'door') {
          sc.kid(poly, [w.off(e.a0 - 0.2, 0, 0.03), w.off(e.a1 + 0.2, 0, 0.03), w.off(e.a1 + 0.2, 7.2, 0.03), w.off(e.a0 - 0.2, 7.2, 0.03)], '#5a3c24', { stroke: 1.2 });
          sc.kid(poly, [w.off(e.a0, 0, 0.05), w.off(e.a1, 0, 0.05), w.off(e.a1, 7, 0.05), w.off(e.a0, 7, 0.05)], r.kind === 'bath' ? '#d8dde2' : '#8a5a33', { stroke: 1 });
          sc.kid(poly, [w.off(e.a1 - 0.6, 3, 0.06), w.off(e.a1 - 0.35, 3, 0.06), w.off(e.a1 - 0.35, 3.3, 0.06), w.off(e.a1 - 0.6, 3.3, 0.06)], '#e8c25c', { stroke: 0.4 });
        } else {
          var yb = r.kind === 'bath' ? 5.2 : 3, yt = r.kind === 'bath' ? 7 : 7;
          sc.kid(poly, [w.off(e.a0 - 0.2, yb - 0.2, 0.03), w.off(e.a1 + 0.2, yb - 0.2, 0.03), w.off(e.a1 + 0.2, yt + 0.2, 0.03), w.off(e.a0 - 0.2, yt + 0.2, 0.03)], '#f5f5f2', { stroke: 1.2 });
          sc.kid(poly, [w.off(e.a0, yb, 0.05), w.off(e.a1, yb, 0.05), w.off(e.a1, yt, 0.05), w.off(e.a0, yt, 0.05)], T.glow ? '#1b2a44' : '#bfe0f5', { stroke: 1, glow: !T.glow });
          sc.kid(poly, [w.off((e.a0 + e.a1) / 2 - 0.05, yb, 0.06), w.off((e.a0 + e.a1) / 2 + 0.05, yb, 0.06), w.off((e.a0 + e.a1) / 2 + 0.05, yt, 0.06), w.off((e.a0 + e.a1) / 2 - 0.05, yt, 0.06)], '#e8e8e4', { stroke: 0.4 });
        }
      });
    });
    /* saman: har deewar ke hisaab se (a = deewar ke saath, d = deewar se andar, y = upar) */
    function free(wi) { var s = 0; ops[wi].forEach(function (e) { s += (e.t === 'door' ? 3 : 1) * (e.a1 - e.a0 + 1.5); }); return walls[wi].len - s; }
    var order = [0, 1, 2, 3].sort(function (a, b) { return free(b) - free(a); });
    function wbox(wi, a0, a1, d0, d1, y0, y1, col, oo) {
      var w = walls[wi], p = w.off(a0, y0, d0), q = w.off(a1, y1, d1); oo = oo || {}; oo.layer = 2; oo.noBottom = true;
      sc.box(Math.min(p[0], q[0]), y0, Math.min(p[2], q[2]), Math.max(p[0], q[0]), y1, Math.max(p[2], q[2]), col, oo);
    }
    function span(wi) { return walls[wi].len; }
    var k = r.kind, hw = order[0], L1 = span(hw);
    if (k === 'bed') {
      var bw = r.att || r.name.indexOf('Master') === 0 ? 6 : 5, c = L1 / 2; if (L1 < bw + 2) bw = Math.max(3.5, L1 - 2);
      wbox(hw, c - bw / 2, c + bw / 2, 0.05, 6.5, 0, 1.7, '#e8edf5', { top: '#7d9fc7' }); wbox(hw, c - bw / 2, c + bw / 2, 0.05, 0.4, 0, 3.4, '#7a5230');
      wbox(hw, c - bw / 2 + 0.3, c - 0.1, 0.6, 1.5, 1.7, 2.1, '#fbfbfb'); wbox(hw, c + 0.1, c + bw / 2 - 0.3, 0.6, 1.5, 1.7, 2.1, '#fbfbfb');
      if (c - bw / 2 > 1.9) { wbox(hw, c - bw / 2 - 1.6, c - bw / 2 - 0.1, 0.1, 1.6, 0, 1.7, '#8a5a33'); wbox(hw, c + bw / 2 + 0.1, c + bw / 2 + 1.6, 0.1, 1.6, 0, 1.7, '#8a5a33'); }
      if (r.w >= 9 && r.h >= 9) { var ww = order[1] === hw ? order[2] : order[1]; if (free(ww) > 5) wbox(ww, 0.3, 5.3, 0.05, 2, 0, 7, '#9a6b3f'); }
    } else if (k === 'living') {
      var sw = Math.min(7.5, L1 - 1.5), c2 = L1 / 2; wbox(hw, c2 - sw / 2, c2 + sw / 2, 0.05, 3, 0, 1.5, '#7a5a8a', { top: '#8d6ca0' }); wbox(hw, c2 - sw / 2, c2 + sw / 2, 0.05, 1, 1.5, 3, '#6a4c78');
      wbox(hw, c2 - 1.5, c2 + 1.5, 4.8, 6.6, 0, 1.2, '#7a5230', { top: '#e0e0e0' }); var op2 = order[1] === hw ? order[2] : order[1];
      var tw = Math.min(5.5, span(op2) - 1), c3 = span(op2) / 2; wbox(op2, c3 - tw / 2, c3 + tw / 2, 0.05, 1.5, 0, 1.8, '#5a3c24'); wbox(op2, c3 - 2, c3 + 2, 0.1, 0.35, 2.6, 5.2, '#14171c', { glow: false });
    } else if (k === 'dining') {
      var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; sc.box(cx - 2.5, 2.3, cz - 1.5, cx + 2.5, 2.6, cz + 1.5, '#8a5a33', { layer: 2, noBottom: true }); [[-2.3, -1.3], [2.1, -1.3], [-2.3, 1.1], [2.1, 1.1]].forEach(function (l) { sc.box(cx + l[0], 0, cz + l[1], cx + l[0] + 0.3, 2.3, cz + l[1] + 0.3, '#6a4325', { layer: 2, noBottom: true }); });
      [[-1.5, -2.7], [0.3, -2.7], [-1.5, 1.8], [0.3, 1.8], [-3.3, -0.5], [2.6, -0.5]].forEach(function (c4) { sc.box(cx + c4[0], 0, cz + c4[1], cx + c4[0] + 1.2, 1.5, cz + c4[1] + 1.2, '#a87a4c', { layer: 2, noBottom: true }); });
    } else if (k === 'kitchen') {
      var lw = span(hw); wbox(hw, 0.2, lw - 0.2, 0.05, 2, 0, 2.8, '#d8c9a8', { top: '#1f2226' }); wbox(hw, 0.2, lw - 0.2, 0.05, 1.1, 4.8, 7, '#c9b489');
      wbox(hw, lw * 0.55, lw * 0.55 + 1.8, 0.2, 1.6, 2.8, 2.95, '#8c949c'); wbox(hw, lw * 0.2, lw * 0.2 + 1.8, 0.3, 1.5, 2.8, 2.9, '#111');
      var fw = order[1] === hw ? order[2] : order[1]; if (span(fw) > 6) wbox(fw, span(fw) - 3, span(fw) - 0.4, 0.1, 2.6, 0, 5.8, '#cfd4d9');
    } else if (k === 'bath') {
      var bw2 = span(hw); wbox(hw, 0.3, 1.8, 0.05, 2.4, 0, 1.3, '#fafafa'); wbox(hw, 0.3, 1.8, 0.05, 0.9, 1.3, 2.5, '#f0f0f0');
      if (bw2 > 5) { wbox(hw, bw2 - 2.4, bw2 - 0.4, 0.2, 1.4, 2.7, 2.9, '#fafafa'); wbox(hw, bw2 - 1.9, bw2 - 0.9, 0.4, 1.0, 0, 2.7, '#e8e8e8'); wbox(hw, bw2 - 2.4, bw2 - 0.4, 0.02, 0.05, 3.6, 5.8, '#b9dcea'); }
    } else if (k === 'pooja') {
      wbox(hw, span(hw) / 2 - 1.2, span(hw) / 2 + 1.2, 0.05, 1.5, 0, 3.4, '#f4eee2', { top: '#d9a441' }); wbox(hw, span(hw) / 2 - 0.9, span(hw) / 2 + 0.9, 0.1, 1.2, 3.4, 5.2, '#d9a441');
    } else if (k === 'store') {
      wbox(hw, 0.3, span(hw) - 0.3, 0.05, 1.6, 0, 6.5, '#a8804f'); wbox(hw, 0.3, span(hw) - 0.3, 0.05, 1.6, 2.2, 2.35, '#e2d2b0'); wbox(hw, 0.3, span(hw) - 0.3, 0.05, 1.6, 4.4, 4.55, '#e2d2b0');
    }
    /* chhat ka pankha (bed / living) */
    if (k === 'bed' || k === 'living' || k === 'dining') { var fx = (x0 + x1) / 2, fz = (z0 + z1) / 2; sc.box(fx - 0.2, H - 0.9, fz - 0.2, fx + 0.2, H, fz + 0.2, '#e8e8e8', { layer: 2, noBottom: true }); sc.box(fx - 2, H - 0.95, fz - 0.15, fx + 2, H - 0.9, fz + 0.15, '#d9d9d9', { layer: 2 }); sc.box(fx - 0.15, H - 0.95, fz - 2, fx + 0.15, H - 0.9, fz + 2, '#d9d9d9', { layer: 2 }); }
    /* camera: darwaze ke paas ke kone se, saamne ke kone ko dekhta hua */
    var door = ops.reduce(function (acc, arr, wi) { arr.forEach(function (e) { if (e.t === 'door' && !acc) acc = { wi: wi, e: e }; }); return acc; }, null);
    var corners = [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]], ce = corners[0];
    if (door) { var wp = walls[door.wi].pt((door.e.a0 + door.e.a1) / 2, 0), best = 1e9; corners.forEach(function (cn) { var dd = Math.pow(cn[0] - wp[0], 2) + Math.pow(cn[1] - wp[2], 2); if (dd < best) { best = dd; ce = cn; } }); }
    var tgX = (x0 + x1) / 2 + (ce[0] < (x0 + x1) / 2 ? 0.8 : -0.8), tgZ = (z0 + z1) / 2 + (ce[1] < (z0 + z1) / 2 ? 0.8 : -0.8);
    return { sc: sc, T: T, room: r, eye: [ce[0], 5.6, ce[1]], target: [tgX, 2.6, tgZ] };
  }
  function drawInterior(canvas, M, o) {
    o = o || {}; var W = canvas.width, H = canvas.height, T = M.T, cam = camera(M.eye, M.target, W * 0.36 * (o.zoom || 1), W, H);
    return render(canvas, M.sc, cam, { sky: ['#222'], light: [0.3, 0.9, 0.2], amb: T.glow ? 0.5 : 0.72, dif: 0.3, tint: T.glow ? [1.1, 0.95, 0.75] : [1, 1, 1], scale: 1, after: function (g, w, h) { caption(g, w, h, 'Andar: ' + M.room.name + ' (' + Math.round(M.room.w * 10) / 10 + ' x ' + Math.round(M.room.h * 10) / 10 + ' ft)'); } });
  }

  /* ---------- mechanical (mm) ---------- */
  var STEEL = '#9aa7b5', DARK = '#262a31';
  function circle(cx, y, cz, r, n, flip) { var p = [], i; for (i = 0; i < n; i++) { var a = i / n * 2 * Math.PI; p.push([cx + r * Math.cos(a), y, cz + r * Math.sin(a)]); } return flip ? p.reverse() : p; }
  function buildMech(kind, v) {
    var sc = new Scene(), n = function (k, d) { var x = +v[k]; return isFinite(x) && x > 0 ? x : d; }, bb, i;
    if (kind === 'plate') {
      var L = n('L', 500), Wd = n('W', 300), t = n('t', 10), d = n('d', 0), nx = Math.round(n('nx', 2)), ny = Math.round(n('ny', 2)), e = n('e', 40);
      sc.box(0, 0, 0, L, t, Wd, STEEL, { top: '#b3bfcb' });
            if (d) for (i = 0; i < nx * ny; i++) { var cx = nx === 1 ? L / 2 : e + (L - 2 * e) * (i % nx) / (nx - 1), cz = ny === 1 ? Wd / 2 : e + (Wd - 2 * e) * Math.floor(i / nx) / (ny - 1); sc.poly(circle(cx, t + 0.05, cz, d / 2, 20), DARK, { n: [0, 1, 0], layer: 2, glow: true, stroke: 0 }); sc.poly(circle(cx, -0.05, cz, d / 2, 20, true), DARK, { n: [0, -1, 0], layer: 2, glow: true, stroke: 0 }); }
      bb = [L, t, Wd];
    } else if (kind === 'shaft') {
      var x = 0, MD = 0, secs = []; for (i = 1; i <= 4; i++) { var dd = +v['d' + i], ll = +v['l' + i]; if (dd > 0 && ll > 0) { secs.push({ d: dd, l: ll }); MD = Math.max(MD, dd); } }
      secs.forEach(function (s, k) { sc.cylX(x, x + s.l, MD / 2, 0, s.d / 2, k % 2 ? '#8996a5' : STEEL); x += s.l; }); bb = [x, MD, MD];
      sc.box(-MD * 0.3, -MD * 0.25, -MD * 0.9, x + MD * 0.3, 0, MD * 0.9, '#c9ced4', { layer: 0, stroke: 0.3 });
    } else if (kind === 'flange') {
      var OD = n('od', 200), ID = n('id', 100), PCD = n('pcd', 150), nb = Math.round(n('nb', 0)), bd = n('bd', 18), ft = n('ft', 16), N = 48, R = OD / 2, r = ID / 2, a0, a1, m;
      for (i = 0; i < N; i++) {
        a0 = i / N * 2 * Math.PI; a1 = (i + 1) / N * 2 * Math.PI; m = (a0 + a1) / 2;
        var P0 = function (rr, a, y) { return [R * 0 + rr * Math.cos(a), y, rr * Math.sin(a)]; };
        sc.poly([P0(R, a0, 0), P0(R, a1, 0), P0(R, a1, ft), P0(R, a0, ft)], STEEL, { n: [Math.cos(m), 0, Math.sin(m)], stroke: 0.3 });
        sc.poly([P0(r, a1, 0), P0(r, a0, 0), P0(r, a0, ft), P0(r, a1, ft)], '#6f7b88', { n: [-Math.cos(m), 0, -Math.sin(m)], stroke: 0.3 });
        sc.poly([P0(r, a0, ft), P0(R, a0, ft), P0(R, a1, ft), P0(r, a1, ft)], '#b3bfcb', { n: [0, 1, 0], stroke: 0.2 });
        sc.poly([P0(r, a1, 0), P0(R, a1, 0), P0(R, a0, 0), P0(r, a0, 0)], STEEL, { n: [0, -1, 0], stroke: 0.2 });
              }
      if (nb) for (var b = 0; b < nb; b++) { var ba = b / nb * 2 * Math.PI, hx = PCD / 2 * Math.cos(ba), hz = PCD / 2 * Math.sin(ba); sc.poly(circle(hx, ft + 0.05, hz, bd / 2, 14), DARK, { n: [0, 1, 0], layer: 2, glow: true, stroke: 0 }); sc.poly(circle(hx, -0.05, hz, bd / 2, 14, true), DARK, { n: [0, -1, 0], layer: 2, glow: true, stroke: 0 }); }
      bb = [OD, ft, OD];
    } else if (kind === 'frame') {
      var FL = n('L', 1000), FW = n('W', 500), FH = n('H', 800), ts = n('s', 40), low = Math.round(n('low', 0)), tp = n('top', 0), tc = '#8f9eb0';
      [[0, 0], [FL - ts, 0], [0, FW - ts], [FL - ts, FW - ts]].forEach(function (c) { sc.box(c[0], 0, c[1], c[0] + ts, FH, c[1] + ts, tc, { top: '#b3bfcb' }); });
      var rails = function (y) { sc.box(ts, y, 0, FL - ts, y + ts, ts, tc, { top: '#b3bfcb' }); sc.box(ts, y, FW - ts, FL - ts, y + ts, FW, tc, { top: '#b3bfcb' }); sc.box(0, y, ts, ts, y + ts, FW - ts, tc, { top: '#b3bfcb' }); sc.box(FL - ts, y, ts, FL, y + ts, FW - ts, tc, { top: '#b3bfcb' }); };
      rails(FH - ts); if (low) rails(FH * 0.2);
      if (tp) sc.box(0, FH, 0, FL, FH + tp, FW, STEEL, { top: '#c1ccd7' });
      bb = [FL, FH + (tp || 0), FW];
    } else return null;
    var diag = Math.sqrt(bb[0] * bb[0] + bb[1] * bb[1] + bb[2] * bb[2]), ctr = kind === 'flange' ? [0, bb[1] / 2, 0] : [bb[0] / 2, bb[1] / 2, bb[2] / 2];
    return { sc: sc, bb: bb, diag: diag, target: ctr, floorY: kind === 'shaft' ? -bb[1] * 0.25 : 0 };
  }
  var MVIEWS = { iso: [35, 24], front: [0, 3], right: [90, 3], top: [0, 85], back: [180, 3], left: [270, 3] };
  function drawMech(canvas, M, view, o) {
    o = o || {}; var W = canvas.width, H = canvas.height, v = MVIEWS[view] || MVIEWS.iso, yaw = o.yaw != null ? o.yaw : v[0], pitch = o.pitch != null ? o.pitch : v[1];
    var dist = M.diag * 1.25 * (o.zoom ? 1 / o.zoom : 1) * (view === 'top' ? 1.0 : 1), cam = camera(orbit(M.target, dist * 1.4, yaw, pitch), M.target, W * 1.05, W, H);
    return render(canvas, M.sc, cam, { sky: ['#f3f6fa', '#cfd7e0'], light: [-0.4, 0.85, -0.5], amb: 0.5, dif: 0.55, scale: Math.max(1, M.diag / 400), after: function (g, w, h) { caption(g, w, h, o.caption || '3D'); } });
  }

  root.A2ZView3D = { camera: camera, project: project, orbit: orbit, Scene: Scene, render: render, buildCivil: buildCivil, drawCivil: drawCivil, buildInterior: buildInterior, drawInterior: drawInterior, buildMech: buildMech, drawMech: drawMech, WALLS: WALLS, TRIM: TRIM, TIMES: TIMES, VIEWS: VIEWS, MVIEWS: MVIEWS, onEdge: onEdge };
  if (typeof module !== 'undefined') module.exports = root.A2ZView3D;
})(typeof window !== 'undefined' ? window : globalThis);
