/* FILE: pwa.js  (GitHub par isi naam se upload karein) */
/* Website ko mobile par "app" ki tarah install karne ke liye: service worker chalu karta hai aur "App install karein" patti dikhata hai. */
(function () {
  'use strict';
  /* Button dabane ka effect: har button / link par dabate hi halka sikudna + chamak, taaki pata chale click hua. */
  (function () {
    var SEL = 'button, .btn, a[href], [data-act], summary, label.file-btn, [role=button]';
    document.addEventListener('pointerdown', function (e) {
      var t = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (!t || t.disabled) return;
      t.classList.remove('pressed'); void t.offsetWidth; t.classList.add('pressed');
      setTimeout(function () { t.classList.remove('pressed'); }, 450);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target && e.target.closest ? e.target.closest('button, .btn, [data-act]') : null;
      if (t) { t.classList.add('pressed'); setTimeout(function () { t.classList.remove('pressed'); }, 450); }
    }, true);
  }());
  /* Password ki jagah "aankh" (eye) button: dabane par likha hua password dikhta hai, dobara dabane par chhup jata hai.
     Ye sab password khanon par apne-aap lagta hai (admin, staff aur main website), isliye is file me hai. */
  var EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a19 19 0 0 1 5-5.9M9.9 5.2A10.4 10.4 0 0 1 12 5c7 0 11 7 11 7a19 19 0 0 1-2.2 3.2M14.1 14.1A3 3 0 1 1 9.9 9.9"/><path d="M1 1l22 22"/></svg>';
  /* Eye ka niyam: eye dabate hi password dikhna chahiye aur jab tak dobara eye na dabaein, dikhta rahe.
     (Pehle 20 second baad ya app badalne par apne-aap chhup jata tha, jisse "kabhi dikhta hai kabhi nahi" lagta tha.) */
  function hide(inp, btn) { btn._shown = false; if (inp.type !== 'password') { inp.type = 'password'; } btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', 'Password dikhayein'); btn.title = 'Password dikhayein'; btn.innerHTML = EYE; }
  function show(inp, btn) { btn._shown = true; if (inp.type !== 'text') { inp.type = 'text'; } btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-label', 'Password chhupayein'); btn.title = 'Password chhupayein'; btn.innerHTML = EYE_OFF; }
  function wrapOne(inp) {
    if (inp.getAttribute('data-eye') || !inp.parentNode) return;
    inp.setAttribute('data-eye', '1');
    var w = document.createElement('span'); w.className = 'pwwrap';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pweye'; b.tabIndex = 0; hide(inp, b); w.appendChild(b);
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();   // <label> ke andar hone par label dobara click na bheje
      if (b._shown) hide(inp, b); else show(inp, b);
      try { inp.focus(); var n = inp.value.length; if (inp.setSelectionRange) inp.setSelectionRange(n, n); } catch (x) {}
    });
    /* agar browser / koi aur code dikhate samay type wapas 'password' kar de, to dobara 'text' kar do */
    try { new MutationObserver(function () { if (b._shown && inp.type === 'password') inp.type = 'text'; else if (!b._shown && inp.type === 'text') inp.type = 'password'; }).observe(inp, { attributes: true, attributeFilter: ['type'] }); } catch (x) {}
    var f = inp.form; if (f) f.addEventListener('reset', function () { hide(inp, b); });
  }
  var queued = false;
  function scan() { queued = false; var l = document.querySelectorAll('input[type="password"]:not([data-eye])'); for (var i = 0; i < l.length; i++) wrapOne(l[i]); }
  function queue() { scan(); }   // turant (usi micro-task me) chalta hai, taaki likhte samay khana na hile
  try { new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', queue); else queue();
})();

(function () {
  'use strict';
  try { if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
  /* ---- Update ka message: naya sw.js aate hi "Naya update aaya hai" bar dikhti hai ---- */
  (function () {
    if (!('serviceWorker' in navigator)) return;
    var reloading = false, clicked = false, bar = null, ver = '';
    function showBar(reg, force) {
      if (bar || !reg || (!reg.waiting && !force)) return;
      bar = document.createElement('div'); bar.className = 'update-bar'; bar.setAttribute('role', 'alert'); bar.id = 'updateBar';
      var t = document.createElement('span'); t.textContent = 'Naya update aaya hai. Click karke update karein.';
      var go = document.createElement('button'); go.type = 'button'; go.id = 'updateNow'; go.textContent = 'Abhi update karein';
      var x = document.createElement('button'); x.type = 'button'; x.className = 'ub-x'; x.textContent = 'Baad me';
      go.addEventListener('click', function () { clicked = true; go.disabled = true; go.textContent = 'Update ho raha hai...'; try { if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' }); else reg.update().then(function () { if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' }); }).catch(function () {}); } catch (e) {} setTimeout(function () { location.reload(); }, 4000); });
      x.addEventListener('click', function () { if (bar) { bar.remove(); bar = null; } });
      bar.appendChild(t); bar.appendChild(go); bar.appendChild(x); document.body.appendChild(bar);
    }
    function watch(reg) {
      if (reg.waiting) showBar(reg);
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing; if (!nw) return;
        nw.addEventListener('statechange', function () { if (nw.state === 'installed' && (navigator.serviceWorker.controller || reg.waiting)) showBar(reg); });
      });
      /* update dekhne ke baad agar naya version intezaar me hai to bar dikhao (pehle ye jaanch chhut jati thi) */
      function chk() { try { reg.update().then(function () { if (reg.waiting) showBar(reg); }).catch(function () {}); } catch (e) {} }
      setInterval(chk, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) chk(); });
      window.addEventListener('focus', chk);
      chk();
    }
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (reloading || !clicked) return; reloading = true; location.reload(); });
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'VERSION') { ver = e.data.version; var v = document.getElementById('verTag'); if (v) v.textContent = ver; }
    });
    function tag() {
      if (document.getElementById('verTag') || !document.body) return;
      var v = document.createElement('div'); v.id = 'verTag'; v.className = 'ver-tag'; v.textContent = ver; document.body.appendChild(v);
      try { if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: 'VERSION' }); } catch (e) {}
    }
    navigator.serviceWorker.ready.then(function (reg) { watch(reg); tag(); try { if (reg.active) reg.active.postMessage({ type: 'VERSION' }); } catch (e) {} }).catch(function () {});
    window.__a2zShowUpdate = showBar;
  })();
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (standalone) return;
  /* '×' dabane par sirf 1 din ke liye chhupta hai (pehle hamesha ke liye chhup jata tha, isliye uninstall ke baad install patti nahi aati thi) */
  function skipped() { try { var t = Number(localStorage.getItem('a2z_pwa_skip2')) || 0; return Date.now() - t < 86400000; } catch (e) { return false; } }
  function remember() { try { localStorage.setItem('a2z_pwa_skip2', String(Date.now())); localStorage.removeItem('a2z_pwa_skip'); } catch (e) {} }
  function bar(text, btnText, onBtn) {
    if (skipped() || document.getElementById('pwabar')) return;
    var d = document.createElement('div'); d.id = 'pwabar'; d.className = 'pwa-bar'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'App install');
    var t = document.createElement('span'); t.textContent = text; d.appendChild(t);
    if (btnText) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pwa-go'; b.textContent = btnText; b.addEventListener('click', onBtn); d.appendChild(b); }
    var x = document.createElement('button'); x.type = 'button'; x.className = 'pwa-x'; x.setAttribute('aria-label', 'Band karein'); x.textContent = '×'; x.addEventListener('click', function () { remember(); d.remove(); }); d.appendChild(x);
    document.body.appendChild(d);
  }
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    bar('A2Z ko apne phone me app ki tarah rakhein', 'App install karein', function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; var b = document.getElementById('pwabar'); if (b) b.remove(); }); });
  });
  window.addEventListener('appinstalled', function () { var b = document.getElementById('pwabar'); if (b) b.remove(); });
  var ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS/.test(ua)) setTimeout(function () { bar('iPhone me: neeche Share (↑) dabayein, phir "Add to Home Screen"', null); }, 1500);
})();
