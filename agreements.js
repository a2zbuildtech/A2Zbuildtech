/* FILE: agreements.js  (GitHub par isi naam se upload karein; PDF / Word files "agreements" folder me jaati hain) */
/* AGREEMENT FORM: (1) blank PDF / Word download, (2) website par hi online bharna aur admin ko bhejna, (3) bhari hui scan file (PDF / photo) lagana.
 * pub = public website (party / company), staff = staff panel, admin = admin panel. Kaun si file kis page par dikhe wo yahan tay hai.
 * Form ke khane (key) server ki A2Z_Forms.gs ke khano se bilkul milte hain (test se jaanche jaate hain). */
(function () {
  'use strict';
  var LIST = [
    { id: 'company', f: '1_Company_Manpower_Supply_Agreement', t: 'Company ke saath Manpower Supply Agreement', d: 'Company / party ke saath manpower supply ka agreement (rate, payment cycle, safety, retention, dono ki zimmedari).', who: ['pub', 'staff', 'admin'] },
    { id: 'rent', f: '4_Vehicle_Equipment_Rent_Agreement', t: 'Gaadi / Equipment Kiraya Agreement', d: 'Gaadi, machine ya equipment kiraye par dene-lene ka agreement.', who: ['pub', 'staff', 'admin'] },
    { id: 'staffcomm', f: '2_Staff_Supplier_Commission_Agreement', t: 'Staff / Supplier Commission Agreement', d: 'Staff ya supplier ke saath commission ki shartein (kaun si party par kitna commission, kab milega).', who: ['staff', 'admin'] },
    { id: 'labour', f: '3_Labour_Joining_Form_and_Agreement', t: 'Labour Joining Form aur Agreement', d: 'Naye labour / candidate ke joining ka form aur shartein. Labour ke sign / angootha ke saath bharein.', who: ['staff', 'admin'] }
  ];
  /* khane: [key, naam, prakar, zaruri, (chunav)] prakar: s text, t lamba, p mobile, e email, d tarikh, n number, x chunav, a "sahmat hoon" */
  var SEC = {
    contact: ['Sampark / Contact', 1],
    sign: ['Hastakshar / Signature', 1]
  };
  var FORMS = {
    company: { sections: [
      ['Company ki jaankari (द्वितीय पक्ष)', [['companyName', 'Company ka naam · कंपनी का नाम', 's', 1], ['companyAddress', 'Company ka pata · पता', 's', 1], ['companyPan', 'PAN', 's', 0], ['companyGst', 'GSTIN', 's', 0]]],
      ['Sampark karne wale vyakti', [['contactName', 'Naam · नाम', 's', 1], ['designation', 'Pad · पद (Designation)', 's', 0], ['contactPhone', 'Mobile · मोबाइल (10 ank)', 'p', 1], ['email', 'Email (manzoori ki soochna isi par aayegi)', 'e', 0]]],
      ['Kaam ki jagah aur shartein', [['siteName', 'Site / kaam ki jagah ka naam', 's', 1], ['siteAddress', 'Site ka pata', 's', 0], ['startDate', 'Kaam shuru hone ki tarikh', 'd', 1], ['workingDays', 'Ek mahine ke kaam ke din (jaise 26)', 'n', 0], ['supplyDays', 'Maangne ke kitne din me kaamgar milenge', 'n', 0], ['payCycleDays', 'Payment kitne din me (Payment cycle)', 'n', 0], ['otherTerms', 'Koi aur shart / jaankari', 't', 0]]]
    ], rows: true, tail: [['signPlace', 'Sthan · स्थान', 's', 1], ['signDate', 'Tarikh · दिनांक', 'd', 1], ['signName', 'Hastakshar karne wale ka naam', 's', 1], ['signDesignation', 'Pad', 's', 0], ['agree', 'Maine poora agreement padh liya hai aur sab shartein manzoor hain', 'a', 1]] },
    rent: { sections: [
      ['Party ki jaankari', [['partyName', 'Party / Company ka naam', 's', 1], ['address', 'Pata', 's', 1], ['pan', 'PAN', 's', 0], ['gst', 'GSTIN', 's', 0], ['phone', 'Mobile (10 ank)', 'p', 1], ['email', 'Email (manzoori ki soochna isi par aayegi)', 'e', 0]]],
      ['Gaadi / Equipment', [['vehicleType', 'Kya chahiye / kaun si gaadi (jaise JCB, Hywa, Crane)', 's', 1], ['regNo', 'Gaadi number', 's', 0], ['vehicleDetail', 'Model / aur jaankari', 's', 0], ['rateAmount', 'Kiraya (Rs.)', 'n', 1], ['rateUnit', 'Kiraya kis hisaab se', 'x', 1, [['din', 'Per din'], ['ghanta', 'Per ghanta'], ['mahina', 'Per mahina'], ['trip', 'Per trip']]], ['startDate', 'Shuru hone ki tarikh', 'd', 1], ['period', 'Kitne samay ke liye (jaise 3 mahine)', 's', 0], ['siteName', 'Kaam ki jagah (Site)', 's', 1], ['deposit', 'Security deposit (Rs.)', 'n', 0], ['fuelBy', 'Diesel / fuel kaun dega', 'x', 0, [['', '-- chuniye --'], ['owner', 'Gaadi malik'], ['hirer', 'Kiraye par lene wala']]], ['driverBy', 'Driver / operator kaun dega', 'x', 0, [['', '-- chuniye --'], ['owner', 'Gaadi malik'], ['hirer', 'Kiraye par lene wala']]], ['otherTerms', 'Koi aur shart / jaankari', 't', 0]]]
    ], tail: [['signPlace', 'Sthan', 's', 1], ['signDate', 'Tarikh', 'd', 1], ['signName', 'Hastakshar karne wale ka naam', 's', 1], ['agree', 'Maine poora agreement padh liya hai aur sab shartein manzoor hain', 'a', 1]] },
    staffcomm: { sections: [
      ['Staff / Supplier ki jaankari', [['name', 'Poora naam', 's', 1], ['fatherName', 'Pita ka naam', 's', 0], ['phone', 'Mobile (10 ank)', 'p', 1], ['email', 'Email', 'e', 0], ['address', 'Pata', 's', 1], ['pan', 'PAN', 's', 0], ['joiningDate', 'Jodne ki tarikh', 'd', 0], ['commissionNote', 'Commission ki baat / shart (jo tay hui ho)', 't', 0]]]
    ], tail: [['signPlace', 'Sthan', 's', 1], ['signDate', 'Tarikh', 'd', 1], ['signName', 'Hastakshar karne wale ka naam', 's', 1], ['agree', 'Maine poora agreement padh liya hai aur sab shartein manzoor hain', 'a', 1]] },
    labour: { sections: [
      ['Labour ki jaankari', [['name', 'Poora naam', 's', 1], ['fatherName', 'Pita ka naam', 's', 0], ['dob', 'Janm tarikh', 'd', 0], ['mobile', 'Mobile (10 ank)', 'p', 1], ['address', 'Pata', 's', 1], ['trade', 'Kaam / trade (jaise Welder, Helper)', 's', 1], ['wageDay', 'Roz ki mazdoori (Rs.)', 'n', 0], ['joiningDate', 'Joining ki tarikh', 'd', 1]]],
      ['Kaam ki jagah aur sampark', [['partyName', 'Kis company / party ke paas', 's', 0], ['siteName', 'Site', 's', 0], ['emergencyName', 'Emergency me kise batayein (naam)', 's', 0], ['emergencyPhone', 'Unka mobile', 'p', 0]]]
    ], tail: [['signPlace', 'Sthan', 's', 1], ['signDate', 'Tarikh', 'd', 1], ['signName', 'Labour ka naam (hastakshar)', 's', 1], ['agree', 'Labour ne poora agreement padh / sun liya hai aur sab shartein manzoor hain', 'a', 1]] }
  };
  var STATUS = { 'new': ['Naya', 'warn'], seen: ['Dekha gaya', ''], approved: ['Manzoor', 'good'], rejected: ['Mana kiya', 'bad'] };
  void SEC;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10); }
  function byId(id) { var r = null; LIST.forEach(function (x) { if (x.id === id) r = x; }); return r; }
  function allFields(id) { var o = []; FORMS[id].sections.forEach(function (s) { o = o.concat(s[1]); }); return o.concat(FORMS[id].tail); }

  function cards(aud) {
    return '<div class="cards">' + LIST.filter(function (x) { return x.who.indexOf(aud) >= 0; }).map(function (x) {
      var canFill = aud !== 'admin' && FORMS[x.id];
      return '<div class="card"><h3>' + esc(x.t) + '</h3><p>' + esc(x.d) + '</p><p class="agr-btns">' +
        (canFill ? '<button type="button" class="btn sm" data-agr="open" data-id="' + x.id + '">✍ Website par hi bharein aur bhejein</button> ' : '') +
        '<a class="btn sm sec" href="agreements/' + x.f + '.pdf" target="_blank" rel="noopener">PDF kholein / print</a> <a class="btn sm sec" href="agreements/' + x.f + '.docx" download>Word (download)</a></p></div>';
    }).join('') + '</div>';
  }
  function html(aud) {
    return '<div class="agr-wrap" data-aud="' + aud + '">' + cards(aud) + '</div><p class="note agr-note">' + (aud === 'admin' ? 'Ye namoone hain: vakeel se jaanch karwakar stamp paper par chhapwayein. Party / staff ke online bhare hue form neeche "Aaye hue forms" me dikhte hain.' : 'Aap form website par hi bharkar seedha hamein bhej sakte hain (print ya mail ki zaroorat nahi). Chahein to blank PDF / Word download karke bharein aur bhari hui copy (scan / photo) form ke saath laga dein; wo hamare surakshit Google Drive me jati hai. Final shartein signed agreement me hi tay hoti hain.') + '</p>';
  }

  function fieldHtml(d, v) {
    var k = d[0], lab = d[1], t = d[2], req = d[3], name = 'agr_' + k, rq = req ? ' <span class="agr-req">*</span>' : '';
    if (t === 'a') return '<label class="agr-agree span-all"><input type="checkbox" data-af="' + k + '"' + (v ? ' checked' : '') + '> <span>' + esc(lab) + rq + '</span></label>';
    if (t === 't') return '<label class="span-all">' + esc(lab) + rq + '<textarea data-af="' + k + '" rows="3" maxlength="1000">' + esc(v) + '</textarea></label>';
    if (t === 'x') return '<label>' + esc(lab) + rq + '<select data-af="' + k + '">' + d[4].map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v || d[4][0][0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
    var type = t === 'd' ? 'date' : t === 'n' ? 'number' : t === 'e' ? 'email' : t === 'p' ? 'tel' : 'text';
    return '<label>' + esc(lab) + rq + '<input data-af="' + k + '" type="' + type + '"' + (t === 'n' ? ' min="0" step="any" inputmode="decimal"' : '') + (t === 'p' ? ' inputmode="numeric" maxlength="14" autocomplete="tel"' : '') + (t === 's' ? ' maxlength="250"' : '') + ' value="' + esc(v) + '" name="' + name + '"></label>';
  }
  function formHtml(id, st) {
    var F = FORMS[id], m = byId(id), h = '<div class="agr-form"><div class="row between"><h3>' + esc(m.t) + '</h3><button type="button" class="btn sm sec" data-agr="back">← Peeche</button></div>' +
      '<p class="sm mu">Jahan <span class="agr-req">*</span> hai wo bharna zaruri hai. Pehle <a href="agreements/' + m.f + '.pdf" target="_blank" rel="noopener">poora agreement (PDF)</a> padh lein.</p><form data-agr-form="' + id + '" novalidate>';
    F.sections.forEach(function (s) { h += '<fieldset class="agr-fs"><legend>' + esc(s[0]) + '</legend><div class="agr-grid">' + s[1].map(function (d) { return fieldHtml(d, st.v[d[0]]); }).join('') + '</div></fieldset>'; });
    if (F.rows) {
      h += '<fieldset class="agr-fs"><legend>Kaamgaron ki dar (Anusuchi-1): trade aur mahine ki dar</legend><div class="agr-rows">' + st.rows.map(function (r, i) {
        return '<div class="agr-row"><input data-ar="' + i + '" data-rk="trade" placeholder="Trade (jaise Welder)" maxlength="60" value="' + esc(r.trade) + '"><input data-ar="' + i + '" data-rk="rate" type="number" min="0" step="any" inputmode="decimal" placeholder="Dar Rs./mahina" value="' + esc(r.rate) + '"><input data-ar="' + i + '" data-rk="note" placeholder="Note (ho to)" maxlength="80" value="' + esc(r.note) + '"><button type="button" class="btn sm sec" data-agr="delrow" data-i="' + i + '" aria-label="Line hatayein">✕</button></div>';
      }).join('') + '</div><button type="button" class="btn sm sec" data-agr="addrow">+ Ek aur trade jodein</button></fieldset>';
    }
    h += '<fieldset class="agr-fs"><legend>Hastakshar / Sahmati</legend><div class="agr-grid">' + F.tail.map(function (d) { return fieldHtml(d, st.v[d[0]]); }).join('') + '</div></fieldset>';
    h += '<fieldset class="agr-fs"><legend>Bhari hui / signed copy lagayein (zaruri nahi)</legend><p class="sm mu">PDF, JPG ya PNG; ek file 1.5 MB tak, zyada se zyada 3 file. Ye seedha hamare surakshit Google Drive me jati hai.</p>' +
      '<input type="file" data-agr-file accept=".pdf,image/jpeg,image/png" multiple><ul class="agr-files">' + st.files.map(function (f, i) { return '<li>' + esc(f.name) + ' <span class="mu">(' + Math.round(f.size / 1024) + ' KB)</span> <button type="button" class="btn sm sec" data-agr="delfile" data-i="' + i + '">Hatayein</button></li>'; }).join('') + '</ul></fieldset>';
    h += '<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="msg" data-agr-msg role="alert"></div><div class="row"><button type="submit" class="btn" data-agr="send">Form bhej dein</button><button type="button" class="btn sec" data-agr="back">Rehne dein</button></div></form></div>';
    return h;
  }
  function wrapState(w) { return w._agr = w._agr || { id: '', v: {}, rows: [{ trade: '', rate: '', note: '' }], files: [], busy: false }; }
  function paint(w) { var st = wrapState(w); w.innerHTML = st.id ? (st.done ? doneHtml(st) : formHtml(st.id, st)) : cards(w.dataset.aud); }
  function doneHtml(st) { return '<div class="card agr-done"><h3>✓ Form bhej diya gaya</h3><p>Aapka "' + esc(byId(st.id).t) + '" form hamein mil gaya. ' + (st.aud === 'pub' ? 'Hum jaanch karke sampark karenge; manzoor hone par aapki email par soochna aayegi.' : 'Admin ko dikh jayega. Halat neeche "Meri bheji hui forms" me dekhein.') + '</p><button type="button" class="btn sm" data-agr="back">Theek hai</button></div>'; }
  function collect(w) {
    var st = wrapState(w); w.querySelectorAll('[data-af]').forEach(function (el) { st.v[el.dataset.af] = el.type === 'checkbox' ? el.checked : el.value; });
    w.querySelectorAll('[data-ar]').forEach(function (el) { st.rows[+el.dataset.ar][el.dataset.rk] = el.value; }); return st;
  }
  function setMsg(w, t, ok) { var m = w.querySelector('[data-agr-msg]'); if (m) { m.textContent = t || ''; m.className = 'msg' + (ok ? ' ok' : ''); } }
  function host(aud) { return (window.A2ZAgrHost && window.A2ZAgrHost[aud]) || null; }
  function readFile(f) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).replace(/^data:[^,]*,/, '')); }; r.onerror = function () { rej(new Error('File padh nahi pai')); }; r.readAsDataURL(f); }); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-agr]'); if (!b) return;
    var w = b.closest('.agr-wrap'); if (!w) return; var st = wrapState(w), a = b.dataset.agr;
    if (a === 'open') { st.id = b.dataset.id; st.aud = w.dataset.aud; st.done = false; st.v = { signDate: today() }; st.rows = [{ trade: '', rate: '', note: '' }]; st.files = []; paint(w); w.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (a === 'back') { if (st.id && !st.done && !window.confirm('Bhara hua form chhod dein? (bhejne se pehle ki jaankari hat jayegi)')) return; st.id = ''; paint(w); }
    else if (a === 'addrow') { collect(w); if (st.rows.length < 15) st.rows.push({ trade: '', rate: '', note: '' }); paint(w); }
    else if (a === 'delrow') { collect(w); st.rows.splice(+b.dataset.i, 1); if (!st.rows.length) st.rows.push({ trade: '', rate: '', note: '' }); paint(w); }
    else if (a === 'delfile') { collect(w); st.files.splice(+b.dataset.i, 1); paint(w); }
  });
  document.addEventListener('change', function (e) {
    var inp = e.target.closest('[data-agr-file]'); if (!inp) return; var w = inp.closest('.agr-wrap'), st = collect(w);
    var picked = Array.prototype.slice.call(inp.files || []); inp.value = '';
    (function next(i) {
      if (i >= picked.length) { paint(w); return; }
      var f = picked[i];
      if (st.files.length >= 3) { setMsg(w, 'Zyada se zyada 3 file laga sakte hain'); paint(w); return; }
      if (!/\.(pdf|jpe?g|png)$/i.test(f.name) || !/^(application\/pdf|image\/jpeg|image\/png)$/.test(f.type)) { setMsg(w, '"' + f.name + '": sirf PDF, JPG ya PNG'); next(i + 1); return; }
      if (f.size > 1500000) { setMsg(w, '"' + f.name + '" 1.5 MB se badi hai. Chhoti file ya kam quality ki photo lagayein.'); next(i + 1); return; }
      readFile(f).then(function (d) { st.files.push({ name: f.name, size: f.size, data: d }); next(i + 1); }, function (x) { setMsg(w, x.message); next(i + 1); });
    })(0);
  });
  document.addEventListener('submit', function (e) {
    var fm = e.target.closest('[data-agr-form]'); if (!fm) return; e.preventDefault();
    var w = fm.closest('.agr-wrap'), st = collect(w), id = fm.dataset.agrForm, F = FORMS[id], h = host(st.aud);
    if (st.busy) return;
    var miss = allFields(id).filter(function (d) { return d[3] && (d[2] === 'a' ? !st.v[d[0]] : !String(st.v[d[0]] == null ? '' : st.v[d[0]]).trim()); });
    if (miss.length) { setMsg(w, miss[0][2] === 'a' ? 'Bhejne ke liye "maine agreement padh liya / sab shartein manzoor hain" par tick karein.' : 'Zaruri khana bharein: ' + miss[0][1].split(' (')[0]); var el = w.querySelector('[data-af="' + miss[0][0] + '"]'); if (el) el.focus(); return; }
    if (st.aud === 'pub' && !String(st.v.email || '').trim()) { setMsg(w, 'Apni email likhein: manzoori ki soochna usi par aayegi.'); var em = w.querySelector('[data-af="email"]'); if (em) em.focus(); return; }
    if (F.rows && !st.rows.some(function (r) { return String(r.trade).trim(); })) { setMsg(w, 'Kam se kam ek trade aur uski dar likhein.'); return; }
    if (!h) { setMsg(w, 'Abhi form bhejne ki suvidha chalu nahi hai. Neeche se PDF / Word download karke bharein.'); return; }
    st.busy = true; var btn = fm.querySelector('[data-agr=send]'); if (btn) btn.disabled = true; setMsg(w, 'Bhej rahe hain...', true);
    var body = { ftype: id, data: st.v, rows: F.rows ? st.rows.filter(function (r) { return String(r.trade).trim(); }) : undefined, files: st.files.map(function (f) { return { name: f.name, data: f.data }; }), website: (fm.querySelector('[name=website]') || {}).value || '' };
    Promise.resolve(h(body)).then(function () { st.busy = false; st.done = true; paint(w); w.scrollIntoView({ block: 'start' }); if (window.A2ZAgr.onSent) window.A2ZAgr.onSent(st.aud); }, function (x) { st.busy = false; if (btn) btn.disabled = false; setMsg(w, (x && x.message) || 'Form nahi ja saka. Thodi der baad dobara koshish karein.'); });
  });

  /* ---- admin / staff ke liye: bhare hue form ka vivaran ---- */
  function detail(f) {
    var F = FORMS[f.ftype]; if (!F) return '';
    var rows = allFields(f.ftype).filter(function (d) { return d[2] !== 'a'; }).map(function (d) { var v = f.data && f.data[d[0]]; if (d[2] === 'x') { var o = d[4].filter(function (y) { return y[0] === v; })[0]; v = o ? o[1] : v; } return v ? '<tr><th>' + esc(d[1].split(' (')[0]) + '</th><td>' + esc(v) + '</td></tr>' : ''; }).join('');
    var rt = (f.rows || []).length ? '<h4>Kaamgaron ki dar</h4><table><thead><tr><th>Trade</th><th class="n">Dar (Rs./mahina)</th><th>Note</th></tr></thead><tbody>' + f.rows.map(function (r) { return '<tr><td>' + esc(r.trade) + '</td><td class="n">' + esc(r.rate) + '</td><td>' + esc(r.note) + '</td></tr>'; }).join('') + '</tbody></table>' : '';
    return '<table class="agr-detail"><tbody>' + rows + '<tr><th>Sahmati</th><td>' + (f.data && f.data.agree ? 'Haan, sab shartein manzoor' : '-') + '</td></tr></tbody></table>' + rt;
  }
  function statusPill(s) { var x = STATUS[s] || STATUS['new']; return '<span class="pill ' + x[1] + '">' + x[0] + '</span>'; }
  function title(id) { var m = byId(id); return m ? m.t : id; }
  window.A2ZAgr = { list: LIST, forms: FORMS, html: html, detail: detail, statusPill: statusPill, title: title, status: STATUS };
})();
