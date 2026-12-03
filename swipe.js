/* Mobile par ungli se left / right khiskane (swipe) par agla / pichhla tab khulta hai.
   Ungli LEFT ki taraf khiskao -> agla tab (jaise Overview se "Poora Dashboard"). Ungli RIGHT ki taraf -> pichhla tab.
   Jahan khud side-scroll hota hai (table, tab-patti), ya form / modal / map hai, wahan ye kaam nahi karta, taaki galti se tab na badle. */
(function () {
  'use strict';
  var sx = 0, sy = 0, st = 0, ok = false;
  function blocked(el) {
    if (document.querySelector('.modal, #slipmodal')) return true;
    for (var n = el; n && n !== document.body && n.nodeType === 1; n = n.parentNode) {
      var tag = n.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS' || tag === 'IFRAME' || n.isContentEditable) return true;
      if (n.id === 'tabs' || (n.className && /\b(map|leaflet|no-swipe)\b/.test(String(n.className)))) return true;
      var cs = window.getComputedStyle(n), ox = cs.overflowX;
      if ((ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth + 2) return true;
    }
    return false;
  }
  function go(dir) {
    var bar = document.getElementById('tabs'); if (!bar) return;
    var bs = Array.prototype.slice.call(bar.querySelectorAll('button[data-act="tab"]')); if (bs.length < 2) return;
    var cur = -1; bs.forEach(function (b, i) { if (b.getAttribute('aria-current') === 'true') cur = i; });
    var to = cur + dir; if (cur < 0 || to < 0 || to >= bs.length) return;
    bs[to].click();
    setTimeout(function () {
      var nb = document.querySelector('#tabs button[aria-current="true"]');
      if (nb && nb.scrollIntoView) { try { nb.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { nb.scrollIntoView(); } }
      window.scrollTo(0, 0);
    }, 60);
  }
  document.addEventListener('touchstart', function (e) {
    ok = false; if (e.touches.length !== 1) return;
    var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
    var sel = window.getSelection && window.getSelection(); if (sel && String(sel).length) return;
    ok = !blocked(e.target);
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!ok) return; ok = false;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 800 || Math.abs(dx) < 80 || Math.abs(dy) > Math.abs(dx) * 0.5) return;
    go(dx < 0 ? 1 : -1);
  }, { passive: true });
  window.A2ZSwipe = { go: go };
})();
