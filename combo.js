/* Suggestion wali list (Trade, Machine ka naam, Site...) ko keyboard se chalane layak banata hai.
   Browser ki apni datalist sirf mouse se saaf chalti hai; ye usi list ko apni list me badal deta hai:
   Upar / Neeche tir se chuno, Enter se lo, Esc se band, likhne par chhanti hai, mouse bhi chalta hai. */
(function () {
  'use strict';
  var box = null, cur = null, items = [], act = -1, seq = 0;
  function opts(inp) {
    var dl = document.getElementById(inp.getAttribute('data-cb') || ''); if (!dl) return [];
    return Array.prototype.map.call(dl.getElementsByTagName('option'), function (o) { return o.value; }).filter(Boolean);
  }
  function prep(inp) {
    if (inp.nodeType !== 1 || inp.tagName !== 'INPUT' || !inp.hasAttribute('list')) return;
    inp.setAttribute('data-cb', inp.getAttribute('list')); inp.removeAttribute('list');
    inp.setAttribute('autocomplete', 'off'); inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-autocomplete', 'list'); inp.setAttribute('aria-expanded', 'false');
  }
  function scan(n) { if (n.nodeType !== 1) return; prep(n); if (n.querySelectorAll) Array.prototype.forEach.call(n.querySelectorAll('input[list]'), prep); }
  function close() {
    if (box) { box.hidden = true; box.innerHTML = ''; }
    if (cur) { cur.setAttribute('aria-expanded', 'false'); cur.removeAttribute('aria-activedescendant'); }
    items = []; act = -1;
  }
  function place() {
    if (!cur || !box || box.hidden) return; var r = cur.getBoundingClientRect(), vh = window.innerHeight, below = vh - r.bottom, up = below < 200 && r.top > below;
    box.style.left = Math.max(4, r.left) + 'px'; box.style.minWidth = Math.max(160, r.width) + 'px'; box.style.maxHeight = Math.max(120, Math.min(260, (up ? r.top : below) - 12)) + 'px';
    if (up) { box.style.top = 'auto'; box.style.bottom = (vh - r.top + 2) + 'px'; } else { box.style.bottom = 'auto'; box.style.top = (r.bottom + 2) + 'px'; }
  }
  function mark(i, scroll) {
    var els = box.children; if (act >= 0 && els[act]) { els[act].classList.remove('on'); els[act].setAttribute('aria-selected', 'false'); }
    act = i; if (els[act]) { els[act].classList.add('on'); els[act].setAttribute('aria-selected', 'true'); cur.setAttribute('aria-activedescendant', els[act].id); if (scroll !== false) els[act].scrollIntoView({ block: 'nearest' }); }
  }
  function open(inp, all) {
    if (!box) { box = document.createElement('div'); box.className = 'cbox'; box.setAttribute('role', 'listbox'); box.hidden = true; document.body.appendChild(box); box.addEventListener('mousedown', function (e) { var o = e.target.closest ? e.target.closest('[data-cbi]') : null; e.preventDefault(); if (o) pick(+o.getAttribute('data-cbi')); }); }
    if (cur && cur !== inp) cur.setAttribute('aria-expanded', 'false');
    cur = inp; var q = all ? '' : inp.value.trim().toLowerCase(), l = opts(inp);
    items = q ? l.filter(function (v) { return v.toLowerCase().indexOf(q) >= 0; }) : l;
    if (q) items.sort(function (a, b) { return (a.toLowerCase().indexOf(q) === 0 ? 0 : 1) - (b.toLowerCase().indexOf(q) === 0 ? 0 : 1); });
    if (!items.length) { close(); return; }
    box.id = box.id || 'cbox' + (++seq); inp.setAttribute('aria-controls', box.id);
    box.innerHTML = items.map(function (v, i) { return '<div class="cbo" role="option" aria-selected="false" id="cbo' + seq + '_' + i + '" data-cbi="' + i + '"></div>'; }).join('');
    Array.prototype.forEach.call(box.children, function (el, i) { el.textContent = items[i]; });
    box.hidden = false; inp.setAttribute('aria-expanded', 'true'); act = -1; place();
    var exact = items.map(function (v) { return v.toLowerCase(); }).indexOf(inp.value.trim().toLowerCase()); if (exact >= 0 && q) mark(exact);
  }
  function pick(i) {
    if (!cur || items[i] == null) return; var inp = cur; inp.value = items[i]; close();
    inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function isCb(t) { return t && t.nodeType === 1 && t.tagName === 'INPUT' && t.hasAttribute('data-cb'); }
  document.addEventListener('focusin', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('list')) prep(e.target); if (isCb(e.target)) open(e.target, true); else if (cur && e.target !== box) close(); });
  document.addEventListener('mousedown', function (e) { if (isCb(e.target) && document.activeElement === e.target && (!box || box.hidden)) open(e.target, true); }, true);
  document.addEventListener('input', function (e) { if (isCb(e.target) && e.isTrusted !== false) open(e.target, false); });
  document.addEventListener('focusout', function (e) { if (e.target === cur) close(); });
  document.addEventListener('keydown', function (e) {
    var t = e.target; if (!isCb(t)) return; var openNow = box && !box.hidden && cur === t;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!openNow) { open(t, true); if (!box || box.hidden) return; }
      var n = items.length, d = e.key === 'ArrowDown' ? 1 : -1; mark(act < 0 ? (d > 0 ? 0 : n - 1) : (act + d + n) % n);
    } else if (e.key === 'Enter') { if (openNow && act >= 0) { e.preventDefault(); e.stopPropagation(); pick(act); } }
    else if (e.key === 'Escape') { if (openNow) { e.preventDefault(); e.stopPropagation(); close(); } }
    else if (e.key === 'Tab') { if (openNow && act >= 0) pick(act); else close(); }
  }, true);
  window.addEventListener('resize', place); window.addEventListener('scroll', function (e) { if (box && !box.hidden && e.target !== box && !(box.contains && box.contains(e.target))) place(); }, true);
  function start() { scan(document.body); new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, scan); }); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.A2ZCombo = { scan: scan };
})();
