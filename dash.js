/* FILE: dash.js  (GitHub par isi naam se upload karein)
   Dashboard ke naye, sundar hisse: bada "hero" card, swipe hone wale chhote card (chips), quick-action icon, ring aur bar.
   Sirf dikhane ka kaam karta hai (koi hisaab nahi badalta). Admin aur Staff dono use karte hain. */
(function (root) {
  'use strict';
  var fmt = function (n) { return String(Math.round(n)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* icon (24px, line) - sirf shape; rang CSS se */
  var IC = {
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17.5" cy="9" r="2.4"/><path d="M17 14.6c2.4.2 4 1.9 4 4.4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M4 12h16"/>',
    work: '<path d="M4 20l7-7M13.5 4.5l6 6-3 3-6-6zM9 9l-4 4 3 3"/>',
    rupee: '<path d="M7 5h10M7 9h10M7 13h4a4 4 0 0 0 0-8M8 13l7 7"/>',
    plan: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h8V4M12 12v8M16 12h4"/>',
    inbox: '<path d="M4 13l2.5-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4l1 2h6l1-2h4"/>',
    sheet: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>',
    bill: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>'
  };
  function icon(n) { return '<svg class="dic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || IC.star) + '</svg>'; }
  /* gol ring: pct 0..100 */
  function ring(pct, big, small) {
    var p = Math.max(0, Math.min(100, Number(pct) || 0)), C = 2 * Math.PI * 42;
    return '<div class="dring" role="img" aria-label="' + esc(small + ' ' + big) + '"><svg viewBox="0 0 100 100" width="104" height="104" aria-hidden="true"><circle class="rt" cx="50" cy="50" r="42" fill="none" stroke-width="9"/><circle class="rv" cx="50" cy="50" r="42" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (C * p / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 50 50)"/></svg><div class="rtx"><b>' + esc(big) + '</b><span>' + esc(small) + '</span></div></div>';
  }
  /* patti (stacked bar): parts=[{l,v,k}] k = 1..4 rang */
  function bar(parts) {
    var tot = parts.reduce(function (t, p) { return t + Math.max(0, Number(p.v) || 0); }, 0); if (!(tot > 0)) return '';
    var x = 0, rects = '', leg = '';
    parts.forEach(function (p) { var v = Math.max(0, Number(p.v) || 0); if (!v) return; var w = v / tot * 100; rects += '<rect class="s' + (p.k || 1) + '" x="' + x.toFixed(2) + '" y="0" width="' + w.toFixed(2) + '" height="10" rx="2"/>'; x += w; leg += '<span class="lg"><i class="s' + (p.k || 1) + '"></i>' + esc(p.l) + ' <b>' + esc(p.t) + '</b></span>'; });
    return '<div class="dbar"><svg viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="Hisaab ka batwara">' + rects + '</svg><div class="dleg">' + leg + '</div></div>';
  }
  /* bada hero card.  o: {kicker, num, text, sub, ring:{pct,big,small}, bar:[...], stats:[{l,t}], note} */
  function hero(o) {
    var h = '<section class="dhero"><div class="dh-main"><span class="dh-k">' + esc(o.kicker) + '</span>' +
      '<div class="dh-v"><span class="cu" data-n="' + (Number(o.num) || 0) + '">' + (o.text == null ? '' : o.text) + '</span></div>' + (o.sub ? '<div class="dh-s">' + esc(o.sub) + '</div>' : '') + '</div>' +
      (o.ring ? ring(o.ring.pct, o.ring.big, o.ring.small) : '') +
      (o.bar ? bar(o.bar) : '') +
      ((o.stats && o.stats.length) ? '<div class="dstats">' + o.stats.map(function (s) { return '<div><span>' + esc(s.l) + '</span><b>' + s.t + '</b></div>'; }).join('') + '</div>' : '') + '</section>';
    return h;
  }
  /* swipe hone wale chhote card.  list=[{l, v, tab, tone, ic}] */
  function chips(list) {
    list = list.filter(Boolean); if (!list.length) return '';
    return '<div class="dchips" role="list">' + list.map(function (c) {
      return '<button type="button" class="dchip ' + (c.tone || '') + '" role="listitem" data-act="tab" data-id="' + esc(c.tab) + '">' + icon(c.ic) + '<b>' + esc(c.v) + '</b><span>' + esc(c.l) + '</span></button>';
    }).join('') + '</div>';
  }
  /* quick actions: icon wala grid.  list=[{l, tab, ic}] */
  function quick(list) {
    list = list.filter(Boolean); if (!list.length) return '';
    return '<div class="dq">' + list.map(function (q) { return '<button type="button" class="dqb" data-act="tab" data-id="' + esc(q.tab) + '"><span class="dqi">' + icon(q.ic) + '</span><span class="dql">' + esc(q.l) + '</span></button>'; }).join('') + '</div>';
  }
  /* ginti 0 se badhti dikhe (sirf sunder dikhne ke liye; aakhir me wahi likha text aata hai jo pehle se likha tha) */
  function count(rootEl) {
    try {
      if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (root.navigator && root.navigator.webdriver) return;
      var els = (rootEl || root.document).querySelectorAll('.cu[data-n]'), t0 = Date.now(), D = 650;
      els.forEach(function (e) {
        var n = Number(e.getAttribute('data-n')), fin = e.textContent; if (!isFinite(n) || n === 0 || e.getAttribute('data-done')) return;
        e.setAttribute('data-done', '1');
        (function step() { var k = Math.min(1, (Date.now() - t0) / D), v = n * (1 - Math.pow(1 - k, 3)); if (!e.isConnected) return; e.textContent = k >= 1 ? fin : fmt(v); if (k < 1) root.requestAnimationFrame(step); })();
      });
    } catch (e) { /* sirf sajaavat hai; galti par kuch nahi */ }
  }
  root.A2ZDash = { hero: hero, chips: chips, quick: quick, ring: ring, bar: bar, icon: icon, count: count, setFmt: function (f) { if (typeof f === 'function') fmt = f; } };
})(typeof window !== 'undefined' ? window : this);
