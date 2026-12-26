'use strict';
/* Kai candidate ko ek saath advance: chuno -> ek jaisi rakam (ya alag) -> ek click me save. Staff aur Admin dono yahi use karte hain. */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return '\u20b9' + (Math.round((Number(n) || 0) * 100) / 100).toLocaleString('en-IN'); }
  /* opt: { cands:[{id,name,trade,partyId,partyName,serial}], date, state:{}, save:async(items,date,note)->msg, close:fn } */
  function mount(el, opt) {
    if (!el) return;
    var st = opt.state = opt.state || { sel: {}, amt: {}, common: '', q: '', party: '', date: opt.date || '', note: '' };
    var cs = opt.cands || [], parties = {}; cs.forEach(function (c) { if (c.partyId) parties[c.partyId] = c.partyName || c.partyId; });
    var head = '<div class="card" id="bulkadv"><h3>Kai candidate ko ek saath advance</h3><div class="note">1) Neeche se candidate chuniye (search / party se chhaant sakte hain, "Dikh rahe sab chuno" se ek saath). 2) "Sabko ek jaisi rakam" me rakam likhein, wahi sab chune hue ko lag jayegi. Kisi ek ki rakam alag ho to uski line me badal dein. 3) "Advance save karein".</div>' +
      '<div class="grid"><label>Sabko ek jaisi rakam (Rs)<input data-ba="common" type="number" min="1" step="any" inputmode="decimal" value="' + esc(st.common) + '"></label>' +
      '<label>Tarikh<input data-ba="date" type="date" value="' + esc(st.date) + '"></label>' +
      '<label>Note (sabke liye, zaruri nahi)<input data-ba="note" maxlength="100" value="' + esc(st.note) + '"></label>' +
      '<label>Naam / trade se khojein<input data-ba="q" type="search" value="' + esc(st.q) + '"></label>' +
      (Object.keys(parties).length > 1 ? '<label>Party<select data-ba="party"><option value="">Sab party</option>' + Object.keys(parties).map(function (k) { return '<option value="' + esc(k) + '"' + (st.party === k ? ' selected' : '') + '>' + esc(parties[k]) + '</option>'; }).join('') + '</select></label>' : '') + '</div>' +
      '<div class="row"><button class="btn sec sm" type="button" data-bb="all">Dikh rahe sab chuno</button><button class="btn sec sm" type="button" data-bb="none">Sab hatayein</button><span class="mu" id="baSum"></span></div>';
    var rows = cs.map(function (c) {
      return '<tr data-id="' + esc(c.id) + '" data-s="' + esc((c.name + ' ' + (c.trade || '') + ' ' + (c.serial || '') + ' ' + (c.partyName || '')).toLowerCase()) + '" data-p="' + esc(c.partyId || '') + '">' +
        '<td><input type="checkbox" data-bc="' + esc(c.id) + '" aria-label="' + esc(c.name) + ' chuniye"' + (st.sel[c.id] ? ' checked' : '') + '></td><td>' + esc(c.name) + '<div class="xs mu">' + esc(c.serial || '') + '</div></td><td>' + esc(c.trade || '') + '<div class="xs mu">' + esc(c.partyName || '') + '</div></td>' +
        '<td class="n"><input class="ba-amt" data-ba-amt="' + esc(c.id) + '" type="number" min="1" step="any" inputmode="decimal" value="' + esc(st.amt[c.id] || '') + '" aria-label="' + esc(c.name) + ' ki rakam"></td></tr>';
    }).join('');
    el.innerHTML = head + '<div class="card scroll"><table><thead><tr><th></th><th>Naam</th><th>Trade / party</th><th class="n">Rakam (Rs)</th></tr></thead><tbody>' + (rows || '<tr><td colspan="4" class="mu">Koi candidate nahi hai.</td></tr>') + '</tbody></table></div>' +
      '<div class="msg" id="baMsg" role="alert"></div><div class="row"><button class="btn" type="button" data-bb="save" id="baSave">Advance save karein</button><button class="btn sec" type="button" data-bb="close">Band karein</button></div></div>';
    function trs() { return Array.prototype.slice.call(el.querySelectorAll('tbody tr[data-id]')); }
    function filt() {
      var q = String(st.q || '').toLowerCase().trim();
      trs().forEach(function (tr) { tr.hidden = !((!q || tr.getAttribute('data-s').indexOf(q) >= 0) && (!st.party || tr.getAttribute('data-p') === st.party)); });
    }
    function sum() {
      var n = 0, t = 0, miss = 0; Object.keys(st.sel).forEach(function (id) { if (!st.sel[id]) return; n++; var a = Number(st.amt[id]); if (a > 0) t += a; else miss++; });
      var s = el.querySelector('#baSum'); if (s) s.textContent = n ? n + ' chune \u00b7 kul ' + inr(t) + (miss ? ' \u00b7 ' + miss + ' ki rakam baaki' : '') : 'Abhi koi nahi chuna';
    }
    function setAmt(id, v) { st.amt[id] = v; var i = el.querySelector('[data-ba-amt="' + id + '"]'); if (i) i.value = v; }
    function check(id, on) {
      st.sel[id] = !!on; var cb = el.querySelector('[data-bc="' + id + '"]'); if (cb) cb.checked = !!on;
      if (on && Number(st.common) > 0 && !(Number(st.amt[id]) > 0)) setAmt(id, st.common);
      if (!on) setAmt(id, '');
    }
    filt(); sum();
    el.oninput = function (e) {
      var t = e.target, k = t.getAttribute('data-ba'), a = t.getAttribute('data-ba-amt');
      if (a) { st.amt[a] = t.value; if (Number(t.value) > 0 && !st.sel[a]) { st.sel[a] = true; var cb = el.querySelector('[data-bc="' + a + '"]'); if (cb) cb.checked = true; } sum(); return; }
      if (!k) return; st[k] = t.value;
      if (k === 'common') { Object.keys(st.sel).forEach(function (id) { if (st.sel[id]) setAmt(id, t.value); }); sum(); }
      else if (k === 'q') filt();
    };
    el.onchange = function (e) {
      var t = e.target, k = t.getAttribute('data-ba'), c = t.getAttribute('data-bc');
      if (c) { check(c, t.checked); sum(); } else if (k === 'party') { st.party = t.value; filt(); } else if (k === 'date' || k === 'note') st[k] = t.value;
    };
    el.onclick = async function (e) {
      var b = e.target.closest && e.target.closest('[data-bb]'); if (!b) return; var w = b.getAttribute('data-bb'), msg = el.querySelector('#baMsg');
      if (w === 'close') { if (opt.close) opt.close(); return; }
      if (w === 'all') { trs().forEach(function (tr) { if (!tr.hidden) check(tr.getAttribute('data-id'), true); }); sum(); return; }
      if (w === 'none') { cs.forEach(function (c) { check(c.id, false); }); sum(); return; }
      if (w !== 'save') return;
      var items = [], bad = '';
      cs.forEach(function (c) { if (!st.sel[c.id]) return; var a = Number(st.amt[c.id]); if (!(a > 0)) { bad = bad || c.name + ' ki rakam likhein (ya use hata dein)'; return; } items.push({ candId: c.id, amount: a }); });
      if (bad) { msg.textContent = bad; return; }
      if (!items.length) { msg.textContent = 'Kam se kam ek candidate chuniye aur rakam likhein'; return; }
      var tot = items.reduce(function (s, x) { return s + x.amount; }, 0);
      if (b.getAttribute('data-ok') !== String(items.length) + '|' + tot) { b.setAttribute('data-ok', items.length + '|' + tot); b.textContent = 'Pakka? ' + items.length + ' ko, kul ' + inr(tot) + ' \u2014 dobara dabayein'; msg.textContent = ''; return; }
      b.disabled = true; msg.textContent = 'Save ho raha hai...';
      try { var r = await opt.save(items, st.date, st.note); opt.state = null; if (opt.done) opt.done(r); }
      catch (x) { msg.textContent = x && x.message ? x.message : 'Save nahi hua'; b.disabled = false; b.removeAttribute('data-ok'); b.textContent = 'Advance save karein'; }
    };
  }
  window.A2ZBulkAdv = { mount: mount };
})();
