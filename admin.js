/* FILE: admin.js  (GitHub par isi naam se upload karein) */
/* A2Z Build Tech - admin console */
(function () {
  'use strict';
  var $ = P.$, $$ = P.$$, esc = P.esc, inr = P.inr, nf = P.nf, api = P.api;
  function tabGet() { try { return localStorage.getItem('a2z_tab_admin') || 'dash'; } catch (e) { return 'dash'; } }
  function tabPut(t) { try { localStorage.setItem('a2z_tab_admin', t); } catch (e) { /* koi baat nahi */ } }
  var S = { sel: {}, tm: null, tmDate: '', copyRes: null, enq: 'all', pr: null, data: null, month: P.thisMonth(), tab: tabGet(), panel: null, open: {}, f: { party: '', staff: '', q: '' }, kj: { k: 'party', q: '', trade: '', st: '' }, challenge: null, sentTo: '', armed: null, sec: null, hzParty: '', hz: null, pph: '', pdocs: {}, sph: {}, dstate: {}, master: { d: null, st: { pm: P.thisMonth() } }, mach: { party: '', f: null }, kit: { party: '', sel: {}, left: false, aad: 'full', bnk: 'full', photo: true, docs: { aadhaar: 1, aadhaarBack: 1, pan: 1, marksheet: 1, bank: 1, police: 1, medical: 1, resume: 1, other: 1 }, ok: false, busy: false, msg: '', cache: {} }, khata: { d: null, month: P.thisMonth(), err: '' }, online: { sel: {} } };
  var TABS = [['dash', 'Overview'], ['master', 'Poora Dashboard'], ['khata', 'Khata (Bank me bacha)'], ['online', 'Online Payment (UPI / NEFT)'], ['sbi', 'SBI Current Khata (Guide)'], ['khoj', 'Khoj (Company / Candidate)'], ['appr', 'Approvals'], ['visit', 'Marketing Diary (mulakat / kharch)'], ['madv', 'Partner Advance (kharch ka paisa)'], ['enq', 'Enquiry'], ['parties', 'Party / Company'], ['staff', 'Staff aur links'], ['cands', 'Candidates'], ['kit', 'Company Kit (Form + Document)'], ['machine', 'Machine / Gaadi (party ka kharcha)'], ['hazri', 'Hazri (Daily)'], ['duty', 'Duty / Location'], ['scan', 'Scan IN / OUT'], ['shift', 'Shift (Day / Night)'], ['work', 'Daily Kaam'], ['pay', 'Payouts'], ['sup', 'Supplier (Site-wise)'], ['ids', 'ID dekhein'], ['money', 'Hisaab (aaya/gaya)'], ['gst', 'GST / Sarkari Tax'], ['inv', 'Invoices (GST bill)'], ['ext', 'Overtime / Bonus'], ['reg', 'Registers (Muster/Wage)'], ['owners', 'Owners ka hissa'], ['efund', 'Emergency Fund (30% net profit)'], ['remind', 'Reminder'], ['set', 'Settings'], ['prates', 'Website ke rate'], ['agr', 'Agreement / Forms'], ['audit', 'Auditor (Len-den + Kisne kya kiya)'], ['comply', 'Kanoon / Compliance (MP)'], ['pprofit', 'Party-wise Kamai'], ['sec', 'Suraksha (Alert)'], ['plogin', 'Partner login (teeno partner)'], ['naksha', 'Naksha (Drawing)'], ['help', 'Madad (Help)']];
  var TYPE = { agent: 'Staff (agent)', supplier: 'Manpower supplier', supervisor: 'Site supervisor', office: 'Office staff' };
  var WHERE = function (t) { return t === 'office' ? '<span class="pill good">Office staff</span>' : t === 'supplier' ? '<span class="pill">Manpower supplier</span>' : '<span class="pill warn">Site / Jagah ka staff</span>'; };
  var CMODE = { percent: 'Percent (%)', fixed: 'Fixed rate (trade-wise)', none: 'Koi hissa nahi (admin tay karega)' };
  function cmLabel(x) {
    if (x.commMode === 'percent') return x.pct + '%';
    if (x.commMode === 'fixed') return 'Fixed: ' + (x.fixedRates || []).map(function (r) { return r.trade + ' \u20b9' + r.rate; }).join(', ');
    if (x.commMode === 'none') return 'Koi hissa nahi';
    return 'Tay nahi \u26a0';
  }
  function fixRow(r) {
    r = r || { trade: '', rate: '' };
    return '<tr><td><input class="fr-trade" list="tradeList" value="' + esc(r.trade) + '" placeholder="Trade (jaise Fitter)" aria-label="Trade"></td><td><input class="fr-rate" type="number" min="0" step="any" value="' + esc(r.rate) + '" aria-label="Fixed rate per candidate per din"></td><td><button type="button" class="link danger" data-act="delfix">Hatayein</button></td></tr>';
  }
  /* commission ka option: percent / fixed (trade-wise) / koi nahi. Zaroori hai - pehle se kuch chuna nahi hota */
  function commBox(s, defPct, pctName) {
    var m = s.commMode || '', fr = (s.fixedRates && s.fixedRates.length) ? s.fixedRates : [null];
    return '<div class="span-all commbox"><label>Commission ka tareeka (zaroori)<select name="commMode" class="cm-sel"><option value=""' + (m ? '' : ' selected') + '>\u2014 chuniye \u2014</option><option value="percent"' + (m === 'percent' ? ' selected' : '') + '>1. Percent: pool ka % (naam + party ke saath hisaab)</option><option value="fixed"' + (m === 'fixed' ? ' selected' : '') + '>2. Fixed rate: har candidate ka trade-wise fixed \u20b9/din</option><option value="none"' + (m === 'none' ? ' selected' : '') + '>3. Koi hissa nahi (admin hi tay karta hai)</option></select></label>' +
      '<label class="cm-pct"' + (m === 'percent' ? '' : ' hidden') + '>Commission % (khali = default ' + defPct + '%)<input name="' + (pctName || 'commissionPct') + '" type="number" step="any" min="0" max="100" value="' + esc(s.commissionPct == null ? '' : s.commissionPct) + '"></label>' +
      '<div class="cm-fix"' + (m === 'fixed' ? '' : ' hidden') + '><p class="sm mu">Har trade ka ek rate (\u20b9 per candidate per din). Candidate kitne bhi ho, rate wahi rahega. Jo trade yahan nahi likha uska commission 0 aayega aur warning dikhegi.</p><div class="scroll"><table><thead><tr><th>Trade</th><th>Rate \u20b9/din</th><th></th></tr></thead><tbody class="fixRows">' + fr.map(fixRow).join('') + '</tbody></table></div><div class="row"><button type="button" class="btn sm sec" data-act="addfix">+ Trade</button></div></div>' +
      '<p class="sm mu cm-none"' + (m === 'none' ? '' : ' hidden') + '>Is staff / supplier ko koi hissa nahi banega. Poora hissa firm ka rahega.</p></div>';
  }
  function commRead(root) {
    var m = $('.cm-sel', root).value;
    return { commMode: m, fixedRates: m === 'fixed' ? $$('.fixRows tr', root).map(function (tr) { return { trade: $('.fr-trade', tr).value.trim(), rate: $('.fr-rate', tr).value }; }).filter(function (r) { return r.trade; }) : [] };
  }
  function commShow(box) {
    var m = $('.cm-sel', box).value;
    $('.cm-pct', box).hidden = m !== 'percent'; $('.cm-fix', box).hidden = m !== 'fixed'; $('.cm-none', box).hidden = m !== 'none';
  }
  var armT;

  /* ---------- small helpers ---------- */
  function unit() { return S.data.settings.perDay ? '\u20b9/din' : '\u20b9/mahina'; }

  /* ---------- photo / ID card ---------- */
  async function adminPhoto(kind, id) {
    var key = kind + id; if (S.sph[key]) return S.sph[key];
    var r = await api('POST', '/api/admin/photo', { kind: kind, id: id }); S.sph[key] = r.photo || ''; return S.sph[key];
  }
  function photoBox(dataUrl, hint) { return '<div><div class="photo-box" id="pbox">' + (dataUrl ? '<img alt="photo" src="' + esc(dataUrl) + '">' : esc(hint || 'Photo')) + '</div><label class="btn sec sm file-btn mt6">Photo chunein<input type="file" id="pfile" accept="image/*" class="hide"></label> <label class="btn sec sm file-btn mt6">&#128247; Camera se photo<input type="file" id="pfileCam" accept="image/*" capture="user" class="hide"></label></div>'; }
  function personFields(c) {
    return '<div class="sec-h span-all">Poori jankari</div>' + fld('father', 'Pita / pati ka naam', c.father) + fld('dob', 'Janm tithi', c.dob, { type: 'date' }) + fld('address', 'Pata', c.address) +
      fld('aadhaar', 'Aadhaar (12 ank)', c.aadhaar) + fld('bank', 'Bank khata', c.bank) + fld('ifsc', 'IFSC', c.ifsc) + fld('upi', 'UPI ID', c.upi);
  }
  function aprBtn(a) { return a === 'approved' ? '<span class="pill good">approve</span>' : a === 'rejected' ? '<span class="pill bad">reject</span>' : '<span class="pill warn">approval baaki</span>'; }

  function catName(id) { var l = (S.data && S.data.workcats) || [], n = id === 'mech' ? 'Mechanical' : id === 'civil' ? 'Civil' : id; l.forEach(function (x) { if (x.id === id) n = x.name; }); return n; }
  function party(id) { return S.data.parties.filter(function (p) { return p.id === id; })[0]; }

  /* "Kaam ho gaya" ki chhoti screen ke liye details */
  function partyOf(id) { return S.data.parties.filter(function (p) { return p.id === id; })[0]; }
  function sumRows(kind, id) {
    var r;
    if (kind === 'staff') { r = staff(id); if (!r) return null; return [['ID', r.serial || ''], ['Naam', r.name], ['Mobile (login ID)', r.phone], ['Prakar', TYPE[r.type] || r.type], ['Commission ka tareeka', cmLabel(Object.assign({}, r, { pct: r.commissionPct == null ? S.data.settings.commissionPct : r.commissionPct }))], ['Fixed vetan / mahina', r.fixedPay ? inr(r.fixedPay) : ''], ['Halat', r.regStatus === 'pending' ? 'Approval baaki' : 'Chalu']]; }
    if (kind === 'candidates') { r = cand(id); if (!r) return null; var p = partyOf(r.partyId); return [['Candidate ID', r.serial || ''], ['Naam', r.name], ['Mobile', r.mobile], ['Trade', r.trade], ['Party / Site', p ? p.name : ''], ['Staff / Supplier', r.staffId ? whoS(r.staffId) : 'Direct (company)'], ['Join date', r.joinDate || ''], ['Halat', r.approval === 'pending' ? 'Approval baaki' : r.status === 'left' ? 'Kaam chhod diya' : 'Kaam par']]; }
    if (kind === 'parties') { r = partyOf(id); if (!r) return null; return [['Party ID', r.serial || ''], ['Naam', r.name], ['Mobile', r.phone], ['Contact', r.contact || ''], ['Trade ke rate', String((r.rates || []).length)]]; }
    return null;
  }
  async function doneSum(kind, id, title) { var rows = sumRows(kind, id); if (rows) P.done(title, rows); else P.toast(title); }
  function whoS(id, name) { var s = id ? staff(id) : null; return s ? s.name + (s.serial ? ' (' + s.serial + ')' : '') : (name || 'Direct'); }
  function cand(id) { return S.data.candidates.filter(function (p) { return p.id === id; })[0]; }
  function staff(id) { return S.data.staff.filter(function (p) { return p.id === id; })[0]; }
  function fld(name, label, val, o) {
    o = o || {};
    return '<label>' + esc(label) + '<input name="' + name + '" type="' + (o.type || 'text') + '" value="' + esc(val == null ? '' : val) + '"' + (o.step ? ' step="' + o.step + '"' : '') + (o.min != null ? ' min="' + o.min + '"' : '') + (o.max != null ? ' max="' + o.max + '"' : '') + (o.req ? ' required' : '') + (o.list ? ' list="' + o.list + '"' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : ' autocomplete="off"') + (o.inputmode ? ' inputmode="' + o.inputmode + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>' + (window.A2ZHints ? A2ZHints.html(o.hint === undefined ? name : o.hint) : '') + '</label>';
  }
  function sel(name, label, opts, val) {
    return '<label>' + esc(label) + '<select name="' + name + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val == null ? '' : val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
  }
  function purgePanel(col, r, what, lost) {
    return '<h3>' + esc(r.name) + ' ko hamesha ke liye hatayein</h3><div class="note bad"><b>Dhyan:</b> ye wapas nahi aayega. Hat jayega: ' + esc(lost) + '. Purane mahine ke report / total badal sakte hain. Pehle Excel download kar lein. Sirf kaam band karna ho to "Edit" me Halat = Band karein (itihaas bacha rehta hai).</div><p class="sm">Surakshit delete 2 kadam me hota hai: (1) neeche poora naam likhkar <b>"OTP bhejein"</b> dabayein, (2) admin ki email par aaya 6 ank ka OTP daalkar delete karein. Bina OTP kuch delete nahi hota.</p><form data-form="purge" class="grid"><input type="hidden" name="col" value="' + col + '"><input type="hidden" name="id" value="' + esc(r.id) + '">' + fld('confirm', 'Poora naam likhein: ' + r.name, '', { req: 1 }) + '<div class="row"><button class="btn sec" type="button" data-act="purgeotp">OTP bhejein</button></div>' + fld('otp', 'Email par aaya OTP (6 ank)', '', { inputmode: 'numeric', auto: 'one-time-code', req: 1 }) + '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn bad" type="submit">Haan, OTP ke saath hamesha ke liye hatayein</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
  }
  function partyOpts(blank) { return (blank ? [['', blank]] : []).concat(S.data.parties.filter(function (p) { return p.active !== false; }).map(function (p) { return [p.id, p.name]; })); }
  function staffOpts(blank) { return [['', blank || '— koi nahi —']].concat(S.data.staff.map(function (s) { return [s.id, s.name]; })); }
  /* password wale staff ka personal link (ID + password se khulta hai); bina password wale ka purana seedha link */
  function link(s) { var b = location.origin + location.pathname.replace(/[^\/]*$/, '') + 'staff.html#'; return s.hasPass && s.serial ? b + 'u=' + s.serial : b + s.token; }
  function lineOf(id) { return S.data.report.lines.filter(function (l) { return l.id === id; })[0]; }
  function dayOf(id) { var a = S.data.attendance[id]; return a ? a.days : 0; }

  /* ---------- boot and login ---------- */
  async function boot() {
    $('#month').value = S.month;
    try {
      if (P.hasAdminToken()) {
        /* login pehle se hai: aakhri data turant dikhao, naya peeche se aata rahe. Pehli baar (data nahi) to seedha data mangao (health / me ke alag round-trip nahi). */
        if (await showSnap()) return;
        return await load();
      }
      var h = await api('GET', '/api/health');
      if (h.needsSetup) return setupScreen();
      loginScreen();
    } catch (e) {
      if (e && e.status === 401) return loginScreen();
      $('#app').innerHTML = '<div class="note warn">' + esc(e.message) + (e && e.offline ? '<br>Pehli baar ke liye internet chahiye. Ek baar khulne ke baad aakhri data offline bhi dikhega.' : '') + '</div>';
    }
  }
  function shell(on) { $('#tabs').classList.toggle('hide', !on); $('#topTools').classList.toggle('hide', !on); }

  function setupScreen() {
    shell(false);
    $('#app').innerHTML = '<div class="sheet login"><h2>Pehli baar setup</h2><p class="mu sm">Google Apps Script ki Script Properties me aapne jo SETUP_CODE rakha hai wo daalein, phir apna username, password aur us email ka pata jahan OTP aana chahiye.</p>' +
      '<form data-form="setup" class="grid">' + fld('code', 'Setup code', '', { req: 1 }) + fld('user', 'Username', '', { req: 1, auto: 'username' }) +
      '<label>Password (10+ akshar, akshar + ank)<input name="pass" type="password" required autocomplete="new-password"></label>' +
      fld('email', 'OTP ki email (yahin OTP aayega)', '', { req: 1, type: 'email', auto: 'email' }) +
      '<div class="msg" id="msg" role="alert"></div><button class="btn" type="submit">Account banayein</button></form></div>';
  }
  function loginScreen() {
    shell(false); S.challenge = null; P.sync(null);
    $('#app').innerHTML = '<div class="sheet login"><h2>Admin login</h2><form data-form="login" class="grid">' + fld('user', 'Username', decodeURIComponent((location.hash || '').slice(1)).replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 40), { req: 1, auto: 'username' }) +
      '<input type="hidden" name="only" value="' + esc(LOCKU) + '"><label>Password<input name="pass" type="password" required autocomplete="current-password"></label><div class="msg" id="msg" role="alert"></div><button class="btn" type="submit">Aage badhein, OTP email par bhejein</button></form></div>';
    if (LOCKU) { var ui = $('input[name=user]'); if (ui) ui.readOnly = true; }
  }
  var LOCKU = decodeURIComponent((location.hash || '').slice(1)).replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 40);   // apna personal link (admin.html#username): sirf wahi username
  function otpScreen() {
    $('#app').innerHTML = '<div class="sheet login"><h2>OTP daalein</h2><p class="mu sm">6 ank ka OTP ' + esc(S.sentTo) + ' par bheja gaya hai. 5 minute me expire hoga.</p>' +
      '<form data-form="otp" class="grid">' + fld('otp', 'OTP', '', { req: 1, inputmode: 'numeric', auto: 'one-time-code' }) + '<div class="msg" id="msg" role="alert"></div><button class="btn" type="submit">Login karein</button></form>' +
      '<div class="row"><button class="link" data-act="resend">OTP dobara bhejein</button><button class="link" data-act="relogin">Peeche</button></div></div>';
    $('input[name=otp]').focus();
  }

  async function load() {
    S.ver = (S.ver || 0) + 1;
    S.data = await api('GET', '/api/admin/data?month=' + S.month);
    S.snapAt = Date.now(); snapSave(); S.pend = null; P.sync(null);
    S.hz = null; S.hzKeep = null; S.ledger = null;
    render();
  }

  /* ---------- aakhri data turant + peeche se chupke update (phone me chhota database) ---------- */
  var bgBusy = '', bgTimer = null, bgOn = false;
  function snapKey(m) { return 'admin:' + (m || S.month); }
  function snapSave(m, d) { if (d || S.data) P.snap.set(snapKey(m), d || S.data); }
  function resetView() { S.hz = null; S.hzKeep = null; S.ledger = null; }
  async function showSnap() {
    var r = await P.snap.get(snapKey()); if (!r) return false;
    try { S.data = r.d; S.snapAt = r.t; resetView(); render(); }
    catch (e) { S.data = null; P.snap.clear('admin:'); return false; }
    P.sync('syncing', r.t); startBg(); bgLoad(); return true;
  }
  async function loadFast() {
    var r = await P.snap.get(snapKey());
    if (r) { try { S.data = r.d; S.snapAt = r.t; resetView(); render(); P.sync('syncing', r.t); bgLoad(); return; } catch (e) { S.data = null; } }
    await load();
  }
  /* user kuch likh raha ho / panel khula ho to screen mat badlo, thodi der baad badlo */
  function busyUI() {
    if (S.panel || S.tab === 'help') return true;
    if (document.querySelector('[data-act=tk]:checked, [data-wact=wtk]:checked, [data-wrem]:focus')) return true;
    if (S.hz && S.hz.dirty && Object.keys(S.hz.dirty).length) return true;
    var ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && ae.closest && ae.closest('#app') && ae.type !== 'checkbox' && ae.type !== 'radio') return true;
    var WS = window.A2ZWork && window.A2ZWork.st; if (S.tab === 'work' && WS && (WS.open || WS.rev || WS.mail)) return true;
    if (document.querySelector('.imged-ov, #slipmodal, #doneBox, .modal')) return true;
    if (S.dstate && (S.dstate.view || S.dstate.close)) return true;
    return false;
  }
  function applyData(d) {
    if (JSON.stringify(d) === JSON.stringify(S.data)) return;
    var y = window.scrollY; S.data = d; resetView(); render(); window.scrollTo(0, y);
  }
  function applyPend() {
    if (!S.pend) return;
    if (busyUI()) { setTimeout(applyPend, 6000); return; }
    var d = S.pend; S.pend = null; applyData(d); P.sync('ok', S.snapAt);
  }
  async function bgLoad() {
    var month = S.month; if (!S.data || bgBusy === month) return; bgBusy = month;
    var v0 = S.ver || 0;
    try {
      var d = await api('GET', '/api/admin/data?month=' + month, null, null, { silent: true });
      if (month !== S.month || (S.ver || 0) !== v0 || !S.data) return;       // beech me mahina badla ya koi kaam hua: ye purana jawab hai, chhod do
      S.snapAt = Date.now(); snapSave(month, d);
      if (busyUI()) { S.pend = d; setTimeout(applyPend, 6000); } else { S.pend = null; applyData(d); P.sync('ok', S.snapAt); }
    } catch (e) {
      if (e && e.status === 401) { S.data = null; P.sync(null); loginScreen(); P.toast('Login ka samay khatam ho gaya. Dobara login karein.'); }
      else P.sync('offline', S.snapAt);
    } finally { if (bgBusy === month) bgBusy = ''; }
  }
  function startBg() {
    if (bgOn) return; bgOn = true;
    bgTimer = setInterval(function () { if (!document.hidden && navigator.onLine !== false && S.data) bgLoad(); }, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && S.data) bgLoad(); });
    window.addEventListener('online', function () { if (S.data) bgLoad(); });
    window.addEventListener('offline', function () { if (S.data) P.sync('offline', S.snapAt); });
  }

  /* ---------- views ---------- */
  var V = {};
  V.dash = function () {
    var d = S.data, r = d.report, f = r.firm, act = d.candidates.filter(function (c) { return c.status !== 'left'; }).length, h = '';
    h += dashTop(act) + '<h3 class="dsec">Poora hisaab (' + P.monthName(S.month) + ')</h3>';
    h += '<div class="cards">' +
      kpi('Candidates (active)', act) + kpi('Company ka bill', inr(f.bill)) + kpi('Candidates ko wage', inr(f.pay)) + kpi('Pool (margin + company %)', inr(f.pool)) + kpi('Net profit (kharch ke baad)', inr(f.distributable)) + kpi('Emergency fund (' + f.emergencyPct + '%)', inr(f.emergency)) + kpi('Teeno owners ko bacha', inr(f.ownersNet)) + '</div>';
    h += todayCard();
    h += '<div class="row"><button class="btn sec" data-act="xall">Sab kuch ek Excel me (is mahine ka)</button></div>';
    if (d.pendingCount) h += '<div class="note warn row between"><span><b>' + d.pendingCount + '</b> cheezein aapke approval ke intezaar me hain (staff registration, candidate, hazri, rate request).</span><button class="btn sm" data-act="tab" data-id="appr">Approvals kholein</button></div>';
    h += checkupHtml();
    var z0 = (d.worklogs || []).filter(function (l) { return (l.labour || []).some(function (x) { return !(Number(x.rate) > 0); }); }).length; if (z0) h += '<div class="note warn row between"><span><b>' + z0 + '</b> Daily Kaam entry me labour ka rate 0 hai, isliye munafa galat (zyada) dikh sakta hai.</span><button class="btn sm" data-act="tab" data-id="work">Dekhein</button></div>';
    var pw = (d.worklogs || []).filter(function (l) { return !l.status; }).length; if (pw) h += '<div class="note warn row between"><span><b>' + pw + '</b> Daily Kaam entry aapke review ke intezaar me hain.</span><button class="btn sm" data-act="tab" data-id="work">Review karein</button></div>';
    if (d.pending) h += '<div class="note warn row between"><span><b>' + d.pending + '</b> candidate ki entry verify karna baaki hai (staff ne daali).</span><button class="btn sm" data-act="verifyAll">Sab verify karein</button></div>';
    r.warnings.slice(0, 8).forEach(function (w) { h += '<div class="note warn">' + esc(w.msg) + '</div>'; });
    var od = r.byParty.filter(function (p) { return p.overdueDays > 0; });
    if (od.length) h += '<div class="card"><h3>Payment late (company)</h3>' + od.map(function (p) { return '<div class="row between"><span><b>' + esc(p.name) + '</b> · ' + inr(p.due) + ' baaki · <span class="bad">' + p.overdueDays + ' din late</span></span><button class="btn sm" data-act="panel" data-k="remind" data-id="' + p.id + '">Reminder</button></div>'; }).join('') + '</div>';
    h += '<div class="card"><h3>Party-wise candidates (' + P.monthName(S.month) + ')</h3>' + (r.byParty.length ? r.byParty.map(function (p) { return '<div><b>' + esc(p.name) + ':</b> <span class="trades">' + P.tradeLine(p.trades) + '</span> <span class="mu">(kul ' + p.headcount + ')</span></div>'; }).join('') : '<p class="mu">Abhi koi party nahi. "Party / Company" me jodein.</p>') + '</div>';
    h += '<div class="card"><h3>Haal ki gatividhi</h3><div class="scroll"><table><tbody>' + d.log.slice(0, 12).map(function (l) { return '<tr><td class="sm mu">' + esc(P.dt(l.at)) + '</td><td>' + esc(l.who) + '</td><td>' + esc(l.action) + '</td><td class="mu">' + esc(l.detail) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    return h;
  };
  /* naya sundar upari hissa: hero + swipe chips + quick actions (sirf dikhana; hisaab wahi purana) */
  function dashTop(act) {
    var D = window.A2ZDash; if (!D) return '';
    D.setFmt(inr);
    var d = S.data, r = d.report, f = r.firm, role = myRole(), money = !role || role === 'bill', can = function (id) { return myTabs().some(function (t) { return t[0] === id; }); };
    var di = +d.today.slice(8) - 1, hz = d.hazri || {}, pres = 0, here = S.month === d.today.slice(0, 7);
    d.candidates.forEach(function (c) { if (c.status !== 'left' && hz[c.id]) pres += hz[c.id][di] === '1' ? 1 : hz[c.id][di] === 'h' ? 0.5 : 0; });
    var pct = act ? Math.round(pres / act * 100) : 0, ring = here ? { pct: pct, big: pct + '%', small: 'aaj hazri' } : null;
    var h = '<div class="dgreet"><h2>Namaste 👋</h2><span>' + esc(P.dd(d.today)) + ' · ' + esc(P.monthName(S.month)) + '</span></div>';
    if (money) {
      var net = Number(f.distributable) || 0;
      h += D.hero({ kicker: 'Net profit (kharch ke baad)', num: net, text: inr(net), sub: act + ' candidate chal rahe · ' + P.monthName(S.month), ring: ring,
        bar: [{ l: 'Wage', t: inr(f.pay), v: f.pay, k: 1 }, { l: 'Pool', t: inr(f.pool), v: f.pool, k: 2 }],
        stats: [{ l: 'Company ka bill', t: inr(f.bill) }, { l: 'Candidates ko wage', t: inr(f.pay) }, { l: 'Pool', t: inr(f.pool) }] });
    } else {
      h += D.hero({ kicker: 'Chal rahe candidates', num: act, text: String(act), sub: here ? 'Aaj hazri: ' + nf(pres) + ' din' : P.monthName(S.month), ring: ring });
    }
    var od = (r.byParty || []).filter(function (p) { return p.overdueDays > 0; }).length, pw = (d.worklogs || []).filter(function (l) { return !l.status; }).length, ne = newEnq();
    h += D.chips([
      can('cands') && { l: 'Candidates chal rahe', v: act, tab: 'cands', ic: 'users' },
      can('appr') && d.pendingCount && { l: 'Approval baaki', v: d.pendingCount, tab: 'appr', ic: 'check', tone: 'warn' },
      can('work') && pw && { l: 'Daily kaam review', v: pw, tab: 'work', ic: 'work', tone: 'warn' },
      can('enq') && ne && { l: 'Nayi enquiry', v: ne, tab: 'enq', ic: 'inbox', tone: 'warn' },
      money && can('remind') && od && { l: 'Payment late (party)', v: od, tab: 'remind', ic: 'bell', tone: 'bad' },
      can('parties') && { l: 'Party / Company', v: d.parties.length, tab: 'parties', ic: 'bill' }
    ]);
    h += D.quick([
      can('hazri') && { l: 'Hazri', tab: 'hazri', ic: 'clock' }, can('scan') && { l: 'Scan IN/OUT', tab: 'scan', ic: 'scan' },
      can('cands') && { l: 'Candidates', tab: 'cands', ic: 'users' }, can('work') && { l: 'Daily Kaam', tab: 'work', ic: 'work' },
      can('pay') && { l: 'Payouts', tab: 'pay', ic: 'rupee' }, can('naksha') && { l: 'Naksha', tab: 'naksha', ic: 'plan' },
      can('enq') && { l: 'Enquiry', tab: 'enq', ic: 'inbox' }, can('inv') && { l: 'Invoice', tab: 'inv', ic: 'sheet' }
    ]);
    return h;
  }
  function kpi(l, v) { return '<div class="card"><span class="lbl">' + esc(l) + '</span><span class="kpi">' + v + '</span></div>'; }

  /* ---------- Online Payment: UPI se ek-ek, ya NEFT ki bulk file ---------- */
  function olRows() {
    var d = S.data, Z = window.A2ZPay;
    return payRows().filter(function (x) { return x.kind === 'cand' && x.left > 0.004; }).map(function (x) {
      var c = d.candidates.filter(function (q) { return q.id === x.id; })[0] || {};
      return { key: x.key, id: x.id, name: x.name, sub: x.sub, left: x.left, upi: c.upi || '', bank: c.bank || '', ifsc: c.ifsc || '', upiOk: Z.upiOk(c), bankOk: Z.bankOk(c) };
    });
  }
  V.online = function () {
    var Z = window.A2ZPay, rows = olRows(), sel = S.online.sel, chosen = rows.filter(function (r) { return sel[r.key]; });
    var tot = function (a) { return a.reduce(function (t, r) { return t + r.left; }, 0); };
    var cm = String(S.data.today || '').slice(0, 7);
    var h = '<div class="row between"><h2>Online Payment: labour ko UPI / NEFT (' + P.monthName(S.month) + ')</h2></div>';
    h += '<div class="card"><h3>Kis mahine ki payment list chahiye?</h3><div class="row"><label>Mahina chunein (purana bhi)<input type="month" data-invm value="' + esc(S.month) + '"></label></div><div class="note">Purane mahine (jaise Dec 2026) ki list dekhne ke liye mahina badlein. Neeche us mahine ke jin candidates ka paisa abhi baaki hai unki list, UPI link aur NEFT CSV/Excel file us hi mahine ke naam se banegi.' + (S.month < cm ? ' <b>Dhyan: ye purana mahina hai. "Chukaya" likhne par payment isi mahine ke hisaab me judegi (tarikh aaj ki rahegi).</b>' : '') + '</div></div>';
    h += '<div class="note">Website khud paisa nahi bhejti. UPI me har labour ke liye apne phone ka UPI app khulta hai (PIN aap khud daalte ho). NEFT me website ek file banati hai jo aap SBI net banking me upload karte ho. Paisa jaane ke baad yahan "Chukaya" likhna hai, tabhi hisaab me jayega.</div>';
    h += '<div class="cards">' + kpi('Abhi dena baaki (candidates)', inr(tot(rows))) + kpi('Dena wale', String(rows.length)) + kpi('UPI se de sakte', String(rows.filter(function (r) { return r.upiOk; }).length)) + kpi('NEFT se de sakte', String(rows.filter(function (r) { return r.bankOk; }).length)) + kpi('Detail adhoori', String(rows.filter(function (r) { return !r.upiOk && !r.bankOk; }).length), rows.some(function (r) { return !r.upiOk && !r.bankOk; }) ? 'bad' : '') + '</div>';
    if (!rows.length) return h + '<div class="note">Is mahine kisi candidate ka paisa baaki nahi hai (ya hisaab abhi bana nahi).</div>';
    h += '<div class="row"><button class="btn sec" data-act="xonline">Excel (poori list)</button><button class="btn sec" data-act="olall">Sab chunein</button><button class="btn sec" data-act="olnone">Chunav hatayein</button><button class="btn sec" data-act="olneftsel">Jinke bank detail theek hain unhe chunein</button></div>';
    h += '<div class="card scroll"><table><thead><tr><th></th><th>Candidate</th><th class="n">Dena baaki</th><th>UPI ID</th><th>Bank khata / IFSC</th><th>UPI se</th></tr></thead><tbody>' + rows.map(function (r) {
      var bk = r.bank ? 'XXXX' + esc(String(r.bank).replace(/\s/g, '').slice(-4)) + ' / ' + esc(r.ifsc) + (r.bankOk ? '' : ' <span class="pill warn">galat?</span>') : '<span class="mu">nahi daala</span>';
      var up = r.upi ? esc(r.upi) + (r.upiOk ? '' : ' <span class="pill warn">galat?</span>') : '<span class="mu">nahi daala</span>';
      var btn = r.upiOk ? '<a class="btn sec" href="' + esc(Z.upiLink(r.upi, r.name, r.left, 'Wages ' + S.month)) + '">UPI se do</a> <button class="btn" data-act="olpaid" data-key="' + esc(r.key) + '" data-mode="upi">Chukaya</button>' : '<span class="mu xs">UPI ID bharein</span>';
      return '<tr><td><input type="checkbox" data-ol="chk" data-key="' + esc(r.key) + '"' + (sel[r.key] ? ' checked' : '') + ' aria-label="Chunein"></td><td><b>' + esc(r.name) + '</b><div class="xs mu">' + esc(r.sub) + '</div></td><td class="n"><b>' + inr(r.left) + '</b></td><td>' + up + '</td><td>' + bk + '</td><td>' + btn + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    var neft = chosen.filter(function (r) { return r.bankOk; }), skip = chosen.length - neft.length;
    h += '<h3>NEFT bulk file (SBI current account)</h3><div class="note">Upar se candidate chunein. Sirf wahi file me aate hain jinka account number (9-18 ank) aur IFSC sahi hai. <b>Chune hue:</b> ' + chosen.length + ' &middot; <b>File me jayenge:</b> ' + neft.length + ' (' + inr(tot(neft)) + ')' + (skip ? ' &middot; <span class="bad">bank detail adhoori ke karan chhute: ' + skip + '</span>' : '') + '</div>';
    h += '<div class="row"><button class="btn" data-act="olneftcsv"' + (neft.length ? '' : ' disabled') + '>NEFT file (CSV)</button><button class="btn sec" data-act="olneftxls"' + (neft.length ? '' : ' disabled') + '>NEFT file (Excel)</button><button class="btn sec" data-act="olneftpaid"' + (neft.length ? '' : ' disabled') + '>Bank me chala gaya: sabko "Chukaya" likhein</button></div>';
    h += '<div class="note warn">SBI ki upload file ka apna fixed format hota hai. Ye file standard columns me hai (naam, account, IFSC, rakam). SBI net banking me "template download" karke dekh lein; kolum alag hon to mujhe wo template bhejein, main file wahi banaunga.</div>';
    return h;
  }
  async function olMark(rows, mode, note) {
    for (var i = 0; i < rows.length; i++) { var r = rows[i]; await api('POST', '/api/admin/save', { col: 'payments', item: { kind: 'cand', refId: r.id, month: S.month, amount: r.left, date: S.data.today, mode: mode, note: note } }); }
    S.online.sel = {}; await load(); P.toast('✓ ' + rows.length + ' payment likh di gayi');
  }
  function olChosen(needBank) { var sel = S.online.sel; return olRows().filter(function (r) { return sel[r.key] && (!needBank || r.bankOk); }); }
  function olFile() { var Z = window.A2ZPay, list = olChosen(true).map(function (r) { return { name: r.name, bank: r.bank, ifsc: r.ifsc, amount: r.left }; }); return { list: list, rows: Z.neftRows(list, 'Wages ' + S.month) }; }

  /* ---------- SBI Current Khata: kaise kholein aur bulk NEFT kaise chalu karein (sirf jaankari) ---------- */
  V.sbi = function () {
    var L = function (a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
    return '<h2>SBI Current Khata: kholna aur NEFT bulk payment chalu karna</h2><div class="note warn">Ye aam jaankari hai. Kaun se kagaz lagenge aur kya rules hain, ye aapki firm ki kism (proprietorship / partnership / company) aur SBI branch par nirbhar hai. Branch par jaakar pakka puchh lein.</div>' +
      '<div class="card"><h3>Step 1: Kagaz taiyar rakhein (aam taur par maange jaate hain)</h3>' + L(['Malik ka <b>PAN</b> aur <b>Aadhaar</b>, saath me 2 photo.', 'Business ka <b>pata ka saboot</b> (office ka bijli bill / kiraya agreement).', 'Business ka saboot: <b>GST registration</b>, ya Udyam (MSME) registration, ya Shop Act licence (jo aapke paas ho).', 'Firm ka <b>PAN</b> (partnership / company ho to deed ya registration papers).', 'Purana savings khata SBI me ho to uski passbook (aasani hoti hai).']) + '</div>' +
      '<div class="card"><h3>Step 2: Branch par kya kahein</h3>' + L(['"Mujhe <b>Current Account</b> kholna hai" (business ke naam par).', 'Saath me bolein: <b>Corporate Internet Banking</b> chahiye, jisme <b>bulk payment / file upload</b> (NEFT, IMPS) ki suvidha ho.', 'Poochhein: <b>Maker-Checker</b> (ek banaye, doosra approve kare) lag sakta hai kya? Isse galti aur chori ka khatra kam hota hai.', 'Poochhein: <b>NEFT / IMPS ke charge</b> aur <b>roz ki limit</b> kitni hai, aur kam se kam balance (MAB) kitna rakhna padega.']) + '</div>' +
      '<div class="card"><h3>Step 3: Khata khulne ke baad</h3>' + L(['Net banking ka <b>user id aur password</b> milne ke baad pehle ek-do chhote labour ko <b>test payment</b> karein.', 'Net banking me <b>Beneficiary (labour) jodne</b> ka option dekhein. Bulk file me jo labour naye hon unhe pehle jodna pad sakta hai.', 'SBI ke upload page me <b>file ka template (sample)</b> download karke dekhein. Mujhe bhej denge to website ki NEFT file usi format me bana dunga.']) + '</div>' +
      '<div class="card"><h3>Step 4: Hamare website se roz ka kaam</h3>' + L(['Admin me <b>Online Payment (UPI / NEFT)</b> tab kholein, mahina chunein.', 'Jin labour ka UPI ID hai unhe <b>"UPI se do"</b> se phone se bhejein, phir <b>"Chukaya"</b> dabayein.', 'Jin labour ka bank khata aur IFSC hai unhe chunkar <b>NEFT file</b> banayein, SBI me upload karein, OTP daalein.', 'Bank se paisa chala jaane ke baad hi website me <b>"Bank me chala gaya: sabko Chukaya likhein"</b> dabayein.', 'Mahine ke ant me <b>Khata</b> tab me aaya-gaya aur bacha dekh lein.']) + '</div>' +
      '<div class="card"><h3>Dhyan rakhne ki baatein</h3>' + L(['Account number ya IFSC me ek ank bhi galat ho to paisa fail ho sakta hai ya galat jagah ja sakta hai. Labour se passbook ya cancelled cheque ki photo lekar milayein.', 'Bank ka password, OTP aur net banking ki jaankari kisi ko na batayein, mujhe bhi nahi.', 'Paisa bhejne se pehle list ki rakam dobara dekh lein.']) + '</div>';
  };

  /* ---------- Khata: aaya - gaya = bacha ---------- */

  /* ---------- Company Kit: company ko candidates ka form + document ek saath dena ---------- */
  function kitList() { var k = S.kit; return S.data.candidates.filter(function (c) { return c.partyId === k.party && c.approval === 'approved' && (k.left || c.status !== 'left'); }); }
  function kitChosen() { return kitList().filter(function (c) { return S.kit.sel[c.id]; }); }
  function kitDocKeys() { return window.A2ZKit.DOCS.map(function (d) { return d[0]; }).filter(function (k) { return S.kit.docs[k]; }); }
  V.kit = function () {
    var k = S.kit, K = window.A2ZKit, list = k.party ? kitList() : [], ch = kitChosen(), ps = S.data.parties.filter(function (p) { return p.active !== false; });
    var h = '<h2>Company Kit: company ko candidates ka form + document</h2><div class="note">Jis company se aapne kaam liya hai wo agar apne candidates (labour / staff) ke kagaz maange, to yahin se ek saath de dein. Candidate ka form aur document aap pehle hi admission me bharte hain, dobara kuch bharna nahi. Document (Aadhaar, PAN, Marksheet, Bank etc.) candidate ki profile me "Edit" se laga sakte hain.</div>';
    h += '<div class="card"><label>Company / Party chunein<select data-kit="party"><option value="">-- chunein --</option>' + ps.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === k.party ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label></div>';
    if (!k.party) return h;
    if (!list.length) return h + '<div class="note">Is company me abhi koi candidate nahi hai.</div>';
    h += '<div class="row"><button class="btn sec" data-act="kitall">Sab chunein</button><button class="btn sec" data-act="kitnone">Chunav hatayein</button><label class="chk"><input type="checkbox" data-kit="left"' + (k.left ? ' checked' : '') + '> Kaam chhod chuke candidates bhi dikhayein</label></div>';
    h += '<div class="card scroll"><table><thead><tr><th></th><th>ID</th><th>Naam</th><th>Trade</th><th>Photo</th><th>Document laga hai</th><th>Kami</th><th></th></tr></thead><tbody>' + list.map(function (c) {
      var have = c.docKeys || [], need = kitDocKeys(), miss = need.filter(function (d) { return have.indexOf(d) < 0 && ['aadhaar', 'bank'].indexOf(d) >= 0; });
      return '<tr><td><input type="checkbox" data-kit="sel" data-id="' + esc(c.id) + '"' + (k.sel[c.id] ? ' checked' : '') + '></td><td>' + esc(c.serial || '') + '</td><td><b>' + esc(c.name) + '</b>' + (c.status === 'left' ? ' <span class="pill warn">chhod diya</span>' : '') + '</td><td>' + esc(c.trade || '') + '</td><td>' + (c.hasPhoto ? 'Haan' : '<span class="pill bad">Nahi</span>') + '</td><td>' + (have.length ? have.map(function (d) { return esc(K.docLabel(d)); }).join(', ') : '<span class="mu">koi nahi</span>') + '</td><td>' + (miss.length ? '<span class="pill bad">' + esc(miss.map(K.docLabel).join(', ')) + ' nahi</span>' : '<span class="pill good">theek</span>') + '</td><td><button class="btn sm sec" data-act="kitone" data-id="' + esc(c.id) + '">Is ka PDF</button></td></tr>';
    }).join('') + '</tbody></table></div>';
    h += '<div class="card"><h3>Kya kya dena hai</h3><div class="row"><label>Aadhaar number<select data-kit="aad"><option value="full"' + (k.aad === 'full' ? ' selected' : '') + '>Poora dikhayein</option><option value="mask"' + (k.aad === 'mask' ? ' selected' : '') + '>Sirf aakhri 4 ank</option><option value="hide"' + (k.aad === 'hide' ? ' selected' : '') + '>Mat dikhayein</option></select></label>' +
      '<label>Bank khata<select data-kit="bnk"><option value="full"' + (k.bnk === 'full' ? ' selected' : '') + '>Poora dikhayein</option><option value="mask"' + (k.bnk === 'mask' ? ' selected' : '') + '>Sirf aakhri 4 ank</option><option value="hide"' + (k.bnk === 'hide' ? ' selected' : '') + '>Mat dikhayein</option></select></label></div>';
    h += '<div class="row"><label class="chk"><input type="checkbox" data-kit="photo"' + (k.photo ? ' checked' : '') + '> Candidate ki photo</label>' + K.DOCS.map(function (d) { return '<label class="chk"><input type="checkbox" data-kit="doc" data-k="' + d[0] + '"' + (k.docs[d[0]] ? ' checked' : '') + '> ' + esc(d[1]) + '</label>'; }).join('') + '</div></div>';
    h += '<div class="note warn"><label class="chk"><input type="checkbox" data-kit="ok"' + (k.ok ? ' checked' : '') + '> Mai pushti karta hoon ki in candidates ne apni jankari / document company ko dene ki anumati di hai.</label><br>Resume (PDF / Word) PDF me nahi judta; wo ZIP me original file ke roop me jaata hai. Ye nijji kagaz hain. Sirf us company ko dein jiske liye candidate kaam kar raha hai. Har nikaasi ka record "Suraksha" me jata hai.</div>';
    var dis = !ch.length || !k.ok || k.busy ? ' disabled' : '';
    h += '<div class="row"><button class="btn"' + dis + ' data-act="kitform">Form + Document PDF (' + ch.length + ')</button><button class="btn sec"' + dis + ' data-act="kitzip">Sab document ZIP + Excel (' + ch.length + ')</button><button class="btn sec"' + dis + ' data-act="kitxl">Sirf Excel list (' + ch.length + ')</button></div>';
    h += '<div class="note" id="kitMsg">' + esc(k.msg || 'PDF ke liye: khulne wale page me "Save as PDF" chunein. Ek hi PDF me har candidate ka form aur uske document ek ke baad ek aate hain.') + '</div>';
    return h;
  };
  async function kitFetch(c, keys, wantPhoto, onTick) {
    var K = S.kit, out = { photo: '', docs: {} }, jobs = [];
    if (wantPhoto && c.hasPhoto) jobs.push(['', 'photo']);
    keys.forEach(function (d) { if ((c.docKeys || []).indexOf(d) >= 0) jobs.push([d, d]); });
    for (var i = 0; i < jobs.length; i++) {
      var ck = c.id + ':' + jobs[i][1], v = K.cache[ck];
      if (v === undefined) { var r = await api('POST', '/api/admin/photo', jobs[i][0] ? { kind: 'cand', id: c.id, doc: jobs[i][0] } : { kind: 'cand', id: c.id }); v = K.cache[ck] = jobs[i][1] === 'resume' ? (r.file || '') : (r.photo || ''); }
      if (jobs[i][0]) out.docs[jobs[i][0]] = v; else out.photo = v;
      if (onTick) onTick();
    }
    return out;
  }
  function kitStatus(t) { S.kit.msg = t; var el = document.getElementById('kitMsg'); if (el) el.textContent = t; }
  async function kitLog(what, n) { try { await api('POST', '/api/admin/kit-log', { partyId: S.kit.party, what: what, count: n }); } catch (e) { /* record na ban paye to bhi file de dein */ } }
  async function kitBuild(list, pf) {
    var k = S.kit, keys = kitDocKeys(), items = [], done = 0, party = (partyOf(k.party) || {}).name || '';
    var total = list.reduce(function (t, c) { return t + (k.photo && c.hasPhoto ? 1 : 0) + keys.filter(function (d) { return (c.docKeys || []).indexOf(d) >= 0; }).length; }, 0);
    k.busy = true;
    try {
      for (var i = 0; i < list.length; i++) { var f = await kitFetch(list[i], keys, k.photo, function () { done++; kitStatus('Document la raha hoon... ' + done + ' / ' + total + ' (' + list[i].name + ')'); }); items.push({ c: list[i], party: party, photo: f.photo, docs: f.docs }); }
    } finally { k.busy = false; }
    return items;
  }
  var KA = {};
  KA.kitall = function () { kitList().forEach(function (c) { S.kit.sel[c.id] = true; }); render(); };
  KA.kitnone = function () { S.kit.sel = {}; render(); };
  async function kitPdf(list) {
    var k = S.kit, w = window.open('', '_blank'); if (!w) { P.toast('Popup band hai: browser me allow karein'); return; }
    w.document.write('<p>Taiyar ho raha hai... kripya ruken.</p>');
    try {
      var items = await kitBuild(list), html = window.A2ZKit.formHtml(items, { aadhaar: k.aad, bank: k.bnk, withDocs: true, docKeys: kitDocKeys() });
      w.document.open(); w.document.write(html); w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (e) { /* ok */ } }, 900);
      kitStatus('Taiyar: ' + list.length + ' candidate. Naye page me "Save as PDF" chunein.'); kitLog('pdf', list.length);
    } catch (e) { try { w.close(); } catch (x) { /* ok */ } kitStatus('Nahi ban paya: ' + (e.message || e)); }
  }
  KA.kitform = function () { if (!S.kit.ok || S.kit.busy) return; return kitPdf(kitChosen()); };
  KA.kitone = function (b) { var c = cand(b.dataset.id); if (!c || S.kit.busy) return; if (!S.kit.ok) { P.toast('Pehle neeche anumati ka tick lagayein'); return; } return kitPdf([c]); };
  KA.kitxl = function () {
    if (!S.kit.ok) return; var k = S.kit, ch = kitChosen(), party = (partyOf(k.party) || {}).name || 'company';
    P.download(A2ZXlsx.writeBook([{ name: 'Candidates', rows: window.A2ZKit.listRows(ch, party, { aadhaar: k.aad, bank: k.bnk }), title: party + ' - Candidate list', total: false }], { period: '' }), 'A2Z-' + window.A2ZKit.safeName(party) + '-candidates.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    kitLog('excel', ch.length); P.toast('Excel list ban gayi');
  };
  KA.kitzip = async function () {
    if (!S.kit.ok || S.kit.busy) return; var k = S.kit, K = window.A2ZKit, ch = kitChosen(), party = (partyOf(k.party) || {}).name || 'company', files = [];
    try {
      var items = await kitBuild(ch);
      items.forEach(function (it) {
        var dir = K.safeName((it.c.serial || '') + '_' + it.c.name) + '/', n = 0;
        if (it.photo) { var pb = K.dataUrlBytes(it.photo); if (pb) { files.push({ name: dir + 'photo.jpg', data: pb }); n++; } }
        Object.keys(it.docs).forEach(function (d) { if (d === 'resume') { var rf = it.docs[d]; if (rf && rf.data) { var rb = atob(rf.data), ru = new Uint8Array(rb.length); for (var q = 0; q < rb.length; q++) ru[q] = rb.charCodeAt(q); files.push({ name: dir + 'resume' + (/\.[A-Za-z]{2,4}$/.exec(rf.name || '') || ['.pdf'])[0].toLowerCase(), data: ru }); n++; } return; } var b = K.dataUrlBytes(it.docs[d]); if (b) { files.push({ name: dir + K.safeName(d) + '.jpg', data: b }); n++; } });
        if (!n) files.push({ name: dir + 'KOI_DOCUMENT_NAHI.txt', data: new Uint8Array([78, 111, 32, 100, 111, 99, 117, 109, 101, 110, 116]) });
      });
      var xl = A2ZXlsx.writeBook([{ name: 'Candidates', rows: K.listRows(ch, party, { aadhaar: k.aad, bank: k.bnk }), title: party + ' - Candidate list', total: false }], { period: '' });
      files.unshift({ name: 'Candidate_List.xlsx', data: xl });
      P.download(K.zip(files), 'A2Z-' + K.safeName(party) + '-documents.zip', 'application/zip');
      kitStatus('ZIP ban gayi: ' + ch.length + ' candidate.'); kitLog('zip', ch.length);
    } catch (e) { kitStatus('Nahi ban paya: ' + (e.message || e)); }
  };

  /* ---------- Machine / Gaadi: party ki gaadi (hydra, JCB...) hum use karein to uska charge, bill se katta hai ---------- */
  var MU = { hour: 'ghanta', day: 'din', trip: 'trip' }, MROUND = [[0, 'Jitna chala utna (gol nahi)'], [15, '15 minute ke hisaab se upar'], [30, 'aadhe ghante ke hisaab se upar'], [60, 'poore ghante ke hisaab se upar']];
  function mRules(pid) { var p = party(pid); return (p && p.machines) || []; }
  function mRule(pid, rid) { return mRules(pid).filter(function (r) { return r.id === rid; })[0] || null; }
  function mRuleText(r) { return esc(r.name) + ': ' + (r.rate > 0 ? inr(r.rate) + ' / ' + MU[r.unit] : 'FREE (party ke scope me)') + (r.unit === 'hour' && r.rate > 0 ? (r.roundMin ? ', ' + r.roundMin + ' min ke blocks me upar' : '') + (r.minHours ? ', kam se kam ' + r.minHours + ' ghante' : '') : ''); }
  function mForm() { var m = S.mach; if (!m.f) m.f = { id: '', partyId: m.party || '', ruleId: '', date: S.data.today, inT: '', outT: '', qty: '', vehNo: '', note: '' }; return m.f; }
  function mPrev(f) {
    var r = mRule(f.partyId, f.ruleId); if (!r) return '';
    var c = A2ZPayout.machineCalc(r, f.inT, f.outT, f.qty);
    if (c.error) return c.error;
    return (c.unit === 'hour' ? 'Samay: ' + (c.minutes / 60).toFixed(2) + ' ghante (' + c.minutes + ' minute, niyam ke hisaab se)' : (c.unit === 'day' ? f.qty + ' din' : f.qty + ' trip')) + ' x ' + inr(c.rate) + (c.unit === 'hour' ? ' / ghanta' : '') + ' = ' + inr(c.amount) + (c.amount === 0 ? ' (free)' : ' — ye party ke bill se katega');
  }
  V.machine = function () {
    var d = S.data, m = S.mach, f = mForm(), rows = (d.machine || []).filter(function (x) { return !m.party || x.partyId === m.party; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var h = '<div class="row between"><h2>Machine / Gaadi ka kharcha (' + P.monthName(S.month) + ')</h2><div class="row"><button class="btn sec" data-act="xmach">Excel</button></div></div>';
    h += '<div class="note">Kuch company apna structure ka kaam apne scope me rakhti hain (uska paisa nahi dena), par agar hum unki hydra / JCB / koi machine use karein to uska charge hume dena padta hai. Yahan har party ke niyam aur har use ka samay likhein. Rakam apne-aap banti hai aur <b>party ke bill se kat'+"'"+'ti hai</b> (neeche "Party-wise bill me katouti" dekhein). Party ke niyam: Parties -> Edit -> "Machine / Gaadi ke niyam".</div>';
    h += '<div class="card"><h3>' + (f.id ? 'Entry badlein' : 'Nayi entry') + '</h3><form data-form="machine" class="grid"><label>Party<select data-mach="partyId">' + [['', '-- party chunein --']].concat(partyOpts()).map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === f.partyId ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
    var rules = f.partyId ? mRules(f.partyId) : [];
    if (f.partyId && !rules.length) h += '<div class="note warn span-all">Is party ke liye koi gaadi / machine tay nahi hai. Pehle Parties -> Edit -> "Machine / Gaadi ke niyam" me jodein.</div>';
    else if (f.partyId) {
      var r = mRule(f.partyId, f.ruleId);
      h += '<label>Gaadi / machine<select data-mach="ruleId"><option value="">-- chunein --</option>' + rules.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === f.ruleId ? ' selected' : '') + '>' + mRuleText(x) + '</option>'; }).join('') + '</select></label>' +
        '<label>Tarikh<input type="date" data-mach="date" value="' + esc(f.date) + '" max="' + esc(d.today) + '"></label>';
      if (r && r.unit === 'hour') h += '<label>Kitne baje se<input type="time" data-mach="inT" value="' + esc(f.inT) + '"></label><label>Kitne baje tak<input type="time" data-mach="outT" value="' + esc(f.outT) + '"></label>';
      else if (r) h += '<label>' + (r.unit === 'day' ? 'Kitne din (0.5 = aadha din)' : 'Kitne trip') + '<input type="number" min="0" step="' + (r.unit === 'day' ? '0.5' : '1') + '" data-mach="qty" value="' + esc(f.qty) + '"></label>';
      h += '<label>Gaadi ka number (zaruri nahi)<input data-mach="vehNo" value="' + esc(f.vehNo) + '" maxlength="20"></label><label>Note (kahan / kis kaam me)<input data-mach="note" value="' + esc(f.note) + '" maxlength="160"></label>';
      h += '<div class="note span-all" id="machPrev">' + esc(mPrev(f)) + '</div>';
    }
    var pp = f.partyId ? party(f.partyId) : null; if (pp && pp.machNote) h += '<div class="note span-all"><b>Is party ka niyam (note):</b> ' + esc(pp.machNote) + '</div>';
    h += '<div class="msg" id="msg" role="alert"></div><div class="row span-all"><button class="btn" type="submit"' + (f.partyId && rules.length ? '' : ' disabled') + '>' + (f.id ? 'Badlav save karein' : 'Entry save karein') + '</button>' + (f.id ? '<button class="btn sec" type="button" data-act="machnew">Naya likhein</button>' : '') + '</div></form></div>';
    /* party-wise bill me katouti */
    var rp = d.report.byParty.filter(function (p) { return p.machine > 0 || (d.machine || []).some(function (x) { return x.partyId === p.id; }); });
    h += '<div class="card"><h3>Party-wise bill me katouti</h3>' + (rp.length ? '<div class="scroll"><table><thead><tr><th>Party</th><th class="n">Bill (company se milna)</th><th class="n">Machine charge (katega)</th><th class="n">Bill - katouti</th><th class="n">Mil chuka</th><th class="n">Baaki</th></tr></thead><tbody>' + rp.map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td class="n">' + inr(p.receivable) + '</td><td class="n"><b>- ' + inr(p.machine) + '</b></td><td class="n">' + inr(p.net) + '</td><td class="n">' + inr(p.received) + '</td><td class="n">' + inr(p.due) + '</td></tr>'; }).join('') + '</tbody></table></div><div class="xs mu">Ye sirf hisaab hai: GST invoice ki rakam ya taxable value nahi badalti. Katouti party ke hisaab (baaki) aur khata me lagti hai. Invoice par machine katouti kaise dikhani hai, wo apne CA se puch lein.</div>' : '<div class="mu">Is mahine koi machine entry nahi.</div>') + '</div>';
    h += '<div class="row"><label class="grow">Party filter<select data-mach="party"><option value="">Sab party</option>' + partyOpts().map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === m.party ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label></div>';
    var tot = rows.reduce(function (a, x) { return a + x.amount; }, 0);
    h += '<div class="card"><h3>Entry list' + (rows.length ? ' (' + rows.length + ') - kul ' + inr(tot) : '') + '</h3>' + (rows.length ? '<div class="scroll"><table><thead><tr><th>Tarikh</th><th>Party</th><th>Gaadi</th><th>Number</th><th>Samay / Qty</th><th class="n">Rate</th><th class="n">Rakam</th><th>Kisne bhara</th><th></th></tr></thead><tbody>' + rows.map(function (x) {
      var pn = (party(x.partyId) || {}).name || '?';
      return '<tr><td>' + esc(P.dmy ? P.dmy(x.date) : x.date) + '</td><td>' + esc(pn) + '</td><td>' + esc(x.vehicle) + '</td><td>' + esc(x.vehNo || '') + '</td><td>' + (x.unit === 'hour' ? esc(x.inT) + ' - ' + esc(x.outT) + ' (' + x.hours + ' ghante)' : x.qty + ' ' + MU[x.unit]) + (x.note ? '<div class="xs mu">' + esc(x.note) + '</div>' : '') + '</td><td class="n">' + inr(x.rate) + '/' + MU[x.unit] + '</td><td class="n"><b>' + inr(x.amount) + '</b></td><td class="xs">' + esc(x.byName || x.by) + '</td><td><button class="btn sm sec" data-act="machedit" data-id="' + esc(x.id) + '">Badlein</button> <button class="btn sm sec" data-act="machdel" data-id="' + esc(x.id) + '">Hatayein</button></td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="mu">Koi entry nahi.</div>') + '</div>';
    return h;
  };
  KA.machnew = function () { S.mach.f = null; render(); };
  KA.machedit = function (b) { var x = (S.data.machine || []).filter(function (y) { return y.id === b.dataset.id; })[0]; if (!x) return; S.mach.f = { id: x.id, partyId: x.partyId, ruleId: x.ruleId, date: x.date, inT: x.inT || '', outT: x.outT || '', qty: x.qty || '', vehNo: x.vehNo || '', note: x.note || '' }; render(); window.scrollTo(0, 0); };
  KA.machdel = async function (b) { if (!window.confirm('Ye entry hata dein? Party ke bill se katouti bhi kam ho jayegi.')) return; await api('POST', '/api/admin/mach-del', { id: b.dataset.id }); await load(); P.toast('Entry hata di gayi'); };
  KA.xmach = function () {
    var d = S.data, rows = [['Tarikh', 'Party', 'Gaadi / machine', 'Gaadi number', 'Shuru', 'Khatam', 'Ghante', 'Din / trip', 'Rate', 'Charge ka tarika', 'Rakam', 'Note', 'Kisne bhara']];
    (d.machine || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).forEach(function (x) { rows.push([x.date, (party(x.partyId) || {}).name || '', x.vehicle, x.vehNo || '', x.inT || '', x.outT || '', x.unit === 'hour' ? x.hours : '', x.unit === 'hour' ? '' : x.qty, x.rate, MU[x.unit], x.amount, x.note || '', x.byName || x.by]); });
    var ps = [['Party', 'Bill (milna)', 'Machine charge (katouti)', 'Bill - katouti', 'Mil chuka', 'Baaki']].concat(d.report.byParty.filter(function (p) { return p.machine > 0; }).map(function (p) { return [p.name, p.receivable, p.machine, p.net, p.received, p.due]; }));
    xbook([{ name: 'Machine entry', rows: rows, title: 'Machine / Gaadi ka kharcha', total: false }, { name: 'Party katouti', rows: ps, title: 'Party-wise bill me katouti', total: false }], 'A2Z-machine');
  };
  var KF = {};
  /* ---------- GST / Sarkari Tax: invoice ki tarikh ke mahine ka GST (GSTR-1 jaisa register + jama karne layak GST) ---------- */
  S.gstM = '';
  function gstMonth() { return S.gstM || vsToday().slice(0, 7); }
  function gstRows(m) {
    var own = String(((S.data.company || {}).gstin || '')).slice(0, 2) || '23';
    return (ensureOld('invoices', m), allOf('invoices')).filter(function (i) { return i.status !== 'cancelled' && String(i.date || '').slice(0, 7) === m; }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) || String(a.no).localeCompare(String(b.no)); }).map(function (i) {
      var ps = /^\d{2}[A-Z0-9]{13}$/i.test(String(i.partyGstin || '').trim()) ? String(i.partyGstin).trim().slice(0, 2) : '', inter = !!(ps && ps !== own), tax = +i.tax || 0, half = Math.round(tax * 50) / 100;
      return { no: i.no, date: i.date, party: i.partyName, gstin: i.partyGstin || '', taxable: +i.taxable || 0, pct: i.gstPct, cgst: inter ? 0 : half, sgst: inter ? 0 : Math.round((tax - half) * 100) / 100, igst: inter ? tax : 0, tax: tax, total: +i.total || 0, paid: +i.paid || 0, kind: i.kind };
    });
  }
  function gstSum(rows) { var t = { taxable: 0, cgst: 0, sgst: 0, igst: 0, tax: 0, total: 0, paid: 0, noGstin: 0 }; rows.forEach(function (r) { ['taxable', 'cgst', 'sgst', 'igst', 'tax', 'total', 'paid'].forEach(function (k) { t[k] = Math.round((t[k] + r[k]) * 100) / 100; }); if (!r.gstin) t.noGstin++; }); return t; }
  V.gst = function () {
    var m = gstMonth(), rows = gstRows(m), t = gstSum(rows), ny = +m.slice(0, 4), nm = +m.slice(5, 7), nx = nm === 12 ? (ny + 1) + '-01' : ny + '-' + String(nm + 1).padStart(2, '0');
    var h = '<div class="row between"><h2>GST / Sarkari Tax</h2><button class="btn sec" data-act="xgst">Excel (CA ke liye)</button></div>' +
      '<div class="note">Ye invoice ki <b>tarikh</b> ke mahine ka GST hai. GST invoice ki tarikh par sarkar ko dena banta hai, <b>chahe party ne paisa diya ho ya nahi</b>. Khareed par mila GST (input credit) aur final jama ki rakam aapka CA nikalega; ye page uske liye saaf register deta hai.</div>' +
      '<div class="row"><label>Mahina (invoice ki tarikh ka)<input type="month" data-gstm value="' + esc(m) + '"></label></div>' +
      '<div class="cards">' + kpi('Invoice', rows.length) + kpi('Taxable value', inr(t.taxable)) + kpi('CGST', inr(t.cgst)) + kpi('SGST', inr(t.sgst)) + kpi('IGST', inr(t.igst)) + '<div class="card"><span class="lbl">Kul GST (jama karna)</span><span class="kpi">' + inr(t.tax) + '</span></div></div>' +
      '<div class="card"><h3>Dhyan dene wali baatein</h3><ul><li>GSTR-1 (bikri ka vivaran) aam taur par agle mahine ki <b>11 tarikh</b> tak, GSTR-3B (GST jama) <b>20 tarikh</b> tak. ' + esc(P.monthName(nx)) + ' me inki tarikh CA se pakki karein (QRMP me alag hoti hai).</li>' +
      '<li>Party se mila GST (invoice ka mila hua hissa): <b>' + inr(t.total ? Math.round(t.tax * t.paid / t.total * 100) / 100 : 0) + '</b> / ' + inr(t.tax) + '. Baaki GST party se milne ke baad bhi, invoice ki tarikh par hi jama karna hota hai.</li>' +
      '<li>Party agar contractor bill par <b>TDS</b> kaate to wo party ke paisa dene me kam dikhega; TDS ka certificate (Form 16A) maango aur CA ko do.</li>' + (t.noGstin ? '<li class="bad"><b>' + t.noGstin + '</b> invoice me party ka GSTIN nahi hai (B2C jaisa maana jayega). Party ka GSTIN bharna ho to Party / Company tab me bharein.</li>' : '') + '</ul></div>';
    h += '<div class="card scroll"><table><thead><tr><th>Invoice</th><th>Tarikh</th><th>Party</th><th>GSTIN</th><th class="n">Taxable</th><th class="n">GST %</th><th class="n">CGST</th><th class="n">SGST</th><th class="n">IGST</th><th class="n">Kul</th></tr></thead><tbody>' +
      (rows.map(function (r) { return '<tr><td><b>' + esc(r.no) + '</b>' + (r.kind === 'ot' ? ' <span class="pill warn">OT</span>' : '') + '</td><td>' + esc(P.dd(r.date)) + '</td><td>' + esc(r.party) + '</td><td class="sm">' + esc(r.gstin) + '</td><td class="n">' + inr(r.taxable) + '</td><td class="n">' + esc(r.pct) + '</td><td class="n">' + inr(r.cgst) + '</td><td class="n">' + inr(r.sgst) + '</td><td class="n">' + inr(r.igst) + '</td><td class="n">' + inr(r.total) + '</td></tr>'; }).join('') || '<tr><td class="mu" colspan="10">Is mahine ki tarikh ka koi invoice nahi</td></tr>') +
      '</tbody>' + (rows.length ? '<tfoot><tr><th colspan="4">Kul</th><th class="n">' + inr(t.taxable) + '</th><th></th><th class="n">' + inr(t.cgst) + '</th><th class="n">' + inr(t.sgst) + '</th><th class="n">' + inr(t.igst) + '</th><th class="n">' + inr(t.total) + '</th></tr></tfoot>' : '') + '</table></div>';
    return h;
  };
  KA.xgst = function () {
    var m = gstMonth(), rows = gstRows(m), t = gstSum(rows), reg = [['Invoice no.', 'Tarikh', 'Party', 'Party GSTIN', 'Taxable', 'GST %', 'CGST', 'SGST', 'IGST', 'Kul GST', 'Invoice total', 'Party se mila']];
    rows.forEach(function (r) { reg.push([r.no, r.date, r.party, r.gstin, r.taxable, r.pct, r.cgst, r.sgst, r.igst, r.tax, r.total, r.paid]); });
    xbook([{ name: 'GST register ' + m, rows: reg, title: 'GST register - ' + m }, { name: 'Saransh', rows: [['Mahina (invoice ki tarikh)', m], ['Invoice', rows.length], ['Taxable value', t.taxable], ['CGST', t.cgst], ['SGST', t.sgst], ['IGST', t.igst], ['Kul GST', t.tax], ['Invoice total', t.total], ['Party se mila', t.paid]], title: 'Saransh', total: false }], 'A2Z-GST-' + m);
  };

  /* ---------- Partner Advance: firm ne kharch ke liye jo paisa diya, usme se roz ka kharch ghatta hai ---------- */
  S.ma = { user: '', data: null, busy: false, form: null, loaded: false };
  function madvAdjFor(ownerId) { var t = 0; (S.data.madvAdj || []).forEach(function (x) { if (x.ownerId === ownerId) t += x.amount; }); return Math.round(t * 100) / 100; }
  function maLoad(user) {
    if (S.ma.busy) return; S.ma.busy = true;
    api('POST', '/api/admin/madv-list', { user: user || S.ma.user || '' }).then(function (r) { S.ma.data = r; S.ma.user = r.user; S.ma.busy = false; S.ma.loaded = true; if (S.tab === 'madv') render(); }, function (e) { S.ma.busy = false; S.ma.loaded = true; P.toast(e.message || 'Nahi khula'); });
  }
  function maCan() { return !myRole() || myRole() === 'bill'; }
  V.madv = function () {
    if (!S.ma.loaded && !S.ma.busy) maLoad();
    var D = S.ma.data, h = '<div class="row between"><h2>Partner Advance (kharch ka paisa)</h2>' + (D && D.user ? '<button class="btn sec" data-act="xmadv">Excel</button>' : '') + '</div>' +
      '<div class="note">Jab partner kisi party / company se milne jata hai, firm use kharch ke liye advance deti hai. Partner ki roz ki mulakat ka kharch (Marketing Diary) is advance me se apne aap ghat-ta hai aur bacha hua paisa yahin dikhta hai. Partner bacha paisa wapas kar sakta hai; wapas na kare to uski mahine ki payment (hissa) me se kat jata hai.</div>';
    if (!D) return h + '<div class="note">Dekh raha hoon...</div>';
    if (!D.users.length) return h + '<div class="note warn">Abhi koi partner login nahi bana. Pehle "Partner login" tab me marketing partner ka login banayein.</div>';
    var u = D.users.filter(function (x) { return x.user === D.user; })[0] || D.users[0];
    if (D.users.length > 1) h += '<div class="row"><label>Partner<select data-ma="user">' + D.users.map(function (x) { return '<option value="' + esc(x.user) + '"' + (x.user === u.user ? ' selected' : '') + '>' + esc(x.name) + ' (' + esc(x.user) + ')</option>'; }).join('') + '</select></label></div>';
    h += '<div class="cards">' + kpi('Advance mila (kul)', inr(u.given)) + kpi('Kharch hua (diary se)', inr(u.spent)) + kpi('Wapas kiya', inr(u.returned)) + kpi('Payment se kata', inr(u.adjusted)) + '<div class="card"><span class="lbl">Abhi bacha hua</span><span class="kpi ' + (u.balance < 0 ? 'bad' : '') + '">' + inr(u.balance) + '</span></div></div>';
    if (u.balance < 0) h += '<div class="note warn">Partner ne apni jeb se ' + inr(-u.balance) + ' zyada kharch kiya hai. Ye use wapas dena hai.</div>';
    if (maCan()) {
      var f = S.ma.form;
      h += '<div class="row">' + [['give', 'Advance dein'], ['return', 'Partner ne paisa wapas kiya']].concat(myRole() ? [] : [['adjust', 'Bacha paisa mahine ki payment se katein']]).map(function (k) { return '<button class="btn ' + (f && f.kind === k[0] ? '' : 'sec') + '" data-act="maform" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>';
      if (f) h += '<div class="card"><h3>' + (f.kind === 'give' ? 'Advance dein' : f.kind === 'return' ? 'Partner ne wapas kiya' : 'Mahine ki payment se katouti') + '</h3><div class="form-grid">' +
        '<label>Rakam (Rs)<input type="number" min="0.01" step="0.01" inputmode="decimal" data-maf="amount" value="' + esc(f.amount || '') + '"></label>' +
        '<label>Tarikh<input type="date" data-maf="date" max="' + vsToday() + '" value="' + esc(f.date) + '"></label>' +
        (f.kind === 'adjust' ? '<label>Kis mahine ki payment se<input type="month" data-maf="month" value="' + esc(f.month) + '"></label>' : '<label>Kaise<select data-maf="mode"><option value="cash"' + (f.mode === 'cash' ? ' selected' : '') + '>Cash</option><option value="upi"' + (f.mode === 'upi' ? ' selected' : '') + '>UPI</option><option value="bank"' + (f.mode === 'bank' ? ' selected' : '') + '>Bank</option><option value="other"' + (f.mode === 'other' ? ' selected' : '') + '>Anya</option></select></label>') +
        '<label>Note (jaise Bhopal trip)<input data-maf="note" maxlength="100" value="' + esc(f.note || '') + '"></label></div>' +
        (f.kind !== 'give' ? '<div class="sm mu">Zyada se zyada ' + inr(Math.max(u.balance, 0)) + ' (jitna abhi bacha hai).</div>' : '') +
        '<div class="msg" id="mamsg" role="alert"></div><div class="row"><button class="btn" data-act="masave">Save karein</button><button class="btn sec" data-act="maform" data-k="">Band karein</button></div></div>';
    }
    h += '<div class="card scroll"><h3>Poora hisaab (naya upar)</h3><table><thead><tr><th>Tarikh</th><th>Kya hua</th><th class="n">Rakam</th><th class="n">Bacha hua</th><th></th></tr></thead><tbody>' +
      (D.statement.map(function (x) { return '<tr><td>' + esc(P.dd(x.date)) + '</td><td>' + esc(x.label) + '</td><td class="n ' + (x.amount < 0 ? 'bad' : 'good') + '">' + (x.amount < 0 ? '− ' : '+ ') + inr(Math.abs(x.amount)) + '</td><td class="n"><b>' + inr(x.balance) + '</b></td><td>' + (!myRole() && x.kind !== 'visit' ? '<button class="link danger" data-act="madel" data-id="' + esc(x.id) + '">Hatayein</button>' : '') + '</td></tr>'; }).join('') || '<tr><td class="mu" colspan="5">Abhi koi entry nahi</td></tr>') + '</tbody></table></div>';
    return h;
  };
  KA.maform = function (b) { var k = b.dataset.k; S.ma.form = k ? { kind: k, amount: '', date: vsToday(), mode: 'cash', month: S.month, note: '' } : null; render(); };
  KA.masave = async function (b) {
    var f = S.ma.form, m = $('#mamsg'); if (!f) return; if (!(+f.amount > 0)) { m.textContent = 'Rakam likhein'; return; }
    b.disabled = true;
    try { var r = await api('POST', '/api/admin/madv-save', { user: S.ma.user, kind: f.kind, amount: f.amount, date: f.date, mode: f.mode, month: f.kind === 'adjust' ? f.month : '', note: f.note }); S.ma.form = null; S.ma.loaded = false; S.ma.data = null; await load(); P.toast('\u2713 Save ho gaya. Ab bacha: ' + inr(r.calc.balance)); }
    catch (e) { b.disabled = false; m.textContent = e.message || String(e); }
  };
  KA.madel = async function (b) { if (!window.confirm('Ye entry hata dein? Balance dobara ginega.')) return; await api('POST', '/api/admin/madv-del', { id: b.dataset.id }); S.ma.loaded = false; S.ma.data = null; await load(); P.toast('Entry hata di'); };
  KA.xmadv = function () {
    var D = S.ma.data; if (!D) return; var rows = [['Tarikh', 'Kya hua', 'Rakam (+ mila / - gaya)', 'Bacha hua']]; D.statement.slice().reverse().forEach(function (x) { rows.push([x.date, x.label, x.amount, x.balance]); });
    xbook([{ name: 'Partner advance', rows: rows, title: 'Partner advance - ' + S.ma.user, total: false }], 'A2Z-partner-advance');
  };



  /* ---------- Excel: Online Payment / Hisaab (aaya-gaya) / Overtime-Bonus ---------- */
  KA.xonline = function () {
    var rows = olRows(), a = [['Candidate', 'Detail', 'Dena baaki', 'UPI ID', 'Bank khata', 'IFSC', 'UPI sahi?', 'Bank sahi?']];
    rows.forEach(function (r) { a.push([r.name, r.sub, r.left, r.upi || '', r.bank ? String(r.bank) : '', r.ifsc || '', r.upiOk ? 'Haan' : 'Nahi', r.bankOk ? 'Haan' : 'Nahi']); });
    xbook([{ name: 'Online payment', rows: a, title: 'Online Payment - dena baaki (' + P.monthName(S.month) + ')' }], 'A2Z-online-payment');
  };
  KA.xpaid = function () {
    var a = [['Kisko', 'Detail', 'Dena tha (advance ke baad)', 'Chukaya', 'Baaki']]; payRows().forEach(function (x) { a.push([x.name, x.sub, x.due, x.paid, x.left]); });
    var b = [['Tarikh', 'Kisko', 'Tareeka', 'Note', 'Rakam']]; (S.data.payments || []).forEach(function (p) { b.push([p.date, payName(p), MODE[p.mode] || p.mode, p.note || '', p.amount]); });
    var c = [['Tarikh', 'Kisko', 'Note', 'Rakam']]; (S.data.advances || []).forEach(function (x) { c.push([x.date, payName(x), x.note || '', x.amount]); });
    xbook([{ name: 'Kise kitna chukaya', rows: a, title: 'Kise kitna chukaya gaya (' + P.monthName(S.month) + ')' }, { name: 'Chukaye payments', rows: b, title: 'Chukaye gaye payments' }, { name: 'Advance', rows: c, title: 'Advance' }], 'A2Z-aaya-gaya-hisaab');
  };
  KA.xext = function () {
    var d = S.data, by = {}; (d.candidates || []).forEach(function (c) { by[c.id] = c; });
    var a = [['Naam', 'Serial', 'Kya', 'Ghante', 'Candidate ko', 'Party se', 'Note']];
    (d.extras || []).forEach(function (x) { var c = by[x.candId] || {}; a.push([c.name || '-', c.serial || '', XKIND[x.kind] || x.kind, x.kind === 'ot' ? x.hours : '', x.amount, x.billAmt || 0, x.note || '']); });
    xbook([{ name: 'Overtime Bonus', rows: a, title: 'Overtime / Bonus / Extra (' + P.monthName(S.month) + ')' }], 'A2Z-overtime-bonus');
  };

  /* ---------- Emergency Fund: net profit ka emergencyPct % (default 30) alag; transfer aur nikalne ka poora record ---------- */
  S.ef = { data: null, busy: false, form: null, loaded: false };
  function efLoad() {
    if (S.ef.busy) return; S.ef.busy = true;
    api('POST', '/api/admin/efund-list', {}).then(function (r) { S.ef.data = r; S.ef.busy = false; S.ef.loaded = true; if (S.tab === 'efund') render(); }, function (e) { S.ef.busy = false; S.ef.loaded = true; P.toast(e.message || 'Nahi khula'); });
  }
  V.efund = function () {
    if (!S.ef.loaded && !S.ef.busy) efLoad();
    var D = S.ef.data, h = '<div class="row between"><h2>Emergency Fund</h2>' + (D ? '<button class="btn sec" data-act="xefund">Excel</button>' : '') + '</div>';
    if (myRole()) return h + '<div class="note warn">Ye tab sirf owner ke liye hai.</div>';
    h += '<div class="note">Har mahine ka <b>net profit</b> (candidate wage, staff ka commission, sarkari GST, supervisor / office salary aur sab kharch kaatne ke baad jo owners ko bachta) usme se <b>' + esc(S.data.settings.emergencyPct) + '%</b> emergency fund ke liye alag hota hai. Baaki hissa teeno owners me baantta hai. Percent badalna ho to Settings tab me "Emergency fund %" badlein. Loss wale mahine me fund me kuch nahi jata.</div>';
    if (!D) return h + '<div class="note">Dekh raha hoon...</div>';
    var u = D.sum;
    h += '<div class="cards">' + kpi('Fund me abhi bacha', inr(u.balance)) + kpi('Ab tak fund me daala', inr(u.moved)) + kpi('Ab tak nikala', inr(u.out)) + kpi('Fund me daalna baaki', inr(u.pending)) + '</div>';
    var f = S.ef.form;
    h += '<div class="row"><button class="btn ' + (f && f.kind === 'in' ? '' : 'sec') + '" data-act="efform" data-k="in">Fund me paisa transfer kiya</button><button class="btn ' + (f && f.kind === 'out' ? '' : 'sec') + '" data-act="efform" data-k="out">Fund se paisa nikalein</button></div>';
    if (f) {
      var md = function (k, v) { return '<option value="cash"' + (v === 'cash' ? ' selected' : '') + '>Cash</option><option value="upi"' + (v === 'upi' ? ' selected' : '') + '>UPI</option><option value="bank"' + (v === 'bank' ? ' selected' : '') + '>Bank transfer</option><option value="other"' + (v === 'other' ? ' selected' : '') + '>Anya</option>'; };
      h += '<div class="card"><h3>' + (f.kind === 'in' ? 'Fund me paisa transfer kiya (record)' : 'Fund se paisa nikaala (karan zaroori)') + '</h3><div class="form-grid">' +
        (f.kind === 'in' ? '<label>Kis mahine ke profit ka<select data-eff="forMonth">' + u.months.map(function (m) { return '<option value="' + esc(m.m) + '"' + (m.m === f.forMonth ? ' selected' : '') + '>' + esc(P.monthName(m.m)) + ' (baaki ' + inr(m.pending) + ')</option>'; }).join('') + '</select></label>' : '') +
        '<label>Rakam (Rs)<input type="number" min="0.01" step="0.01" inputmode="decimal" data-eff="amount" value="' + esc(f.amount || '') + '"></label>' +
        '<label>Tarikh<input type="date" data-eff="date" max="' + vsToday() + '" value="' + esc(f.date) + '"></label>' +
        '<label>Kaise<select data-eff="mode">' + md('', f.mode) + '</select></label>' +
        '<label>' + (f.kind === 'in' ? 'Note (jaise Emergency account me bheja)' : 'Karan * (kis kaam ke liye, kisne tay kiya)') + '<input data-eff="note" maxlength="200" value="' + esc(f.note || '') + '"></label></div>' +
        (f.kind === 'out' ? '<div class="sm mu">Zyada se zyada ' + inr(Math.max(u.balance, 0)) + ' (jitna fund me bacha hai).</div>' : '') +
        '<div class="msg" id="efmsg" role="alert"></div><div class="row"><button class="btn" data-act="efsave">Save karein</button><button class="btn sec" data-act="efform" data-k="">Band karein</button></div></div>';
    }
    h += '<div class="card scroll"><h3>Mahine-wise (kitna fund me jana chahiye)</h3><table><thead><tr><th>Mahina</th><th class="n">Net profit</th><th class="n">%</th><th class="n">Fund ka hissa</th><th class="n">Transfer hua</th><th class="n">Baaki</th><th></th></tr></thead><tbody>' +
      (u.months.map(function (m) { return '<tr><td>' + esc(P.monthName(m.m)) + '</td><td class="n ' + (m.profit < 0 ? 'bad' : '') + '">' + inr(m.profit) + '</td><td class="n">' + nf(m.pct) + '%</td><td class="n">' + inr(m.due) + '</td><td class="n">' + inr(m.moved) + '</td><td class="n"><b>' + inr(m.pending) + '</b></td><td>' + (m.pending > 0.004 ? '<button class="btn sm sec" data-act="efform" data-k="in" data-m="' + esc(m.m) + '" data-amt="' + m.pending + '">Transfer likhein</button>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="7" class="mu">Abhi koi mahina nahi.</td></tr>') + '</tbody></table></div>';
    h += '<div class="card scroll"><h3>Fund ka poora record (naya upar)</h3><table><thead><tr><th>Tarikh</th><th>Kya hua</th><th>Kaise</th><th>Note / karan</th><th class="n">Rakam</th><th></th></tr></thead><tbody>' +
      (D.entries.map(function (x) { return '<tr><td>' + esc(P.dd(x.date)) + '</td><td>' + (x.kind === 'in' ? 'Fund me jama (' + esc(P.monthName(x.forMonth)) + ' ka profit)' : 'Fund se nikaala') + '</td><td>' + esc(x.mode) + '</td><td>' + esc(x.note) + '</td><td class="n ' + (x.kind === 'in' ? 'good' : 'bad') + '">' + (x.kind === 'in' ? '+ ' : '− ') + inr(x.amount) + '</td><td><button class="link danger" data-act="efdel" data-id="' + esc(x.id) + '">Hatayein</button></td></tr>'; }).join('') || '<tr><td colspan="6" class="mu">Abhi koi entry nahi.</td></tr>') + '</tbody></table></div>';
    h += '<div class="note xs">Paisa kaise transfer karein: (1) company ke bank me ek alag "Emergency Fund" khata / FD rakhein, (2) mahine ka hisaab final hone par upar ki table ka "Fund ka hissa" us khate me bhejein, (3) yahan "Transfer likhein" dabakar record kar dein. Fund se paisa nikalna ho to "Fund se paisa nikalein" me karan ke saath likhein, taki baad me poora hisaab dikhe.</div>';
    return h;
  };
  KA.efform = function (b) { var k = b.dataset.k, u = S.ef.data && S.ef.data.sum; S.ef.form = k ? { kind: k, amount: b.dataset.amt || '', date: vsToday(), mode: 'bank', forMonth: b.dataset.m || (u && u.months[0] ? (u.months.filter(function (m) { return m.pending > 0.004; })[0] || u.months[0]).m : ''), note: '' } : null; if (k === 'in' && !b.dataset.amt && u) { var mm = u.months.filter(function (m) { return m.m === S.ef.form.forMonth; })[0]; if (mm && mm.pending > 0) S.ef.form.amount = mm.pending; } render(); };
  KA.efsave = async function (b) {
    var f = S.ef.form, m = $('#efmsg'); if (!f) return; if (!(+f.amount > 0)) { m.textContent = 'Rakam likhein'; return; } if (f.kind === 'out' && !String(f.note || '').trim()) { m.textContent = 'Karan likhna zaroori hai'; return; }
    b.disabled = true;
    try { var r = await api('POST', '/api/admin/efund-save', { kind: f.kind, amount: f.amount, date: f.date, mode: f.mode, note: f.note, forMonth: f.kind === 'in' ? f.forMonth : '' }); S.ef.form = null; S.ef.loaded = false; S.ef.data = null; P.toast('\u2713 Save ho gaya. Fund me ab: ' + inr(r.sum.balance)); render(); }
    catch (e) { b.disabled = false; m.textContent = e.message || String(e); }
  };
  KA.efdel = async function (b) { if (!window.confirm('Ye entry hata dein? Fund ka balance dobara ginega.')) return; await api('POST', '/api/admin/efund-del', { id: b.dataset.id }); S.ef.loaded = false; S.ef.data = null; P.toast('Entry hata di'); render(); };

  /* ---------- Final99: Kanoon / Compliance (Madhya Pradesh) ---------- */
  S.cp = { data: null, busy: false, loaded: false, form: null, mw: false };
  function cpLoad() {
    if (S.cp.busy) return; S.cp.busy = true;
    api('POST', '/api/admin/comply-get', {}).then(function (r) { S.cp.data = r; S.cp.busy = false; S.cp.loaded = true; if (S.tab === 'comply') render(); }, function (e) { S.cp.busy = false; S.cp.loaded = true; P.toast(e.message || String(e)); });
  }
  function cpDays(a, b) { var f = function (x) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }; return Math.round((f(b) - f(a)) / 864e5); }
  var LIC_PRESET = ['Contract Labour Licence (CLRA)', 'Labour Welfare Fund registration', 'PF code (EPFO)', 'ESIC code', 'GST registration', 'Shop / Establishment registration', 'Workmen Compensation / Group insurance policy', 'Professional Tax enrolment', 'Udyam / MSME registration', 'Gaadi / Machine insurance', 'Anya'];
  /* trade ke naam se kaam ki shreni (minimum wage ke liye). Pehchaan na ho to sabse kam (unskilled) limit lagti hai, taki galat chetawani na aaye. */
  function cpCat(trade) {
    var t = String(trade || '').toLowerCase();
    if (/semi/.test(t)) return 'semi';
    if (/supervisor|engineer|foreman|highly|surveyor|draftsman/.test(t)) return 'high';
    if (/mason|mistri|fitter|welder|electrician|carpenter|plumber|painter|bar ?bender|operator|rigger|driver|shuttering|tile|plaster|skilled/.test(t)) return 'skilled';
    return 'unskilled';
  }
  var CPCAT = { unskilled: 'Unskilled', semi: 'Semi-skilled', skilled: 'Skilled', high: 'Highly skilled' };
  function cpBelow(mw) {
    var ls = (S.data.report && S.data.report.lines) || [], out = [];
    ls.forEach(function (l) {
      if (l.active === false || l.model === 'measure' || !(l.payRate > 0) || l.partyPaid) return;
      var daily = l.payRate / (l.basis || 1), cat = cpCat(l.trade), min = mw[cat];
      if (daily + 0.004 < min) out.push({ id: l.id, name: l.name, trade: l.trade, party: l.partyName, daily: Math.round(daily * 100) / 100, cat: cat, min: min });
    });
    return out;
  }
  function cpWageDue() {
    var rows = payRows().filter(function (x) { return x.kind === 'cand' && x.left > 0.004; }), nx = monthShift(S.month, 1), due = nx + '-07', td = String(S.data.today || '');
    return { n: rows.length, amt: rows.reduce(function (t, r) { return t + r.left; }, 0), due: due, days: cpDays(td, due) };
  }
  function cpLwfNext(td) { var y = +td.slice(0, 4), c = [y + '-01-15', y + '-07-15', (y + 1) + '-01-15'].filter(function (d) { return d >= td; })[0]; return { d: c, days: cpDays(td, c) }; }
  function cpAlerts() {
    var D = S.cp.data, out = []; if (!D) return out;
    D.licences.forEach(function (x) { var dl = cpDays(D.today, x.expiry), rm = x.remind == null ? 30 : x.remind; if (dl < 0) out.push({ bad: 1, t: x.name + ': ' + (-dl) + ' din pehle khatam ho chuka' }); else if (dl <= rm) out.push({ bad: dl <= 7, t: x.name + ': ' + dl + ' din me khatam (' + x.expiry + ')' }); });
    return out;
  }
  V.comply = function () {
    if (!S.cp.loaded && !S.cp.busy) cpLoad();
    var D = S.cp.data, h = '<div class="row between"><h2>Kanoon / Compliance (Madhya Pradesh)</h2>' + (D ? '<button class="btn sec" data-act="xcomply">Excel</button>' : '') + '</div>';
    h += '<div class="note warn">Ye tab aapko yaad dilane aur galti pakadne ke liye hai, sarkari salah nahi. Kanoon aur rate badalte rehte hain; final jaankari ke liye apne CA / labour consultant se ek baar milan kar lein.</div>';
    if (!D) return h + '<div class="note">Dekh raha hoon...</div>';
    var owner = !myRole(), mw = D.minwage, al = cpAlerts(), due = cpWageDue(), lw = cpLwfNext(D.today), low = cpBelow(mw);
    h += '<div class="card"><h3>Aaj ki chetawani</h3><ul>';
    al.forEach(function (a) { h += '<li class="' + (a.bad ? 'bad' : '') + '">' + esc(a.t) + '</li>'; });
    if (!al.length) h += '<li>Koi licence / kagaz abhi khatam hone wala nahi (jo daale gaye hain unme se).</li>';
    h += '<li class="' + (lw.days <= 15 ? 'bad' : '') + '">Labour Welfare Fund (MP): agli tarikh <b>' + esc(lw.d) + '</b> (' + lw.days + ' din baaki). Jaankari neeche hai.</li>';
    h += '<li class="' + (due.n && due.days < 0 ? 'bad' : '') + '">' + esc(P.monthName(S.month)) + ' ki mazdoori: ' + (due.n ? '<b>' + due.n + '</b> candidate ko ' + inr(due.amt) + ' dena baaki. Bank se dene ki antim tarikh ' + esc(due.due) + (due.days < 0 ? ' (' + (-due.days) + ' din nikal chuke)' : ' (' + due.days + ' din baaki)') : 'sabko chukaya ja chuka hai (ya hisaab abhi bana nahi)') + '.</li>';
    h += '<li class="' + (low.length ? 'bad' : '') + '">Minimum wage se kam rate: ' + (low.length ? '<b>' + low.length + '</b> candidate (neeche list)' : 'koi nahi mila') + '.</li></ul></div>';
    /* licence / kagaz */
    var f = S.cp.form;
    h += '<div class="card"><div class="row between"><h3>Licence aur zaruri kagaz (khatam hone ki tarikh ke saath)</h3>' + (owner ? '<button class="btn" data-act="cpform" data-k="new">+ Naya kagaz</button>' : '') + '</div>';
    if (f) {
      h += '<div class="form-grid"><label>Kagaz ka prakar<select data-cpf="kind">' + LIC_PRESET.map(function (k) { return '<option' + (k === f.kind ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></label>' +
        '<label>Naam / vivaran<input data-cpf="name" maxlength="100" value="' + esc(f.name || '') + '"></label><label>Number<input data-cpf="number" maxlength="60" value="' + esc(f.number || '') + '"></label><label>Kisne diya<input data-cpf="authority" maxlength="100" value="' + esc(f.authority || '') + '"></label>' +
        '<label>Jari hone ki tarikh<input type="date" data-cpf="issued" value="' + esc(f.issued || '') + '"></label><label>Khatam hone ki tarikh *<input type="date" data-cpf="expiry" value="' + esc(f.expiry || '') + '"></label>' +
        '<label>Kitne din pehle yaad dilayein<input type="number" min="0" max="365" data-cpf="remind" value="' + esc(f.remind == null ? 30 : f.remind) + '"></label><label>Note<input data-cpf="note" maxlength="200" value="' + esc(f.note || '') + '"></label></div>' +
        '<div class="msg" id="cpmsg" role="alert"></div><div class="row"><button class="btn" data-act="cpsave">Save karein</button><button class="btn sec" data-act="cpform" data-k="">Band karein</button></div>';
    }
    h += '<div class="scroll"><table><thead><tr><th>Kagaz</th><th>Number</th><th>Kisne diya</th><th>Khatam</th><th>Halat</th><th></th></tr></thead><tbody>' + (D.licences.length ? D.licences.map(function (x) {
      var dl = cpDays(D.today, x.expiry), pill = dl < 0 ? '<span class="pill bad">Khatam ho gaya</span>' : dl <= (x.remind == null ? 30 : x.remind) ? '<span class="pill warn">' + dl + ' din baaki</span>' : '<span class="pill good">Theek (' + dl + ' din)</span>';
      return '<tr><td><b>' + esc(x.name) + '</b><div class="xs mu">' + esc(x.kind) + (x.note ? ' · ' + esc(x.note) : '') + '</div></td><td>' + esc(x.number) + '</td><td>' + esc(x.authority) + '</td><td>' + esc(P.dd(x.expiry)) + '</td><td>' + pill + '</td><td>' + (owner ? '<button class="link" data-act="cpform" data-k="' + esc(x.id) + '">Badlein</button> <button class="link danger" data-act="cpdel" data-id="' + esc(x.id) + '">Hatayein</button>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="6" class="mu">Abhi koi kagaz nahi daala. "+ Naya kagaz" se Contract Labour Licence, PF/ESIC code, GST, insurance aadi daalein.</td></tr>') + '</tbody></table></div></div>';
    /* minimum wage */
    h += '<div class="card"><div class="row between"><h3>Minimum wage (Madhya Pradesh, din ke hisaab se)</h3>' + (owner ? '<button class="btn sec" data-act="cpmw">' + (S.cp.mw ? 'Band karein' : 'Rate badlein') + '</button>' : '') + '</div>';
    if (S.cp.mw && owner) {
      h += '<div class="form-grid">' + [['unskilled', 'Unskilled'], ['semi', 'Semi-skilled'], ['skilled', 'Skilled'], ['high', 'Highly skilled']].map(function (k) { return '<label>' + k[1] + ' (Rs/din)<input type="number" step="0.01" min="1" data-cpm="' + k[0] + '" value="' + esc(mw[k[0]]) + '"></label>'; }).join('') + '<label>Kab se<input type="date" data-cpm="from" value="' + esc(mw.from || '') + '"></label><label>Kab tak<input type="date" data-cpm="to" value="' + esc(mw.to || '') + '"></label><label>Source / notification number<input data-cpm="src" maxlength="200" value="' + esc(mw.src || '') + '"></label></div><div class="msg" id="cpmmsg" role="alert"></div><div class="row"><button class="btn" data-act="cpmwsave">Save karein</button></div>';
    }
    h += '<div class="cards">' + ['unskilled', 'semi', 'skilled', 'high'].map(function (k) { return kpi(CPCAT[k], inr(mw[k]) + '/din'); }).join('') + '</div><div class="note xs">' + esc(mw.src || '') + (mw.from ? ' · ' + esc(mw.from) + ' se ' + esc(mw.to || '') : '') + (mw.isDefault ? ' · <b>Ye shuruati rate hain; asli sarkari notification se milakar Rate badlein me pakka kar lein.</b>' : '') + ' Minimum wage har 6 mahine (April / October) me VDA ke saath badalta hai.</div>';
    h += '<h4>' + esc(P.monthName(S.month)) + ': minimum wage se kam rate wale candidate</h4>';
    h += low.length ? '<div class="scroll"><table><thead><tr><th>Candidate</th><th>Trade / party</th><th>Shreni (anuman)</th><th class="n">Abhi rate/din</th><th class="n">Kam se kam</th></tr></thead><tbody>' + low.map(function (r) { return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.trade) + ' · ' + esc(r.party) + '</td><td>' + esc(CPCAT[r.cat]) + '</td><td class="n bad">' + inr(r.daily) + '</td><td class="n">' + inr(r.min) + '</td></tr>'; }).join('') + '</tbody></table></div><div class="note xs">Shreni trade ke naam se anuman lagai gayi hai (pehchaan na ho to Unskilled). Rate 8 ghante ke din ke hisaab se dekha gaya hai.</div>' : '<div class="note">Is mahine kisi candidate ka rate minimum wage se kam nahi mila.</div>';
    h += '</div>';
    var hb0 = h;
    /* Final100: accident / ghatna, rating-blacklist, safety samaan */
    var cands = (S.data.candidates || []), cn = function (id) { var c = cands.filter(function (x) { return x.id === id; })[0]; return c ? c.name + (c.serial ? ' (' + c.serial + ')' : '') : '?'; };
    var copts = '<option value="">Candidate chunein</option>' + cands.filter(function (c) { return c.approval === 'approved'; }).map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + (c.serial ? ' (' + esc(c.serial) + ')' : '') + '</option>'; }).join('');
    var inc = D.incidents || [], fi = S.cp.inc;
    h += '<div class="card"><div class="row between"><h3>Accident / ghatna ka record</h3><button class="btn" data-act="cpinc" data-k="new">+ Nayi ghatna</button></div>';
    if (fi) h += '<div class="form-grid"><label>Tarikh<input type="date" data-cpi="date" value="' + esc(fi.date || '') + '" max="' + esc(D.today) + '"></label><label>Candidate<select data-cpi="candId">' + copts + '</select></label><label>Ya naam (agar list me nahi)<input data-cpi="candName" maxlength="80"></label><label>Prakar<select data-cpi="kind"><option value="accident">Accident / chot</option><option value="near">Bach gaye (near miss)</option><option value="other">Anya</option></select></label>' +
      '<label>Kya hua *<input data-cpi="detail" maxlength="400"></label><label>Chot / nuksan<input data-cpi="injury" maxlength="200"></label><label>Kya kiya (ilaaj / karyavahi)<input data-cpi="action" maxlength="300"></label><label>Kharch (Rs)<input type="number" min="0" step="any" data-cpi="cost"></label><label class="chk"><input type="checkbox" data-cpi="reported" value="yes"> Party / sarkari daftar ko suchit kiya</label></div><div class="msg" id="cpimsg" role="alert"></div><div class="row"><button class="btn" data-act="cpinsave">Save karein</button><button class="btn sec" data-act="cpinc" data-k="">Band karein</button></div>';
    h += '<div class="scroll"><table><thead><tr><th>Tarikh</th><th>Candidate</th><th>Kya hua</th><th>Chot / kiya gaya</th><th class="n">Kharch</th><th></th></tr></thead><tbody>' + (inc.length ? inc.map(function (x) { return '<tr><td>' + esc(P.dd(x.date)) + '</td><td>' + esc(x.candId ? cn(x.candId) : x.candName) + '<div class="xs mu">' + esc({ accident: 'Accident', near: 'Bach gaye', other: 'Anya' }[x.kind] || '') + (x.reported ? ' · suchit kiya' : '') + '</div></td><td>' + esc(x.detail) + '</td><td>' + esc(x.injury) + (x.action ? '<div class="xs mu">' + esc(x.action) + '</div>' : '') + '</td><td class="n">' + inr(x.cost || 0) + '</td><td><button class="link danger" data-act="cpindel" data-id="' + esc(x.id) + '">Hatayein</button></td></tr>'; }).join('') : '<tr><td colspan="6" class="mu">Abhi koi ghatna darj nahi.</td></tr>') + '</tbody></table></div><div class="note xs">Kisi ko chot lage to ilaaj ke saath yahan likh lein. Workmen compensation / insurance claim aur inspection me ye record kaam aata hai.</div></div>';
    var notes = D.notes || [], fl = { blacklist: 'Blacklist', watch: 'Nazar rakhein' };
    h += '<div class="card"><h3>Candidate rating aur blacklist</h3><div class="form-grid"><label>Candidate<select data-cpn="candId">' + copts + '</select></label><label>Rating (1 se 5)<select data-cpn="rating"><option value="">-</option>' + [1, 2, 3, 4, 5].map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select></label><label>Nishan<select data-cpn="flag"><option value="">Koi nahi</option><option value="watch">Nazar rakhein</option><option value="blacklist">Blacklist</option></select></label><label>Note / karan<input data-cpn="note" maxlength="300"></label></div><div class="msg" id="cpnmsg" role="alert"></div><div class="row"><button class="btn" data-act="cpnsave">Save karein</button></div>' +
      '<div class="scroll"><table><thead><tr><th>Candidate</th><th>Rating</th><th>Nishan</th><th>Note</th><th></th></tr></thead><tbody>' + (notes.length ? notes.map(function (x) { return '<tr><td>' + esc(cn(x.candId)) + '</td><td>' + (x.rating ? '★'.repeat(x.rating) : '-') + '</td><td>' + (x.flag ? '<span class="pill ' + (x.flag === 'blacklist' ? 'bad' : 'warn') + '">' + esc(fl[x.flag]) + '</span>' : '') + '</td><td>' + esc(x.note) + '</td><td><button class="link" data-act="cpnedit" data-id="' + esc(x.candId) + '">Badlein</button></td></tr>'; }).join('') : '<tr><td colspan="5" class="mu">Abhi kisi ki rating / nishan nahi.</td></tr>') + '</tbody></table></div><div class="note xs">Blacklist karne se pehle karan likhna zaroori hai. Naya candidate jodte waqt iska dhyan rakhein (Khoj / Candidates me naam dekhein).</div></div>';
    var gear = D.gear || [], out = gear.filter(function (g) { return !g.returned; });
    h += '<div class="card"><h3>Safety samaan (helmet, jacket, gloves...) ka record</h3><div class="form-grid"><label>Candidate<select data-cpg="candId">' + copts + '</select></label><label>Samaan<input data-cpg="item" maxlength="60" placeholder="Helmet"></label><label>Kitna<input type="number" min="1" data-cpg="qty" value="1"></label><label>Kab diya<input type="date" data-cpg="issued" value="' + esc(D.today) + '"></label></div><div class="msg" id="cpgmsg" role="alert"></div><div class="row"><button class="btn" data-act="cpgsave">Diya: likh dein</button></div>' +
      '<div class="note">Abhi candidates ke paas: <b>' + out.reduce(function (t, g) { return t + g.qty; }, 0) + '</b> samaan (wapas nahi aaya).</div><div class="scroll"><table><thead><tr><th>Candidate</th><th>Samaan</th><th class="n">Kitna</th><th>Diya</th><th>Wapas</th><th></th></tr></thead><tbody>' + (gear.length ? gear.slice(0, 200).map(function (g) { return '<tr><td>' + esc(cn(g.candId)) + '</td><td>' + esc(g.item) + '</td><td class="n">' + g.qty + '</td><td>' + esc(P.dd(g.issued)) + '</td><td>' + (g.returned ? esc(P.dd(g.returned)) : '<span class="pill warn">paas me</span>') + '</td><td>' + (g.returned ? '' : '<button class="link" data-act="cpgret" data-id="' + esc(g.id) + '">Wapas aaya</button>') + '<button class="link danger" data-act="cpgdel" data-id="' + esc(g.id) + '">Hatayein</button></td></tr>'; }).join('') : '<tr><td colspan="6" class="mu">Abhi koi entry nahi.</td></tr>') + '</tbody></table></div></div>';
    if (myRole() && myRole() !== 'site') h = hb0;   // sirf owner aur site partner likh sakte hain
    /* MP jaankari */
    h += '<div class="card"><h3>Madhya Pradesh: zaruri jaankari (internet se, CA se milan karein)</h3><ul>' +
      '<li><b>Mazdoori dene ka tarika:</b> contract labour ki mazdoori bank se dena aur mahine ki 7 tarikh tak dena zaroori maana jata hai; cash se bachein. Tareeka "Online Payment" tab me hai.</li>' +
      '<li><b>Labour Welfare Fund (MP):</b> saal me 2 baar, 15 July aur 15 January tak. Mazdoor ka hissa Rs 10, malik ka hissa Rs 50 prati mazdoor (2026 ke sanshodhan ke baad), malik ka kam se kam Rs 2,500 prati half-year. Bhugtan MP Labour Welfare Board ke portal par.</li>' +
      '<li><b>PF / ESIC:</b> PF tab lagta hai jab 20 ya adhik log hon (mazdoori Rs 15,000 tak wale ke liye 12%). ESIC me kul kamai Rs 21,000 tak wale aate hain. Hisaab "Registers" tab ke PF / ESIC statement me hai.</li>' +
      '<li><b>Professional Tax (MP):</b> tankha Rs 18,750 mahina tak kuch nahi; Rs 18,751 se 25,000 tak Rs 125 mahina; isse upar ke slab alag. Dihadi mazdoor aksar 18,750 se neeche aate hain, par staff ki tankha par lagu ho sakta hai.</li>' +
      '<li><b>Contract labour licence:</b> kitne mazdoor par licence lagta hai (purane kanoon me 20, naye kanoon me 50 batai ja rahi hai) aur kaun dega, ye aapki sthiti par nirbhar hai. CA / labour office se pakka karein aur licence ka record upar daalein.</li>' +
      '<li><b>Appointment letter:</b> nayi labour codes me har mazdoor ko niyukti patra dena zaroori bataya gaya hai. "Registers" tab me iska button aayega.</li></ul></div>';
    return h;
  };
  KA.cpform = function (b) {
    var k = b.dataset.k, D = S.cp.data; if (!k) { S.cp.form = null; render(); return; }
    S.cp.form = k === 'new' ? { kind: LIC_PRESET[0], name: '', number: '', authority: '', issued: '', expiry: '', remind: 30, note: '' } : Object.assign({}, D.licences.filter(function (x) { return x.id === k; })[0]); render();
  };
  KA.cpsave = async function (b) {
    var f = S.cp.form, m = $('#cpmsg'), item = { id: f.id }; if (!f) return;
    $$('[data-cpf]').forEach(function (e) { item[e.dataset.cpf] = e.value; });
    if (!String(item.name || '').trim()) { m.textContent = 'Naam likhein'; return; } if (!item.expiry) { m.textContent = 'Khatam hone ki tarikh likhein'; return; }
    b.disabled = true;
    try { await api('POST', '/api/admin/lic-save', { item: item }); S.cp.form = null; S.cp.loaded = false; S.cp.data = null; P.toast('\u2713 Save ho gaya'); render(); } catch (e) { b.disabled = false; m.textContent = e.message || String(e); }
  };
  KA.cpdel = async function (b) { if (!window.confirm('Ye kagaz ka record hata dein?')) return; await api('POST', '/api/admin/lic-del', { id: b.dataset.id }); S.cp.loaded = false; S.cp.data = null; render(); };
  KA.cpmw = function () { S.cp.mw = !S.cp.mw; render(); };
  KA.cpmwsave = async function (b) {
    var m = $('#cpmmsg'), o = {}; $$('[data-cpm]').forEach(function (e) { o[e.dataset.cpm] = e.value; }); b.disabled = true;
    try { await api('POST', '/api/admin/minwage-save', o); S.cp.mw = false; S.cp.loaded = false; S.cp.data = null; P.toast('\u2713 Minimum wage rate save ho gaye'); render(); } catch (e) { b.disabled = false; m.textContent = e.message || String(e); }
  };
  var cpv = function (sel) { var o = {}; $$(sel).forEach(function (e) { o[e.dataset.cpi || e.dataset.cpn || e.dataset.cpg] = e.type === 'checkbox' ? (e.checked ? 'yes' : '') : e.value; }); return o; };
  var cpdone = function (msg) { S.cp.loaded = false; S.cp.data = null; P.toast(msg); render(); };
  KA.cpinc = function (b) { S.cp.inc = b.dataset.k ? { date: S.cp.data.today } : null; render(); };
  KA.cpinsave = async function (b) { var m = $('#cpimsg'), o = cpv('[data-cpi]'); if (!o.detail || !o.detail.trim()) { m.textContent = 'Kya hua likhein'; return; } if (!o.candId && !o.candName) { m.textContent = 'Candidate chunein ya naam likhein'; return; } b.disabled = true; try { await api('POST', '/api/admin/incident-save', { item: o }); S.cp.inc = null; cpdone('\u2713 Ghatna darj ho gayi'); } catch (e) { b.disabled = false; m.textContent = e.message || String(e); } };
  KA.cpindel = async function (b) { if (!window.confirm('Ye record hata dein?')) return; await api('POST', '/api/admin/incident-del', { id: b.dataset.id }); cpdone('Hata diya'); };
  KA.cpnsave = async function (b) { var m = $('#cpnmsg'), o = cpv('[data-cpn]'); if (!o.candId) { m.textContent = 'Candidate chunein'; return; } b.disabled = true; try { await api('POST', '/api/admin/cnote-save', o); cpdone('\u2713 Save ho gaya'); } catch (e) { b.disabled = false; m.textContent = e.message || String(e); } };
  KA.cpnedit = function (b) { var x = (S.cp.data.notes || []).filter(function (n) { return n.candId === b.dataset.id; })[0]; if (!x) return; var set = function (k, v) { var e = document.querySelector('[data-cpn=' + k + ']'); if (e) e.value = v == null ? '' : v; }; set('candId', x.candId); set('rating', x.rating); set('flag', x.flag); set('note', x.note); window.scrollTo(0, document.querySelector('[data-cpn=candId]').getBoundingClientRect().top + window.scrollY - 80); };
  KA.cpgsave = async function (b) { var m = $('#cpgmsg'), o = cpv('[data-cpg]'); if (!o.candId || !String(o.item || '').trim()) { m.textContent = 'Candidate aur samaan likhein'; return; } b.disabled = true; try { await api('POST', '/api/admin/gear-save', o); cpdone('\u2713 Likh diya'); } catch (e) { b.disabled = false; m.textContent = e.message || String(e); } };
  KA.cpgret = async function (b) { await api('POST', '/api/admin/gear-return', { id: b.dataset.id }); cpdone('Wapsi likh di'); };
  KA.cpgdel = async function (b) { if (!window.confirm('Ye entry hata dein?')) return; await api('POST', '/api/admin/gear-del', { id: b.dataset.id }); cpdone('Hata diya'); };
  /* candidate ki poori history (Candidates tab ka "History" button) */
  S.ch = { id: '', data: null, busy: false };
  KA.chist = function (b) { S.ch = { id: b.dataset.id, data: null, busy: true }; S.panel = { k: 'chist', id: b.dataset.id }; render(); api('POST', '/api/admin/cand-history', { id: b.dataset.id }).then(function (r) { S.ch.data = r; S.ch.busy = false; if (S.panel && S.panel.k === 'chist') render(); }, function (e) { S.ch.busy = false; S.panel = null; P.toast(e.message || String(e)); render(); }); };
  V.pprofit = function () {
    var d = S.data, rows = (d.report.byParty || []).filter(function (p) { return p.headcount > 0 || p.bill > 0 || p.machine > 0; }), T = { bill: 0, pay: 0, mach: 0, left: 0 };
    var h = '<h2>Party-wise kamai (' + P.monthName(S.month) + ')</h2><div class="note">Har party se is mahine kitna bill bana, candidates ko kitni mazdoori gayi, gaadi / machine ka kharcha kitna laga aur company ke paas kitna bacha. Ye hazri aur rate se nikla <b>anuman</b> hai (staff ka commission, office kharch aur GST isme nahi ghatte). Poora net profit "Poora Dashboard" me dekhein.</div>';
    if (!rows.length) return h + '<div class="note">Is mahine kisi party ka hisaab nahi bana.</div>';
    h += '<div class="card scroll"><table><thead><tr><th>Party</th><th class="n">Candidate</th><th class="n">Bill banta hai</th><th class="n">Candidates ko mazdoori</th><th class="n">Gaadi / machine</th><th class="n">Company ke paas bacha</th><th class="n">% of bill</th><th class="n">Party se baaki</th></tr></thead><tbody>' + rows.map(function (p) {
      var left = Math.round((p.margin - p.machine) * 100) / 100; T.bill += p.bill; T.pay += p.pay; T.mach += p.machine; T.left += left;
      return '<tr><td><b>' + esc(p.name) + '</b></td><td class="n">' + p.headcount + '</td><td class="n">' + inr(p.bill) + '</td><td class="n">' + inr(p.pay) + '</td><td class="n">' + inr(p.machine) + '</td><td class="n ' + (left < 0 ? 'bad' : 'good') + '"><b>' + inr(left) + '</b></td><td class="n">' + (p.bill > 0 ? nf(Math.round(left / p.bill * 1000) / 10) + '%' : '-') + '</td><td class="n">' + inr(p.due) + '</td></tr>';
    }).join('') + '<tr><td><b>Kul</b></td><td></td><td class="n"><b>' + inr(T.bill) + '</b></td><td class="n"><b>' + inr(T.pay) + '</b></td><td class="n"><b>' + inr(T.mach) + '</b></td><td class="n"><b>' + inr(T.left) + '</b></td><td></td><td></td></tr></tbody></table></div>';
    return h;
  };
  KA.xcomply = function () {
    var D = S.cp.data; if (!D) return; var a = [['Kagaz', 'Prakar', 'Number', 'Kisne diya', 'Jari', 'Khatam', 'Bache din']];
    D.licences.forEach(function (x) { a.push([x.name, x.kind, x.number, x.authority, x.issued, x.expiry, cpDays(D.today, x.expiry)]); });
    var low = cpBelow(D.minwage), c = [['Candidate', 'Trade', 'Party', 'Rate/din', 'Shreni', 'Kam se kam']]; low.forEach(function (r) { c.push([r.name, r.trade, r.party, r.daily, CPCAT[r.cat], r.min]); });
    xbook([{ name: 'Licence kagaz', rows: a, title: 'Licence aur kagaz' }, { name: 'Minimum wage se kam', rows: c, title: 'Minimum wage se kam rate (' + S.month + ')' }], 'A2Z-compliance');
  };
  KA.xefund = function () {
    var D = S.ef.data; if (!D) return; var u = D.sum;
    var a = [['Mahina', 'Net profit', 'Fund %', 'Fund ka hissa', 'Transfer hua', 'Baaki']]; u.months.forEach(function (m) { a.push([m.m, m.profit, m.pct, m.due, m.moved, m.pending]); });
    var b = [['Tarikh', 'Kya hua', 'Kis mahine ka profit', 'Kaise', 'Note / karan', 'Rakam (+ jama / - nikala)']]; D.entries.slice().reverse().forEach(function (x) { b.push([x.date, x.kind === 'in' ? 'Fund me jama' : 'Fund se nikaala', x.forMonth || '', x.mode, x.note, x.kind === 'in' ? x.amount : -x.amount]); });
    xbook([{ name: 'Fund mahine-wise', rows: a, title: 'Emergency Fund - mahine-wise', total: false }, { name: 'Fund record', rows: b, title: 'Emergency Fund - record (bacha ' + u.balance + ')', total: false }], 'A2Z-emergency-fund');
  };

  /* ---------- Marketing Diary: kis se mile, kya baat hui, kharcha (bill ke saath), natija, agli mulakat ---------- */
  var VRES = { interested: 'Interested (dilchaspi hai)', quote: 'Rate / quotation bheja', follow: 'Dobara milna hai', won: 'Kaam mil gaya', lost: 'Kaam nahi mila', pending: 'Abhi kuch tay nahi' };
  var VPUR = { newlead: 'Naya client / party', followup: 'Purani party se follow-up', payment: 'Payment / bill ki baat', agreement: 'Agreement / rate ki baat', site: 'Site dekhna', other: 'Anya' };
  var VMONEY = [['travel', 'Aane-jaane ka kiraya'], ['breakfast', 'Nashta'], ['lunch', 'Lunch / khana'], ['dinner', 'Dinner'], ['other', 'Anya kharch']];
  S.vs = { open: false, f: {}, files: [], rm: [], editId: '', data: null, month: '', busy: false, q: '', res: '' };
  function vsToday() { return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10); }
  function vsLoad() {
    if (S.vs.busy) return; S.vs.busy = true;
    api('POST', '/api/admin/visit-list', { month: S.month }).then(function (r) { S.vs.data = r; S.vs.month = S.month; S.vs.busy = false; S.data.visitFollow = r.follow; if (S.tab === 'visit') render(); }, function (e) { S.vs.busy = false; P.toast(e.message || 'Nahi khula'); });
  }
  function vsCan() { var r = myRole(); return !r || r === 'mkt'; }
  function vsPost() { var r = myRole(); return !r || r === 'bill'; }
  function vsTotal(f) { var t = 0; VMONEY.forEach(function (m) { t += Number(f[m[0]]) || 0; }); return Math.round(t * 100) / 100; }
  function vsIn(name, label, type, ex) {
    var f = S.vs.f; return '<label>' + esc(label) + '<input data-vs="' + name + '" type="' + (type || 'text') + '" value="' + esc(f[name] == null ? '' : f[name]) + '"' + (ex || '') + '></label>';
  }
  function vsForm() {
    var f = S.vs.f, h = '<div class="card"><h3>' + (S.vs.editId ? 'Mulakat badlein' : 'Nayi mulakat likhein') + '</h3><div class="form-grid">' +
      vsIn('date', 'Mulakat ki tarikh', 'date', ' max="' + vsToday() + '"') + vsIn('time', 'Kitne baje mile', 'time') +
      '<label>Kis party se mile<select data-vs="partyId"><option value="">— Naya client / nayi party —</option>' + partyOpts().map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === f.partyId ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
    if (!f.partyId) h += vsIn('prospect', 'Naye client / company ka naam', 'text', ' maxlength="80"');
    h += vsIn('contact', 'Kis aadmi se mile (naam)', 'text', ' maxlength="80"') + vsIn('contactRole', 'Unka pad (jaise HR / owner / manager)', 'text', ' maxlength="60"') + vsIn('contactPhone', 'Unka mobile', 'tel', ' maxlength="15" inputmode="numeric"') + vsIn('place', 'Jagah / shehar', 'text', ' maxlength="80"') +
      '<label>Mulakat ka karan<select data-vs="purpose">' + Object.keys(VPUR).map(function (k) { return '<option value="' + k + '"' + ((f.purpose || 'newlead') === k ? ' selected' : '') + '>' + esc(VPUR[k]) + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="block">Kya baat hui (manpower, rate, kaam ki jankari...)<textarea data-vs="talk" rows="4" maxlength="1200">' + esc(f.talk || '') + '</textarea></label>' +
      '<div class="form-grid"><label>Natija (result)<select data-vs="result"><option value="">— chuniye —</option>' + Object.keys(VRES).map(function (k) { return '<option value="' + k + '"' + (f.result === k ? ' selected' : '') + '>' + esc(VRES[k]) + '</option>'; }).join('') + '</select></label>' +
      vsIn('nextDate', 'Dobara kab milna hai (follow-up tarikh)', 'date') + vsIn('nextTime', 'Follow-up ka samay', 'time') + vsIn('nextNote', 'Agli baar kya karna hai', 'text', ' maxlength="300"') + '</div>' +
      '<h4>Is mulakat ka kharcha</h4><div class="form-grid">' + vsIn('fromTo', 'Kahan se kahan gaye (jaise Maihar → Satna)', 'text', ' maxlength="100"') + VMONEY.map(function (m) { return vsIn(m[0], m[1] + ' (Rs)', 'number', ' min="0" step="0.01" inputmode="decimal"'); }).join('') + vsIn('otherNote', 'Anya kharch kis kaam me hua', 'text', ' maxlength="200"') +
      vsIn('people', 'Aapke saath kitne log gaye', 'number', ' min="0" step="1" inputmode="numeric"') + vsIn('peopleNames', 'Unke naam', 'text', ' maxlength="200"') + '</div>' +
      '<label class="chk"><input type="checkbox" data-vs="ownPocket"' + (f.ownPocket ? ' checked' : '') + '> Ye kharch maine apni jeb se kiya (advance me se nahi katega)</label>' +
      '<div class="note">Kul kharcha: <b id="vTot">' + inr(vsTotal(f)) + '</b></div>';
    var old = S.vs.editId && S.vs.data ? (S.vs.data.rows.filter(function (x) { return x.id === S.vs.editId; })[0] || { files: [] }).files : [];
    h += '<h4>Bill / receipt ki photo (hotel, khana, kiraya, petrol...)</h4>' + (old.length ? '<div class="sm mu">Pehle lage bill: ' + old.map(function (x, i) { var on = S.vs.rm.indexOf(i) >= 0; return '<label class="chk"><input type="checkbox" data-vsrm="' + i + '"' + (on ? ' checked' : '') + '> ' + esc(x.name) + ' hatayein</label>'; }).join(' ') + '</div>' : '') +
      '<div class="row">' + (S.vs.files.length + old.length < 5 ? '<label class="btn sec sm file-btn">Gallery se<input type="file" id="vfile" accept="image/*" hidden></label><label class="btn sec sm file-btn">📷 Camera se<input type="file" id="vfileCam" accept="image/*" capture="environment" hidden></label>' : '<span class="mu sm">5 bill ho gaye</span>') + '</div>' +
      (S.vs.files.length ? '<div class="row">' + S.vs.files.map(function (x, i) { return '<span class="pill">Bill ' + (i + 1) + ' <button class="link danger" data-act="vsfiledel" data-i="' + i + '">hatayein</button></span>'; }).join(' ') + '</div>' : '') +
      '<div class="msg" id="vmsg" role="alert"></div><div class="row"><button class="btn" data-act="vssave">Save karein</button><button class="btn sec" data-act="vsclose">Band karein</button></div></div>';
    return h;
  }
  V.visit = function () {
    if (S.vs.month !== S.month) vsLoad();
    var D = S.vs.data, h = '<div class="row between"><h2>Marketing Diary (' + P.monthName(S.month) + ')</h2><div class="row"><button class="btn sec" data-act="xvisit">Excel</button>' + (vsCan() ? '<button class="btn" data-act="vsnew">+ Nayi mulakat</button>' : '') + '</div></div>' +
      '<div class="note">Marketing ka roz ka hisaab: kis party / naye client ke kis aadmi se mile, kya baat hui, aane-jaane aur khane ka kharcha (bill ke saath), kitne log gaye, natija aur dobara kab milna hai. Sab entry owner ko yahin dikhti hai.</div>';
    if (D && D.adv && D.adv.length) h += D.adv.map(function (a) { return '<div class="note ' + (a.balance < 0 ? 'warn' : '') + '">' + (D.adv.length > 1 ? esc(a.name) + ': ' : 'Aapka advance: ') + 'mila ' + inr(a.given) + ' · kharch ' + inr(a.spent) + (a.returned ? ' · wapas ' + inr(a.returned) : '') + (a.adjusted ? ' · payment se kata ' + inr(a.adjusted) : '') + ' → <b>bacha ' + inr(a.balance) + '</b>' + (a.balance < 0 ? ' (aapne apni jeb se ' + inr(-a.balance) + ' zyada kharch kiya, wo aapko milega)' : '') + '</div>'; }).join('');
    if (S.vs.open && vsCan()) h += vsForm();
    if (!D || S.vs.month !== S.month) return h + '<div class="note">Dekh raha hoon...</div>';
    var t = D.totals;
    h += '<div class="cards">' + kpi('Mulakat', t.count) + kpi('Naye client', t.fresh) + kpi('Kaam mile', t.won) + kpi('Kul kharcha', inr(t.total)) + kpi('Kiraya', inr(t.travel)) + kpi('Khana / nashta', inr(t.food)) + kpi('Anya kharch', inr(t.other)) + '</div>';
    if (D.follow.length) h += '<div class="card"><h3>Follow-up (dobara milna hai)</h3>' + D.follow.map(function (x) {
      return '<div class="row between vs-row"><span>' + (x.late ? '<span class="pill bad">der ho gayi</span> ' : '<span class="pill warn">aane wali</span> ') + '<b>' + esc(P.dd(x.nextDate)) + (x.nextTime ? ' ' + esc(x.nextTime) : '') + '</b> — ' + esc(x.who) + (x.contact ? ' (' + esc(x.contact) + (x.contactPhone ? ', ' + esc(x.contactPhone) : '') + ')' : '') + (x.nextNote ? '<div class="sm mu">' + esc(x.nextNote) + '</div>' : '') + '</span>' + (vsCan() ? '<button class="btn sm" data-act="vsfollow" data-id="' + esc(x.id) + '">Ho gaya</button>' : '') + '</div>';
    }).join('') + '</div>';
    var q = (S.vs.q || '').toLowerCase(), rows = D.rows.filter(function (r) { return (!S.vs.res || r.result === S.vs.res) && (!q || (r.who + ' ' + r.contact + ' ' + r.talk + ' ' + r.place).toLowerCase().indexOf(q) >= 0); });
    h += '<div class="row"><label class="grow">Khojein<input data-vsq="q" value="' + esc(S.vs.q || '') + '" placeholder="party, naam, baat..."></label><label>Natija<select data-vsq="res"><option value="">Sab</option>' + Object.keys(VRES).map(function (k) { return '<option value="' + k + '"' + (S.vs.res === k ? ' selected' : '') + '>' + esc(VRES[k]) + '</option>'; }).join('') + '</select></label></div>';
    h += rows.map(function (r) {
      var money = VMONEY.filter(function (m) { return r[m[0]] > 0; }).map(function (m) { return esc(m[1]) + ' ' + inr(r[m[0]]); }).join(' · ');
      return '<div class="card"><div class="row between"><b>' + esc(P.dd(r.date)) + (r.time ? ' ' + esc(r.time) : '') + ' — ' + esc(r.who) + (r.isNew ? ' <span class="pill warn">naya client</span>' : '') + '</b><span class="pill">' + esc(VRES[r.result] || r.result) + '</span></div>' +
        '<div class="sm">Kis se: <b>' + esc(r.contact) + '</b>' + (r.contactRole ? ' (' + esc(r.contactRole) + ')' : '') + (r.contactPhone ? ' · ' + esc(r.contactPhone) : '') + (r.place ? ' · ' + esc(r.place) : '') + ' · ' + esc(VPUR[r.purpose] || '') + '</div>' +
        '<div class="vs-talk">' + esc(r.talk) + '</div>' +
        (r.total > 0 || r.fromTo ? '<div class="sm">' + (r.fromTo ? 'Aana-jaana: ' + esc(r.fromTo) + '<br>' : '') + (money ? money + '<br>' : '') + (r.otherNote ? 'Anya kharch: ' + esc(r.otherNote) + '<br>' : '') + '<b>Kul kharcha: ' + inr(r.total) + '</b></div>' : '') +
        (r.people ? '<div class="sm">Saath gaye: ' + r.people + ' log' + (r.peopleNames ? ' (' + esc(r.peopleNames) + ')' : '') + '</div>' : '') +
        (r.nextDate ? '<div class="sm">Agli mulakat: <b>' + esc(P.dd(r.nextDate)) + (r.nextTime ? ' ' + esc(r.nextTime) : '') + '</b>' + (r.nextNote ? ' — ' + esc(r.nextNote) : '') + (r.followDone ? ' <span class="pill good">ho gaya</span>' : '') + '</div>' : '') +
        (r.ownPocket ? '<div class="sm"><span class="pill warn">apni jeb se</span></div>' : '') + '<div class="sm mu">Likha: ' + esc(r.byName || '') + '</div><div class="row">' + r.files.map(function (x, i) { return '<button class="btn sm sec" data-act="vsfile" data-id="' + esc(r.id) + '" data-i="' + i + '">Bill ' + (i + 1) + '</button>'; }).join('') +
        (vsCan() ? '<button class="link" data-act="vsedit" data-id="' + esc(r.id) + '">Badlein</button><button class="link danger" data-act="vsdel" data-id="' + esc(r.id) + '">Hatayein</button>' : '') +
        (vsPost() && r.total > 0 ? (r.postedOk ? '<span class="pill good">Hisaab me juda</span><button class="link" data-act="vsunpost" data-id="' + esc(r.id) + '">Hisaab se hatayein</button>' : '<button class="btn sm" data-act="vspost" data-id="' + esc(r.id) + '">Kharch hisaab me jodein</button>') : '') + '</div></div>';
    }).join('') || '<div class="note">Is mahine koi mulakat nahi likhi gayi' + (D.rows.length ? ' (filter lagi hai)' : '') + '.</div>';
    return h;
  };
  function vsRefresh() { S.vs.month = ''; S.ma.loaded = false; S.ma.data = null; vsLoad(); }
  KA.vsnew = function () { S.vs.f = { date: vsToday(), purpose: 'newlead' }; S.vs.files = []; S.vs.rm = []; S.vs.editId = ''; S.vs.open = true; render(); };
  KA.vsclose = function () { S.vs.open = false; render(); };
  KA.vsedit = function (b) { var r = (S.vs.data.rows || []).filter(function (x) { return x.id === b.dataset.id; })[0]; if (!r) return; S.vs.f = JSON.parse(JSON.stringify(r)); S.vs.files = []; S.vs.rm = []; S.vs.editId = r.id; S.vs.open = true; render(); window.scrollTo(0, 0); };
  KA.vsfiledel = function (b) { S.vs.files.splice(+b.dataset.i, 1); render(); };
  KA.vssave = async function (b) {
    var f = S.vs.f, m = $('#vmsg'), o = {}; Object.keys(f).forEach(function (k) { o[k] = f[k]; });
    if (!f.date) { m.textContent = 'Tarikh likhein'; return; } if (!f.partyId && !String(f.prospect || '').trim()) { m.textContent = 'Party chuniye ya naye client ka naam likhein'; return; }
    if (!String(f.contact || '').trim()) { m.textContent = 'Kis aadmi se mile wo likhein'; return; } if (!String(f.talk || '').trim()) { m.textContent = 'Kya baat hui wo likhein'; return; } if (!f.result) { m.textContent = 'Natija chuniye'; return; }
    if (+f.other > 0 && !String(f.otherNote || '').trim()) { m.textContent = 'Anya kharch kis kaam me hua wo likhein'; return; }
    var old = S.vs.editId ? (S.vs.data.rows.filter(function (x) { return x.id === S.vs.editId; })[0] || { files: [] }).files : [];
    delete o.files; delete o.total; delete o.who; delete o.isNew; delete o.postedOk; o.id = S.vs.editId || undefined; o.files = S.vs.files.map(function (x) { return { name: x.name, data: x.data }; });
    o.rmFiles = S.vs.rm.map(function (i) { return old[i] && old[i].id; }).filter(Boolean);
    b.disabled = true;
    try { var r = await api('POST', '/api/admin/visit-save', o); S.vs.open = false; S.vs.f = {}; S.vs.files = []; S.vs.editId = ''; vsRefresh(); P.toast('\u2713 Mulakat save ho gayi'); }
    catch (e) { b.disabled = false; m.textContent = e.message || String(e); }
  };
  KA.vsdel = async function (b) { if (!window.confirm('Is mulakat ki entry hata dein?')) return; await api('POST', '/api/admin/visit-del', { id: b.dataset.id }); vsRefresh(); P.toast('Entry hata di'); };
  KA.vsfollow = async function (b) { await api('POST', '/api/admin/visit-follow', { id: b.dataset.id, done: true }); vsRefresh(); P.toast('Follow-up ho gaya'); };
  KA.vspost = async function (b) { if (!window.confirm('Is mulakat ka poora kharcha firm ke "Anya kharch" me jod dein? (owners ka hissa isse kam hoga)')) return; var r = await api('POST', '/api/admin/visit-post', { id: b.dataset.id }); await load(); vsRefresh(); P.toast('Hisaab me jud gaya: ' + inr(r.amount)); };
  KA.vsunpost = async function (b) { await api('POST', '/api/admin/visit-unpost', { id: b.dataset.id }); await load(); vsRefresh(); P.toast('Hisaab se hata diya'); };
  KA.vsfile = async function (b) { var r = await api('POST', '/api/admin/visit-file', { id: b.dataset.id, idx: +b.dataset.i }), bin = atob(r.data), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); P.download(u, r.name, r.mime); };
  KA.xvisit = function () {
    var D = S.vs.data; if (!D) return; var rows = [['Tarikh', 'Samay', 'Party / Client', 'Naya client?', 'Kis se mile', 'Pad', 'Mobile', 'Jagah', 'Karan', 'Kya baat hui', 'Natija', 'Aana-jaana', 'Kiraya', 'Nashta', 'Lunch', 'Dinner', 'Anya kharch', 'Anya kis kaam me', 'Kul kharcha', 'Saath log', 'Unke naam', 'Agli mulakat', 'Agli baar kya karna', 'Follow-up ho gaya', 'Hisaab me juda', 'Kisne likha']];
    D.rows.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).forEach(function (r) { rows.push([r.date, r.time, r.who, r.isNew ? 'Haan' : 'Nahi', r.contact, r.contactRole, r.contactPhone, r.place, VPUR[r.purpose] || '', r.talk, VRES[r.result] || '', r.fromTo, r.travel, r.breakfast, r.lunch, r.dinner, r.other, r.otherNote, r.total, r.people, r.peopleNames, r.nextDate ? r.nextDate + (r.nextTime ? ' ' + r.nextTime : '') : '', r.nextNote, r.followDone ? 'Haan' : '', r.postedOk ? 'Haan' : '', r.byName]); });
    xbook([{ name: 'Marketing Diary', rows: rows, title: 'Marketing Diary - ' + S.month, total: false }], 'A2Z-marketing-diary');
  };

  /* ---------- Owner: teeno partner ke login banana ---------- */
  V.plogin = function () {
    if (myRole()) return '<div class="note warn">Ye page sirf owner ke liye hai.</div>';
    if (!S.pl && !S.plBusy) { S.plBusy = true; api('POST', '/api/admin/plogin-list', {}).then(function (x) { S.pl = x; S.plBusy = false; if (S.tab === 'plogin') render(); }).catch(function (e) { S.plBusy = false; P.toast(e.message); }); }
    var base = location.origin + location.pathname.replace(/[^\/]*$/, '') + 'admin.html', L = S.pl ? S.pl.list : [], f = S.plf || {};
    var h = '<h2>Teeno partner ke login</h2><div class="note">Har partner ko alag username + password + OTP-email milta hai. Wo <b>apne kaam ke hi tab</b> dekhte aur chala sakte hain, baaki kaam server khud rok deta hai. Har partner ki entry ka log alag dikhta hai. Settings, partners ka hissa, backup, password aur ye page <b>sirf owner</b> ke paas rahte hain.</div>';
    h += '<div class="card"><h3>' + (f.id ? 'Partner ka login badlein' : 'Naya partner login') + '</h3><form data-form="plogin" class="grid">' + (f.id ? '<input type="hidden" name="id" value="' + esc(f.id) + '">' : '') +
      '<label>Kaam (role)<select name="role" required><option value="">— chuniye —</option>' + Object.keys(ROLE_NAME).map(function (k) { return '<option value="' + k + '"' + (f.role === k ? ' selected' : '') + '>' + esc(ROLE_NAME[k]) + '</option>'; }).join('') + '</select></label>' +
      fld('name', 'Partner ka naam', f.name || '', { req: 1 }) + fld('user', 'Username', f.user || '', { req: 1, auto: 'username' }) + fld('email', 'OTP ki email (partner ki apni)', f.email || '', { req: 1, type: 'email' }) + '<label>Owners me ye kaun hai (advance katouti ke liye)<select name="ownerId"><option value="">— abhi nahi —</option>' + (S.data.partners || []).map(function (p) { return '<option value="' + esc(p.id) + '"' + (f.ownerId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label>' +
      '<label>Password ' + (f.id ? '(khali chhodein to wahi rahega)' : '(10+ akshar, akshar + ank)') + '<input name="pass" type="password" autocomplete="new-password"' + (f.id ? '' : ' required') + '></label>' +
      '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save karein</button>' + (f.id ? '<button class="btn sec" type="button" data-act="plcancel">Rehne dein</button>' : '') + '</div></form></div>';
    h += '<div class="card scroll"><table><thead><tr><th>Partner</th><th>Kaam</th><th>Login link</th><th>Halat</th><th></th></tr></thead><tbody>' +
      (L.map(function (x) {
        var link = base + '#' + x.user;
        return '<tr><td>' + esc(x.name) + '<div class="sm mu">' + esc(x.user) + ' · ' + esc(x.email) + '</div></td><td>' + esc(ROLE_NAME[x.role] || x.role) + '</td><td class="sm"><div class="link-box">' + esc(link) + '</div><button class="btn sm" data-act="plcopy" data-l="' + esc(link) + '">Copy</button></td><td>' +
          (x.active ? '<span class="pill good">chalu</span>' : '<span class="pill bad">band</span>') + '</td><td><button class="link" data-act="pledit" data-id="' + esc(x.id) + '">Badlein</button> <button class="link" data-act="pltoggle" data-id="' + esc(x.id) + '">' + (x.active ? 'Band karein' : 'Chalu karein') + '</button> <button class="link danger" data-act="pldel" data-id="' + esc(x.id) + '">Hatayein</button></td></tr>';
      }).join('') || '<tr><td class="mu" colspan="5">' + (S.pl ? 'Abhi koi partner login nahi bana' : 'Dekh raha hoon...') + '</td></tr>') + '</tbody></table></div>';
    return h;
  };
  KA.plcopy = function (b) { var l = b.dataset.l; try { navigator.clipboard.writeText(l).then(function () { P.toast('Link copy ho gaya'); }, function () { P.toast(l); }); } catch (e) { P.toast(l); } };
  KA.pledit = function (b) { var x = (S.pl.list || []).filter(function (y) { return y.id === b.dataset.id; })[0]; S.plf = x ? { id: x.id, role: x.role, name: x.name, user: x.user, email: x.email, ownerId: x.ownerId || '' } : {}; render(); };
  KA.plcancel = function () { S.plf = {}; render(); };
  KA.pltoggle = async function (b) { var x = (S.pl.list || []).filter(function (y) { return y.id === b.dataset.id; })[0]; if (!x) return; await api('POST', '/api/admin/plogin-save', { id: x.id, user: x.user, name: x.name, role: x.role, email: x.email, ownerId: x.ownerId || '', active: !x.active }); S.pl = null; render(); P.toast(x.active ? 'Login band kar diya' : 'Login chalu kar diya'); };
  KA.pldel = async function (b) { if (!window.confirm('Is partner ka login hata dein?')) return; await api('POST', '/api/admin/plogin-del', { id: b.dataset.id }); S.pl = null; S.plf = {}; render(); P.toast('Login hata diya'); };
  KF.plogin = async function (f) { var o = collect(f); await api('POST', '/api/admin/plogin-save', o); S.pl = null; S.plf = {}; render(); P.toast('\u2713 Partner login save ho gaya'); };

  KF.machine = async function (f) {
    var x = mForm(), body = { id: x.id || undefined, partyId: x.partyId, ruleId: x.ruleId, date: x.date, inT: x.inT, outT: x.outT, qty: x.qty, vehNo: x.vehNo, note: x.note };
    if (!x.ruleId) { setMsg('Gaadi / machine chunein'); return; }
    var r = await api('POST', '/api/admin/mach-save', body); S.mach.f = { id: '', partyId: x.partyId, ruleId: x.ruleId, date: x.date, inT: '', outT: '', qty: '', vehNo: x.vehNo, note: '' };
    await load(); P.toast('Entry save: ' + inr(r.entry.amount));
  };
  document.addEventListener('input', function (e) { var t = e.target; if (t.dataset && t.dataset.eff) { if (S.ef.form) S.ef.form[t.dataset.eff] = t.value; return; } if (t.dataset && t.dataset.maf) { if (S.ma.form) S.ma.form[t.dataset.maf] = t.value; return; } if (t.dataset && t.dataset.vs && t.tagName !== 'SELECT') { S.vs.f[t.dataset.vs] = t.value; if (/^(travel|breakfast|lunch|dinner|other)$/.test(t.dataset.vs)) { var vt = document.getElementById('vTot'); if (vt) vt.textContent = inr(vsTotal(S.vs.f)); } return; } if (t.dataset && t.dataset.vsq === 'q') { return; } });
  document.addEventListener('change', function (e) { var t = e.target; if (!t.dataset) return;
    if (t.dataset.fc !== undefined) { S.fc[t.dataset.fc] = t.value; if (t.dataset.fc === 'type' || t.dataset.fc === 'q') render(); return; }
    if (t.dataset.fcsel !== undefined) { S.fc.sel[t.dataset.fcsel] = t.checked; return; }
    if (t.dataset.au !== undefined) { S.au[t.dataset.au] = t.value; if (t.dataset.au === 'type') render(); return; }
    if (t.dataset.gstm !== undefined) { S.gstM = t.value; render(); return; }
    if (t.dataset.invm !== undefined) { if (/^\d{4}-\d{2}$/.test(t.value)) { S.month = t.value; S.pend = null; var tm = $('#month'); if (tm) tm.value = t.value; guard(loadFast)(); } return; }
    if (t.dataset.invfm !== undefined) { S.invMf = /^\d{4}-\d{2}$/.test(t.value) ? t.value : ''; render(); if (S.invMf) { S.oldDone = S.oldDone || {}; delete S.oldDone['invoices' + S.invMf]; ensureOld('invoices', S.invMf); } return; }
    if (t.dataset.frmm !== undefined) { S.frmMf = /^\d{4}-\d{2}$/.test(t.value) ? t.value : ''; render(); if (S.frmMf) { S.oldDone = S.oldDone || {}; delete S.oldDone['forms' + S.frmMf]; ensureOld('forms', S.frmMf); } return; }
    if (t.dataset.ma === 'user') { S.ma.data = null; S.ma.form = null; S.ma.loaded = false; maLoad(t.value); render(); return; }
    if (t.dataset.eff) { if (S.ef.form) S.ef.form[t.dataset.eff] = t.value; return; }
    if (t.dataset.maf) { if (S.ma.form) S.ma.form[t.dataset.maf] = t.value; return; }
    if (t.dataset.vs && t.tagName === 'SELECT') { S.vs.f[t.dataset.vs] = t.value; if (t.dataset.vs === 'partyId') render(); return; }
    if (t.dataset.vs) { S.vs.f[t.dataset.vs] = t.type === 'checkbox' ? t.checked : t.value; return; }
    if (t.dataset.vsrm !== undefined) { var ix = +t.dataset.vsrm, at = S.vs.rm.indexOf(ix); if (t.checked && at < 0) S.vs.rm.push(ix); if (!t.checked && at >= 0) S.vs.rm.splice(at, 1); return; }
    if (t.dataset.vsq) { S.vs[t.dataset.vsq] = t.value; render(); return; }
    if ((t.id === 'vfile' || t.id === 'vfileCam') && t.files && t.files[0]) { var vf = t.files[0]; t.value = ''; P.photoFromFile(vf, { kind: 'doc' }).then(function (u) { S.vs.files.push({ name: 'bill', data: u }); render(); }, function (er) { P.toast(er.message || 'Photo nahi ban payi'); }); }
  });
  document.addEventListener('input', function (e) { var t = e.target; if (!t.dataset || !t.dataset.mach || t.tagName === 'SELECT') return; var f = mForm(); f[t.dataset.mach] = t.value; var el = document.getElementById('machPrev'); if (el) el.textContent = mPrev(f); });
  document.addEventListener('change', function (e) { var t = e.target; if (!t.dataset || !t.dataset.mach) return; var k = t.dataset.mach, m = S.mach;
    if (k === 'party') { m.party = t.value; if (m.f && !m.f.id) m.f.partyId = t.value, m.f.ruleId = ''; render(); return; }
    var f = mForm(); f[k] = t.value; if (k === 'partyId') { f.ruleId = ''; f.inT = f.outT = f.qty = ''; render(); } else if (k === 'ruleId') { f.inT = f.outT = f.qty = ''; render(); } else if (k === 'date') { var el = document.getElementById('machPrev'); if (el) el.textContent = mPrev(f); } });
  V.khata = function () {
    var k = S.khata; if (!k.d) return '<h2>Khata</h2><div class="note">' + (k.err ? esc(k.err) : 'Khata la raha hoon...') + '</div>';
    return window.A2ZKhata.html(k.d);
  };
  async function khataLoad() { S.khata.err = ''; try { S.khata.d = await api('POST', '/api/admin/khata', { month: S.khata.month }); } catch (e) { S.khata.d = null; S.khata.err = e.message; } render(); }

  /* ---------- Poora Dashboard (shuru se aaj tak) ---------- */
  V.master = function () {
    var m = S.master; if (!m.d) return '<h2>Poora Dashboard</h2><div class="note">' + (m.err ? esc(m.err) : 'Shuru se aaj tak ka hisaab la raha hoon...') + '</div>';
    return window.A2ZMaster.html(m.d, m.st);
  };
  function masterPer() { var st = S.master.st, b = st.pm && st.pm !== 'custom' ? window.A2ZMaster.bounds(st.pm) : [st.pf || '', st.pt || '']; return { from: b[0], to: b[1] }; }
  async function masterLoad() { S.master.err = ''; try { S.master.d = await api('POST', '/api/admin/master', masterPer()); } catch (e) { S.master.d = null; S.master.err = e.message; } render(); }
  function masterRes() { var r = $('#mres'); if (r && S.master.d) r.innerHTML = window.A2ZMaster.results(S.master.d, S.master.st); }

  /* ---------- Duty / Location ---------- */
  var dutyT = null;
  V.duty = function () {
    if (!dutyT) dutyT = setInterval(function () { if (S.tab === 'duty' && !document.hidden && S.data && !S.dstate.close) load().catch(function () {}); }, 60000);
    return window.A2ZDuty.adminHtml(S.data.duty || { records: [], open: [] }, S.data.staff, { month: S.month, view: S.dstate.view, close: S.dstate.close, pay: (S.data.report && S.data.report.byStaff) || [] });
  };

  /* ---------- Daily Kaam ---------- */
  V.work = function () { return window.A2ZWork.adminView(S.data, S.month); };
  function workHost() {
    var Wk = window.A2ZWork;
    Wk.host = {
      admin: true,
      ctx: function () {
        var d = S.data, cat = d.catalog || [], sites = [], seen = {}, teams = {};
        (d.worklogs || []).forEach(function (l) { var k = (l.partyId + '|' + l.site).toLowerCase(); if (!seen[k]) { seen[k] = 1; sites.push({ partyId: l.partyId, site: l.site }); } if (!teams[String(l.team).toLowerCase()]) teams[String(l.team).toLowerCase()] = l.team; });
        return { cats: d.workcats || [], parties: d.parties.filter(function (p) { return p.model !== 'labour'; }), works: cat.filter(function (x) { return x.kind === 'work'; }), labour: cat.filter(function (x) { return x.kind === 'labour'; }), sites: sites, teams: Object.keys(teams).map(function (k) { return teams[k]; }), today: d.today, catalog: cat, staff: d.staff,
          rateOf: function (wid, pid) { var p = d.parties.filter(function (x) { return x.id === pid; })[0], o = (p && p.workRates || []).filter(function (r) { return r.workId === wid; })[0], w = cat.filter(function (x) { return x.id === wid; })[0]; return o && +o.rate > 0 ? +o.rate : (w ? +w.rate || 0 : 0); },
          preset: function () { return null; },
          lrate: function (id, pid) { var p = d.parties.filter(function (x) { return x.id === pid; })[0], o = (p && p.labourRates || []).filter(function (r) { return r.labourId === id; })[0], w = cat.filter(function (x) { return x.id === id; })[0]; return o ? +o.rate || 0 : (w ? +w.rate || 0 : 0); } };
      },
      logs: function () { return S.data.worklogs || []; },
      render: function () { render(); },
      call: function (path, body) { return api('POST', '/api/admin/' + path, body); },
      save: async function (p) { await api('POST', '/api/admin/work-save', p); await load(); P.toast('\u2713 Save ho gaya'); },
      del: async function (id) { await api('POST', '/api/admin/work-del', { id: id }); await load(); P.toast('Entry hata di'); },
      fixlab: async function () { var r = await api('POST', '/api/admin/work-fixlab', {}); await load(); P.toast(r.fixed ? '\u2713 ' + r.fixed + ' entry ka labour rate theek hua' : 'Koi entry theek karne layak nahi mili'); },
      review: async function (o, msg) { await api('POST', '/api/admin/work-review', o); await load(); P.toast('\u2713 ' + msg); },
      xlsx: function (sheets, name) { xbook(sheets, name); },
      excel: function (logs) { if (!logs.length) { P.toast('Is mahine koi kaam darj nahi'); return; } xbook(window.A2ZWork.sheets(logs, window.A2ZWork.host.ctx()), 'A2Z-daily-kaam'); },
      catSave: async function (item) { if (!item.id) delete item.id; await api('POST', '/api/admin/save', { col: 'catalog', item: item }); await load(); P.toast('\u2713 List me save ho gaya'); },
      catKind: async function (o) { await api('POST', '/api/admin/cat-save', o); await load(); P.toast('\u2713 Kaam ka prakar save ho gaya'); },
      catKindDel: async function (id) { await api('POST', '/api/admin/cat-del', { id: id }); await load(); P.toast('Prakar hata diya'); },
      catDel: async function (id) { await api('POST', '/api/admin/delete', { col: 'catalog', id: id }); await load(); P.toast('List se hata diya'); },
      seed: async function () { var r = await api('POST', '/api/admin/catalog-seed', {}); await load(); P.toast(r.added + ' naye kaam / labour jude. Ab rate bharein.'); }
    };
  }
  workHost();

  /* party ka commission kise jata hai */
  function modelLine(p) {
    var catTag = p.category ? '<div class="xs"><span class="pill">' + (catName(p.category) + ' kaam') + '</span>' + (p.company ? ' Company: <b>' + esc(p.company) + '</b>' : '') + '</div>' : '';
    return catTag + modelLine2(p);
  }
  function modelLine2(p) {
    if (!p.model) return '<div class="note warn xs">Kaam ka tarika tay nahi hai (labour + commission ya naap ka kaam). "Edit / Rate card" me chunein.</div>';
    return '<div class="xs"><span class="pill ' + (p.model === 'labour' ? 'good' : 'warn') + '">' + esc(MODEL_TXT[p.model]) + '</span> ' + (p.model === 'labour' ? (p.labourPaidBy === 'party' ? 'Party seedha labour ko payment deti hai; hume sirf commission milta hai.' : 'Labour ki payment party tay karti hai; company deti hai, hume commission milti hai.') : 'Labour ki payment hum tay karte hain; bill kaam ki keemat (Daily Kaam) se banta hai' + (S.data.workValue && S.data.workValue[p.id] != null ? ': is mahine ' + inr(S.data.workValue[p.id]) : '') + '.' + holdNote(p.id)) + '</div>';
  }
  function commLine(p) {
    if (!Array.isArray(p.commTo)) return '<div class="note warn xs">Is party ka commission kise jaye ye tay nahi hai, isliye abhi kisi staff ko commission nahi ja raha. "Edit / Rate card" me staff chunein.</div>';
    var names = p.commTo.map(function (id) { var s = S.data.staff.filter(function (x) { return x.id === id; })[0], pc = null; (p.commPcts || []).forEach(function (r) { if (r.staffId === id) pc = r.pct; }); return s ? s.name + (pc != null ? ' (' + pc + '%)' : '') : ''; }).filter(Boolean);
    return '<div class="xs">Commission jata hai: ' + (names.length ? '<b>' + esc(names.join(', ')) + '</b>' : '<b>kisi ko nahi</b> (poora hissa company ka)') + '</div>';
  }
  V.parties = function () {
    var d = S.data, r = d.report, h = '<div class="row between"><h2>Party / Company</h2><div class="row"><button class="btn sec" data-act="xparties">Excel</button><button class="btn" data-act="panel" data-k="party">+ Nayi party</button></div></div>';
    if (!S.ledger && !S.ledgerBusy) { S.ledgerBusy = true; api('POST', '/api/admin/party-ledger', {}).then(function (x) { S.ledger = x; S.ledgerBusy = false; if (S.tab === 'parties') render(); }).catch(function () { S.ledgerBusy = false; }); }
    if (S.ledger && S.ledger.rows.length) {
      var lt = S.ledger.totals;
      h += '<div class="card"><div class="row between"><h3>Party ka kul hisaab (shuru se aaj tak)</h3><button class="btn sm sec" data-act="xledger">Excel</button></div><div class="note">Kul bill me se party ka diya hua <b>advance</b> aur <b>payment</b> ghat kar <b>abhi bacha</b> banta hai. Ulta (minus) aaye to wo party ka advance abhi bacha hua hai.</div><div class="scroll"><table><thead><tr><th>Party</th><th class="n">Kul bill</th><th class="n">Machine katouti</th><th class="n">Advance mila</th><th class="n">Payment mila</th><th class="n">Abhi bacha (baaki)</th></tr></thead><tbody>' +
        S.ledger.rows.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td class="n">' + inr(x.bill) + '</td><td class="n">' + (x.machine ? '− ' + inr(x.machine) : '—') + '</td><td class="n">' + inr(x.advances) + '</td><td class="n">' + inr(x.payments) + '</td><td class="n b">' + (x.balance < 0 ? inr(-x.balance) + ' <span class="pill good">party ka advance bacha</span>' : inr(x.balance)) + '</td></tr>'; }).join('') +
        '</tbody><tfoot><tr><th>Kul</th><th class="n">' + inr(lt.bill) + '</th><th class="n">' + inr(lt.machine || 0) + '</th><th class="n">' + inr(lt.advances) + '</th><th class="n">' + inr(lt.payments) + '</th><th class="n">' + inr(lt.balance) + '</th></tr></tfoot></table></div></div>';
    } else if (S.ledgerBusy) h += '<div class="note">Party ka kul hisaab nikal raha hoon...</div>';
    if (!r.byParty.length) h += '<p class="mu">Pehle party jodein aur uska rate card bharein (company kitna deti hai, candidate ko kitna dena hai).</p>';
    r.byParty.forEach(function (p) {
      var raw = party(p.id), rem = d.reminders.filter(function (x) { return x.partyId === p.id; })[0];
      h += '<div class="card"><div class="row between"><div><h3>' + esc(p.name) + (raw.active === false ? ' <span class="pill">band</span>' : '') + '</h3><div class="sm mu">' + esc(raw.contact || '') + ' ' + esc(p.phone) + '</div></div><div class="row">' +
        (p.due > 0 ? '<span class="pill ' + (p.overdueDays ? 'red' : 'warn') + '">Baaki ' + inr(p.due) + (p.overdueDays ? ' · ' + p.overdueDays + ' din late' : '') + '</span>' : (p.receivable > 0 ? '<span class="pill good">Poora mila</span>' : '')) + '</div></div>' +
        '<div class="trades">' + P.tradeLine(p.trades) + ' <span class="mu">(kul ' + p.headcount + ')</span></div>' +
        '<div class="cards">' + mini('Company bill', inr(p.bill)) + mini('Company commission', inr(p.bonus)) + mini('Milna chahiye', inr(p.receivable)) + (p.machine ? mini('Machine katouti', '− ' + inr(p.machine)) : '') + mini('Mil chuka', inr(p.received)) + mini('Baaki', inr(p.due)) + '</div>' +
        modelLine(raw) + commLine(raw) + dutyLine(raw) +
        otLine(raw) +
        (rem ? '<div class="xs mu">Aakhri reminder: ' + esc(P.dt(rem.at)) + ' (' + esc(rem.channel) + ')</div>' : '') +
        '<div class="row"><button class="btn sm sec" data-act="open" data-id="' + p.id + '">' + (S.open[p.id] ? 'Candidates chhupayein' : 'Candidates dekhein') + '</button><button class="btn sm sec" data-act="panel" data-k="party" data-id="' + p.id + '">Edit / Rate card</button><button class="btn sm sec" data-act="partyclone" data-id="' + p.id + '">Isi company ka doosra kaam</button><button class="btn sm sec" data-act="panel" data-k="pday" data-id="' + p.id + '">Din ka hisaab</button><button class="btn sm sec" data-act="invoice" data-id="' + p.id + '">Invoice (GST bill)</button>' + (otMode(raw) === 'separate' ? '<button class="btn sm sec" data-act="invoiceot" data-id="' + p.id + '">Overtime invoice</button>' : '') + '<button class="btn sm sec" data-act="panel" data-k="partylink" data-id="' + p.id + '">Party ka dekhne wala link</button><button class="btn sm sec" data-act="panel" data-k="receipt" data-id="' + p.id + '">Payment mila</button><button class="btn sm sec" data-act="panel" data-k="partyadv" data-id="' + p.id + '">Advance mila</button><button class="btn sm bad" data-act="panel" data-k="purgeparty" data-id="' + p.id + '">Delete</button><button class="btn sm sec" data-act="panel" data-k="remind" data-id="' + p.id + '">Reminder</button><button class="btn sm sec" data-act="xparty" data-id="' + p.id + '">Excel</button></div>';
      if (S.open[p.id]) h += partyTable(p.id);
      h += '</div>';
    });
    return h;
  };
  function mini(l, v) { return '<div><span class="lbl">' + esc(l) + '</span><div class="b">' + v + '</div></div>'; }
  function partyTable(pid) {
    var ls = S.data.report.lines.filter(function (l) { return l.partyId === pid; });
    if (!ls.length) return '<p class="mu">Is party me abhi koi candidate nahi.</p>';
    var byId = {}; S.data.candidates.forEach(function (c) { byId[c.id] = c; });
    return '<div class="scroll"><table><thead><tr><th>Naam</th><th>Mobile</th><th>Trade</th><th>Staff</th><th>Joining</th><th>Entry (date, time)</th><th>Din</th><th class="n">Wage</th><th class="n">Company bill</th></tr></thead><tbody>' +
      ls.map(function (l) { var c = byId[l.id]; return '<tr><td>' + esc(l.name) + (c.status === 'left' ? ' <span class="pill">chhod diya</span>' : '') + (c.verified ? '' : ' <span class="pill warn">verify baaki</span>') + '</td><td>' + esc(c.mobile) + '</td><td>' + esc(l.trade) + '</td><td>' + esc(whoS(l.staffId, l.staffName)) + '</td><td>' + esc(P.dd(c.joinDate)) + '</td><td class="sm">' + esc(P.dt(c.createdAt)) + '</td><td><input class="w-days js-days" data-id="' + l.id + '" type="number" min="0" max="31" step="0.5" value="' + l.days + '" aria-label="Din"></td><td class="n">' + inr(l.pay) + '</td><td class="n">' + inr(l.bill) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }

  V.staff = function () {
    var d = S.data, r = d.report, h = '<div class="row between"><h2>Staff aur unke links</h2><div class="row"><button class="btn sec" data-act="xstafflist">Excel</button><button class="btn" data-act="panel" data-k="staff">+ Naya staff</button></div></div>' +
      '<div class="note">Staff ab <b>Staff ID (ya mobile) + password</b> se login karta hai. Naya staff khud <b>registration form</b> bhar sakta hai (neeche link), phir aap <b>Approvals</b> tab me approve karte hain. <br><b>Har staff ka apna alag link</b> hai (neeche): us link par <b>sirf usi staff ka ID + password</b> chalta hai, kisi aur ka nahi. Jis staff ka password set nahi hai, uska purana seedha link chalta hai - password set karte hi wo band ho jata hai aur personal link chalu ho jata hai.</div>' +
      '<div class="card"><span class="lbl">Staff registration + login page</span><div class="link-box">' + esc(location.origin + location.pathname.replace(/[^\/]*$/, '') + 'staff.html') + '</div><div class="row"><button class="btn sm" data-act="copyreg">Copy</button></div></div>';
    h += '<div class="grid">' + sel('fsmon', 'Kis mahine ke staff', [['', 'Sab staff'], ['month', 'Sirf ' + P.monthName(S.month) + ' me jinke candidate ne kaam kiya']], S.fsmon || '') + '</div>';
    d.staff.forEach(function (s) {
      var m = r.byStaff.filter(function (x) { return x.id === s.id; })[0], url = link(s);
      if (S.fsmon === 'month' && !(m && (m.days > 0 || m.pay > 0 || m.commission > 0))) return;
      h += '<div class="card"><div class="row between"><div><h3>' + esc(s.name) + ' <span class="b">' + esc(s.serial || '') + '</span> ' + (s.regStatus === 'pending' ? '<span class="pill warn">approval baaki</span> ' : s.regStatus === 'rejected' ? '<span class="pill bad">reject</span> ' : '') + (s.hasPass ? '' : '<span class="pill">password set nahi</span> ') + (s.active === false ? '<span class="pill">band</span>' : '') + '</h3><div class="sm mu">' + WHERE(s.type) + ' ' + (s.type === 'office' ? 'Office 9:00-18:00, commission nahi' : 'Commission <b>' + esc(cmLabel(m)) + '</b>') + ' · ' + esc(s.phone) + (m.fixed ? ' · Fixed ' + inr(m.fixed) + '/mahina' : '') + '</div></div></div>' +
        '<div class="link-box" data-link="' + s.id + '">' + esc(url) + '</div>' +
        '<div class="row"><button class="btn sm" data-act="staffid" data-id="' + s.id + '">ID card</button><button class="btn sm sec" data-act="panel" data-k="staffpw" data-id="' + s.id + '">Password set</button><button class="btn sm sec" data-act="copylink" data-id="' + s.id + '">Link copy</button><a class="btn sm sec" target="_blank" rel="noopener" href="' + esc(P.waLink(s.phone, 'A2Z Build Tech: aapka entry aur hisaab ka link: ' + url)) + '">WhatsApp par bhejein</a><button class="btn sm sec" data-act="newtoken" data-id="' + s.id + '">Naya link (purana band)</button><button class="btn sm sec" data-act="panel" data-k="staff" data-id="' + s.id + '">Edit</button><button class="btn sm bad" data-act="panel" data-k="purgestaff" data-id="' + s.id + '">Delete</button><button class="btn sm sec" data-act="open" data-id="' + s.id + '">Hisaab ' + (S.open[s.id] ? 'chhupayein' : 'dekhein') + '</button></div>' +
        '<div class="cards">' + mini('Candidates', m.candidates) + mini('Kul din', nf(m.days)) + mini('Candidates ka wage', inr(m.pay)) + mini('Commission', inr(m.commission)) + mini('GST (' + d.settings.gstPct + '%)', inr(m.gst)) + mini('Staff ko milega', inr(m.net)) + '</div>';
      if (S.open[s.id]) h += staffTable(s.id);
      h += '</div>';
    });
    if (!d.staff.length) h += '<p class="mu">Abhi koi staff nahi.</p>';
    return h;
  };
  function staffTable(sid) {
    var ls = S.data.report.lines.filter(function (l) { return l.staffId === sid; });
    if (!ls.length) return '<p class="mu">Is staff ka abhi koi candidate nahi.</p>';
    var tot = S.data.report.byStaff.filter(function (x) { return x.id === sid; })[0];
    return '<div class="row between"><b>Candidate-wise hisaab (' + P.monthName(S.month) + ')</b><button class="btn sm sec" data-act="xstaff" data-id="' + sid + '">Excel</button></div><div class="scroll"><table><thead><tr><th>Naam</th><th>Party</th><th>Trade</th><th class="n">Din</th><th class="n">Wage</th><th class="n">Pool</th><th class="n">Commission</th><th class="n">GST</th><th class="n">Net</th></tr></thead><tbody>' +
      ls.map(function (l) { return '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.partyName) + '</td><td>' + esc(l.trade) + '</td><td class="n">' + nf(l.days) + '</td><td class="n">' + inr(l.pay) + '</td><td class="n">' + inr(l.pool) + '</td><td class="n">' + inr(l.commission) + '</td><td class="n">' + inr(l.gst) + '</td><td class="n">' + inr(l.net) + '</td></tr>'; }).join('') +
      '<tr class="tot"><td colspan="3">Kul</td><td class="n">' + nf(tot.days) + '</td><td class="n">' + inr(tot.pay) + '</td><td class="n">' + inr(tot.pool) + '</td><td class="n">' + inr(tot.commission) + '</td><td class="n">' + inr(tot.gst) + '</td><td class="n">' + inr(tot.net) + '</td></tr></tbody></table></div>';
  }

  /* khoj tez rahe: har candidate ka lowercase text ek baar banta hai (cache), aur type karte waqt sirf neeche ki table badalti hai */
  /* chune mahine me is candidate ne kaam kiya / join hua? (din > 0, ya hazri likhi, ya usi mahine join) */
  function workedIn(c) {
    var l = (S.data.report.lines || []).filter(function (x) { return x.id === c.id; })[0], hz = ((S.data.hazri || {})[c.id] || '');
    return !!((l && l.days > 0) || /[1h]/.test(hz) || String(c.joinDate || c.createdAt || '').slice(0, 7) === S.month);
  }
  function candList() {
    var f = S.f, q = f.q.toLowerCase().trim();
    return S.data.candidates.filter(function (c) {
      if (f.party && c.partyId !== f.party) return false;
      if (f.staff && (f.staff === '_direct' ? c.staffId : c.staffId !== f.staff)) return false;
      if (f.mon === 'month' && !workedIn(c)) return false;
      if (!q) return true;
      var hs = c._h || (c._h = (c.name + ' ' + c.mobile + ' ' + c.trade + ' ' + c.serial).toLowerCase());
      return hs.indexOf(q) >= 0;
    });
  }
  function candTable(list) {
    var byId = {}; S.data.report.lines.forEach(function (l) { byId[l.id] = l; });
    return '<div class="card scroll"><table><thead><tr><th><input type="checkbox" data-act="selall" aria-label="Sab chunein"' + (list.length && list.slice(0, 400).every(function (c) { return S.sel[c.id]; }) ? ' checked' : '') + '></th><th>Serial</th><th>Naam</th><th>Mobile</th><th>Trade</th><th>Party</th><th>Staff</th><th>Joining</th><th>Entry (date, time)</th><th>Din</th><th>Status</th><th></th></tr></thead><tbody>' +
      (list.slice(0, 400).map(function (c) {
        var l = byId[c.id] || {}; return '<tr><td><input type="checkbox" data-act="selc" data-id="' + c.id + '"' + (S.sel[c.id] ? ' checked' : '') + ' aria-label="' + esc(c.name) + ' chunein"></td><td class="b">' + esc(c.serial) + '</td><td>' + esc(c.name) + ' ' + aprBtn(c.approval) + '</td><td>' + esc(c.mobile) + '</td><td>' + esc(c.trade) + '</td><td>' + esc(l.partyName || '') + '</td><td>' + esc(whoS(l.staffId, l.staffName)) + '</td><td>' + esc(P.dd(c.joinDate)) + '</td><td class="sm">' + esc(P.dt(c.createdAt)) + '<div class="xs mu">' + (c.source === 'staff' ? 'Staff link se' : 'Admin') + '</div></td><td><input class="w-days js-days" data-id="' + c.id + '" type="number" min="0" max="31" step="0.5" value="' + dayOf(c.id) + '" aria-label="Din"></td><td>' + (c.status === 'left' ? '<span class="pill">chhod diya</span>' + (c.leftDate ? '<div class="xs mu">aakhri din ' + esc(P.dd(c.leftDate)) + (c.leftReason ? ' - ' + esc(c.leftReason) : '') + '</div>' : '') : '<span class="pill good">chal raha</span>') + ' ' + (c.verified ? '' : '<button class="link js-verify" data-act="verify" data-id="' + c.id + '">Verify</button>') + '</td><td class="row"><button class="link" data-act="candid" data-id="' + c.id + '">ID card</button><button class="link" data-act="chist" data-id="' + c.id + '">History</button><button class="link" data-act="panel" data-k="cand" data-id="' + c.id + '">Edit</button>' + (c.approval === 'approved' ? (c.status === 'left' ? '<button class="link" data-act="lvopen" data-mode="rejoin" data-id="' + c.id + '">Dobara join</button>' : '<button class="link" data-act="lvopen" data-mode="leave" data-id="' + c.id + '">Kaam chhoda</button>') : '') + '<button class="link danger" data-act="del" data-col="candidates" data-id="' + c.id + '">Hatayein</button></td></tr>';
      }).join('') || '<tr><td colspan="12" class="mu">Koi candidate nahi mila.</td></tr>') + '</tbody></table></div>';
  };
  V.cands = function () {
    var f = S.f, list = candList();
    var h = '<div class="row between"><h2>Candidates (<span id="candN">' + list.length + '</span>)</h2><div class="row"><button class="btn sec" data-act="xcands">Excel</button><button class="btn" data-act="panel" data-k="cand">+ Naya candidate</button></div></div>' +
      '<div class="grid">' + sel('fparty', 'Party', partyOpts('Sab party'), f.party) + sel('fmon', 'Kis mahine ke candidate', [['', 'Sab (shuru se ab tak)'], ['month', 'Sirf ' + P.monthName(S.month) + ' me kaam kiya / join hua']], f.mon || '') + sel('fstaff', 'Staff', [['', 'Sab staff'], ['_direct', 'Direct (koi staff nahi)']].concat(S.data.staff.map(function (s) { return [s.id, s.name]; })), f.staff) + fld('fq', 'Khojein (naam, mobile, trade, serial)', f.q) + '</div>';
    h += '<div class="card row between" id="selBar"><span>Chune hue: <b id="selN">' + selCount() + '</b> candidate &nbsp;<span class="xs mu">(neeche box par tick karein, ya upar ke box se sab chunein)</span></span><span class="row"><button class="btn sm sec" data-act="selclear">Chunav hatayein</button><button class="btn sm" data-act="panel" data-k="candcopy">Chune hue ko doosri party me copy karein</button></span></div>';
    return h + lvPanel() + '<div id="candRes">' + candTable(list) + '</div>';
  };
  function lvPanel() {
    var q = S.lv; if (!q) return '';
    var c = S.data.candidates.filter(function (x) { return x.id === q.id; })[0]; if (!c) return '';
    var dn = new Date(), z2 = function (n) { return (n < 10 ? '0' : '') + n; }, t = dn.getFullYear() + '-' + z2(dn.getMonth() + 1) + '-' + z2(dn.getDate());
    return '<div class="card" id="lvBox"><h3>' + (q.mode === 'leave' ? 'Kaam chhoda: ' : 'Dobara join: ') + esc(c.name) + ' (' + esc(c.serial) + ')</h3><div class="note">' +
      (q.mode === 'leave' ? 'Aakhri kaam ka din likhein. Uske baad auto hazri nahi lagegi aur scan band rahega. Pichli hazri nahi badalti.' : 'Join ki tarikh likhein. Us din se auto hazri aur scan phir chalu ho jayega.') + '</div>' +
      '<div class="grid"><label>' + (q.mode === 'leave' ? 'Aakhri kaam ka din' : 'Dobara join ki tarikh') + '<input type="date" id="lvDate" value="' + t + '"></label>' +
      (q.mode === 'leave' ? '<label>Karan (zaroori nahi)<input id="lvWhy" maxlength="120" autocomplete="off"></label>' : '') + '</div>' +
      '<div class="row"><button class="btn" data-act="lvsave">Save karein</button><button class="btn sec" data-act="lvcancel">Raddh karein</button></div></div>';
  }
  function selCount() { var n = 0; Object.keys(S.sel || {}).forEach(function () { n++; }); return n; }
  function selUpd() { var e = $('#selN'); if (e) e.textContent = selCount(); }


  /* ---------- Hazri (Daily) ---------- */
  function dim(m) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate(); }
  function hzCands(pid) { var h = S.data.hazri || {}; return S.data.candidates.filter(function (c) { return c.partyId === pid && c.approval === 'approved' && (c.status !== 'left' || h[c.id]); }); }
  function pad31(x) { x = x || ''; while (x.length < 31) x += '-'; return x; }
  function hzDays(mk, n) { var t = 0; for (var i = 0; i < n; i++) t += mk[i] === '1' ? 1 : mk[i] === 'h' ? 0.5 : 0; return t; }
  function hzDraft(pid) {
    var key = pid + '|' + S.month;
    if (S.hz && S.hz.key === key) return S.hz;
    var marks = {}; hzCands(pid).forEach(function (c) { marks[c.id] = pad31((S.data.hazri || {})[c.id]); });
    S.hz = { key: key, pid: pid, marks: marks, dirty: {} }; return S.hz;
  }
  function hzActiveParty() {
    var ps = S.data.parties.filter(function (p) { return p.active !== false; });
    if (!ps.length) return '';
    if (!ps.some(function (p) { return p.id === S.hzParty; })) S.hzParty = ps[0].id;
    return S.hzParty;
  }
  /* Taiyari jaanch: kya adhoora hai (0 rate, rate card khali...) */
  function checkupHtml() {
    var l = (S.data && S.data.checkup) || [];
    if (!l.length) return '<div class="note good">\u2713 Taiyari jaanch: sab theek hai, koi rate / setting adhoori nahi mili.</div>';
    var bad = l.filter(function (x) { return x.level === 'bad'; }), wa = l.filter(function (x) { return x.level !== 'bad'; });
    var row = function (x) { return '<tr><td><span class="pill ' + (x.level === 'bad' ? 'bad' : 'warn') + '">' + (x.level === 'bad' ? 'Pehle karein' : 'Dhyan do') + '</span></td><td>' + esc(x.area) + '</td><td>' + esc(x.text) + '</td><td><button class="btn sm sec" data-act="tab" data-id="' + esc(x.tab) + '">Jaayein</button></td></tr>'; };
    return '<div class="card scroll"><h4>Taiyari jaanch: ' + bad.length + ' zaroori, ' + wa.length + ' dhyan dene wali</h4><div class="note ' + (bad.length ? 'bad' : 'warn') + '">Ye cheezein adhoori hain. Inhe pehle theek karein, warna bill / labour kharch 0 ya galat aa sakta hai.</div><table><tbody>' + bad.concat(wa).slice(0, 40).map(row).join('') + '</tbody></table>' + (l.length > 40 ? '<div class="xs mu">Aur ' + (l.length - 40) + ' baatein hain...</div>' : '') + '</div>';
  }
  function todayCard() {
    var d = S.data; if (S.month !== d.today.slice(0, 7)) return '';
    var di = +d.today.slice(8) - 1, h = d.hazri || {}, rows = [];
    d.parties.forEach(function (p) {
      var n = 0; d.candidates.forEach(function (c) { if (c.partyId === p.id && h[c.id]) n += h[c.id][di] === '1' ? 1 : h[c.id][di] === 'h' ? 0.5 : 0; });
      if (n) rows.push('<b>' + esc(p.name) + ':</b> ' + nf(n));
    });
    return '<div class="card"><h3>Aaj (' + P.dd(d.today) + ') ki hazri</h3>' + (rows.length ? rows.join(' · ') : '<span class="mu">Aaj ki hazri abhi bhari nahi gayi. "Hazri (Daily)" tab me bharein.</span>') + '</div>';
  }

  /* ---------- Enquiry (website ke form se) ---------- */
  var ENQ = { new: ['Naya', 'warn'], called: ['Baat hui', ''], done: ['Ho gaya', 'good'], spam: ['Spam', 'bad'] };
  function newEnq() { return ((S.data && S.data.enquiries) || []).filter(function (q) { return q.status === 'new'; }).length; }
  V.enq = function () {
    var all = S.data.enquiries || [], f = S.enq, list = all.filter(function (q) { return f === 'all' || q.status === f; });
    var h = '<h2>Enquiry (website se)</h2><div class="note">Website ke "Contact" form me jo bhi naam, mobile aur kaam likhta hai wo yahan aata hai. Naya aane par aapko email bhi aati hai. Call karke "Baat hui" / "Ho gaya" chunein aur note likh dein.</div>' +
      '<div class="row">' + [['all', 'Sab (' + all.length + ')']].concat(Object.keys(ENQ).map(function (k) { return [k, ENQ[k][0] + ' (' + all.filter(function (q) { return q.status === k; }).length + ')']; })).map(function (x) { return '<button class="btn sm ' + (f === x[0] ? '' : 'sec') + '" data-act="enqf" data-f="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '<button class="btn sm sec" data-act="xenq">Excel</button></div>';
    if (!list.length) return h + '<div class="note">' + (all.length ? 'Is chunav me koi enquiry nahi.' : 'Abhi koi enquiry nahi aayi.') + '</div>';
    return h + '<div class="card scroll"><table><thead><tr><th>Kab</th><th>Naam / Mobile</th><th>Kaam aur details</th><th>Halat</th><th>Note</th><th></th></tr></thead><tbody>' + list.map(function (q) {
      return '<tr><td>' + esc(P.dt(q.createdAt)) + '</td><td><b>' + esc(q.name) + '</b><div class="xs"><a href="tel:' + esc(q.phone) + '">' + esc(q.phone) + '</a> · <a href="' + esc(P.waLink(q.phone, 'Namaste ' + q.name + ', A2Z Build Tech se. Aapki enquiry ke baare me baat karni thi.')) + '" target="_blank" rel="noopener">WhatsApp</a></div></td><td>' + esc(q.work) + '<div class="xs mu">' + esc(q.msg) + '</div></td>' +
        '<td><select data-enqset="' + esc(q.id) + '">' + Object.keys(ENQ).map(function (k) { return '<option value="' + k + '"' + (q.status === k ? ' selected' : '') + '>' + ENQ[k][0] + '</option>'; }).join('') + '</select></td><td><input data-enqnote="' + esc(q.id) + '" type="text" maxlength="300" value="' + esc(q.note) + '" placeholder="Note"></td><td><button class="btn sm sec" data-act="enqdel" data-id="' + esc(q.id) + '">Hatayein</button></td></tr>';
    }).join('') + '</tbody></table></div>';
  };

  /* ---------- Website ke rate (index page ke material aur labour ke rate) ---------- */
  function prInit() {
    if (S.pr) return;
    S.pr = JSON.parse(JSON.stringify(S.data.pubrates || []));
  }
  V.prates = function () {
    prInit();
    var h = '<h2>Website ke rate</h2><div class="note">Ye wahi rate hain jo public website ke <b>Manpower</b> aur <b>Calculators</b> page par sabko dikhte hain. Yahan badal kar "Save" dabayein, sabhi visitors ko naya rate dikhega (website khulne par). Pehli baar "Website ki list yahan laayein" dabayein.</div>' +
      '<div class="row"><button class="btn sm" data-act="prseed">Website ki list yahan laayein</button><button class="btn sm sec" data-act="practive" data-k="mat">+ Material</button><button class="btn sm sec" data-act="practive" data-k="labour">+ Labour / trade</button><button class="btn sm sec" data-act="xrates">Excel</button></div>';
    if (!S.pr.length) return h + '<div class="note warn">Abhi list khali hai. "Website ki list yahan laayein" dabayein; tab tak website apne default rate dikhati hai.</div>';
    var row = function (r, i) { return '<tr><td><input data-pr="' + i + '" data-k="name" type="text" maxlength="80" value="' + esc(r.name) + '"></td><td><input data-pr="' + i + '" data-k="unit" type="text" maxlength="20" value="' + esc(r.unit || '') + '"' + (r.kind === 'labour' ? ' disabled placeholder="per din"' : '') + '></td><td><input data-pr="' + i + '" data-k="rate" type="number" min="0" step="any" value="' + esc(r.rate) + '"></td><td><select data-pr="' + i + '" data-k="div"><option value="civil"' + (r.div !== 'mech' ? ' selected' : '') + '>Civil</option><option value="mech"' + (r.div === 'mech' ? ' selected' : '') + '>Mechanical</option></select></td><td><label class="row"><input type="checkbox" data-pr="' + i + '" data-k="active"' + (r.active === false ? '' : ' checked') + '> Dikhayein</label></td><td><button class="btn sm sec" data-act="prdel" data-i="' + i + '">Hatayein</button></td></tr>'; };
    var tbl = function (kind, title, unit) { var rows = S.pr.map(function (r, i) { return r.kind === kind ? row(r, i) : ''; }).join(''); return '<h3>' + title + '</h3><div class="card scroll"><table><thead><tr><th>Naam</th><th>Ikai</th><th class="n">Rate (₹ ' + unit + ')</th><th>Kaam</th><th></th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'; };
    return h + tbl('labour', 'Labour / trade ke rate (per din)', 'per din') + tbl('mat', 'Material ke rate', 'per ikai') + '<div class="row"><button class="btn" data-act="prsave">Save karein (sabko dikhega)</button></div>';
  };

  /* ---------- Approvals ---------- */
  function marksText(mk) { var n = 0, h = 0; String(mk || '').split('').forEach(function (c) { if (c === '1') n++; else if (c === 'h') h++; }); return n + ' poore' + (h ? ' + ' + h + ' aadhe' : '') + ' din'; }
  V.appr = function () {
    var d = S.data, a = d.approvals, h = '<h2>Approvals</h2>';
    if (!d.pendingCount) return h + '<div class="note">Abhi koi approval baaki nahi hai.</div>';
    if (a.staff.length) {
      h += '<h3>Naye staff ki registration (' + a.staff.length + ')</h3>' + (a.staff.length > 1 ? tkBar('staff') + '<div class="note xs">Har staff ka Prakar / commission wahi lagega jo uske card me chuna hai. Jiska password ya commission baaki hai wo rukega aur batayega.</div>' : '');
      a.staff.forEach(function (s) {
        h += '<div class="card"><div class="row">' + tkBox('staff', s.id) + ' <span class="mu xs">chunein</span></div><div class="row ai-start g16"><div><div class="photo-box" id="ph-s' + s.id + '">' + (S.sph['staff' + s.id] ? '<img alt="photo" src="' + esc(S.sph['staff' + s.id]) + '">' : '<button class="link" data-act="showphoto" data-kind="staff" data-id="' + s.id + '">Photo dekhein</button>') + '</div></div><div class="grow"><h3>' + esc(s.name) + '</h3>' +
          '<div class="sm">Mobile: ' + esc(s.phone) + (s.email ? ' · ' + esc(s.email) : '') + '<br>' + (s.father ? 'Pita/pati: ' + esc(s.father) + ' · ' : '') + (s.dob ? 'Janm tithi: ' + P.dd(s.dob) + '<br>' : '') + 'Pata: ' + esc(s.address) + '<br>Aadhaar: ' + esc(s.aadhaar || '—') + ' · Bank: ' + esc(s.bank || '—') + ' ' + esc(s.ifsc || '') + ' · UPI: ' + esc(s.upi || '—') + '<br><span class="mu">Form bhara: ' + esc(P.dt(s.createdAt)) + '</span></div>' +
          '<div class="grid mt8"><label>Prakar<select id="aty-' + s.id + '"><option value="agent">Staff (candidate laata hai)</option><option value="supplier">Manpower supplier</option><option value="supervisor">Site supervisor</option></select></label></div><div id="apb-' + s.id + '">' + commBox({}, d.settings.commissionPct, 'commissionPct') + '</div>' +
          '<div class="row mt8"><button class="btn" data-act="apstaff" data-id="' + s.id + '">Approve karein</button><button class="btn sec" data-act="rjstaff" data-id="' + s.id + '">Reject</button></div></div></div></div>';
      });
    }
    if (a.cands.length) {
      h += '<h3>Candidate approval (' + a.cands.length + ')</h3><div class="note">Staff khud bhi apne candidate ko approve kar sakta hai. Aap bhi yahin se approve / reject kar sakte hain.</div>' + tkBar('cand') + '<div class="card scroll"><table><thead><tr><th></th><th>Serial</th><th>Naam</th><th>Party</th><th>Trade</th><th>Staff</th><th>Bhara</th><th></th></tr></thead><tbody>' +
        a.cands.map(function (c) { return '<tr><td>' + tkBox('cand', c.id) + '</td><td class="b">' + esc(c.serial) + '</td><td>' + esc(c.name) + '<div class="xs mu">' + esc(c.mobile) + (c.hasPhoto ? '' : ' · <span class="bad">photo nahi</span>') + '</div></td><td>' + esc(c.partyName) + '</td><td>' + esc(c.trade) + '</td><td>' + esc(c.staffName) + '</td><td class="sm">' + esc(P.dt(c.createdAt)) + '</td><td><div class="row"><button class="btn sm" data-act="apcand" data-id="' + c.id + '">Approve</button><button class="btn sm sec" data-act="rjcand" data-id="' + c.id + '">Reject</button></div></td></tr>'; }).join('') + '</tbody></table></div>';
    }
    if (a.att.length) {
      h += '<div class="row between"><h3>Hazri approval (' + a.att.length + ')</h3><button class="btn sm" data-act="apattall">Sab approve karein</button></div><div class="note">Staff ki bhari hazri approve hone par hi admin ke hisaab me judti hai. Badlav ho to purana approved hisaab tab tak chalta hai.</div>' + tkBar('att') + '<div class="card scroll"><table><thead><tr><th></th><th>Serial</th><th>Naam</th><th>Party</th><th>Staff</th><th>Mahina</th><th class="n">Din (naye)</th><th class="n">Abhi ke approved</th><th>Hazri</th><th></th></tr></thead><tbody>' +
        a.att.map(function (x) { return '<tr><td>' + tkBox('att', x.candId, x.month) + '</td><td class="xs">' + esc(x.serial) + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.partyName) + '</td><td>' + esc(x.staffName) + '</td><td>' + P.monthName(x.month) + '</td><td class="n"><b>' + nf(x.days) + '</b></td><td class="n">' + (x.current ? nf(x.current) : '—') + '</td><td class="xs">' + (x.marks ? marksText(x.marks) : 'din bhare') + '</td><td><div class="row"><button class="btn sm" data-act="apatt" data-id="' + x.candId + '" data-m="' + x.month + '">Approve</button><button class="btn sm sec" data-act="rjatt" data-id="' + x.candId + '" data-m="' + x.month + '">Wapas</button></div></td></tr>'; }).join('') + '</tbody></table></div>';
    }
    if ((a.pwreset || []).length) {
      h += '<h3>Password bhoolne ki request (' + a.pwreset.length + ')</h3><div class="note">Staff ne "Password bhool gaye" dabaya hai. Naya password set karke staff ko batayein (phone par). Password set hote hi ye request band ho jati hai.</div><div class="card scroll"><table><thead><tr><th>Staff</th><th>Kab</th><th></th></tr></thead><tbody>' +
        a.pwreset.map(function (q) { return '<tr><td>' + esc(q.name) + ' <span class="xs mu">' + esc(q.serial) + ' · ' + esc(q.phone) + '</span></td><td>' + esc(P.dt(q.at)) + '</td><td><button class="btn sm" data-act="panel" data-k="staffpw" data-id="' + esc(q.staffId) + '">Naya password set karein</button> <button class="btn sm sec" data-act="pwdone" data-id="' + esc(q.id) + '">Band karein</button></td></tr>'; }).join('') + '</tbody></table></div>';
    }
    if (a.requests.length) {
      h += '<h3>Rate badalne ki request (' + a.requests.length + ')</h3>' + tkBar('rq') + '<div class="card scroll"><table><thead><tr><th></th><th>Candidate</th><th>Staff</th><th class="n">Abhi ' + unit() + '</th><th class="n">Maanga ' + unit() + '</th><th>Karan</th><th></th></tr></thead><tbody>' +
        a.requests.map(function (q) { return '<tr><td>' + tkBox('rq', q.id) + '</td><td>' + esc(q.name) + ' <span class="xs mu">' + esc(q.serial) + ' · ' + esc(q.trade) + '</span></td><td>' + esc(q.staffName) + '</td><td class="n">' + inr(q.current) + '</td><td class="n"><b>' + inr(q.payRate) + '</b></td><td>' + esc(q.note) + '</td><td><div class="row"><button class="btn sm" data-act="aprq" data-id="' + q.id + '">Manjoor</button><button class="btn sm sec" data-act="rjrq" data-id="' + q.id + '">Mana</button></div></td></tr>'; }).join('') + '</tbody></table></div>';
    }
    return h;
  };

  /* ---------- Hisaab: kitna aaya, kitna jana hai, party-wise aur staff-wise ---------- */
  function money() {
    var d = S.data, r = d.report, f = r.firm, adv = d.advances, advS = 0, advC = 0;
    adv.forEach(function (a) { if (a.kind === 'staff') advS += a.amount; else advC += a.amount; });
    var sum = function (arr, fn) { return arr.reduce(function (a, x) { return a + fn(x); }, 0); }, r2 = function (x) { return Math.round(x * 100) / 100; };
    var recv = r2(sum(r.byParty, function (p) { return p.receivable; })), got = r2(sum(r.byParty, function (p) { return p.received; }));
    var out = [['Candidates ko wage', f.pay], ['Staff / supplier ko commission (GST ke baad)', f.staffNet], ['GST (staff ke commission par)', f.gstOnStaff], ['GST (firm ke hisse par)', f.gstOnFirm], ['Site supervisor fixed payment', f.fixedPay], ['Office staff salary', f.officeSalaries], ['Anya kharch', f.otherExpenses], ['Party ki machine / gaadi ka charge (party ke bill se kata)', f.machineCharges || 0], ['Teeno owners me baantna', f.distributable]];
    var total = r2(sum(out, function (x) { return x[1]; })), kharch = r2(f.officeSalaries + f.otherExpenses);
    return { recv: recv, got: got, out: out, total: total, advS: advS, advC: advC, kharch: kharch, match: Math.abs(total - recv) < 1 };
  }
  /* Kise kitna chukana tha, kitna chukaya, kitna baaki: candidates, staff, owners */
  function payRows() {
    var d = S.data, r = d.report, rows = [], adv = function (kind, id) { return d.advances.filter(function (a) { return a.kind === kind && a.refId === id; }).reduce(function (a, x) { return a + x.amount; }, 0); };
    var paid = function (kind, id) { return d.payments.filter(function (p) { return p.kind === kind && p.refId === id; }).reduce(function (a, x) { return a + x.amount; }, 0); };
    var r2 = function (x) { return Math.round(x * 100) / 100; }, add = function (kind, id, name, sub, due) { var pd = paid(kind, id); if (due > 0 || pd > 0) rows.push({ kind: kind, id: id, key: kind + ':' + id, name: name, sub: sub, due: r2(due), paid: r2(pd), left: r2(due - pd) }); };
    r.byStaff.forEach(function (x) { var st = staff(x.id); add('staff', x.id, x.name, 'Staff' + (st && st.serial ? ' ' + st.serial : ''), x.net + x.fixed - adv('staff', x.id)); });
    r.lines.forEach(function (l) { var cc = d.candidates.filter(function (x) { return x.id === l.id; })[0]; add('cand', l.id, l.name, 'Candidate ' + (cc && cc.serial ? cc.serial : '') + ' \u00b7 ' + l.partyName, l.pay - adv('cand', l.id)); });
    r.owners.forEach(function (o) { add('owner', o.id, o.name, 'Owner / ' + (o.role || 'partner'), o.amount); });
    return rows;
  }
  var MODE = { cash: 'Cash', upi: 'UPI', bank: 'Bank', other: 'Anya' };
  function payName(p) {
    var d = S.data; if (p.kind === 'staff') { var s1 = staff(p.refId); return 'Staff: ' + (s1 ? s1.name : '?'); }
    if (p.kind === 'owner') { var o = d.partners.filter(function (x) { return x.id === p.refId; })[0]; return 'Owner: ' + (o ? o.name : '?'); }
    var c = d.candidates.filter(function (x) { return x.id === p.refId; })[0]; return 'Candidate: ' + (c ? c.name : '?');
  }
  /* ---------- Suraksha (alert) ---------- */
  var SEVL = { info: 'JAANKARI', warn: 'DHYAN', high: 'KHATRA', critical: 'TURANT KARO' };
  var SACT = { revokeAdmin: ['Sab admin session band karein', 1], revokeStaff: ['Sab staff session aur link band karein', 1], lockStaff: ['Staff panel abhi band karein', 1], unlockStaff: ['Staff panel dobara kholein', 0], siteCheck: ['Website abhi jaanchein', 0], baseline: ['Naya baseline banayein (maine khud file badli)', 1] };
  var SGO = { goSettings: ['set', 'Settings kholein'], goStaff: ['staff', 'Staff aur links kholein'], goApprovals: ['appr', 'Approvals kholein'], goActivity: ['dash', 'Haal ki gatividhi dekhein'] };
  function secBanner() {
    var c = S.data && S.data.sec; if (!c || !c.high || S.tab === 'sec') return '';
    return '<div class="note alert-bar row between" role="alert"><span><b>Suraksha alert:</b> ' + c.high + ' gambhir alert aapke dekhne ke liye baaki hai. Pehle iska hal dekhein.</span><button class="btn sm" data-act="tab" data-id="sec">Abhi dekhein</button></div>';
  }
  function secWhen(iso) { try { return new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true }); } catch (e) { return iso; } }
  function secAgo(ms) { if (!ms) return 'abhi tak nahi'; var m = Math.round((S.sec.status.now - ms) / 60000); return m < 1 ? 'abhi' : m < 90 ? m + ' minute pehle' : m < 2880 ? Math.round(m / 60) + ' ghante pehle' : Math.round(m / 1440) + ' din pehle'; }
  function secCard(a) {
    var pb = S.sec.pb[a.kind] || { steps: [], acts: [] }, isNew = a.status === 'new', h = '';
    h += '<div class="card alert ' + esc(a.sev) + (isNew ? ' fresh' : '') + '"><div class="row between"><span><span class="pill sev-' + esc(a.sev) + '">' + (SEVL[a.sev] || '') + '</span> <b>' + esc(a.title) + '</b></span><span class="mu sm">' + esc(secWhen(a.at)) + (a.count > 1 ? ' · ' + a.count + ' baar' : '') + '</span></div>';
    if (a.detail) h += '<p class="sm mu">' + esc(a.detail) + '</p>';
    if (isNew && pb.steps.length) {
      h += '<div class="steps"><b>Abhi kya karein:</b><ol>' + pb.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>';
      h += '<div class="row">' + (pb.acts || []).map(function (k) {
        if (SGO[k]) return '<button class="btn sec sm" data-act="secgo" data-id="' + SGO[k][0] + '">' + SGO[k][1] + '</button>';
        if (k === 'baseline') return '';
        if (SACT[k]) return '<button class="btn ' + (SACT[k][1] ? 'bad' : 'sec') + ' sm" data-act="secact" data-k="' + k + '">' + SACT[k][0] + '</button>';
        return '';
      }).join('') + '<button class="btn sm" data-act="secack" data-id="' + esc(a.id) + '">Dekh liya</button></div>';
    } else if (isNew) h += '<div class="row"><button class="btn sm" data-act="secack" data-id="' + esc(a.id) + '">Dekh liya</button></div>';
    return h + '</div>';
  }

  /* ---------- Manpower supplier: kis site (party) me kitne candidate, unke code/naam ke saath ---------- */
  function supData() {
    var d = S.data, r = d.report, out = [];
    d.staff.filter(function (s) { return s.type === 'supplier' && s.regStatus !== 'rejected'; }).forEach(function (s) {
      var me = r.byStaff.filter(function (x) { return x.id === s.id; })[0] || { commission: 0, gst: 0, net: 0, days: 0, pay: 0 };
      var ls = r.lines.filter(function (l) { return l.staffId === s.id; }).map(function (l) { var c = cand(l.id) || {}; return { id: l.id, serial: c.serial || '', name: l.name, trade: l.trade, site: l.partyName, partyId: l.partyId, status: c.status || 'active', days: l.days, pay: l.pay, rate: l.fixedRate, commission: l.commission, gst: l.gst, net: l.net }; });
      var sites = {};
      ls.forEach(function (l) { var q = sites[l.partyId] || (sites[l.partyId] = { site: l.site, trades: {}, onsite: 0, total: 0, days: 0, pay: 0, commission: 0 }); q.total++; if (l.status !== 'left') q.onsite++; q.days += l.days; q.pay += l.pay; q.commission += l.commission; var t = q.trades[l.trade] || (q.trades[l.trade] = 0); q.trades[l.trade] = t + 1; });
      out.push({ s: s, me: me, lines: ls, sites: Object.keys(sites).map(function (k) { return sites[k]; }), onsite: ls.filter(function (l) { return l.status !== 'left'; }).length });
    });
    return out;
  }
  function tradeTxt(t) { return Object.keys(t).map(function (k) { return k + ' ×' + t[k]; }).join(', '); }

  /* ---------- ID dekhein: mobile / naam / ID likhkar company (party), staff, candidate sabki ID ---------- */
  function idRecs() {
    var d = S.data;
    return d.staff.map(function (s) { return { kind: 'Staff / Supplier', serial: s.serial, name: s.name, phone: s.phone, extra: TYPE[s.type] || '' }; })
      .concat(d.candidates.map(function (c) { var p = partyOf(c.partyId); return { kind: 'Candidate', serial: c.serial, name: c.name, phone: c.mobile, extra: (c.trade || '') + (p ? ' · ' + p.name : '') + (c.staffId ? ' · ' + whoS(c.staffId) : '') }; }))
      .concat(d.parties.map(function (p) { return { kind: 'Party / Company', serial: p.serial, name: p.name, phone: p.phone, extra: p.contact || '' }; }));
  }
  function idRows(q) {
    var f = P.findIds(q, idRecs());
    if (!String(q || '').trim()) return '<div class="note">Upar mobile number, naam ya ID (jaise A2Z-S-0001 ya a2z-s-1) likhiye.</div>';
    if (!f.length) return '<div class="note warn">Kuch nahi mila. Mobile ke kam se kam 3 ank, ya naam / ID ke 2 akshar likhiye.</div>';
    return '<div class="scroll"><table><thead><tr><th>Prakar</th><th>ID</th><th>Naam</th><th>Mobile</th><th>Jankari</th></tr></thead><tbody>' + f.map(function (r) { return '<tr><td>' + esc(r.kind) + '</td><td><b>' + esc(r.serial || '—') + '</b></td><td>' + esc(r.name) + '</td><td>' + esc(r.phone || '') + '</td><td>' + esc(r.extra) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  V.ids = function () {
    return '<h2>ID dekhein</h2><div class="card"><label>Mobile / naam / ID likhiye<input id="idq" type="search" inputmode="search" autocomplete="off" placeholder="jaise 9876543210, Ram ya A2Z-S-0001" value="' + esc(S.idq || '') + '"></label><div id="idres">' + idRows(S.idq) + '</div></div>';
  };

  /* ---- Khoj: Company aur Candidate dhundhna (sirf admin) — upar box me likhte hi neeche poori list badalti hai ---- */
  function kjData() {
    var k = S.kj, q = String(k.q || '').toLowerCase().trim(), d = S.data, cnt = {}, left = {};
    d.candidates.forEach(function (c) { if (c.status === 'left') left[c.partyId] = (left[c.partyId] || 0) + 1; else cnt[c.partyId] = (cnt[c.partyId] || 0) + 1; });
    if (k.k === 'party') {
      var all = d.parties, rows = all.filter(function (p) {
        if (k.st === 'on' && p.active === false) return false;
        if (k.st === 'off' && p.active !== false) return false;
        if (!q) return true;
        return [p.name, p.serial, p.phone, p.contact, p.email, p.address, p.gstin].join(' ').toLowerCase().indexOf(q) >= 0;
      });
      return { kind: 'party', all: all.length, rows: rows, cnt: cnt, left: left, on: all.filter(function (p) { return p.active !== false; }).length };
    }
    var base = d.candidates.filter(function (c) {
      if (k.st === 'on' && c.status === 'left') return false;
      if (k.st === 'left' && c.status !== 'left') return false;
      if (k.st === 'pend' && (c.approval === 'approved' || c.approval === 'rejected')) return false;
      return true;
    }), trades = {};
    base.forEach(function (c) { var t = String(c.trade || '').trim() || '(trade nahi likha)'; trades[t] = (trades[t] || 0) + 1; });
    var rows2 = base.filter(function (c) {
      if (k.trade && (String(c.trade || '').trim() || '(trade nahi likha)') !== k.trade) return false;
      if (!q) return true;
      var p = party(c.partyId), t = c.staffId ? staff(c.staffId) : null;
      return [c.name, c.serial, c.mobile, c.mobile2, c.trade, p ? p.name : '', t ? t.name : '', c.address].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    return { kind: 'cand', all: d.candidates.length, rows: rows2, trades: trades, base: base.length };
  }
  function kjCols(x) {
    if (x.kind === 'party') return { head: ['Serial', 'Company / Party', 'Contact', 'Mobile', 'Pata', 'GSTIN', 'Candidate (chalu)', 'Chhod gaye', 'Halat'], row: function (p) { return [p.serial || '', p.name, p.contact || '', p.phone || '', p.address || '', p.gstin || '', x.cnt[p.id] || 0, x.left[p.id] || 0, p.active === false ? 'Band' : 'Chalu']; } };
    return { head: ['Serial', 'Naam', 'Mobile', 'Trade', 'Company / Party', 'Staff', 'Joining', 'Halat', 'Approval'], row: function (c) { var p = party(c.partyId), t = c.staffId ? staff(c.staffId) : null; return [c.serial || '', c.name, c.mobile || '', c.trade || '', p ? p.name : '', t ? t.name : 'Direct', c.joinDate || '', c.status === 'left' ? 'Chhoda' : 'Chalu', c.approval === 'approved' ? 'approve' : c.approval === 'rejected' ? 'reject' : 'baaki']; } };
  }
  function kjResult() {
    var x = kjData(), k = S.kj, cc = kjCols(x), h = '';
    if (x.kind === 'party') {
      h += '<div class="cards">' + mini('Kul company', x.all) + mini('Chalu', x.on) + mini('Band', x.all - x.on) + mini('Ye mili', '<span id="kjN">' + x.rows.length + '</span>') + '</div>';
    } else {
      var tk = Object.keys(x.trades).sort(function (a, b) { return x.trades[b] - x.trades[a] || a.localeCompare(b); });
      h += '<div class="cards">' + mini('Kul candidate', x.all) + mini('Is filter me', x.base) + mini('Kitne prakar (trade)', tk.length) + mini('Ye mile', '<span id="kjN">' + x.rows.length + '</span>') + '</div>';
      h += '<div class="trades"><b class="sm">Prakar (trade) ke hisaab se:</b> ' + (tk.map(function (t) { return '<button class="btn sm ' + (k.trade === t ? '' : 'sec') + '" data-act="kjtrade" data-t="' + esc(t) + '">' + esc(t) + ' (' + x.trades[t] + ')</button>'; }).join(' ') || '<span class="mu">Abhi koi candidate nahi.</span>') + (k.trade ? ' <button class="btn sm sec" data-act="kjtrade" data-t="">Sab trade</button>' : '') + '</div>';
    }
    h += '<div class="card scroll"><table><thead><tr>' + cc.head.map(function (t, i) { return '<th' + (x.kind === 'party' && i > 5 && i < 8 ? ' class="n"' : '') + '>' + esc(t) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (x.rows.map(function (r) { return '<tr>' + cc.row(r).map(function (v, i) { return '<td' + (i === 0 ? ' class="b"' : '') + (x.kind === 'party' && i > 5 && i < 8 ? ' class="n"' : '') + '>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') || '<tr><td colspan="9" class="mu">Koi ' + (x.kind === 'party' ? 'company' : 'candidate') + ' nahi mila.</td></tr>') + '</tbody></table></div>';
    return h;
  }
  V.khoj = function () {
    var k = S.kj, isP = k.k === 'party';
    return '<div class="row between"><h2>Khoj (Search)</h2><button class="btn sec" data-act="xkhoj">Excel</button></div>' +
      '<div class="card"><div class="row"><button class="btn ' + (isP ? '' : 'sec') + '" data-act="kjk" data-k="party">Company / Party (' + S.data.parties.length + ')</button><button class="btn ' + (isP ? 'sec' : '') + '" data-act="kjk" data-k="cand">Candidate (' + S.data.candidates.length + ')</button></div>' +
      '<div class="grid"><label>' + (isP ? 'Company ka naam / mobile / GSTIN / ID' : 'Candidate ka naam / mobile / trade / ID / company') + '<input id="kjq" type="search" inputmode="search" autocomplete="off" placeholder="khali chhodein to poori list aayegi" value="' + esc(k.q) + '"></label>' +
      sel('kjst', 'Halat', isP ? [['', 'Sab'], ['on', 'Sirf chalu'], ['off', 'Sirf band']] : [['', 'Sab'], ['on', 'Sirf chalu'], ['left', 'Chhod diye'], ['pend', 'Approval baaki']], k.st) + '</div></div>' +
      '<div id="kjRes">' + kjResult() + '</div>';
  };
  V.sup = function () {
    var L = supData(), h = '<div class="row between"><h2>Manpower supplier: kaun si site me kitne candidate (' + P.monthName(S.month) + ')</h2><button class="btn sec" data-act="xsup">Sab suppliers ki Excel</button></div>';
    h += '<div class="note">Yahan har manpower supplier ke candidate, unki site (party), din aur commission dikhte hain. Supplier ko payment/salary nahi milti, sirf commission.</div>';
    if (!L.length) return h + '<div class="note warn">Abhi koi Manpower supplier nahi hai. "Staff aur links" me staff banate samay Prakar = Manpower supplier chuniye.</div>';
    h += '<div class="card scroll"><table><thead><tr><th>Supplier code</th><th>Naam</th><th>Mobile</th><th>Commission ka tareeka</th><th class="n">Kaam par candidate</th><th class="n">Site</th><th class="n">Din</th><th class="n">Commission</th><th class="n">GST kata</th><th class="n">Net milega</th><th></th></tr></thead><tbody>' +
      L.map(function (x) { return '<tr><td><b>' + esc(x.s.serial || '—') + '</b></td><td>' + esc(x.s.name) + '</td><td>' + esc(x.s.phone) + '</td><td>' + esc(cmLabel(Object.assign({}, x.s, { pct: x.me.pct, fixedRates: x.s.fixedRates }))) + '</td><td class="n">' + x.onsite + '</td><td class="n">' + x.sites.length + '</td><td class="n">' + nf(x.me.days) + '</td><td class="n">' + inr(x.me.commission) + '</td><td class="n">' + inr(x.me.gst) + '</td><td class="n b">' + inr(x.me.net) + '</td><td><button class="btn sm sec" data-act="xsup1" data-id="' + x.s.id + '">Excel</button></td></tr>'; }).join('') + '</tbody></table></div>';
    L.forEach(function (x) {
      h += '<div class="card"><h3>' + esc(x.s.name) + ' <span class="b">' + esc(x.s.serial || '') + '</span></h3>' +
        (x.sites.length ? '<div class="scroll"><table><thead><tr><th>Site / Party</th><th>Kaun se trade</th><th class="n">Candidate (abhi kaam par)</th><th class="n">Din</th><th class="n">Candidates ka wage</th><th class="n">Supplier ka commission</th></tr></thead><tbody>' +
          x.sites.map(function (q) { return '<tr><td>' + esc(q.site) + '</td><td>' + esc(tradeTxt(q.trades)) + '</td><td class="n">' + q.total + ' (' + q.onsite + ')</td><td class="n">' + nf(q.days) + '</td><td class="n">' + inr(q.pay) + '</td><td class="n">' + inr(q.commission) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<details><summary>Candidate-wise list (' + x.lines.length + ')</summary><div class="scroll"><table><thead><tr><th>Candidate code</th><th>Naam</th><th>Trade</th><th>Site</th><th class="n">Din</th><th class="n">Wage</th><th class="n">Commission</th></tr></thead><tbody>' +
          x.lines.map(function (l) { return '<tr><td class="xs">' + esc(l.serial) + '</td><td>' + esc(l.name) + '</td><td>' + esc(l.trade) + '</td><td>' + esc(l.site) + '</td><td class="n">' + nf(l.days) + '</td><td class="n">' + inr(l.pay) + '</td><td class="n">' + inr(l.commission) + '</td></tr>'; }).join('') + '</tbody></table></div></details>'
          : '<div class="note">Is supplier ke abhi koi approved candidate nahi hain.</div>') + '</div>';
    });
    return h;
  };
  function supSheets(L) {
    var sum = [['Supplier code', 'Naam', 'Mobile', 'Commission ka tareeka', 'Kaam par candidate', 'Site', 'Din', 'Candidates ka wage', 'Commission', 'GST kata', 'Net milega']].concat(L.map(function (x) { return [x.s.serial, x.s.name, x.s.phone, CMODE[x.s.commMode] || 'Tay nahi', x.onsite, x.sites.length, x.me.days, x.me.pay, x.me.commission, x.me.gst, x.me.net]; }));
    var site = [['Supplier code', 'Supplier', 'Site / Party', 'Trade-wise candidate', 'Kul candidate', 'Abhi kaam par', 'Din', 'Candidates ka wage', 'Supplier ka commission']], cl = [['Supplier code', 'Supplier', 'Candidate code', 'Candidate', 'Trade', 'Site / Party', 'Halat', 'Din', 'Wage', 'Fixed rate/din', 'Commission', 'GST', 'Net']];
    L.forEach(function (x) {
      x.sites.forEach(function (q) { site.push([x.s.serial, x.s.name, q.site, tradeTxt(q.trades), q.total, q.onsite, q.days, q.pay, q.commission]); });
      x.lines.forEach(function (l) { cl.push([x.s.serial, x.s.name, l.serial, l.name, l.trade, l.site, l.status === 'left' ? 'Chhod diya' : 'Kaam par', l.days, l.pay, l.rate == null ? '' : l.rate, l.commission, l.gst, l.net]); });
    });
    return [{ name: 'Supplier', rows: sum, widths: [14, 22, 14, 26, 12, 8, 8, 14, 14, 12, 14] }, { name: 'Site-wise', rows: site, widths: [14, 22, 24, 34, 10, 12, 8, 14, 16] }, { name: 'Candidates', rows: cl, widths: [14, 22, 16, 22, 14, 24, 12, 8, 12, 12, 12, 10, 12] }];
  }
  /* ---------- AUDITOR: len-den register + kisne kab kya kiya ---------- */
  S.au = { from: '', to: '', type: '', reg: null, trail: null, who: '', q: '', busy: false };
  function auDefault() { var t = String((S.data && S.data.today) || (P.thisMonth() + '-01')), y = +t.slice(0, 4), fy = (+t.slice(5, 7) >= 4 ? y : y - 1) + '-04-01'; if (!S.au.from) S.au.from = t.slice(0, 7) + '-01'; if (!S.au.to) S.au.to = t; return { t: t, fy: fy, y: y }; }
  function auRange(a, b) { S.au.from = a; S.au.to = b; S.au.reg = null; S.au.trail = null; render(); }
  V.audit = function () {
    var D = auDefault(), a = S.au, own = !myRole(), h = '<h2>Auditor: kaun si tarikh ko kaun sa len-den / kaun sa kaam</h2><div class="note">Yahan <b>koi bhi tarikh se tarikh tak</b> (purane saal bhi) saari money-entry ek list me milti hai: party se aaya paisa, payment, advance, kharch, invoice (radd hue bhi), emergency fund. ' + (own ? 'Neeche <b>"Kisne kab kya kiya"</b> me har badlav ka record bhi hai (purana bhi, kuch mitata nahi).' : '') + ' Har list Excel me download hoti hai.</div>';
    h += '<div class="card"><div class="grid"><label>Se tarikh<input type="date" data-au="from" value="' + esc(a.from) + '"></label><label>Tak tarikh<input type="date" data-au="to" value="' + esc(a.to) + '"></label></div>' +
      '<div class="row"><button class="btn sm sec" data-act="aurange" data-k="month">Is mahina</button><button class="btn sm sec" data-act="aurange" data-k="prev">Pichhla mahina</button><button class="btn sm sec" data-act="aurange" data-k="fy">Is vitt varsh (1 April se)</button><button class="btn sm sec" data-act="aurange" data-k="pfy">Pichhla vitt varsh</button><button class="btn sm sec" data-act="aurange" data-k="all">Shuru se aaj tak</button></div>' +
      '<div class="row"><button class="btn" data-act="auload"' + (a.busy ? ' disabled' : '') + '>Len-den register dikhayein</button>' + (own ? '<button class="btn sec" data-act="autrail"' + (a.busy ? ' disabled' : '') + '>Kisne kab kya kiya dikhayein</button>' : '') + '</div></div>';
    if (a.reg) {
      var types = {}; a.reg.rows.forEach(function (r) { types[r.type] = 1; });
      var rows = a.reg.rows.filter(function (r) { return !a.type || r.type === a.type; }), ti = 0, to = 0;
      rows.forEach(function (r) { ti += r.inAmt; to += r.outAmt; });
      h += '<div class="card"><h3>Len-den register: ' + esc(P.dd(a.reg.from)) + ' se ' + esc(P.dd(a.reg.to)) + ' tak (' + rows.length + ' entry)</h3><div class="row"><label>Kisme dekhein<select data-au="type"><option value="">Sab</option>' + Object.keys(types).sort().map(function (k) { return '<option' + (a.type === k ? ' selected' : '') + ' value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('') + '</select></label><button class="btn sec" data-act="auxreg">Excel</button></div>' +
        '<div class="cards">' + kpi('Kul aaya', inr(ti)) + kpi('Kul gaya', inr(to)) + kpi('Farak (aaya - gaya)', inr(ti - to)) + '</div>' +
        '<div class="scroll"><table><thead><tr><th>Tarikh</th><th>Kya</th><th>No. / Ref</th><th>Kis se / Kisko</th><th>Tareeka</th><th class="n">Aaya</th><th class="n">Gaya</th><th class="n">Bill / Fund</th><th>Note</th><th>Entry kisne ki</th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (r) { return '<tr><td>' + esc(P.dd(r.date)) + '</td><td>' + esc(r.type) + '</td><td class="sm">' + esc(r.ref) + '</td><td>' + esc(r.who) + '</td><td>' + esc(r.mode) + '</td><td class="n good">' + (r.inAmt ? inr(r.inAmt) : '') + '</td><td class="n bad">' + (r.outAmt ? inr(r.outAmt) : '') + '</td><td class="n">' + (r.other ? inr(r.other) : '') + '</td><td class="sm">' + esc(r.note) + '</td><td class="sm">' + esc(r.by) + '</td></tr>'; }).join('') : '<tr><td colspan="10" class="mu">Is samay me koi entry nahi.</td></tr>') + '</tbody></table></div></div>';
    }
    if (own && a.trail) {
      var tr = a.trail;
      h += '<div class="card"><h3>Kisne kab kya kiya: ' + esc(P.dd(tr.from)) + ' se ' + esc(P.dd(tr.to)) + ' (' + tr.count + ' record' + (tr.capped ? ', pehle 3000 dikh rahe hain - tarikh chhoti karein' : '') + ')</h3><div class="grid"><label>Kisne (naam)<input data-au="who" value="' + esc(a.who) + '" placeholder="jaise owner, Sanjay"></label><label>Shabd khojein<input data-au="q" value="' + esc(a.q) + '" placeholder="jaise invoice, password, delete"></label></div><div class="row"><button class="btn sm" data-act="autrail">Filter lagayein</button><button class="btn sec" data-act="auxtrail">Excel</button></div>' +
        '<div class="scroll"><table><thead><tr><th>Kab</th><th>Kisne</th><th>Kya kiya</th><th>Detail</th></tr></thead><tbody>' + (tr.rows.length ? tr.rows.map(function (l) { return '<tr><td class="sm">' + esc(P.dt(l.at)) + '</td><td>' + esc(l.who) + '</td><td>' + esc(l.action) + '</td><td class="sm">' + esc(l.detail) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="mu">Koi record nahi.</td></tr>') + '</tbody></table></div></div>';
    }
    return h;
  };
  KA.aurange = function (b) {
    var D = auDefault(), k = b.dataset.k, t = D.t, y = D.y;
    if (k === 'month') auRange(t.slice(0, 7) + '-01', t);
    else if (k === 'prev') { var pm = monthShift(t.slice(0, 7), -1), e = new Date(Date.UTC(+pm.slice(0, 4), +pm.slice(5, 7), 0)).getUTCDate(); auRange(pm + '-01', pm + '-' + ('0' + e).slice(-2)); }
    else if (k === 'fy') auRange(D.fy, t);
    else if (k === 'pfy') auRange((+D.fy.slice(0, 4) - 1) + '-04-01', D.fy.slice(0, 4) + '-03-31');
    else auRange('2020-01-01', t);
  };
  KA.auload = async function () {
    var a = S.au; a.busy = true; render();
    try { a.reg = await api('POST', '/api/admin/txn-register', { from: a.from, to: a.to }); a.type = ''; } catch (e) { P.toast(e.message || 'Nahi aaya'); }
    a.busy = false; render();
  };
  KA.autrail = async function () {
    var a = S.au; a.busy = true; render();
    try { a.trail = await api('POST', '/api/admin/audit-trail', { from: a.from, to: a.to, who: a.who, q: a.q }); } catch (e) { P.toast(e.message || 'Nahi aaya'); }
    a.busy = false; render();
  };
  KA.auxreg = function () {
    var a = S.au, rows = [['Tarikh', 'Kya', 'No. / Ref', 'Kis se / Kisko', 'Tareeka', 'Aaya', 'Gaya', 'Bill / Fund', 'Note', 'Entry kisne ki', 'Entry ka samay']];
    a.reg.rows.filter(function (r) { return !a.type || r.type === a.type; }).forEach(function (r) { rows.push([r.date, r.type, r.ref, r.who, r.mode, r.inAmt || '', r.outAmt || '', r.other || '', r.note, r.by, r.at]); });
    xbook([{ name: 'Len-den register', rows: rows, title: 'Len-den register ' + a.reg.from + ' se ' + a.reg.to + ' tak', total: false }], 'A2Z-lenden-' + a.reg.from.slice(0, 7) + '-se-' + a.reg.to.slice(0, 7));
  };
  KA.auxtrail = function () {
    var a = S.au, rows = [['Kab', 'Kisne', 'Kya kiya', 'Detail']]; a.trail.rows.forEach(function (l) { rows.push([l.at, l.who, l.action, l.detail]); });
    xbook([{ name: 'Kisne kya kiya', rows: rows, title: 'Kisne kab kya kiya ' + a.trail.from + ' se ' + a.trail.to, total: false }], 'A2Z-audit-trail-' + a.trail.from.slice(0, 7) + '-se-' + a.trail.to.slice(0, 7));
  };
  V.sec = function () {
    var d = S.sec; if (!d) return '<h2>Suraksha (Alert)</h2><div class="note">Jaanch ho rahi hai...</div>';
    var st = d.status, n = d.counts.n, h = '<div class="row between"><h2>Suraksha (Alert)</h2><div class="row"><button class="btn sec" data-act="xsec">Alerts Excel me</button>' + (n ? '<button class="btn sec" data-act="secackall">Sab dekh liya</button>' : '') + '</div></div>';
    h += '<div class="note ' + (n ? 'warn' : '') + '">' + (n ? '<b>' + n + '</b> alert aapke dekhne ke liye baaki hain. Har alert ke neeche "Abhi kya karein" ke steps hain.' : 'Abhi koi naya alert nahi. Sab shant hai.') + '</div>';
    h += '<div class="card"><h3>Nigrani ki halat</h3><div class="grid">' +
      '<div><span class="mu sm">Har ghante ki jaanch</span><br>' + (st.installed ? '<span class="pill good">chalu</span> antim: ' + esc(secAgo(st.watchAt)) : '<span class="pill warn">chalu nahi</span> <span class="sm mu">Apps Script me <b>a2zSecurityInstall</b> ek baar Run karein (guide Part K).</span>') + '</div>' +
      '<div><span class="mu sm">Staff panel</span><br>' + (st.staffLock ? '<span class="pill bad">BAND hai</span> <button class="btn sm" data-act="secact" data-k="unlockStaff">Dobara kholein</button>' : '<span class="pill good">khula hai</span>') + '</div>' +
      '<div><span class="mu sm">Alert email yahan jati hai</span><br>' + esc(st.email) + '</div>' +
      '<div><span class="mu sm">Website ki file jaanch</span><br>' + (st.baselineFiles ? '<span class="pill ' + (st.siteLast && !st.siteLast.ok ? 'bad' : 'good') + '">' + (st.siteLast ? (st.siteLast.ok ? 'sab sahi' : 'gadbad') : st.baselineFiles + ' file yaad') + '</span> ' + st.baselineFiles + ' file yaad (' + esc(secAgo(st.baselineAt)) + ')' : '<span class="pill warn">baseline nahi bana</span>') + '</div></div>' +
      '<form data-form="secsite" class="row mt6"><label class="grow">Website ka link (GitHub Pages)<input name="url" type="url" value="' + esc(st.siteUrl) + '" placeholder="https://naam.github.io/repo/"></label><button class="btn sec" type="submit">Baseline banayein</button><button class="btn sec" type="button" data-act="secact" data-k="siteCheck">Website abhi jaanchein</button></form>' +
      '<p class="sm mu">Baseline = abhi ki sahi website ka "nishaan". Baad me koi file badli (bina aapke upload kiye) to alert aata hai. Khud nayi file upload karein to dobara "Baseline banayein" dabayein.</p>' +
      '<div class="row"><button class="btn sec sm" data-act="secact" data-k="test">Test alert bhejein</button><button class="btn sec sm" data-act="secact" data-k="revokeStaff">Sab staff session band</button><button class="btn sec sm" data-act="secact" data-k="revokeAdmin">Sab admin session band</button>' + (st.staffLock ? '' : '<button class="btn bad sm" data-act="secact" data-k="lockStaff">Staff panel band karein</button>') + '</div></div>';
    h += '<h3>Alerts</h3>' + (d.alerts.length ? d.alerts.map(secCard).join('') : '<div class="note">Abhi tak koi alert nahi aaya.</div>');
    return h;
  };
  async function secLoad() { S.sec = await api('GET', '/api/admin/sec-data'); if (S.data) S.data.sec = S.sec.counts; render(); }
  function newForms() { return allOf('forms').filter(function (f) { return f.status === 'new'; }).length; }
  function formWho(f) { if (f.src === 'staff') { var st = staff(f.staffId); return 'Staff: ' + (st ? st.name : '(hata diya gaya)'); } return 'Website (party)'; }

  /* ---------- Invoices (GST bill): save, number, payment, cancel ---------- */
  function invMonthNote(i) { return P.monthName(i.month); }
  V.inv = function () {
    var all = (ensureOld('invoices', S.invMf || ''), allOf('invoices')), co = (S.data && S.data.company) || {}, fl = S.invF || 'all', I = window.A2ZInvoice;
    var mf = S.invMf || '', sh = all.filter(function (i) { return (fl === 'all' || i.status === fl) && (!mf || i.month === mf); });
    var open = all.filter(function (i) { return i.status === 'issued'; }).reduce(function (a, i) { return a + (i.total - i.paid - ((Number(i.tds) || 0) + (Number(i.ret) || 0))); }, 0);
    var h = '<h2>Invoices (GST bill)</h2><div class="note">Party ka bill yahan se banta hai: <b>Party / Company</b> tab me party ke card par "Invoice (GST bill)" dabayein, GST dekhkar "Save karke number lein" dabayein. Invoice ka number apne-aap kram se (A2Z/26-27/001) milta hai aur save rehta hai. Rakam hamesha hazri aur rate se server nikalta hai.</div>';
    h += '<div class="card"><h3>Company ki jankari (invoice par chhapti hai)</h3><form data-form="company" class="grid">' + fld('gstin', 'Aapka GSTIN', co.gstin) + fld('pan', 'PAN', co.pan) + fld('sac', 'SAC code (manpower supply: 9985)', co.sac || '9985') + fld('gstPct', 'GST % (aam taur par 18; CA se pakka karein)', co.gstPct == null ? 18 : co.gstPct, { type: 'number', step: 'any', min: 0, max: 100 }) + fld('prefix', 'Invoice number ka shuruaati hissa', co.prefix || 'A2Z') + fld('bank', 'Bank / UPI vivaran (invoice par chhapega)', co.bank) + '<div class="msg" id="msg" role="alert"></div><button class="btn" type="submit">Save</button></form></div>';
    /* kis mahine ka invoice banana hai: yahin mahina chuno, har party ka halat dekho aur banao / dekho */
    var pl = (S.data.parties || []).filter(function (p) { return p.active !== false; }), rbp = (S.data.report && S.data.report.byParty) || [];
    h += '<div class="card"><h3>Naya invoice banayein: kis mahine ka?</h3><div class="row"><label>Invoice kis mahine ka<input type="month" data-invm value="' + esc(S.month) + '"></label></div><div class="note">Mahina badalte hi neeche us mahine ki party-wise halat aa jati hai (upar ka "Mahina" bhi wahi ho jata hai). Bana hua invoice "Dekhein" se khulta hai; jo bana nahi use "Banayein" se banayein. Mahina khatam hone ke baad hi banana theek rehta hai.</div>';
    h += '<div class="scroll"><table><thead><tr><th>Party</th><th>' + esc(P.monthName(S.month)) + ' ka invoice</th><th></th></tr></thead><tbody>' + (pl.length ? pl.map(function (p) {
      var ex = all.filter(function (i) { return i.partyId === p.id && i.month === S.month && i.status !== 'cancelled' && (i.kind || 'main') === 'main'; })[0], exo = all.filter(function (i) { return i.partyId === p.id && i.month === S.month && i.status !== 'cancelled' && i.kind === 'ot'; })[0];
      var has = rbp.some(function (x) { return x.id === p.id; }) || p.model === 'measure';
      return '<tr><td>' + esc(p.name) + '</td><td>' + (ex ? '<b>' + esc(ex.no) + '</b> <span class="pill ' + (ex.status === 'paid' ? 'ok' : '') + '">' + (ex.status === 'paid' ? 'Chuka' : 'Baaki') + '</span>' : (has ? '<span class="mu">Abhi bana nahi</span>' : '<span class="mu">Is mahine koi bill nahi</span>')) + (exo ? '<div class="xs">OT: <b>' + esc(exo.no) + '</b></div>' : '') + '</td><td class="row">' + (ex ? '<button class="btn sm sec" data-act="invoice" data-id="' + p.id + '">Dekhein</button>' : (has ? '<button class="btn sm" data-act="invoice" data-id="' + p.id + '">Banayein</button>' : '')) + (otMode(p) === 'separate' ? '<button class="btn sm sec" data-act="invoiceot" data-id="' + p.id + '">' + (exo ? 'OT dekhein' : 'OT banayein') + '</button>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="3" class="mu">Koi party nahi.</td></tr>') + '</tbody></table></div></div>';
    h += '<div class="card"><b>Accountant ka dekhne wala link</b> <span class="sm mu">(sirf dekh sakta hai: invoice, party hisaab, kharcha. Staff / candidate ki nijji jankari aur bank nahi dikhta.)</span><div class="row"><button class="btn sm" data-act="panel" data-k="acctlink">Link dekhein / banayein</button></div></div>';
    h += '<div class="row">' + [['all', 'Sab (' + all.length + ')'], ['issued', 'Baaki (' + all.filter(function (i) { return i.status === 'issued'; }).length + ')'], ['paid', 'Chuka hua'], ['cancelled', 'Cancel']].map(function (x) { return '<button class="btn sm ' + (fl === x[0] ? '' : 'sec') + '" data-act="invf" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '<button class="btn sm sec" data-act="invxls">Excel</button></div>';
    h += '<div class="row"><label>Purane invoice dekhne ka mahina<input type="month" data-invfm value="' + esc(mf) + '"></label>' + (mf ? '<button class="btn sm sec" data-act="invfmall">Sab mahine dikhayein</button>' : '<span class="sm mu">Abhi chalu aur pichhle 15 mahine ke (aur jo paisa baaki hai wo) invoice dikh rahe hain; usse purane ke liye mahina chunein.</span>') + '</div>';
    h += '<div class="card"><b>Party se milna baaki (jari invoice):</b> ' + inr(open) + '</div>';
    var tdsAll = all.filter(function (i) { return i.status !== 'cancelled' && i.tds > 0; }), retAll = all.filter(function (i) { return i.status !== 'cancelled' && i.ret > 0; });
    if (tdsAll.length || retAll.length) {
      var sm = function (a, k) { return a.reduce(function (t, i) { return t + (+i[k] || 0); }, 0); };
      h += '<div class="card"><h3>TDS aur Retention ka hisaab</h3><div class="cards">' + kpi('Party ne TDS kaata (kul)', inr(sm(tdsAll, 'tds'))) + kpi('Form 16A baaki wale', String(tdsAll.filter(function (i) { return !i.f16a; }).length)) + kpi('Retention abhi roka hua', inr(sm(retAll, 'ret'))) + '</div>' +
        '<div class="scroll"><table><thead><tr><th>Invoice</th><th>Party</th><th class="n">TDS</th><th>16A</th><th class="n">Retention</th><th>Milna hai</th></tr></thead><tbody>' + tdsAll.concat(retAll.filter(function (i) { return !(i.tds > 0); })).map(function (i) { var late = i.ret > 0 && i.retDue && i.retDue < String(S.data.today || ''); return '<tr><td><b>' + esc(i.no) + '</b></td><td>' + esc(i.partyName) + '</td><td class="n">' + inr(i.tds || 0) + '</td><td>' + (i.tds > 0 ? (i.f16a ? 'Mila' : '<span class="pill warn">Baaki</span>') : '') + '</td><td class="n">' + inr(i.ret || 0) + '</td><td>' + (i.ret > 0 ? (i.retDue ? esc(P.dd(i.retDue)) + (late ? ' <span class="pill bad">der ho gayi</span>' : '') : '-') : '') + '</td></tr>'; }).join('') + '</tbody></table></div><div class="note xs">TDS ka hisaab apne CA ko dein; Form 26AS / AIS me party ka kata hua TDS milakar dekhein. Ye paisa khata / cash me nahi joda gaya.</div></div>';
    }
    if (!sh.length) return h + '<div class="card mu">Abhi koi invoice nahi.</div>';
    return h + '<div class="card scroll"><table><thead><tr><th>Invoice no.</th><th>Tarikh</th><th>Party</th><th>Mahina</th><th class="n">Taxable</th><th class="n">GST</th><th class="n">Kul</th><th class="n">Mila</th><th>Halat</th><th></th></tr></thead><tbody>' + sh.map(function (i) {
      return '<tr><td><b>' + esc(i.no) + '</b></td><td>' + esc(P.dd(i.date)) + '</td><td>' + esc(i.partyName) + (i.kind === 'ot' ? ' <span class="pill warn">OT bill</span>' : '') + '</td><td>' + esc(invMonthNote(i)) + '</td><td class="n">' + inr(i.taxable) + '</td><td class="n">' + inr(i.tax) + '</td><td class="n">' + inr(i.total) + '</td><td class="n">' + inr(i.paid) + '</td><td><span class="pill ' + (i.status === 'paid' ? 'ok' : i.status === 'cancelled' ? 'bad' : '') + '">' + ({ issued: 'Baaki', paid: 'Chuka', cancelled: 'Cancel' })[i.status] + '</span>' + (i.tds > 0 ? '<div class="xs mu">TDS kata: ' + inr(i.tds) + (i.f16a ? ' (16A mila)' : ' (16A baaki)') + '</div>' : '') + (i.ret > 0 ? '<div class="xs mu">Retention roka: ' + inr(i.ret) + (i.retDue ? ' (milna: ' + esc(P.dd(i.retDue)) + ')' : '') + '</div>' : '') + (i.status === 'cancelled' ? '<div class="xs mu">Karan: ' + esc(i.note || '-') + (i.cancelBy ? '<br>Kisne: ' + esc(i.cancelBy) : '') + (i.cancelAt ? '<br>Kab: ' + esc(P.dt ? P.dt(i.cancelAt) : i.cancelAt) : '') + '</div>' : '') + '</td><td class="row"><button class="btn sm sec" data-act="invview" data-id="' + i.id + '">Dekhein / PDF</button>' + (i.status === 'issued' ? '<button class="btn sm" data-act="panel" data-k="invpay" data-id="' + i.id + '">Payment mili</button>' : '') + (i.status !== 'cancelled' ? '<button class="btn sm sec" data-act="panel" data-k="invadj" data-id="' + i.id + '">TDS / Retention</button>' : '') + (i.status === 'issued' && !i.paid ? '<button class="btn sm sec" data-act="panel" data-k="invcancel" data-id="' + i.id + '">Cancel</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  };
  function linkUrl(page, tok) { var u = location.href.split('#')[0].split('?')[0]; return u.slice(0, u.lastIndexOf('/') + 1) + page + '#' + tok; }
  function invById(id) { return allOf('invoices').filter(function (i) { return i.id === id; })[0]; }

  /* ---------- Overtime / bonus / leave pay / extra ---------- */
  var XKIND = { ot: 'Overtime', bonus: 'Bonus', leave: 'Chhutti / holiday ka paisa', other: 'Anya extra' };
  V.ext = function () {
    var d = S.data, cs = (d.candidates || []).filter(function (c) { return c.approval === 'approved' && c.status !== 'left'; }), by = {};
    cs.forEach(function (c) { by[c.id] = c; }); (d.candidates || []).forEach(function (c) { by[c.id] = c; });
    var h = '<h2>Overtime / Bonus / Extra payment</h2><div class="note">Yahan candidate ko is mahine ka overtime, bonus, chhutti ka paisa ya koi extra likhein. Overtime ki rakam apne-aap banti hai: ghante x (pay rate / mahine ke din / 8) x ' + esc((d.settings && d.settings.otMult) || 2) + ' (Settings me guna badal sakte hain). Ye rakam Wage Register aur Wage Slip me judti hai. "Party se bhi lein" me wo rakam likhein jo party se alag se maangni hai, wo us party ke GST invoice me judegi.</div>';
    h += '<div class="card"><form data-form="extra" class="grid">' + sel('candId', 'Candidate', cs.map(function (c) { return [c.id, c.serial + ' - ' + c.name + ' (' + c.trade + ')']; }), '') + sel('kind', 'Kis cheez ka', Object.keys(XKIND).map(function (k) { return [k, XKIND[k]]; }), 'ot') + fld('hours', 'Overtime ghante (sirf overtime me)', '', { type: 'number', step: 'any', min: 0 }) + fld('amount', 'Rakam ₹ (overtime me khali chhodein)', '', { type: 'number', step: 'any', min: 0 }) + fld('billAmt', 'Party se bhi lein ₹ (overtime me khali chhodein to party ke tarike se apne-aap)', '', { type: 'number', step: 'any', min: 0 }) + fld('note', 'Note', '', {}) + '<div class="msg" id="msg" role="alert"></div><button class="btn" type="submit">Jodein (' + esc(P.monthName(S.month)) + ')</button></form></div>';
    var rows = (d.extras || []).map(function (x) { var c = by[x.candId] || {}; return '<tr><td>' + esc(c.name || '-') + '</td><td>' + esc(XKIND[x.kind] || x.kind) + (x.kind === 'ot' ? ' (' + esc(x.hours) + ' ghante)' : '') + '</td><td class="n">' + inr(x.amount) + '</td><td class="n">' + (x.billAmt ? inr(x.billAmt) : '-') + '</td><td>' + esc(x.note) + '</td><td><button class="btn sec sm" data-act="exdel" data-id="' + esc(x.id) + '">Hatayein</button></td></tr>'; }).join('');
    return h + '<div class="row"><button class="btn sec" data-act="xext">Excel (is mahine ki entries)</button></div><div class="card"><b>' + esc(P.monthName(S.month)) + ' ki entries</b><div class="tw"><table><thead><tr><th>Naam</th><th>Kya</th><th class="n">Candidate ko</th><th class="n">Party se</th><th>Note</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="6" class="mu">Abhi koi entry nahi</td></tr>') + '</tbody></table></div></div>';
  };

  /* ---------- Registers: muster roll / wage register / wage slip ---------- */
  /* ---------- FILE KENDRA: saari saved files ek jagah (naam + tarikh se), single ya ZIP; har tab me apni file pehle jaisi ---------- */
  S.fc = { from: '', to: '', type: '', q: '', data: null, busy: false, sel: {}, lim: 200, loading: false };
  var FC_TYPES = [['cand', 'Candidate photo / documents'], ['staff', 'Staff photo / documents'], ['duty', 'Duty selfie (IN / OUT)'], ['form', 'Agreement / Form ki files'], ['visit', 'Marketing bill / files'], ['nk', 'Naksha files']];
  function fcLoad() { var f = S.fc; if (f.loading) return; f.loading = true; api('POST', '/api/admin/files-index', { from: f.from, to: f.to }).then(function (r) { f.data = r; f.loading = false; f.sel = {}; if (S.tab === 'reg') render(); }, function (e) { f.loading = false; f.data = { rows: [], counts: {}, total: 0, err: e.message || 'Nahi aaya' }; if (S.tab === 'reg') render(); }); }
  function fcRows() { var f = S.fc, q = f.q.toLowerCase(); return ((f.data && f.data.rows) || []).map(function (r, i) { r.i = i; return r; }).filter(function (r) { return (!f.type || r.type === f.type) && (!q || (r.owner + ' ' + r.what + ' ' + r.label).toLowerCase().indexOf(q) >= 0); }); }
  function fcView() {
    var f = S.fc, d = f.data; if (!d && !f.loading) { setTimeout(fcLoad, 0); }
    var h = '<h2 id="filekendra">File Kendra: app ki saari files ek jagah</h2><div class="note">Candidate / staff ki photo aur documents, duty selfie, agreement forms ki files, marketing bills aur naksha files - <b>sab yahin</b>. Tarikh, type ya naam se chhantein, ek-ek karke ya <b>ZIP me saari</b> download karein. Har tab me apni file pehle jaisi wahin se bhi download hoti hai. (Face-scan data privacy ke liye file nahi hai, isliye yahan nahi.) Candidate / staff ki file ki tarikh = unke form jama hone ki tarikh.</div>';
    h += '<div class="card"><div class="grid"><label>Se tarikh<input type="date" data-fc="from" value="' + esc(f.from) + '"></label><label>Tak tarikh<input type="date" data-fc="to" value="' + esc(f.to) + '"></label><label>Kis tarah ki file<select data-fc="type"><option value="">Sab</option>' + FC_TYPES.map(function (t) { return '<option value="' + t[0] + '"' + (f.type === t[0] ? ' selected' : '') + '>' + esc(t[1]) + (d && d.counts[t[0]] ? ' (' + d.counts[t[0]] + ')' : '') + '</option>'; }).join('') + '</select></label><label>Naam / kaun se document se khojein<input data-fc="q" value="' + esc(f.q) + '" placeholder="jaise Raju, Aadhaar, A2Z-C-0012"></label></div>' +
      '<div class="row"><button class="btn" data-act="fcgo">Files dikhayein</button><button class="btn sec" data-act="fcrange" data-k="month">Is mahina</button><button class="btn sec" data-act="fcrange" data-k="fy">Is vitt varsh</button><button class="btn sec" data-act="fcrange" data-k="all">Sab (shuru se)</button></div></div>';
    if (f.loading && !d) return h + '<div class="note">Files ki list aa rahi hai...</div>';
    if (!d) return h;
    if (d.err) return h + '<div class="note warn">' + esc(d.err) + '</div>';
    var rows = fcRows(), nsel = Object.keys(f.sel).filter(function (k) { return f.sel[k]; }).length;
    h += '<div class="card"><h3>' + rows.length + ' file' + (d.capped ? ' (pehle 8000 dikh rahi hain - tarikh chhoti karein)' : '') + '</h3><div class="row"><button class="btn sm sec" data-act="fcall">Sab chuno (' + rows.length + ')</button><button class="btn sm sec" data-act="fcnone">Chuna hua hatayein</button><button class="btn sm" data-act="fczip" data-k="sel"' + (nsel ? '' : ' disabled') + '>Chuni hui (' + nsel + ') ZIP me</button><button class="btn sm" data-act="fczip" data-k="all"' + (rows.length ? '' : ' disabled') + '>Ye saari ' + rows.length + ' ZIP me</button><button class="btn sm sec" data-act="fcxls">List Excel me</button></div><div class="note" id="fcprog" role="status"></div>' +
      '<div class="scroll"><table><thead><tr><th></th><th>Tarikh</th><th>Kya</th><th>Kiska / kaun</th><th>Kaun si file</th><th></th></tr></thead><tbody>' + (rows.length ? rows.slice(0, f.lim).map(function (r) { return '<tr><td><input type="checkbox" data-fcsel="' + r.i + '"' + (f.sel[r.i] ? ' checked' : '') + '></td><td>' + esc(P.dd(r.date)) + '</td><td>' + esc(r.label) + '</td><td>' + esc(r.owner) + '</td><td>' + esc(r.what) + '</td><td><button class="btn sm sec" data-act="fcone" data-i="' + r.i + '">Download</button></td></tr>'; }).join('') : '<tr><td colspan="6" class="mu">Is chhanni me koi file nahi.</td></tr>') + '</tbody></table></div>' +
      (rows.length > f.lim ? '<div class="row"><button class="btn sm sec" data-act="fcmore">Aur dikhayein (' + (rows.length - f.lim) + ' baaki)</button></div>' : '') + '</div>';
    return h;
  }
  function fcName(r) {
    var base = [r.date, r.label, r.owner, r.what].join('_').replace(/[\\/:*?"<>|\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    return base;
  }
  var EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'application/pdf': 'pdf', 'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx', 'text/plain': 'txt', 'image/webp': 'webp' };
  async function fcFetch(r) {
    var o = await api('POST', '/api/' + r.src.r, r.src.p), bin, mime = r.mime || '', nm = '';
    if (o.photo) { var m = /^data:([^;]+);base64,(.*)$/.exec(o.photo); if (!m) throw new Error('Drive me file nahi mili'); mime = m[1]; bin = atob(m[2]); }
    else { var x = o.file || o; if (!x || !x.data) throw new Error('Drive me file nahi mili'); mime = x.mime || mime; nm = x.name || ''; bin = atob(x.data); }
    var u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    var ext = (/\.([A-Za-z0-9]{2,5})$/.exec(nm) || [])[1] || EXT[mime] || (u[0] === 0xff ? 'jpg' : u[0] === 0x89 ? 'png' : u[0] === 0x25 ? 'pdf' : 'bin');
    return { bytes: u, mime: mime || 'application/octet-stream', file: fcName(r) + '.' + ext.toLowerCase() };
  }
  var CRC = null;
  function crc32(u) { if (!CRC) { CRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } } var c2 = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c2 = CRC[(c2 ^ u[i]) & 255] ^ (c2 >>> 8); return (c2 ^ 0xFFFFFFFF) >>> 0; }
  function zipOf(files) {   // bina dabaye (store) ZIP: photo / pdf pehle se dabe hote hain
    var enc = new TextEncoder(), parts = [], cd = [], off = 0, used = {};
    files.forEach(function (f) {
      var nm = f.name, k = 1, dot = nm.lastIndexOf('.'), b0 = dot > 0 ? nm.slice(0, dot) : nm, e0 = dot > 0 ? nm.slice(dot) : ''; while (used[nm.toLowerCase()]) nm = b0 + ' (' + (++k) + ')' + e0; used[nm.toLowerCase()] = 1;
      var nb = enc.encode(nm), crc = crc32(f.bytes), sz = f.bytes.length, h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nb.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nb, f.bytes);
      var c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
      cd.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + sz;
    });
    var cdl = 0; cd.forEach(function (x) { cdl += x.length; });
    var e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdl, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cd, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
  }
  window.A2ZZipTest = function (files) { return zipOf(files); };
  KA.fcgo = function () { S.fc.data = null; fcLoad(); render(); };
  KA.fcrange = function (b) { var D = auDefault(), k = b.dataset.k; S.fc.from = k === 'month' ? D.t.slice(0, 7) + '-01' : k === 'fy' ? D.fy : ''; S.fc.to = k === 'all' ? '' : D.t; S.fc.data = null; fcLoad(); render(); };
  KA.fcall = function () { fcRows().forEach(function (r) { S.fc.sel[r.i] = true; }); render(); };
  KA.fcnone = function () { S.fc.sel = {}; render(); };
  KA.fcmore = function () { S.fc.lim += 300; render(); };
  KA.fcone = async function (b) {
    var r = S.fc.data.rows[+b.dataset.i]; b.disabled = true;
    try { var x = await fcFetch(r); P.download(x.bytes, x.file, x.mime); } catch (e) { P.toast((e.message || 'Nahi aayi') + ' - ' + r.what); }
    b.disabled = false;
  };
  KA.fczip = async function (b) {
    var f = S.fc, rows = b.dataset.k === 'sel' ? f.data.rows.filter(function (r, i) { return f.sel[i]; }) : fcRows();
    if (!rows.length) return; if (S.fc.busy) return; S.fc.busy = true; var prog = $('#fcprog'), bad = [], part = 1, files = [], done = 0, STEP = 80;
    var flush = function () { if (!files.length) return; var z = zipOf(files.concat(bad.length ? [{ name: 'NAHI_AAYI_files.txt', bytes: new TextEncoder().encode('Ye files Drive se nahi aa payi (hata di gayi ho sakti hain):\n' + bad.join('\n')) }] : [])); P.download(z, 'A2Z-files-bhag-' + part + '.zip', 'application/zip'); part++; files = []; };
    for (var i = 0; i < rows.length; i++) {
      if (prog) prog.textContent = 'Download ho raha hai: ' + (i + 1) + ' / ' + rows.length + ' (ZIP bhag ' + part + ')...';
      try { var x = await fcFetch(rows[i]); files.push({ name: x.file, bytes: x.bytes }); done++; } catch (e) { bad.push(fcName(rows[i]) + ' : ' + (e.message || 'nahi aayi')); }
      if (files.length >= STEP) flush();
    }
    flush(); S.fc.busy = false;
    if (prog) prog.textContent = done + ' file ZIP me gayi' + (bad.length ? ', ' + bad.length + ' nahi aa payi (ZIP me NAHI_AAYI_files.txt me naam likhe hain)' : ' - koi file chhuti nahi') + '.';
    if (!done && bad.length) { var z = zipOf([{ name: 'NAHI_AAYI_files.txt', bytes: new TextEncoder().encode(bad.join('\n')) }]); P.download(z, 'A2Z-files-nahi-aayi.zip', 'application/zip'); }
  };
  KA.fcxls = function () {
    var rows = [['Tarikh', 'Kya', 'Kiska / kaun', 'Kaun si file']]; fcRows().forEach(function (r) { rows.push([r.date, r.label, r.owner, r.what]); });
    xbook([{ name: 'Files ki list', rows: rows, title: 'A2Z files ki list', total: false }], 'A2Z-files-list');
  };
  /* ---------- Report / Excel files (mahine ke hisaab se) ek jagah ---------- */
  var XL = [['xall', 'Sab kuch ek Excel me (poora mahina)', 'money'], ['xhazriall', 'Sabki hazri', 'hazri'], ['xpaid', 'Kise kitna chukaya', 'pay'], ['xexp', 'Kharch', 'money'], ['xext', 'Overtime / Bonus', 'ext'], ['xgst', 'GST register', 'gst'], ['xowners', 'Owners ka hissa', 'owners'], ['xledger', 'Party ka kul hisaab', 'parties'], ['xparties', 'Party list', 'parties'], ['xstafflist', 'Staff list', 'staff'], ['xcands', 'Candidates list', 'cands'], ['xsup', 'Supplier (site-wise)', 'sup'], ['xmach', 'Machine / Gaadi', 'machine'], ['xvisit', 'Marketing Diary', 'visit'], ['xmadv', 'Partner Advance', 'madv'], ['xonline', 'Online payment', 'online'], ['xkhoj', 'Khoj list', 'khoj'], ['xenq', 'Enquiry', 'enq'], ['xforms', 'Agreement forms ki list', 'agr'], ['xefund', 'Emergency Fund', 'efund'], ['xrates', 'Rate list', 'parties'], ['xsec', 'Suraksha alerts', 'sec']];
  function xlView() {
    var tabs = myTabs().map(function (t) { return t[0]; }), own = XL.filter(function (x) { return tabs.indexOf(x[2]) >= 0 && KA[x[0]]; });
    if (!own.length) return '';
    return '<h2 id="reportfiles">Report / Excel files: ' + esc(P.monthName(S.month)) + '</h2><div class="note">Upar ki patti se mahina badlein (purana bhi), phir neeche se wo Excel download karein. Invoice, ID card, Muster / Wage registers aur agreement ke print / PDF apne tab (Invoices, ID dekhein, upar Registers, Agreement) me hain; Auditor tab me tarikh-wise len-den ki Excel hai.</div><div class="card"><div class="row">' + own.map(function (x) { return '<button class="btn sm sec" data-act="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></div>';
  }
  V.reg = function () {
    var ps = S.data.parties || [], pid = S.regParty || (ps[0] && ps[0].id) || '', R = window.A2ZReg;
    var h = '<h2>Registers (Muster Roll / Wage Register / Wage Slip)</h2><div class="note">Contract Labour ke niyam ke hisaab ke registers, hazri aur hisaab se apne-aap bante hain. Upar se mahina chunein, party chunein, phir Print/PDF ya Excel dabayein. Badi company ka audit hone par yehi maange jate hain.</div>';
    h += '<div class="card"><label>Party / Company<select data-reg="party">' + ps.map(function (p) { return '<option value="' + p.id + '"' + (p.id === pid ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label>';
    if (!pid) return h + '<p class="mu">Pehle party jodein.</p></div>';
    var b = R.build(S.data, pid, S.month);
    h += '<p class="sm mu">' + esc(P.monthName(S.month)) + ' ke liye ' + b.rows.length + ' candidate.</p><div class="row"><button class="btn" data-act="regdo" data-id="muster">Muster Roll (print/PDF)</button><button class="btn" data-act="regdo" data-id="wage">Wage Register (print/PDF)</button><button class="btn" data-act="regdo" data-id="slips">Sabki Wage Slip (print/PDF)</button><button class="btn sec" data-act="regdo" data-id="letter">Niyukti Patra / Appointment Letter (print/PDF)</button><button class="btn" data-act="regdo" data-id="stat">PF / ESIC statement</button></div><div class="row"><button class="btn sec" data-act="regxls" data-id="muster">Muster Roll Excel</button><button class="btn sec" data-act="regxls" data-id="wage">Wage Register Excel</button><button class="btn sec" data-act="regxls" data-id="stat">PF / ESIC Excel</button></div></div>';
    var miss = b.rows.filter(function (r) { return !r.c.uan; }).length;
    h += '<div class="card"><b>PF / ESIC jaankari:</b> ' + (b.rows.length - miss) + ' candidate ka UAN bhara hai, ' + miss + ' ka baaki hai. UAN / ESIC "Candidates" tab me har candidate ke form me bharein.</div>';
    return h + fcView() + xlView();
  };
  V.agr = function () {
    var fm = S.frmMf || '', all = (ensureOld('forms', fm), allOf('forms')).filter(function (f) { return !fm || String(f.createdAt).slice(0, 7) === fm; }), fl = S.formF || 'all', sh = all.filter(function (f) { return fl === 'all' || f.status === fl; }), A = window.A2ZAgr;
    var h = '<h2>Agreement / Forms</h2><div class="note">Neeche chaaron agreement ke blank namoone hain. Party aur staff ye form website par hi bharkar bhejte hain: wo yahin "Aaye hue forms" me aate hain, bhari hui scan file Google Drive ke "A2Z Agreements" folder me jati hai. <b>Manzoor</b> karne par email sirf us party ko jati hai (staff ko kabhi nahi).</div>' + (A ? A.html('admin') : '');
    h += '<h3>Aaye hue forms</h3><div class="row">' + [['all', 'Sab (' + all.length + ')']].concat(Object.keys(A.status).map(function (k) { return [k, A.status[k][0] + ' (' + all.filter(function (f) { return f.status === k; }).length + ')']; })).map(function (x) { return '<button class="btn sm ' + (fl === x[0] ? '' : 'sec') + '" data-act="formf" data-f="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '<button class="btn sm sec" data-act="xforms">Excel</button></div>';
    h += '<div class="row"><label>Purane forms dekhne ka mahina<input type="month" data-frmm value="' + esc(fm) + '"></label>' + (fm ? '<button class="btn sm sec" data-act="frmall">Taaza forms (chalu + pichhle 15 mahine)</button>' : '<span class="sm mu">Abhi chalu aur pichhle 15 mahine ke forms dikh rahe hain; usse purane ke liye mahina chunein.</span>') + '</div>';
    if (!sh.length) return h + '<div class="card mu">' + (fm ? 'Is mahine koi form nahi aaya.' : 'Abhi koi form nahi aaya.') + '</div>';
    h += '<div class="card scroll"><table><thead><tr><th>Tarikh</th><th>Form</th><th>Naam</th><th>Kisne bheja</th><th>File</th><th>Halat</th><th></th></tr></thead><tbody>' + sh.map(function (f) {
      var open = S.formOpen === f.id;
      return '<tr><td>' + P.dd(String(f.createdAt).slice(0, 10)) + '</td><td>' + esc(A.title(f.ftype)) + '</td><td class="b">' + esc(f.name) + '</td><td>' + esc(formWho(f)) + '</td><td>' + ((f.files || []).length || '-') + '</td><td>' + A.statusPill(f.status) + '</td><td><button class="btn sm sec" data-act="formopen" data-id="' + esc(f.id) + '">' + (open ? 'Band' : 'Kholein') + '</button></td></tr>' +
        (open ? '<tr><td colspan="7"><div class="card">' + A.detail(f) + '<p class="sm mu">' + esc(f.phone ? 'Mobile: ' + f.phone : '') + (f.email ? ' · Email: ' + f.email : '') + (f.mailedAt ? ' · Manzoori ki email party ko ja chuki hai' : '') + '</p>' +
          ((f.files || []).length ? '<div class="row">' + f.files.map(function (x, i) { return '<button class="btn sm sec" data-act="formfile" data-id="' + esc(f.id) + '" data-i="' + i + '">⬇ ' + esc(x.name) + ' (' + Math.round(x.size / 1024) + ' KB)</button>'; }).join('') + '</div>' : '') +
          '<label>Note / sandesh (party ko manzoori email me jayega)<input data-fnote="' + esc(f.id) + '" maxlength="300" value="' + esc(f.note || '') + '"></label>' +
          '<div class="row"><button class="btn sm" data-act="formset" data-id="' + esc(f.id) + '" data-st="approved">✓ Manzoor' + (f.src === 'pub' && f.email ? ' (party ko email jayegi)' : '') + '</button><button class="btn sm sec" data-act="formset" data-id="' + esc(f.id) + '" data-st="seen">Dekha gaya</button><button class="btn sm sec" data-act="formset" data-id="' + esc(f.id) + '" data-st="rejected">Mana karein</button><button class="btn sm sec" data-act="formprint" data-id="' + esc(f.id) + '">Print / PDF</button><button class="btn sm bad" data-act="formdel" data-id="' + esc(f.id) + '">Hatayein</button></div></div></td></tr>' : '');
    }).join('') + '</tbody></table></div>';
    return h;
  };
  V.scan = function () { return '<div id="scHost"></div>'; };
  function pShifts(pid) { var p = pid ? party(pid) : null; return p && p.shifts && p.shifts.length > 1 ? p.shifts : []; }
  function shiftSel(pid, val) { var l = pShifts(pid); if (!l.length) return ''; return sel('shift', 'Shift (Day / Night)', [['', '— tay nahi —']].concat(l.map(function (x) { return [x.name, x.name + ' (' + x.from + '-' + x.to + ')']; })), val || ''); }
  V.shift = function () {
    var d = S.data, ps = d.parties.filter(function (p) { return p.active !== false; }), multi = ps.filter(function (p) { return (p.shifts || []).length > 1; }), h = '<div class="row between"><h2>Shift (Day / Night) - candidates ko shift me baantna</h2><div class="row"><button class="btn sec" data-act="shxl">Shift ki Excel (roster + hazri)</button></div></div>';
    h += '<div class="note">Jin parties me din aur raat (ya 3 shift) me kaam hota hai unme pehle <b>Parties -> Edit -> Shift</b> bharein. Phir yahan candidate ko shift de sakte hain: ya <b>"Barabar baant dein"</b> dabayein (sab candidate barabar-barabar shift me bant jayenge) ya har candidate ke saamne se khud chunein. Shift badalne se purani hazri / IN-OUT nahi badalti.</div>';
    if (!multi.length) return h + '<div class="note warn">Abhi kisi party me 2 ya zyada shift nahi bharin. Parties tab -> party ka Edit -> "Shift" me jaakar bharein.</div>';
    if (!S.shp || !multi.some(function (p) { return p.id === S.shp; })) S.shp = multi[0].id;
    var p = party(S.shp), cs = d.candidates.filter(function (c) { return c.partyId === p.id && c.approval === 'approved' && c.status !== 'left'; }).sort(function (a, b) { return String(a.serial || '').localeCompare(String(b.serial || ''), undefined, { numeric: true }); });
    var names = p.shifts.map(function (x) { return x.name; }), cnt = {}, un = 0, sd = S.shd || (S.shd = S.data.today), H = window.A2ZHours; names.forEach(function (n) { cnt[n] = 0; });
    var effOf = function (c) { var e = H.shiftOn(p, c, sd); return e ? e.name : ''; }, defOf = function (c) { var e = H.shiftOn(p, { shift: c.shift }, sd); return e ? e.name : ''; };
    cs.forEach(function (c) { var e = effOf(c); if (e && cnt[e] != null) cnt[e]++; else un++; });
    h += '<div class="row"><label>Party<select data-shp="1">' + multi.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === p.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label></div>';
    h += '<div class="row"><label>Tarikh (is din kaun kis shift me)<input type="date" data-shd="1" value="' + esc(sd) + '"></label></div>' + (+p.shiftRot ? '<div class="note">Is party me shift <b>' + (+p.shiftRot === 1 ? 'har hafte' : 'har 2 hafte me') + '</b> badalti hai (Somvar se). "Ghumti" shift wale candidate apni shift se aage wali shift me jate hain. Neeche "Pakki shift" candidate ki shuruaati shift hai, "Us din ki shift" me asli shift dikhti hai. Kisi ek din ke liye badalni ho to wahin se chunein.</div>' : '') + '<div class="cards">' + p.shifts.map(function (x) { return kpi(x.name + ' (' + x.from + ' - ' + x.to + ')', cnt[x.name] + ' candidate'); }).join('') + kpi('Shift tay nahi', un) + kpi('Kul', cs.length) + '</div>';
    if (un) h += '<div class="note warn"><b>' + un + '</b> candidate ki shift tay nahi hai. Auto hazri / IN-OUT inko nahi lagegi. "Barabar baant dein" dabayein.</div>';
    h += '<div class="row"><button class="btn" data-act="shsplit" data-m="unassigned">Barabar baant dein (sirf jinki shift tay nahi)</button><button class="btn sec" data-act="shsplit" data-m="all">Sabko dobara baantein</button></div>';
    h += '<div class="card scroll"><table><thead><tr><th>ID</th><th>Naam</th><th>Trade</th><th>Pakki shift</th><th>Us din (' + esc(sd) + ') ki shift</th></tr></thead><tbody>' + (cs.length ? cs.map(function (c) {
      return '<tr><td class="b">' + esc(c.serial || '') + '</td><td>' + esc(c.name) + '</td><td>' + esc(c.trade || '') + '</td><td><select data-shc="' + esc(c.id) + '"><option value="">— tay nahi —</option>' + names.map(function (n) { return '<option value="' + esc(n) + '"' + (c.shift === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></td><td><select data-shday="' + esc(c.id) + '"><option value="">Aam: ' + esc(defOf(c) || 'tay nahi') + '</option>' + names.map(function (n) { return '<option value="' + esc(n) + '"' + (c.shiftDays && c.shiftDays[sd] === n ? ' selected' : '') + '>' + esc(n) + (c.shiftDays && c.shiftDays[sd] === n ? ' (us din ke liye badli)' : '') + '</option>'; }).join('') + '</select></td></tr>';
    }).join('') : '<tr><td colspan="5" class="mu">Is party me abhi koi approved candidate nahi.</td></tr>') + '</tbody></table></div>';
    return h;
  };
  async function shiftXl() {
    var r = await api('POST', '/api/admin/shift-report', { month: S.month }), ro = [['Party', 'Pakki shift', 'Samay', 'ID', 'Naam', 'Trade', 'Halat', 'Din', 'Ghante', 'Overtime (ghante)', 'Late din', 'Aaj ki shift', 'Shift-wise din (IN/OUT ke hisaab se)']], at = [['Party', 'Shift', 'ID', 'Naam']], i, ds = dim(S.month);
    for (i = 1; i <= ds; i++) at[0].push(String(i)); at[0].push('Kul din');
    r.parties.forEach(function (p) {
      var tm = {}; p.shifts.forEach(function (x) { tm[x.name] = x.from + '-' + x.to; });
      p.rows.forEach(function (x) {
        ro.push([p.name, x.shift || '', tm[x.shift] || '', x.serial, x.name, x.trade || '', x.status === 'left' ? 'Chhod diya' : 'Chal raha', x.days, x.hours, x.ot, x.lateDays, x.shiftNow || '', Object.keys(x.byShift || {}).map(function (k) { return k + ': ' + x.byShift[k]; }).join(', ')]);
        var row = [p.name, x.shift || '', x.serial, x.name]; for (var k = 0; k < ds; k++) { var ch = (x.marks || '')[k]; row.push(ch === '1' ? 'P' : ch === 'h' ? 'H' : ''); } row.push(x.days); at.push(row);
      });
    });
    xbook([{ name: 'Shift roster', rows: ro, widths: [22, 12, 14, 10, 24, 14, 12, 8, 10, 14, 10, 12, 30], total: false }, { name: 'Shift hazri', rows: at, total: false }], 'A2Z-Shift');
  }
  V.naksha = function () { return '<div id="nkHost"></div>'; };
  V.help = function () { return '<h2>Madad (Help) - A2Z Sahayak</h2><div class="note">Website me jo bhi kaam hote hain (form kahan milega, hazri kaise bharein, paisa kaise chukayein...) uska step-by-step tareeka poochhein. Gupt cheezein (password, OTP, SETUP_CODE) ye kabhi nahi batata.</div><div id="helpBox"></div>'; };
  V.money = function () {
    var d = S.data, r = d.report, m = money(), h = '<div class="row between"><h2>Hisaab: kitna aaya, kitna jana hai (' + P.monthName(S.month) + ')</h2><div class="row"><button class="btn sec" data-act="xall">Sab kuch Excel me</button><button class="btn" data-act="panel" data-k="advance">+ Advance</button> <button class="btn sec" data-act="panel" data-k="bulkadv">Kai candidate ko ek saath advance</button></div></div>';
    h += '<div class="cards">' + kpi('Companies se aana (kul)', inr(m.recv)) + kpi('Aa chuka', inr(m.got)) + kpi('Abhi aana baaki', inr(r.byParty.reduce(function (a, p) { return a + p.due; }, 0))) + kpi('Advance de chuke', inr(m.advS + m.advC)) + kpi('Kharch likha (office + anya)', inr(m.kharch)) + kpi('Chukaya (kul)', inr(S.data.payments.reduce(function (a, p) { return a + p.amount; }, 0))) + kpi('Chukana baaki', inr(payRows().reduce(function (a, x) { return a + Math.max(0, x.left); }, 0))) + '</div>';
    h += '<h3>Jo paisa aayega wo kahan jayega</h3><div class="card scroll"><table><tbody>' + m.out.map(function (x, i) { return '<tr><td>' + (i + 1) + '. ' + esc(x[0]) + '</td><td class="n">' + inr(x[1]) + '</td></tr>'; }).join('') + '<tr class="tot"><td>Kul jana</td><td class="n">' + inr(m.total) + '</td></tr><tr><td>Kul aana (bill + company ka commission)</td><td class="n">' + inr(m.recv) + '</td></tr></tbody></table></div>' +
      (m.match ? '<div class="note">Aana = jana. Hisaab barabar hai.</div>' : '<div class="note warn">Aane aur jane me ' + inr(Math.abs(m.total - m.recv)) + ' ka farak hai. Kharch / fixed payment dobara dekhein.</div>');
    h += '<h3>Party-wise paisa aur commission</h3><div class="card scroll"><table><thead><tr><th>Party</th><th class="n">Candidates</th><th class="n">Din</th><th class="n">Company bill</th><th class="n">Company commission</th><th class="n">Candidates ka wage</th><th class="n">Margin</th><th class="n">Pool</th><th class="n">Staff commission</th><th class="n">Firm ka hissa</th><th class="n">Aana</th><th class="n">Aaya</th><th class="n">Baaki</th></tr></thead><tbody>';
    var T = { hc: 0, days: 0, bill: 0, bonus: 0, pay: 0, margin: 0, pool: 0, sc: 0, fs: 0, rc: 0, got: 0, due: 0 };
    r.byParty.forEach(function (p) {
      var sc = r.lines.filter(function (l) { return l.partyId === p.id; }).reduce(function (a, l) { return a + l.commission; }, 0), fs = p.pool - sc;
      T.hc += p.headcount; T.days += p.days; T.bill += p.bill; T.bonus += p.bonus; T.pay += p.pay; T.margin += p.margin; T.pool += p.pool; T.sc += sc; T.fs += fs; T.rc += p.receivable; T.got += p.received; T.due += p.due;
      h += '<tr><td><b>' + esc(p.name) + '</b></td><td class="n">' + p.headcount + '</td><td class="n">' + nf(p.days) + '</td><td class="n">' + inr(p.bill) + '</td><td class="n">' + inr(p.bonus) + '</td><td class="n">' + inr(p.pay) + '</td><td class="n">' + inr(p.margin) + '</td><td class="n">' + inr(p.pool) + '</td><td class="n">' + inr(sc) + '</td><td class="n">' + inr(fs) + '</td><td class="n">' + inr(p.receivable) + '</td><td class="n">' + inr(p.received) + '</td><td class="n">' + inr(p.due) + '</td></tr>';
    });
    h += '<tr class="tot"><td>Kul</td><td class="n">' + T.hc + '</td><td class="n">' + nf(T.days) + '</td><td class="n">' + inr(T.bill) + '</td><td class="n">' + inr(T.bonus) + '</td><td class="n">' + inr(T.pay) + '</td><td class="n">' + inr(T.margin) + '</td><td class="n">' + inr(T.pool) + '</td><td class="n">' + inr(T.sc) + '</td><td class="n">' + inr(T.fs) + '</td><td class="n">' + inr(T.rc) + '</td><td class="n">' + inr(T.got) + '</td><td class="n">' + inr(T.due) + '</td></tr></tbody></table></div>';
    h += '<h3>Staff-wise (party ke hisaab se)</h3><div class="card scroll"><table><thead><tr><th>Staff</th><th>Party</th><th class="n">Candidates</th><th class="n">Din</th><th class="n">Candidates ka wage</th><th class="n">Commission</th><th class="n">GST</th><th class="n">Net</th><th class="n">Advance</th><th class="n">Baaki dena</th></tr></thead><tbody>';
    r.byStaff.forEach(function (s) {
      var sa = d.advances.filter(function (a) { return a.kind === 'staff' && a.refId === s.id; }).reduce(function (a, x) { return a + x.amount; }, 0), parts = {};
      r.lines.filter(function (l) { return l.staffId === s.id; }).forEach(function (l) { var q = parts[l.partyId] || (parts[l.partyId] = { name: l.partyName, c: 0, days: 0, pay: 0, comm: 0, gst: 0, net: 0 }); q.c++; q.days += l.days; q.pay += l.pay; q.comm += l.commission; q.gst += l.gst; q.net += l.net; });
      h += '<tr class="tot"><td><b>' + esc(s.name) + '</b> <span class="xs mu">' + esc(staff(s.id) ? staff(s.id).serial : '') + '</span></td><td>Kul</td><td class="n">' + s.candidates + '</td><td class="n">' + nf(s.days) + '</td><td class="n">' + inr(s.pay) + '</td><td class="n">' + inr(s.commission) + '</td><td class="n">' + inr(s.gst) + '</td><td class="n">' + inr(s.net + s.fixed) + '</td><td class="n">' + inr(sa) + '</td><td class="n">' + inr(Math.round((s.net + s.fixed - sa) * 100) / 100) + '</td></tr>';
      Object.keys(parts).forEach(function (k) { var q = parts[k]; h += '<tr><td></td><td>' + esc(q.name) + '</td><td class="n">' + q.c + '</td><td class="n">' + nf(q.days) + '</td><td class="n">' + inr(q.pay) + '</td><td class="n">' + inr(q.comm) + '</td><td class="n">' + inr(q.gst) + '</td><td class="n">' + inr(q.net) + '</td><td></td><td></td></tr>'; });
    });
    h += '</tbody></table></div>';
    var pr = payRows();
    h += '<div class="row between"><h3>Kise kitna chukaya gaya (' + P.monthName(S.month) + ')</h3><button class="btn sec" data-act="xpaid">Excel</button></div><div class="note">Advance pehle hi ghat chuka hai. Yahan wo rakam hai jo asli me di gayi (cash / UPI / bank). Rakam dene par "Chukaya" dabayein.</div><div class="card scroll"><table><thead><tr><th>Kisko</th><th class="n">Dena tha (advance ke baad)</th><th class="n">Chukaya</th><th class="n">Baaki</th><th></th></tr></thead><tbody>' +
      (pr.map(function (x) { return '<tr><td><b>' + esc(x.name) + '</b><div class="xs mu">' + esc(x.sub) + '</div></td><td class="n">' + inr(x.due) + '</td><td class="n">' + inr(x.paid) + '</td><td class="n">' + (x.left > 0.004 ? '<b>' + inr(x.left) + '</b>' : x.left < -0.004 ? '<span class="bad">' + inr(x.left) + ' (zyada)</span>' : '<span class="pill good">Poora chukaya</span>') + '</td><td>' + (x.left > 0.004 ? '<button class="btn sm" data-act="panel" data-k="pay" data-id="' + esc(x.key) + '">Chukaya</button>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="5" class="mu">Is mahine abhi kisi ko kuch dena nahi bana. Hazri approve karein.</td></tr>') + '</tbody></table></div>' +
      '<h3>Chukaye gaye payments (' + P.monthName(S.month) + ')</h3><div class="card scroll"><table><thead><tr><th>Tarikh</th><th>Kisko</th><th>Tareeka</th><th>Note</th><th class="n">Rakam</th><th></th></tr></thead><tbody>' +
      (S.data.payments.map(function (p) { return '<tr><td>' + P.dd(p.date) + '</td><td>' + esc(payName(p)) + '</td><td>' + esc(MODE[p.mode] || p.mode) + '</td><td>' + esc(p.note) + '</td><td class="n">' + inr(p.amount) + '</td><td><button class="link danger" data-act="del" data-col="payments" data-id="' + p.id + '">Hatayein</button></td></tr>'; }).join('') || '<tr><td colspan="6" class="mu">Is mahine koi payment record nahi.</td></tr>') + '</tbody></table></div>';
    h += '<h3>Advance (' + P.monthName(S.month) + ')</h3><div class="card scroll"><table><thead><tr><th>Tarikh</th><th>Kisko</th><th>Note</th><th class="n">Rakam</th><th></th></tr></thead><tbody>' +
      (d.advances.map(function (a) { var who = a.kind === 'staff' ? staff(a.refId) : d.candidates.filter(function (c) { return c.id === a.refId; })[0]; return '<tr><td>' + P.dd(a.date) + '</td><td>' + (a.kind === 'staff' ? 'Staff: ' : 'Candidate: ') + esc(who ? who.name : '?') + '</td><td>' + esc(a.note) + '</td><td class="n">' + inr(a.amount) + '</td><td><button class="link danger" data-act="del" data-col="advances" data-id="' + a.id + '">Hatayein</button></td></tr>'; }).join('') || '<tr><td colspan="5" class="mu">Is mahine koi advance nahi.</td></tr>') + '</tbody></table></div>';
    return h;
  };

  /* payout.js se poora hisaab turant: save se pehle ki bhari hazri bhi judti hai */
  function liveReport(dr) {
    var d = S.data, att = {}, m = d.month;
    d.candidates.forEach(function (c) { var a = d.attendance[c.id]; if (a && !a.pending) { att[c.id] = {}; att[c.id][m] = { days: a.days }; } });
    Object.keys(dr.dirty).forEach(function (cid) { att[cid] = {}; att[cid][m] = { days: hzDays(dr.marks[cid], dim(m)) }; });
    return A2ZPayout.compute({ month: m, settings: d.settings, parties: d.parties, staff: d.staff, candidates: d.candidates.filter(function (c) { return c.approval === 'approved'; }), attendance: att, workValue: d.workValue, expenses: d.expenses, partners: d.partners, receipts: d.receipts, asOf: d.today });
  }
  V.hazri = function () {
    var d = S.data, pid = hzActiveParty(), n = dim(S.month);
    var h = '<div class="row between"><h2>Hazri (Daily) – ' + P.monthName(S.month) + '</h2><div class="row"><button class="btn sec" data-act="xhazri">Excel (is party ki)</button><button class="btn sec" data-act="xhazriall">Excel (sab party)</button></div></div>';
    if (!pid) return h + '<p class="mu">Pehle "Party / Company" me party jodein, phir candidates.</p>';
    var dr = hzDraft(pid), cs = hzCands(pid), byId = {}, pendingKey = {}, live = liveReport(dr); live.lines.forEach(function (l) { byId[l.id] = l; }); d.approvals.att.forEach(function (a) { if (a.month === S.month) pendingKey[a.candId] = true; });
    var dirtyN = Object.keys(dr.dirty).length, today = S.month === d.today.slice(0, 7) ? +d.today.slice(8) : 0;
    h += '<div class="note">Din ke upar number dabane se us din <b>sab</b> candidate hazir ho jate hain (dobara dabane par hat jate hain). Ek candidate ke box par dabayein: <b>P</b> = poora din, <b>½</b> = aadha din, <b>·</b> = gair-hazir. Candidate ka rate jo party ke rate card / candidate me tay hai, usi se din × rate = wage apne aap banta hai. Bhar kar <b>Save</b> dabayein.</div>';
    h += '<div class="grid">' + sel('hzp', 'Party', partyOpts(), pid) + '</div>';
    if (!cs.length) return h + '<p class="mu">Is party me abhi koi candidate nahi. "Candidates" tab me jodein.</p>';
    var head = '<th>Serial</th><th>Naam</th><th>Trade</th>', i, foot = '<td colspan="3"><b>Roz kitne hazir</b></td>', grand = 0;
    for (i = 1; i <= n; i++) head += '<th class="hzh' + (i === today ? ' td' : '') + '"><button class="hzd" data-act="hzday" data-d="' + i + '" title="Is din sab ko hazir/hatayein">' + i + '</button></th>';
    head += '<th class="n">Din</th><th class="n">Wage</th><th class="n">Company bill</th>';
    for (i = 0; i < n; i++) { var cnt = 0; cs.forEach(function (c) { var m = dr.marks[c.id][i]; cnt += m === '1' ? 1 : m === 'h' ? 0.5 : 0; }); grand += cnt; foot += '<td class="hzc' + (i + 1 === today ? ' td' : '') + '">' + (cnt ? nf(cnt) : '') + '</td>'; }
    var totWage = 0, totBill = 0;
    var body = cs.map(function (c) {
      var mk = dr.marks[c.id], l = byId[c.id] || {}, dd = hzDays(mk, n), cells = '';
      totWage += l.pay || 0; totBill += l.bill || 0;
      for (var k = 0; k < n; k++) { var v = mk[k]; cells += '<td class="hzt' + (k + 1 === today ? ' td' : '') + '"><button class="hz hz' + (v === '1' ? 'p' : v === 'h' ? 'h' : 'a') + '" data-act="hzcell" data-id="' + c.id + '" data-d="' + (k + 1) + '" aria-label="' + esc(c.name) + ' din ' + (k + 1) + '">' + (v === '1' ? 'P' : v === 'h' ? '½' : '·') + '</button></td>'; }
      return '<tr><td class="xs">' + esc(c.serial) + '</td><td class="hzn">' + esc(c.name) + (pendingKey[c.id] ? ' <span class="pill warn" title="Staff ne badlav bheja hai">staff ka badlav approval me</span>' : '') + (c.status === 'left' ? ' <span class="pill">chhoda</span>' : '') + '</td><td class="sm">' + esc(c.trade) + '</td>' + cells + '<td class="n"><b>' + nf(dd) + '</b></td><td class="n">' + inr(l.pay || 0) + '</td><td class="n">' + inr(l.bill || 0) + '</td></tr>';
    }).join('');
    h += '<div class="card"><div class="scroll" id="hzs"><table class="hzT"><thead><tr>' + head + '</tr></thead><tbody>' + body + '<tr class="tot">' + foot + '<td class="n">' + nf(grand) + '</td><td class="n">' + inr(totWage) + '</td><td class="n">' + inr(totBill) + '</td></tr></tbody></table></div></div>';
    h += '<h3>Hisaab ki poori kadi (abhi ki hazri se, live)</h3>' + payOrder(live) + (dirtyN ? '<div class="note">Ye andaza hai: save se pehle ke badlav bhi isme joda gaya hai.</div>' : '');
    h += '<div class="row">' + (dirtyN ? '<span class="pill warn">' + dirtyN + ' candidate ki hazri save nahi hui</span>' : '<span class="pill good">Sab save hai</span>') + '<button class="btn" data-act="hzsave"' + (dirtyN ? '' : ' disabled') + '>Hazri save karein</button><button class="btn sec" data-act="autofill">Auto party-samay: purane din ke khali IN/OUT bharein</button></div>';
    h += tmSection(pid);
    h += '<p class="sm mu">Is mahine ki hazri yahin se bharein. Yahan bharne ke baad candidate ke din apne aap jud jate hain aur Payouts → Owners ka hissa tak sab hisaab badal jata hai.</p>';
    return h;
  };

  /* IN / OUT samay (party ke duty time ke hisaab se late / overtime) */
  function tmDutyC(pid, candId, date) {
    var p = party(pid), c = S.data.candidates.filter(function (x) { return x.id === candId; })[0];
    if (p && (p.shifts || []).length > 1) { var sh = window.A2ZHours.shiftOn(p, c, date || (S.tm && S.tm.date)); return sh ? { from: sh.from, to: sh.to, shift: sh.name } : null; }
    return tmDutyOf(pid);
  }
  function tmDutyOf(pid) { var p = party(pid); return p && p.dutyFrom && p.dutyTo ? { from: p.dutyFrom, to: p.dutyTo } : null; }
  function tmDraft(pid, cs) {
    var d = S.data, m = S.month, lo = m + '-01', hi = m === d.today.slice(0, 7) ? d.today : m + '-' + String(dim(m)).padStart(2, '0');
    if (m > d.today.slice(0, 7)) hi = lo;
    var date = S.tmDate && S.tmDate >= lo && S.tmDate <= hi ? S.tmDate : (m === d.today.slice(0, 7) ? d.today : lo), key = pid + '|' + date;
    if (S.tm && S.tm.key === key) { S.tm.min = lo; S.tm.max = hi; return S.tm; }
    var vals = {}, ok = {}; cs.forEach(function (c) { ok[c.id] = 1; });
    (d.times || []).forEach(function (sm) { if (!ok[sm.candId]) return; sm.days.forEach(function (x) { if (x.date === date) vals[sm.candId] = [x.inT || '', x.outT || '']; }); });
    S.tm = { key: key, pid: pid, date: date, vals: vals, dirty: {}, min: lo, max: hi }; return S.tm;
  }
  function tmSection(pid) {
    var cs = hzCands(pid).filter(function (c) { return c.status !== 'left'; }), T = tmDraft(pid, cs), sums = {};
    (S.data.times || []).forEach(function (sm) { sums[sm.candId] = sm; });
    return window.A2ZHours.section({ cands: cs, duty: tmDutyOf(pid), dutyOf: function (c) { return tmDutyC(pid, c.id, T.date); }, shiftNames: function () { var p = party(pid); return p && (p.shifts || []).length > 1 ? p.shifts.map(function (x) { return x.name; }) : null; }, date: T.date, vals: T.vals, dirty: T.dirty, min: T.min, max: T.max, sums: sums, admin: true, monthName: P.monthName(S.month) });
  }

  /* Payment ka kram: 1 candidates, 2 staff / supplier, 3 teeno owner */
  function payOrder(rep) {
    var r = rep || S.data.report, f = r.firm, st = r.byStaff;
    var net = st.reduce(function (a, x) { return a + x.net; }, 0), fixed = st.reduce(function (a, x) { return a + x.fixed; }, 0);
    var h = '<div class="cards">';
    h += '<div class="card"><span class="lbl">Pehle: Candidates ko wage</span><span class="kpi">' + inr(f.pay) + '</span><div class="sm mu">' + r.byParty.map(function (p) { return esc(p.name) + ' ' + inr(p.pay); }).join(' · ') + '</div></div>';
    h += '<div class="card"><span class="lbl">Phir: Staff / Supplier ko (GST ke baad)</span><span class="kpi">' + inr(net + fixed) + '</span><div class="sm mu">' + (st.map(function (x) { return esc(x.name) + ' ' + inr(x.net + x.fixed); }).join(' · ') || 'Koi nahi') + '</div></div>';
    h += '<div class="card"><span class="lbl">Aakhir: Teeno owners me barabar</span><span class="kpi">' + inr(f.ownersNet) + '</span><div class="sm mu">(Net profit ' + inr(f.distributable) + ' − Emergency fund ' + inr(f.emergency) + ')</div><div class="sm mu">' + r.owners.map(function (o) { return esc(o.name) + ' ' + inr(o.amount); }).join(' · ') + '</div></div>';
    return h + '</div>';
  }

  V.pay = function () {
    var r = S.data.report, f = r.firm, st = r.byStaff, S0 = r.settings;
    var tot = function (k) { return inr(st.reduce(function (a, x) { return a + x[k]; }, 0)); };
    var h = '<div class="row between"><h2>Payouts (' + P.monthName(S.month) + ')</h2><div class="row"><button class="btn sec" data-act="xall">Sab kuch Excel me</button></div></div>';
    h += payOrder();
    h += '<div class="card"><h3>Staff / Manpower supplier / Supervisor</h3><div class="scroll"><table><thead><tr><th>Naam</th><th>Prakar</th><th>Commission ka tareeka</th><th class="n">Candidates</th><th class="n">Din</th><th class="n">Candidates ka wage</th><th class="n">Commission</th><th class="n">GST kata</th><th class="n">Net milega</th><th class="n">Fixed</th></tr></thead><tbody>' +
      st.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td>' + esc(TYPE[x.type] || x.type) + '</td><td>' + esc(cmLabel(x)) + '</td><td class="n">' + x.candidates + '</td><td class="n">' + nf(x.days) + '</td><td class="n">' + inr(x.pay) + '</td><td class="n">' + inr(x.commission) + '</td><td class="n">' + inr(x.gst) + '</td><td class="n b">' + inr(x.net) + '</td><td class="n">' + inr(x.fixed) + '</td></tr>'; }).join('') +
      '<tr class="tot"><td colspan="5">Kul</td><td class="n">' + tot('pay') + '</td><td class="n">' + tot('commission') + '</td><td class="n">' + tot('gst') + '</td><td class="n">' + tot('net') + '</td><td class="n">' + tot('fixed') + '</td></tr></tbody></table></div></div>';
    h += '<div class="card"><h3>Company-wise</h3><div class="scroll"><table><thead><tr><th>Party</th><th class="n">Candidates</th><th class="n">Din</th><th class="n">Bill</th><th class="n">Wage</th><th class="n">Margin</th><th class="n">Company ' + S0.billPct + '%</th><th class="n">Pool</th><th class="n">Milna chahiye</th><th class="n">Baaki</th></tr></thead><tbody>' +
      r.byParty.map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td class="n">' + p.headcount + '</td><td class="n">' + nf(p.days) + '</td><td class="n">' + inr(p.bill) + '</td><td class="n">' + inr(p.pay) + '</td><td class="n">' + inr(p.margin) + '</td><td class="n">' + inr(p.bonus) + '</td><td class="n">' + inr(p.pool) + '</td><td class="n">' + inr(p.receivable) + '</td><td class="n">' + inr(p.due) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    h += '<div class="note">Hisaab: Pool = (company bill − candidate wage) + company ka commission. Staff ka commission teen tareeke se bante hain: (1) pool ka % , (2) trade-wise fixed rate × candidate × din, (3) koi hissa nahi (admin tay karta hai). Direct bheje candidates ka bhi koi hissa nahi banta. Usme se GST ' + S0.gstPct + '% kata jata hai, baaki "Net" staff ko milta hai. Poore hisaab ke liye "Owners ka hissa" dekhein.</div>';
    return h;
  };

  V.owners = function () {
    var d = S.data, r = d.report, f = r.firm;
    function row(l, v, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + l + '</td><td class="n">' + v + '</td></tr>'; }
    var h = '<div class="row between"><h2>Owners ka hissa (' + P.monthName(S.month) + ')</h2><button class="btn sec" data-act="xowners">Excel</button></div><div class="cards">' +
      r.owners.map(function (o) { return '<div class="card"><span class="lbl">' + esc(o.role) + '</span><h3>' + esc(o.name) + '</h3><span class="kpi ' + (o.amount < 0 ? 'bad' : '') + '">' + inr(o.amount) + '</span><span class="sm mu">Hissa ' + nf(o.share) + ' · ' + esc(o.phone) + '</span>' + (madvAdjFor(o.id) ? '<span class="sm bad">− Marketing advance katouti ' + inr(madvAdjFor(o.id)) + ' → Net dene yogya <b>' + inr(Math.round((o.amount - madvAdjFor(o.id)) * 100) / 100) + '</b></span>' : '') + '</div>'; }).join('') + '</div>';
    h += '<div class="card"><h3>Hisaab, ek ek line</h3><div class="scroll"><table><tbody>' +
      row('Company ka kul bill', inr(f.bill)) + row('− Candidates ko wage', inr(f.pay)) + row('= Margin', inr(f.margin), 'tot') + row('+ Company ka commission (' + r.settings.billPct + '% of bill)', inr(f.bonus)) + row('= Pool', inr(f.pool), 'tot') +
      row('− Staff / supplier ka commission', inr(f.staffCommission)) + row('= Firm ka hissa', inr(f.firmShare), 'tot') + row('− GST firm ke hisse par (' + r.settings.gstFirmPct + '%)', inr(f.gstOnFirm)) +
      row('− Site supervisor ki fixed payment', inr(f.fixedPay)) + row('− Office staff ki salary', inr(f.officeSalaries)) + row('− Anya kharch', inr(f.otherExpenses)) + ((f.machineCharges || 0) ? row('− Party ki machine / gaadi ka charge', inr(f.machineCharges)) : '') +
      row('= Net profit (owners ka)', inr(f.distributable), 'tot') + row('− Emergency fund (' + f.emergencyPct + '% of net profit)', inr(f.emergency)) + row('= Teeno me baantne ke liye bacha', inr(f.ownersNet), 'tot') + '</tbody></table></div>' +
      '<p class="sm mu">Staff ke commission par kata GST (' + inr(f.gstOnStaff) + ') + firm ke hisse par GST (' + inr(f.gstOnFirm) + ') = kul GST ' + inr(f.gstTotal) + ' (pool ka ' + r.settings.gstPct + '%). Sarkar ko jama karne se pehle CA se jaanch lein.</p></div>';
    h += '<div class="card"><h3>Hissa (barabar = sabke liye 1)</h3><form data-form="partners" class="grid">' + d.partners.map(function (p, i) { return '<input type="hidden" name="id' + i + '" value="' + esc(p.id) + '">' + fld('name' + i, 'Naam', p.name) + fld('role' + i, 'Pad', p.role) + fld('phone' + i, 'Mobile', p.phone, { type: 'tel' }) + fld('share' + i, 'Hissa', p.share, { type: 'number', step: 'any', min: 0 }); }).join('') + '<button class="btn" type="submit">Save</button></form></div>';
    h += '<div class="card"><div class="row between"><h3>Is mahine ke kharch</h3><div class="row"><button class="btn sm sec" data-act="xexp">Excel</button><button class="btn sm" data-act="panel" data-k="expense">+ Kharch</button></div></div><div class="scroll"><table><tbody>' +
      (d.expenses.map(function (e) { return '<tr><td>' + (e.category === 'office' ? 'Office salary' : 'Anya') + '</td><td>' + esc(e.label) + '</td><td class="n">' + inr(e.amount) + '</td><td><button class="link danger" data-act="del" data-col="expenses" data-id="' + e.id + '">Hatayein</button></td></tr>'; }).join('') || '<tr><td class="mu">Koi kharch nahi daala</td></tr>') + '</tbody></table></div></div>';
    return h;
  };

  function remindText(p, raw) {
    return 'Namaste ' + (raw.contact || p.name) + ' ji,\nA2Z Build Tech ki taraf se yaad dila rahe hain ki ' + P.monthName(S.month) + ' ke manpower bill ka ' + inr(p.due) + ' abhi baaki hai (due date: ' + P.dd(p.dueDate) + ').\nKripya jald bhugtan karein. Dhanyavad.\n- A2Z Build Tech, Maihar (M.P.)';
  }
  V.remind = function () {
    var d = S.data, list = d.report.byParty.filter(function (p) { return p.receivable > 0; });
    var h = '<h2>Company ko reminder (' + P.monthName(S.month) + ')</h2><div class="note">Reminder bhejne ka button WhatsApp kholta hai (message pehle se likha hua). SMS tab chalega jab server par SMS provider laga ho.</div>';
    h += '<div class="card scroll"><table><thead><tr><th>Party</th><th class="n">Milna chahiye</th><th class="n">Mil chuka</th><th class="n">Baaki</th><th>Due date</th><th>Halat</th><th>Aakhri reminder</th><th></th></tr></thead><tbody>' +
      (list.map(function (p) {
        var rem = d.reminders.filter(function (x) { return x.partyId === p.id; })[0];
        return '<tr><td>' + esc(p.name) + '</td><td class="n">' + inr(p.receivable) + '</td><td class="n">' + inr(p.received) + '</td><td class="n b">' + inr(p.due) + '</td><td>' + esc(P.dd(p.dueDate)) + '</td><td>' + (p.due <= 0 ? '<span class="pill good">Poora mila</span>' : p.overdueDays ? '<span class="pill red">' + p.overdueDays + ' din late</span>' : '<span class="pill warn">Abhi time hai</span>') + '</td><td class="sm">' + (rem ? esc(P.dt(rem.at)) + ' (' + esc(rem.channel) + ')' : '—') + '</td><td>' + (p.due > 0 ? '<button class="btn sm" data-act="panel" data-k="remind" data-id="' + p.id + '">Reminder</button>' : '') + '</td></tr>';
      }).join('') || '<tr><td colspan="8" class="mu">Is mahine ka koi bill nahi bana.</td></tr>') + '</tbody></table></div>';
    return h;
  };

  V.set = function () {
    var d = S.data, s = d.settings;
    return '<h2>Settings</h2><div class="card"><h3>Hisaab ke default (party ya staff ke andar alag bhi rakh sakte hain)</h3><form data-form="settings" class="grid">' +
      fld('commissionPct', 'Default commission % (sirf "Percent" option wale staff ke liye)', s.commissionPct, { type: 'number', step: 'any', min: 0, max: 100 }) + fld('gstPct', 'Staff ke commission par GST % (kata jata hai)', s.gstPct, { type: 'number', step: 'any', min: 0, max: 100 }) +
      fld('billPct', 'Company jo commission deti hai (% of bill)', s.billPct, { type: 'number', step: 'any', min: 0, max: 100 }) + sel('perDay', 'Rate kaise tay hote hain', [['1', 'Per-din rate (\u20b9/din) - mistri 1000/din jaise'], ['0', 'Mahine ka rate (\u00f7 mahine ke din)']], s.perDay ? '1' : '0') + fld('basisDays', 'Ek mahine ke din (rate ka hisaab)', s.basisDays, { type: 'number', min: 1, max: 31 }) +
      fld('gstFirmPct', 'Firm ke hisse par GST %', s.gstFirmPct, { type: 'number', step: 'any', min: 0, max: 100 }) + fld('emergencyPct', 'Emergency fund % (net profit ka, kharch aur GST ke baad)', s.emergencyPct, { type: 'number', step: 'any', min: 0, max: 100 }) + fld('payDays', 'Company ko payment ke din (mahine ke ant se)', s.payDays, { type: 'number', min: 0, max: 180 }) + fld('minWageDay', 'Minimum mazdoori Rs/din (0 = jaanch band; isse kam rate par chetavani aayegi)', s.minWageDay || 0, { type: 'number', min: 0, max: 100000 }) + fld('staffPastDays', 'Staff pichle kitne din ki hazri likh sakta hai (0 = sirf aaj; purani tarikh ginti me nahi aayegi)', s.staffPastDays || 0, { type: 'number', min: 0, max: 366 }) + fld('otMult', 'Overtime guna (2 = double rate)', s.otMult || 2, { type: 'number', step: 'any', min: 1, max: 5 }) + '<button class="btn" type="submit">Save</button></form></div>' +
      '<div class="card"><h3>OTP ki email badlein</h3><form data-form="contact" class="grid">' + fld('email', 'Nayi email', '', { type: 'email', req: 1 }) + '<label>Abhi ka password<input name="pass" type="password" required autocomplete="current-password"></label><button class="btn" type="submit">Badlein</button></form></div>' +
      '<div class="card"><h3>Password badlein</h3><form data-form="password" class="grid"><label>Purana password<input name="old" type="password" required autocomplete="current-password"></label><label>Naya password (10+ akshar, akshar + ank)<input name="pass" type="password" required autocomplete="new-password"></label><button class="btn" type="submit">Badlein</button></form><div class="msg" id="msg" role="alert"></div></div>' +
      '<div class="card"><h3>Backup</h3><p class="sm mu">Poora data ek file me. Har hafte download karke surakshit rakhein.</p><div><button class="btn sec" data-act="backup">Backup download</button></div></div>' +
      '<div class="card"><h3>OTP kaise bheja ja raha hai</h3><p><span class="pill good">Email</span> OTP Gmail ke zariye aapki registered email par jata hai. Data aapki Google Sheet me hai.</p></div>' +
      '<div class="card"><h3>Poori gatividhi (aakhri 60)</h3><div class="scroll"><table><tbody>' + d.log.map(function (l) { return '<tr><td class="sm mu">' + esc(P.dt(l.at)) + '</td><td>' + esc(l.who) + '</td><td>' + esc(l.action) + '</td><td class="mu">' + esc(l.detail) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  };

  /* ---------- Naye sire se shuru + launch checklist ---------- */
  S.fr = { counts: null, sent: '', msg: '' };
  var V_set0 = V.set, V_dash0 = V.dash;
  V.set = function () {
    var h = V_set0(); if (myRole()) return h;
    var c = S.fr.counts, tot = c ? Object.keys(c).reduce(function (a, k) { return a + c[k]; }, 0) : 0;
    return h + '<div class="card"><h3>Test data saaf karke naye sire se shuru</h3><div class="note warn">Jab testing khatam ho jaye aur asli kaam shuru karna ho tab hi. Isse <b>saari party, staff, candidate, hazri, payment, invoice, kharch, marketing diary aur unki photo / document</b> hamesha ke liye hat jayenge. <b>Bachte hain:</b> aapka login, teeno owners, partner login, settings, company ki jaankari (GSTIN, bank), kaam ki list aur website ke rate. Hatane se pehle poori Sheet ka backup Drive me apne-aap banta hai.</div>' +
      '<form data-form="fresh" class="grid"><label>Likhein: <b>SAB TEST DATA HATAO</b><input name="confirm" autocomplete="off" placeholder="SAB TEST DATA HATAO" value="' + esc(S.fr.phrase || '') + '"></label>' + (S.fr.sent ? '<label>Email par aaya OTP (' + esc(S.fr.sent) + ')<input name="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label>' : '') +
      '<div class="msg" id="frmsg" role="alert">' + esc(S.fr.msg) + '</div>' + (c ? '<div class="sm mu">Abhi hatne wala data: ' + Object.keys(c).filter(function (k) { return c[k]; }).map(function (k) { return k + ' ' + c[k]; }).join(', ') + (tot ? '' : ' (kuch nahi)') + '</div>' : '') +
      '<div class="row">' + (S.fr.sent ? '<button class="btn danger" type="submit" data-fr="go">Hamesha ke liye hatayein</button><button class="btn sec" type="button" data-act="frreset">Rehne dein</button>' : '<button class="btn" type="submit" data-fr="otp">OTP bhejein</button>') + '</div></form></div>';
  };
  KA.frreset = function () { S.fr = { counts: null, sent: '', msg: '' }; render(); };
  KF.fresh = async function (f) {
    var o = collect(f), go = !!S.fr.sent;
    try {
      if (!go) { var r = await api('POST', '/api/admin/fresh-otp', { confirm: o.confirm }); S.fr = { phrase: o.confirm, counts: r.counts, sent: r.sent, msg: 'OTP ' + r.sent + ' par bhej diya. Sahi OTP likhkar dabayein.' }; render(); }
      else { var d = await api('POST', '/api/admin/fresh-start', { confirm: o.confirm, otp: o.otp }); S.fr = { counts: null, sent: '', msg: '' }; S.pl = null; S.vs.month = ''; S.vs.data = null; await load(); P.toast('\u2713 Saaf ho gaya. Backup: ' + d.backup); }
    } catch (e) { S.fr.msg = e.message || String(e); var m = $('#frmsg'); if (m) m.textContent = S.fr.msg; }
  };
  /* launch checklist: asli kaam shuru karne se pehle ye sab ho gaya? */
  function launchSteps() {
    var d = S.data, co = d.company || {}, s = d.settings || {}, out = [];
    out.push([!!(co.gstin && co.pan && co.bank), 'Company ki jaankari (GSTIN, PAN, bank) bhari', 'inv']);
    out.push([!!(d.parties || []).length, 'Kam se kam ek asli party banayi (rate card ke saath)', 'parties']);
    out.push([!!(d.staff || []).length, 'Staff / supplier ka commission option chuna', 'staff']);
    out.push([(d.partners || []).every(function (p) { return p.name && p.phone; }), 'Teeno owners ke naam aur mobile sahi hain', 'owners']);
    out.push([s.commissionPct != null && s.gstPct != null && s.billPct != null, 'Settings (commission %, GST %, company %) CA se pakki ki', 'set']);
    return out;
  }
  V.dash = function () {
    var h = V_dash0(); if (myRole()) return h; var st = launchSteps(), left = st.filter(function (x) { return !x[0]; });
    try { if (window.A2ZWork && window.A2ZWork.host && S.data) h = window.A2ZWork.todayAlert(S.data) + h; } catch (e) { /* alert na dikhe to bhi dashboard chale */ }
    if (!left.length) return h;
    return '<div class="card"><h3>Shuru karne se pehle (' + (st.length - left.length) + '/' + st.length + ' ho gaya)</h3>' + st.map(function (x) { return '<div class="row between"><span>' + (x[0] ? '\u2705 ' : '\u2b1c ') + esc(x[1]) + '</span>' + (x[0] ? '' : '<button class="btn sm sec" data-act="tab" data-id="' + x[2] + '">Kholein</button>') + '</div>'; }).join('') + '</div>' + h;
  };


  /* ---------- forms (panels) ---------- */
  function rateRow(r) {
    r = r || { trade: '', bill: '', pay: '', comm: '' };
    return '<tr><td><input class="r-trade" value="' + esc(r.trade) + '" placeholder="Trade (jaise Fitter)" aria-label="Trade"></td><td class="c-bill"><input class="r-bill" type="number" min="0" step="any" value="' + esc(r.bill) + '" aria-label="Company deti hai"></td><td><input class="r-pay" type="number" min="0" step="any" value="' + esc(r.pay) + '" aria-label="Candidate ko"></td><td class="c-comm"><input class="r-comm" type="number" min="0" step="any" value="' + esc(r.comm == null ? '' : r.comm) + '" aria-label="Hamara commission"></td><td><button type="button" class="link danger" data-act="delrate">Hatayein</button></td></tr>';
  }
  /* party ka kaam ka tarika: labour supply (payment party tay karti hai, hume commission) ya naap ka kaam (payment hum tay karte hain) */
  var MODEL_TXT = { labour: 'Labour supply + commission', measure: 'Naap / wazan / length ka kaam' };
  function modelBox(p) {
    return '<div class="card span-all"><h4>Ye party kis tarah kaam deti hai?</h4>' +
      '<label>Kaam ka tarika<select name="model"><option value=""' + (!p.model ? ' selected' : '') + '>Abhi tay nahi (purana tarika: hazri x rate)</option><option value="labour"' + (p.model === 'labour' ? ' selected' : '') + '>1) Labour hamse leti hai aur hume commission deti hai</option><option value="measure"' + (p.model === 'measure' ? ' selected' : '') + '>2) Labour hamse leti hai par kaam naap / wazan / length ke hisaab se deti hai</option></select></label>' +
      '<div class="note m-none">Tarika chunne se hisaab sahi ban-ta hai. Purani party me jab tak nahi chunte, purana hazri x rate wala hisaab chalta hai aur Overview par chetavani dikhti hai.</div>' +
      '<div class="note m-labour"><b>1) Labour + commission:</b> <b>Invoice manpower (trade-wise din x rate) ka banta hai.</b> Labour ki payment (mistri / mazdoor ko kitna) <b>party tay karti hai</b>. Hume party se us payment ke upar <b>commission</b> milti hai. Neeche rate card me "Candidate ko" = party ki tay ki hui labour payment, "Hamara commission" = hume jo milta hai. Party ka bill apne-aap = payment + commission. Candidate ki payment party ki tay payment se alag likhne par chetavani aati hai. Staff ko ye tarika dikhta hai par rate / bill nahi.</div>' +
      '<div class="note m-measure"><b>2) Naap ka kaam:</b> <b>Invoice kaam-wise banta hai</b> (har kaam ka kul naap x rate, neeche din-wise L x B x H ka vivaran); manpower ki line invoice me nahi aati. Party kaam <b>length / wazan / m3 jaise naap</b> se deti hai. Labour ki payment <b>hum tay karte hain</b> (rate card me "Candidate ko"). Party ko bill <b>kaam ki keemat</b> se banta hai: Daily Kaam me staff jo naap likhta hai x neeche likha party ka rate. Hazri ke din se party ka bill nahi banta; labour ko payment hazri se hi milti hai. Mahine ka bill = us mahine ke Daily Kaam ki keemat ("sudhar karein" wali entry chhodkar).</div>' +
      '<label class="m-labour">Commission kaise milta hai<select name="commKind"><option value="amt"' + (p.commKind !== 'pct' ? ' selected' : '') + '>Fixed rupaye (' + unit() + ')</option><option value="pct"' + (p.commKind === 'pct' ? ' selected' : '') + '>Payment ka % (jaise 10%)</option></select></label>' +
      '<label class="m-labour">Labour ki payment kaun deti hai<select name="labourPaidBy"><option value=""' + (p.labourPaidBy !== 'party' ? ' selected' : '') + '>Company deti hai (party hume pay + commission deti hai)</option><option value="party"' + (p.labourPaidBy === 'party' ? ' selected' : '') + '>Party seedha labour ko deti hai (hume sirf commission milta hai)</option></select></label></div>';
  }
  /* labour supply: company ka rate = party ki payment + hamara commission (apne-aap) */
  function rcAuto(fm) {
    if (!fm || !fm.dataset || fm.dataset.model !== 'labour') { $$('.r-bill', fm || document).forEach(function (i) { i.readOnly = false; }); return; }
    var pct = fm.elements.commKind && fm.elements.commKind.value === 'pct';
    $$('#rateRows tr', fm).forEach(function (tr) { var pay = parseFloat($('.r-pay', tr).value) || 0, c = parseFloat($('.r-comm', tr).value) || 0, b = $('.r-bill', tr); b.readOnly = true; b.value = Math.round((pay + (pct ? pay * c / 100 : c)) * 100) / 100; });
  }
  /* Party ko OT ka bill kaise jaye: saath (mahine ke bill me) / alag bill / nahi */
  var OTB_TXT = { 'with': 'Saath me - mahine ke total bill me jud kar', separate: 'Alag bill - Overtime ka alag invoice', none: 'Party ko OT ka bill nahi' };
  function otMode(p) { return p && (p.otBill === 'separate' || p.otBill === 'none') ? p.otBill : 'with'; }
  function partyOtBox(p) {
    return '<div class="card span-all"><h4>Overtime ka bill party ko kaise</h4><div class="note">Candidate ne party ke duty samay se zyada kaam kiya (overtime) to party ko uska bill kaise dena hai - jaisa party / company maange. <b>Saath me</b>: mahine ke invoice me hi OT ki line jud kar total aata hai. <b>Alag bill</b>: OT ka alag invoice (alag number). <b>Nahi</b>: party ko OT ka paisa nahi lena. OT ki rakam apne-aap banti hai: ghante x (party ka bill rate / din / duty ghante) x guna. Extras me rakam haath se badal bhi sakte hain.</div><div class="grid"><label>Tarika<select name="otBill">' +
      ['with', 'separate', 'none'].map(function (k) { return '<option value="' + k + '"' + (otMode(p) === k ? ' selected' : '') + '>' + esc(OTB_TXT[k]) + '</option>'; }).join('') + '</select></label><label>OT bill ka guna (khali = Settings wala)<input type="number" step="any" min="0" max="10" name="otBillMult" value="' + esc(p.otBillMult == null ? '' : p.otBillMult) + '" placeholder="jaise 1 ya 1.5 ya 2"></label><label>OT kitne minute extra ruke tab gine (khali = 15)<input type="number" step="1" min="0" max="480" name="otAfterMin" value="' + esc(p.otAfterMin == null ? '' : p.otAfterMin) + '" placeholder="jaise 30 (aadha ghanta)"></label><label>OT ka rate per ghanta Rs (khali = upar wale guna se)<input type="number" step="any" min="0" max="100000" name="otRateHr" value="' + esc(p.otRateHr == null ? '' : p.otRateHr) + '" placeholder="jaise 100 per ghanta"></label></div><div class="note xs">Example: party kehti hai "duty ke 30 minute baad se OT, 100 rupaye ghanta" to <b>30</b> aur <b>100</b> likhein. Rate likhne par wahi chalega (guna nahi). OT ghante = tay samay ke baad ka poora ruka hua samay (2 ghante ruka to 2 x 100).</div></div>';
  }
  /* is party / mahine ke OT aur extra (party se rakam) - server jaisa hi hisaab, sirf dikhane ke liye */
  function otBillInfo(pid, month) {
    var by = {}; (S.data.candidates || []).forEach(function (c) { by[c.id] = c; });
    var ot = [], other = 0;
    (S.data.extras || []).forEach(function (x) {
      var c = by[x.candId]; if (x.month !== month || !(+x.billAmt > 0) || !c || c.partyId !== pid) return;
      if (x.kind === 'ot') ot.push({ desc: 'Overtime - ' + c.name + (c.trade ? ' (' + c.trade + ')' : '') + ', ' + (+x.hours || 0) + ' hrs', days: 0, rate: 0, amount: Math.round(x.billAmt * 100) / 100, noqty: true }); else other += +x.billAmt;
    });
    return { ot: ot, other: other };
  }
  var SH_TPL = { 2: [['Day', '08:00', '20:00', 1], ['Night', '20:00', '08:00', 1]], 3: [['Subah', '06:00', '14:00', 1], ['Dopahar', '14:00', '22:00', 1], ['Raat', '22:00', '06:00', 1]], 4: [['General', '09:00', '18:00', 0], ['Subah', '06:00', '14:00', 1], ['Dopahar', '14:00', '22:00', 1], ['Raat', '22:00', '06:00', 1]] };
  function shRow(n, f, t, r) { return '<tr><td><input class="sh-name" maxlength="20" value="' + esc(n || '') + '" placeholder="Shift ka naam (Day)" aria-label="Shift ka naam"></td><td><input class="sh-from" type="time" value="' + esc(f || '') + '" aria-label="Shuru"></td><td><input class="sh-to" type="time" value="' + esc(t || '') + '" aria-label="Khatam"></td><td><label class="xs"><input type="checkbox" class="sh-rot"' + (r ? ' checked' : '') + '> ghumti</label></td><td><button type="button" class="btn sm sec" data-act="delshift">&times;</button></td></tr>'; }
  function partyShiftBox(p) {
    var l = (p.shifts || []).map(function (x) { return shRow(x.name, x.from, x.to, x.rot); }).join('');
    return '<div class="card span-all" id="shiftBox"><h4>Shift (party kitni shift me kaam leti hai)</h4><div class="note">Agar party me din aur raat (ya 3 shift) me alag-alag candidate kaam karte hain to yahan shift bharein (zyada se zyada 4). Phir <b>Shift (Day / Night)</b> tab me candidates ko shift me baant dein. Har shift ka apna samay hoga aur hazri, IN/OUT, late aur overtime usi ke hisaab se lagega. <b>Pehli shift</b> hi party ka mukhya duty samay maani jayegi. Ek hi shift ho to khali chhod dein aur neeche "Duty ka samay" use karein.</div>' +
      '<div class="row"><button type="button" class="btn sm sec" data-act="shifttpl" data-n="2">2 shift (Day 08-20 / Night 20-08)</button><button type="button" class="btn sm sec" data-act="shifttpl" data-n="3">3 shift (06-14 / 14-22 / 22-06)</button><button type="button" class="btn sm sec" data-act="shifttpl" data-n="4">4 shift (General 09-18 + 06-14 / 14-22 / 22-06)</button></div><label>Shift badlav (candidate ki shift apne-aap badalna)<select name="shiftRot"><option value=""' + (!p.shiftRot ? ' selected' : '') + '>Nahi - sabki shift pakki</option><option value="1"' + (String(p.shiftRot) === '1' ? ' selected' : '') + '>Har hafte (Somvar se)</option><option value="2"' + (String(p.shiftRot) === '2' ? ' selected' : '') + '>Har 2 hafte me</option></select></label><div class="xs mu">Badlav ON ho to sirf wahi shifts badalti hain jinke saamne <b>ghumti</b> par tick hai (jaise Subah -> Dopahar -> Raat -> Subah). <b>General (9-6)</b> jaisi pakki shift par tick mat lagayein, wo kabhi nahi badalti. Kisi ek din ke liye shift badalni ho to Shift tab me us din ki shift chunein.</div>' +
      '<div class="scroll"><table><thead><tr><th>Naam</th><th>Shuru</th><th>Khatam</th><th>Badlav</th><th></th></tr></thead><tbody id="shRows">' + l + '</tbody></table></div><div class="row"><button type="button" class="btn sm sec" data-act="addshift">+ Shift</button></div></div>';
  }
  function partyDutyBox(p) {
    return partyShiftBox(p) + '<div class="card span-all"><h4>Duty ka samay (party tay karti hai)</h4><div class="note">Party kitne baje se kitne baje tak kaam leti hai wo likhein (jaise 08:00 se 20:00 = 12 ghante, ya 09:00 se 17:00 = 8 ghante). Isse zyada ruke to candidate ka <b>overtime</b> ginta hai. Khali chhodne par overtime nahi ginega. Raat ki shift ho to jaise 20:00 se 06:00 likh sakte hain.</div><div class="grid"><label>Duty shuru<input type="time" name="dutyFrom" value="' + esc(p.dutyFrom || '') + '"></label><label>Duty khatam<input type="time" name="dutyTo" value="' + esc(p.dutyTo || '') + '"></label></div>' +
      '<h4>Auto hazri (IN / OUT apne-aap)</h4><div class="note"><b>ON</b> karne par duty shuru hote hi is party ke sab approved candidate <b>apne-aap IN (hazri lag jati hai)</b> aur duty khatam hote hi <b>OUT</b> ho jate hain. Staff ko sirf <b>absent walon</b> ka nishan hataana hai (Hazri tab me). Isse 800 log ek-ek karke nahi karne padte. Pehle "Duty ka samay" bharna zaruri hai.</div><div class="grid"><label>Auto hazri<select name="autoHazri"><option value="">Band (haath se)</option><option value="on"' + (p.autoHazri === 'on' ? ' selected' : '') + '>ON (apne-aap IN / OUT)</option></select></label><label>Saptahik chhutti (us din auto nahi)<select name="autoOffDay">' + [['', 'Koi nahi'], ['0', 'Ravivar (Sunday)'], ['1', 'Somvar'], ['2', 'Mangalvar'], ['3', 'Budhvar'], ['4', 'Guruvar'], ['5', 'Shukravar'], ['6', 'Shanivar']].map(function (o) { return '<option value="' + o[0] + '"' + (String(p.autoOffDay == null ? '' : p.autoOffDay) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div></div>';
  }
  function otLine(p) { return '<div class="xs">Overtime ka bill: <b>' + esc(OTB_TXT[otMode(p)]) + '</b>' + (p.otRateHr ? ' (Rs ' + esc(p.otRateHr) + ' per ghanta)' : p.otBillMult ? ' (guna ' + esc(p.otBillMult) + ')' : '') + (p.otAfterMin != null && p.otAfterMin !== '' ? ' \u00b7 ' + esc(p.otAfterMin) + ' min baad se' : '') + '</div>'; }
  function dutyLine(p) {
    var d = window.A2ZHours.dutyText(p.dutyFrom && p.dutyTo ? { from: p.dutyFrom, to: p.dutyTo } : null);
    if ((p.shifts || []).length > 1) return '<div class="xs">Shift: ' + p.shifts.map(function (x) { return '<b>' + esc(x.name) + '</b> ' + esc(x.from) + '-' + esc(x.to); }).join(' \u00b7 ') + '</div>';
    return d ? '<div class="xs">Duty samay: <b>' + esc(d) + '</b></div>' : '<div class="xs mu">Duty samay tay nahi (overtime nahi ginega) - "Edit / Rate card" me bharein.</div>';
  }
  function partyCommBox(p) {
    var set = Array.isArray(p.commTo), st = S.data.staff.filter(function (x) { return x.active !== false; });
    return '<div class="card span-all" id="commToBox"><h4>Is party ka commission kise jaye?</h4><div class="note">Jin staff ko chunenge sirf unhi ko is party ke candidates ka commission jayega. Baaki staff ko is party se commission nahi milega (poora hissa company ka rahega). Ye staff ki apni commission setting ke upar lagta hai. Staff ke saamne <b>% likhne par is party me us staff ko wahi % milega</b> (is party ke munafe par); khali chhodne par staff ka apna option lagega. Staff ka option "fixed rate" ho tab bhi yahan % likhne par is party me % hi lagega.</div>' +
      '<label>Faisla<select name="ct_set"><option value=""' + (set ? '' : ' selected') + '>Abhi tay nahi (kisi ko commission nahi jayega)</option><option value="set"' + (set ? ' selected' : '') + '>Sirf neeche chune hue staff ko (kisi ko na chunein = kisi ko nahi)</option></select></label>' +
      '<div class="row">' + (st.length ? st.map(function (x) { var pc = ''; (p.commPcts || []).forEach(function (r) { if (r.staffId === x.id) pc = r.pct; }); return '<label class="row"><input type="checkbox" class="ct-box" value="' + esc(x.id) + '"' + (set && p.commTo.indexOf(x.id) >= 0 ? ' checked' : '') + '> ' + esc(x.name) + ' <span class="xs mu">(apna ' + (x.commMode === 'percent' ? esc(x.commissionPct != null ? x.commissionPct : S.data.settings.commissionPct) + '%' : x.commMode === 'fixed' ? 'fixed rate' : 'tay nahi') + ')</span> &nbsp;is party me %: <input class="ct-pct" data-id="' + esc(x.id) + '" type="number" min="0" max="100" step="any" value="' + esc(pc) + '" placeholder="khali" class="w-pct"></label>'; }).join('') : '<span class="mu">Abhi koi staff nahi.</span>') + '</div></div>';
  }

  function partyMachineBox(p) {
    var rules = p.machines || [], opt = function (list, v) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
    return '<div class="card span-all"><h4>Machine / Gaadi ke niyam (agar hum is party ki gaadi use karein)</h4><div class="note">Party agar kahe ki structure ka kaam hamare scope me hai (paisa nahi), par hydra / JCB / crane jaisi koi gaadi aap use karein to uska charge dena hoga, to yahan likhein: kaun si gaadi, kitna charge (ghante / din / trip ke hisaab se). Rate 0 likhne par wo gaadi FREE maani jayegi. Jo gaadi list me nahi hai uski entry nahi ban sakti.</div>' +
      '<div class="scroll"><table><thead><tr><th>Gaadi / machine</th><th>Charge kaise</th><th>Rate (₹)</th><th>Ghante wale me gol karna</th><th>Kam se kam ghante</th><th></th></tr></thead><tbody id="machRows">' + (rules.length ? rules : []).map(machRow).join('') + '</tbody></table></div><datalist id="machNames"><option value="Hydra"><option value="Crane"><option value="JCB"><option value="Tractor"><option value="Trolley"><option value="Dumper"><option value="Compressor"><option value="Generator"><option value="Lift / Manlift"></datalist>' +
      '<div class="row"><button type="button" class="btn sm sec" data-act="addmach">+ Gaadi / machine</button></div><label>Company ka niyam (note, jaise "structure scope me free, machine ka charge alag")<textarea name="machNote" maxlength="500" rows="2">' + esc(p.machNote || '') + '</textarea></label></div>';
  }
  function machRow(r) {
    r = r || { id: '', name: '', unit: 'hour', rate: '', roundMin: 0, minHours: '' };
    var o = function (list, v) { return list.map(function (x) { return '<option value="' + x[0] + '"' + (String(x[0]) === String(v) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); };
    return '<tr data-mid="' + esc(r.id) + '"><td><input class="mc-name" list="machNames" value="' + esc(r.name) + '" maxlength="40" placeholder="jaise Hydra"></td><td><select class="mc-unit"><option value="hour"' + (r.unit === 'hour' ? ' selected' : '') + '>Ghante ke hisaab se</option><option value="day"' + (r.unit === 'day' ? ' selected' : '') + '>Din ke hisaab se</option><option value="trip"' + (r.unit === 'trip' ? ' selected' : '') + '>Trip ke hisaab se</option></select></td><td><input class="mc-rate" type="number" min="0" step="any" value="' + esc(r.rate) + '"></td><td><select class="mc-round">' + o(MROUND, r.roundMin || 0) + '</select></td><td><input class="mc-min" type="number" min="0" max="24" step="any" value="' + esc(r.minHours || '') + '" placeholder="0"></td><td><button type="button" class="btn sm sec" data-act="delmach">&times;</button></td></tr>';
  }
  function partyLabourBox(p) {
    var labs = (S.data.catalog || []).filter(function (x) { return x.kind === 'labour' && x.active !== false && (!(p.category) || x.category === p.category); });
    if (!labs.length) return '';
    var mine = {}; (p.labourRates || []).forEach(function (r) { mine[r.labourId] = r.rate; });
    return '<div class="card span-all"><h4>Daily Kaam: is party ke labour grade aur unka rate</h4><div class="note">Jis grade (Supervisor, Carpenter, Barbender, Helper...) ka rate yahan likhoge (0 nahi chalega, rate zaroor bharein) sirf wahi is party ke staff ko dikhega, aur labour ka kharch isi rate se judega. Sab khali chhodne par list ke sabhi grade list wale rate par dikhenge.</div><div class="scroll"><table><thead><tr><th>Labour grade</th><th>List ka rate (per din)</th><th>Is party ka rate (₹ per din)</th></tr></thead><tbody>' +
      labs.map(function (w) { return '<tr><td>' + esc(w.name) + ' <span class="xs mu">' + esc(catName(w.category)) + '</span></td><td class="n">' + (w.rate ? inr(w.rate) : 'tay nahi') + '</td><td><input class="lrt" data-id="' + esc(w.id) + '" type="number" min="0" step="any" value="' + (mine[w.id] == null ? '' : esc(mine[w.id])) + '"></td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  function partyWorkBox(p) {
    var works = (S.data.catalog || []).filter(function (x) { return x.kind === 'work' && x.active !== false && (!(p.category) || x.category === p.category); });
    if (!works.length) return '<div class="note span-all">Daily Kaam me is party ke kaam ka alag rate likhna ho to pehle "Daily Kaam" tab me kaam ki list bharein.</div>';
    var mine = {}; (p.workRates || []).forEach(function (r) { mine[r.workId] = r.rate; });
    return '<div class="card span-all"><h4>Daily Kaam: is party ke kaam aur unke rate</h4><div class="note">Jis kaam ka rate yahan likhoge (0 nahi chalega, rate zaroor bharein) sirf wahi kaam is party ke staff ko dikhega. Sab khali chhodne par list ke sabhi kaam list wale rate par dikhenge.</div><div class="scroll"><table><thead><tr><th>Kaam</th><th>List ka rate</th><th>Is party ka rate (₹ per ikai)</th></tr></thead><tbody>' +
      works.map(function (w) { return '<tr><td>' + esc(w.name) + ' <span class="xs mu">' + esc(catName(w.category)) + ' · ' + esc(w.unit) + '</span></td><td class="n">' + (w.rate ? inr(w.rate) : 'tay nahi') + '</td><td><input class="wr" data-id="' + esc(w.id) + '" type="number" min="0" step="any" value="' + (mine[w.id] == null ? '' : esc(mine[w.id])) + '"></td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  var PANELS = {
    party: function (id) {
      var p = id ? party(id) : ((S.panel && S.panel.preset) || { name: '', phone: '', contact: '', address: '', gstin: '', billPct: '', basisDays: '', payDays: '', rates: [], active: true });
      return '<h3>' + (id ? 'Party edit' : 'Nayi party') + '</h3><form data-form="party" class="grid" data-model="' + esc(p.model || '') + '"><input type="hidden" name="id" value="' + esc(id || '') + '">' + fld('name', 'Party / Company ka naam', p.name, { req: 1 }) + fld('contact', 'Contact person', p.contact) + fld('phone', 'Mobile', p.phone, { type: 'tel' }) + fld('email', 'Email (reminder ke liye)', p.email, { type: 'email' }) + fld('gstin', 'GSTIN', p.gstin) + fld('address', 'Pata', p.address) + sel('category', 'Kaam ka prakar (is party ki ye entry kiske liye)', [['', 'Dono / tay nahi']].concat(((S.data && S.data.workcats) || [{ id: 'civil', name: 'Civil' }, { id: 'mech', name: 'Mechanical' }]).map(function (x) { return [x.id, x.name + ' kaam']; })), p.category || '') + fld('company', 'Company ka naam (ek hi company ki civil + mechanical entry jodne ke liye)', p.company || '') + '<div class="note span-all">Agar ek hi company hame civil aur mechanical dono kaam de, to <b>dono ke liye alag entry</b> banayein (jaise "Sany Civil" aur "Sany Mechanical"). Har entry ka rate, kaam ka tarika, labour rate aur commission alag rahega. Party card par "Isi company ka doosra kaam" dabane se jankari apne-aap bhar jati hai.</div>' +
        fld('billPct', 'Is party ka commission % (khali = default)', p.billPct, { type: 'number', step: 'any', min: 0, max: 100 }) + fld('basisDays', 'Mahine ke din (sirf mahine-wale rate me)', p.basisDays, { type: 'number', min: 1, max: 31 }) + fld('payDays', 'Payment ke din (khali = default)', p.payDays, { type: 'number', min: 0 }) +
        sel('active', 'Halat', [['true', 'Chalu'], ['false', 'Band']], String(p.active !== false)) +
        modelBox(p) +
        '<div class="note span-all"><span class="m-none">Rate card: har trade ka rate (' + unit() + '). "Company deti hai" = company se kitna milta hai. "Candidate ko" = candidate ko kitna dena hai.</span><span class="m-labour">Rate card: "Candidate ko" = party ki tay ki hui labour payment, "Hamara commission" = hume milne wala. "Company deti hai" apne-aap banta hai.</span><span class="m-measure">Rate card: "Candidate ko" = labour ko jo payment hum tay karte hain (' + unit() + '). Party ka bill rate yahan nahi, kaam ke rate se banta hai (neeche).</span></div>' +
        '<div class="scroll span-all"><table><thead><tr><th>Trade</th><th class="c-bill">Company deti hai (' + unit() + ')</th><th>Candidate ko (' + unit() + ')</th><th class="c-comm">Hamara commission</th><th></th></tr></thead><tbody id="rateRows">' + (p.rates.length ? p.rates : [null]).map(rateRow).join('') + '</tbody></table></div>' +
        partyDutyBox(p) + partyOtBox(p) + partyMachineBox(p) + partyCommBox(p) + '<div class="m-work span-all">' + partyWorkBox(p) + partyLabourBox(p) + '</div>' +
        '<div class="row"><button type="button" class="btn sm sec" data-act="addrate">+ Trade</button></div><div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    candcopy: function () {
      var ids = Object.keys(S.sel || {}), cs = ids.map(cand).filter(Boolean);
      if (!cs.length) return '<h3>Doosri party me copy</h3><div class="note warn">Pehle "Candidates" list me candidates par tick karke chunein.</div><div class="row"><button class="btn sec" data-act="closepanel">Band karein</button></div>';
      var today = S.data.today;
      return '<h3>' + cs.length + ' candidate ko doosri party me copy karein</h3><form data-form="candcopy" class="grid"><div class="note span-all">Chune hue: <b>' + esc(cs.slice(0, 8).map(function (c) { return c.name; }).join(', ')) + (cs.length > 8 ? ' aur ' + (cs.length - 8) + ' aur' : '') + '</b><br>Nayi party me inki <b>nayi entry</b> ban jayegi (poori jankari, photo aur documents ke saath, hazri 0 se). Purani party ka purana hisaab, bill aur hazri jyon ka tyon rahega.</div>' +
        sel('toPartyId', 'Kis party me copy karna hai', [['', '— party chuniye —']].concat(partyOpts()), '') +
        sel('rateMode', 'Payment (rate) kaisa rahe', [['card', 'Nayi party ke rate card ke hisaab se (payment alag ho to ye chunein)'], ['same', 'Wahi rate jo abhi mil raha hai']], 'card') +
        sel('leaveOld', 'Purani party me', [['true', 'Purani entry "chhod diya" kar dein (kaam badla hai)'], ['false', 'Purani entry chalu bhi rahne dein']], 'true') +
        fld('joinDate', 'Nayi party me joining', today, { type: 'date' }) +
        '<div class="msg" id="msg" role="alert"></div><div class="row span-all"><button class="btn" type="submit">Copy karein</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    candcopyres: function () {
      var r = S.copyRes || {}; var h = '<h3>Copy ho gaya: ' + (r.copied || 0) + ' candidate → ' + esc(r.toPartyName || '') + '</h3>';
      if (r.warnings && r.warnings.length) h += '<div class="note warn"><b>Dhyan dein:</b><ul>' + r.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>';
      if (r.skipped && r.skipped.length) h += '<div class="note"><b>Ye copy nahi hue:</b><ul>' + r.skipped.map(function (x) { return '<li>' + esc(x.name) + ' — ' + esc(x.why) + '</li>'; }).join('') + '</ul></div>';
      return h + '<div class="note">Ab "Hazri (Daily)" me nayi party chunkar hazri bharein. Rate badalna ho to candidate ke "Edit" me badlein.</div><div class="row"><button class="btn" data-act="closepanel">Theek hai</button></div>';
    },
    staff: function (id) {
      var s = id ? staff(id) : { name: '', phone: '', type: 'agent', commMode: '', fixedRates: [], commissionPct: '', fixedPay: '', fixedFrom: '', active: true, email: '' };
      return '<h3>' + (id ? 'Staff edit' : 'Naya staff') + '</h3><form data-form="staff" class="grid" data-type="' + esc(s.type || 'agent') + '"><input type="hidden" name="id" value="' + esc(id || '') + '">' + fld('name', 'Naam', s.name, { req: 1 }) + fld('phone', 'Mobile', s.phone, { type: 'tel' }) + fld('email', 'Email', s.email, { type: 'email' }) +
        sel('type', 'Prakar', [['agent', 'Site staff (candidate laata hai)'], ['office', 'Office staff (09:00 am - 06:00 pm, commission nahi)'], ['supplier', 'Manpower supplier (company me kaam nahi karta)'], ['supervisor', 'Site supervisor (fixed payment)']], s.type) +
        '<div class="span-all m-nonoffice">' + commBox(s, S.data.settings.commissionPct) + '</div><div class="note span-all m-office">Office staff ka samay subah 09:00 se shaam 06:00. Inhe commission nahi milta, sirf neeche ki salary. IN / OUT (selfie) wahi niyam: 9 ghante baad OUT = poori duty.</div>' + fld('fixedPay', 'Fixed payment / salary \u20b9 per mahina (company staff ke liye; commission iske saath alag se milega. Manpower supplier ke liye 0)', s.fixedPay, { type: 'number', min: 0, step: 'any' }) + fld('fixedFrom', 'Fixed payment kis mahine se', s.fixedFrom, { type: 'month' }) + sel('payBasis', 'Salary kaise banegi', [['duty', 'Duty ke din ke hisaab se (salary \u00f7 26 \u00d7 duty ke din)'], ['full', 'Poore mahine ki (din se farak nahi)']], id ? (s.payBasis || 'full') : 'duty') +
        sel('active', 'Halat', [['true', 'Chalu'], ['false', 'Band (login / link bhi band)']], String(s.active !== false)) + personFields(s) +
        '<div class="span-all">' + photoBox(S.pph, 'Photo (ID card ke liye)') + '</div>' + P.docSlots(id ? s.docKeys : [], S.pdocs, !!id) + '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    staffpw: function (id) {
      var s = staff(id);
      return '<h3>' + esc(s.name) + ': login password set karein</h3><div class="note">Staff ID: <b>' + esc(s.serial || '') + '</b> ya mobile ' + esc(s.phone) + '. Password staff ko alag se (phone par) bataiye aur kahiye ki login ke baad "Password badlein" kar le.</div><form data-form="staffpw" class="grid"><input type="hidden" name="id" value="' + esc(id) + '">' +
        fld('pass', 'Naya password (10+ akshar, akshar + ank)', '', { type: 'password', req: 1 }) + '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Password set karein</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    advance: function () {
      var who = [['', '— chuniye —']].concat(S.data.staff.map(function (x) { return ['s:' + x.id, 'Staff: ' + x.name]; }), S.data.candidates.filter(function (c) { return c.status !== 'left'; }).map(function (c) { return ['c:' + c.id, 'Candidate: ' + c.name + ' (' + c.serial + ')']; }));
      return '<h3>Advance diya (' + P.monthName(S.month) + ')</h3><div class="note">Jis mahine ke hisaab se kaatna hai wahi mahina upar chuna hai. Staff ke "Baaki milna" aur candidate ke "Dena baaki" me ye ghat jata hai.</div><form data-form="advance" class="grid">' + sel('who', 'Kisko', who, '') + fld('amount', 'Rakam', '', { type: 'number', min: 0, step: 'any', req: 1 }) + fld('date', 'Tarikh', S.data.today, { type: 'date' }) + fld('note', 'Note', '') +
        '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    bulkadv: function () { return '<div id="bulkHost"></div>'; },
    pay: function (key) {
      var row = payRows().filter(function (x) { return x.key === key; })[0]; if (!row) return '<div class="note warn">Ye entry nahi mili.</div><button class="btn sec" data-act="closepanel">Band karein</button>';
      return '<h3>Payment chukaya: ' + esc(row.name) + '</h3><div class="note">' + esc(row.sub) + ' \u00b7 Dena tha ' + inr(row.due) + ' \u00b7 Chukaya ' + inr(row.paid) + ' \u00b7 <b>Baaki ' + inr(row.left) + '</b></div><form data-form="pay" class="grid"><input type="hidden" name="key" value="' + esc(key) + '">' +
        fld('amount', 'Kitna diya (\u20b9)', row.left > 0 ? row.left : '', { type: 'number', min: 0, step: 'any', req: 1 }) + fld('date', 'Tarikh', S.data.today, { type: 'date' }) + sel('mode', 'Kaise diya', [['cash', 'Cash'], ['upi', 'UPI'], ['bank', 'Bank transfer'], ['other', 'Anya']], 'cash') + fld('note', 'Note (jaise UPI ref no.)', '') +
        '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Payment save karein</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    cand: function (id) {
      var c = id ? S.data.candidates.filter(function (x) { return x.id === id; })[0] : { name: '', mobile: '', trade: '', partyId: '', staffId: '', joinDate: '', payRate: '', billRate: '', status: 'active' };
      var trades = {}; S.data.parties.forEach(function (p) { (p.rates || []).forEach(function (r) { trades[r.trade] = 1; }); });
      return '<h3>' + (id ? 'Candidate edit' : 'Naya candidate') + '</h3><form data-form="cand" class="grid"><input type="hidden" name="id" value="' + esc(id || '') + '">' + fld('name', 'Naam', c.name, { req: 1 }) + fld('mobile', 'Mobile', c.mobile, { type: 'tel' }) + fld('trade', 'Trade', c.trade, { req: 1, list: 'tradeList' }) +
        '<datalist id="tradeList">' + Object.keys(trades).map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>' +
        sel('partyId', 'Party', partyOpts('— chuniye —'), c.partyId) + '<span id="cShiftBox">' + shiftSel(c.partyId, c.shift) + '</span>' + sel('staffId', 'Staff', staffOpts('Direct (koi staff nahi)'), c.staffId || '') + fld('joinDate', 'Joining date', c.joinDate, { type: 'date' }) +
        fld('payRate', 'Candidate rate ' + unit() + ' (khali = rate card)', c.payRate == null ? '' : c.payRate, { type: 'number', min: 0, step: 'any' }) + fld('billRate', 'Company rate ' + unit() + ' (khali = rate card)', c.billRate == null ? '' : c.billRate, { type: 'number', min: 0, step: 'any' }) +
        sel('status', 'Halat', [['active', 'Chal raha hai'], ['left', 'Kaam chhod diya']], c.status) + (id ? '' : fld('days', 'Is mahine ke din', '', { type: 'number', min: 0, max: 31, step: '0.5' })) +
        fld('mobile2', 'Dusra mobile', c.mobile2) + fld('emergency', 'Emergency contact', c.emergency) + fld('emergencyPhone', 'Emergency mobile', c.emergencyPhone) + fld('experience', 'Anubhav', c.experience) + fld('uan', 'UAN (PF) - 12 ank', c.uan) + fld('esic', 'ESIC number (10 ya 17 ank)', c.esic) + fld('policeTill', 'Police verification ki antim tarikh', c.policeTill, { type: 'date' }) + fld('medicalTill', 'Medical fitness ki antim tarikh', c.medicalTill, { type: 'date' }) + personFields(c) +
        '<div class="span-all">' + photoBox(S.pph, 'Candidate ki photo') + '</div>' + P.docSlots(id ? c.docKeys : [], S.pdocs, !!id) + '<label class="consent span-all"><input type="checkbox" id="consentBox"' + (id && c.consentAt ? ' checked disabled' : '') + '> Candidate ki sahmati li gayi (<a href="terms.html" target="_blank" rel="noopener">Terms</a> + photo/document ke istemal ki). ' + (id && c.consentAt ? 'Darj: ' + esc(String(c.consentAt).slice(0, 10)) : '') + '</label>' +
        '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    purgeparty: function (id) { return purgePanel('parties', party(id), 'party', 'is party ki saari receipts / advance aur daily kaam ki entry (poora hisaab), reminders'); },
    purgestaff: function (id) { return purgePanel('staff', staff(id), 'staff', 'is staff ki duty (selfie ke saath), advance, payment aur requests. Uske purane daily kaam ki entry rahegi par naam khali ho jayega'); },
    errmsg: function () { var t = S.errTitle || 'Invoice nahi ban paya'; S.errTitle = ''; return '<h3>' + esc(t) + '</h3><div class="note bad">' + esc(S.errMsg || '') + '</div><div class="row"><button class="btn sec" data-act="closepanel">Theek hai</button></div>'; },
    pday: function (id) { return window.A2ZWork ? window.A2ZWork.partyDay(window.A2ZWork.ctx(), (S.data && S.data.worklogs) || [], id, S.month) : ''; },
    partylink: function (id) {
      var p = party(id), tok = p.viewToken || '', url = tok ? linkUrl('party.html', tok) : '';
      return '<h3>' + esc(p.name) + ': dekhne wala link</h3><p class="sm mu">Ye link party ko bhejein. Isse party sirf apni hazri, bill, invoice aur payment dekh sakti hai (kuch badal nahi sakti, doosri party ya hamare rate / commission nahi dikhte). Naya link banane par puraana band ho jata hai.</p>' +
        (tok ? '<label>Link<input readonly value="' + esc(url) + '" data-sel="1"></label><div class="row"><button class="btn sm" data-act="copylink" data-url="' + esc(url) + '">Link copy karein</button><a class="btn sm sec" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('A2Z Build Tech - ' + p.name + ' ka hisaab (sirf dekhne ke liye): ' + url) + '">WhatsApp par bhejein</a></div>' : '<p class="note">Abhi is party ke liye koi link nahi hai.</p>') +
        '<div class="row"><button class="btn" data-act="linkmake" data-k="party" data-id="' + p.id + '">' + (tok ? 'Naya link banayein (puraana band)' : 'Link banayein') + '</button>' + (tok ? '<button class="btn bad" data-act="linkoff" data-k="party" data-id="' + p.id + '">Link band karein</button>' : '') + '<button class="btn sec" data-act="closepanel">Band karein</button></div>';
    },
    acctlink: function () {
      var tok = S.acctTok || '', url = tok ? linkUrl('accountant.html', tok) : '';
      return '<h3>Accountant ka dekhne wala link</h3><p class="sm mu">Safety ke liye link sirf banate samay dikhta hai (server par chhupa rehta hai). Naya link banane par puraana band ho jata hai.</p>' +
        (tok ? '<label>Link<input readonly value="' + esc(url) + '" data-sel="1"></label><div class="row"><button class="btn sm" data-act="copylink" data-url="' + esc(url) + '">Link copy karein</button></div>' : '') +
        '<div class="row"><button class="btn" data-act="linkmake" data-k="acct">Naya link banayein</button><button class="btn bad" data-act="linkoff" data-k="acct">Link band karein</button><button class="btn sec" data-act="closepanel">Band karein</button></div>';
    },
    chist: function () {
      var r = S.ch.data; if (!r) return '<h3>Candidate ki history</h3><p class="mu">Dekh raha hoon...</p><div class="row"><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div>';
      var c = r.cand, n = r.note, fl = { blacklist: 'Blacklist', watch: 'Nazar rakhein' };
      return '<h3>' + esc(c.name) + (c.serial ? ' (' + esc(c.serial) + ')' : '') + '</h3><p class="sm mu">' + esc(c.trade) + ' · ' + esc(c.party) + (c.staff ? ' · staff: ' + esc(c.staff) : '') + ' · mobile ' + esc(c.mobile) + '<br>Joining: ' + esc(P.dd(c.joinDate)) + ' · ' + (c.status === 'left' ? 'chhod diya (' + esc(P.dd(c.leftDate)) + (c.leftReason ? ', ' + esc(c.leftReason) : '') + ')' : 'kaam chal raha hai') + '</p>' +
        (n ? '<p>' + (n.rating ? '<b>' + '★'.repeat(n.rating) + '</b> ' : '') + (n.flag ? '<span class="pill ' + (n.flag === 'blacklist' ? 'bad' : 'warn') + '">' + esc(fl[n.flag]) + '</span> ' : '') + esc(n.note) + '</p>' : '') +
        '<div class="cards">' + kpi('Kul din kaam', nf(r.totalDays)) + kpi('Advance liya', inr(r.totalAdv)) + kpi('Ab tak payment', inr(r.totalPaid)) + '</div>' +
        '<div class="scroll"><table><thead><tr><th>Mahina</th><th class="n">Din</th><th class="n">Advance</th><th class="n">Payment</th></tr></thead><tbody>' + (r.months.length ? r.months.map(function (m) { return '<tr><td>' + esc(P.monthName(m.m)) + '</td><td class="n">' + nf(m.days) + '</td><td class="n">' + inr(m.adv) + '</td><td class="n">' + inr(m.paid) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="mu">Abhi koi hazri / payment nahi.</td></tr>') + '</tbody></table></div>' +
        (r.gear.length ? '<h4>Safety samaan</h4><ul>' + r.gear.map(function (g) { return '<li>' + esc(g.item) + ' x' + g.qty + ' - ' + esc(P.dd(g.issued)) + (g.returned ? ' se ' + esc(P.dd(g.returned)) + ' tak' : ' (abhi paas me)') + '</li>'; }).join('') + '</ul>' : '') +
        (r.incidents.length ? '<h4>Ghatna / accident</h4><ul>' + r.incidents.map(function (x) { return '<li>' + esc(P.dd(x.date)) + ': ' + esc(x.detail) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="row"><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div>';
    },
    invadj: function (id) {
      var i = invById(id), ret = +i.ret || 0;
      return '<h3>' + esc(i.no) + ': TDS aur Retention</h3><p class="sm mu">' + esc(i.partyName) + ' - kul ' + inr(i.total) + ' (taxable ' + inr(i.taxable) + '), cash me mila ' + inr(i.paid) + '. <b>TDS</b> = party ne income tax ke roop me kaat kar sarkar ko jama kiya (Form 16A milta hai; aam taur par contractor par 1% ya 2%, rate CA se pakka karein). <b>Retention</b> = party ne kuch paisa baad me dene ke liye roka. Ye dono cash me nahi aaye, isliye khata / receipts me nahi likhe jate; bas invoice ka baaki kam karte hain.</p><form data-form="invadj" class="grid"><input type="hidden" name="id" value="' + esc(id) + '">' +
        fld('tds', 'TDS kata (₹) - taxable rakam ka % nikalne ke liye % likhkar calculate dabayein', i.tds || 0, { type: 'number', step: 'any', min: 0 }) + fld('tdspct', 'TDS % (sirf hisaab lagane ke liye)', '', { type: 'number', step: 'any', min: 0, max: 100 }) + '<div class="row"><button class="btn sec" type="button" data-act="tdscalc" data-id="' + esc(id) + '">% se TDS nikalein</button></div>' +
        fld('ret', 'Retention roka (₹)', i.ret || 0, { type: 'number', step: 'any', min: 0 }) + fld('retDue', 'Retention kab milna hai', i.retDue || '', { type: 'date' }) +
        '<label class="chk"><input type="checkbox" name="f16a" value="yes"' + (i.f16a ? ' checked' : '') + '> TDS ka Form 16A party se mil gaya</label><div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>' +
        (ret > 0 ? '<h4>Retention mil gaya?</h4><form data-form="invret" class="grid"><input type="hidden" name="id" value="' + esc(id) + '">' + fld('amount', 'Kitna mila ₹ (zyada se zyada ' + inr(ret) + ')', ret, { type: 'number', step: 'any', min: 1, req: 1 }) + fld('date', 'Tarikh', new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10), { type: 'date', req: 1 }) + '<div class="row"><button class="btn" type="submit">Retention mila: likh dein</button></div></form>' : '');
    },
    invpay: function (id) { var i = invById(id); return '<h3>' + esc(i.no) + ': payment mili</h3><p class="sm mu">' + esc(i.partyName) + ' - kul ' + inr(i.total) + ', ab tak mila ' + inr(i.paid) + (i.tds > 0 ? ', TDS kata ' + inr(i.tds) : '') + (i.ret > 0 ? ', retention roka ' + inr(i.ret) : '') + ', baaki ' + inr(i.total - i.paid - (i.tds || 0) - (i.ret || 0)) + '. Save karte hi party ki receipt (Hisaab) me apne-aap likh jayegi.</p><form data-form="invpay" class="grid"><input type="hidden" name="id" value="' + esc(id) + '">' + fld('amount', 'Rakam ₹', Math.round((i.total - i.paid - (i.tds || 0) - (i.ret || 0)) * 100) / 100, { type: 'number', step: 'any', min: 1, req: 1 }) + fld('date', 'Tarikh', new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10), { type: 'date', req: 1 }) + '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>'; },
    invcancel: function (id) { var i = invById(id); return '<h3>' + esc(i.no) + ' cancel karein?</h3><p class="sm mu">Cancel hone ke baad ye number dobara nahi milega aur is party-mahine ka naya invoice ban sakega.</p><form data-form="invcancel" class="grid"><input type="hidden" name="id" value="' + esc(id) + '">' + fld('note', 'Karan (jaise galat rate)', '', { req: 1 }) + '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn bad" type="submit">Haan, cancel karein</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>'; },
    partyadv: function (id) {
      var p = party(id), lg = S.ledger && S.ledger.rows.filter(function (x) { return x.id === id; })[0];
      return '<h3>' + esc(p.name) + ': ADVANCE mila</h3><p class="sm mu">Party ne kaam shuru hone se pehle / bill se pehle jo paisa diya wo yahan likhein. Ye party ke kul bill me se ghat jata hai.' + (lg ? ' Abhi bacha: ' + inr(lg.balance) : '') + '</p><form data-form="partyadv" class="grid"><input type="hidden" name="partyId" value="' + esc(id) + '">' + fld('amount', 'Advance rakam ₹', '', { type: 'number', step: 'any', min: 1, req: 1 }) + fld('date', 'Tarikh', new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10), { type: 'date', req: 1 }) + fld('note', 'Note (UPI / cheque no. / kis kaam ke liye)', '') + '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    receipt: function (id) {
      var p = party(id), rp = S.data.report.byParty.filter(function (x) { return x.id === id; })[0];
      return '<h3>' + esc(p.name) + ': payment mila (' + P.monthName(S.month) + ')</h3><p class="sm mu">Baaki abhi: ' + inr(rp.due) + '</p><form data-form="receipt" class="grid"><input type="hidden" name="partyId" value="' + esc(id) + '">' + fld('amount', 'Rakam ₹', rp.due > 0 ? rp.due : '', { type: 'number', step: 'any', min: 0, req: 1 }) + fld('date', 'Tarikh', new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10), { type: 'date' }) + fld('note', 'Note (UPI / cheque no.)', '') + '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    expense: function () {
      return '<h3>Kharch jodein (' + P.monthName(S.month) + ')</h3><form data-form="expense" class="grid">' + sel('category', 'Prakar', [['office', 'Office staff ki salary'], ['other', 'Anya kharch']], 'office') + fld('label', 'Vivaran', '', { ph: 'jaise: office staff, kiraya' }) + fld('amount', 'Rakam ₹', '', { type: 'number', step: 'any', min: 0, req: 1 }) + '<div class="msg" id="msg" role="alert"></div><div class="row"><button class="btn" type="submit">Save</button><button class="btn sec" type="button" data-act="closepanel">Band karein</button></div></form>';
    },
    remind: function (id) {
      var p = party(id), rp = S.data.report.byParty.filter(function (x) { return x.id === id; })[0], txt = remindText(rp, p);
      var real = !!p.email;
      return '<h3>' + esc(p.name) + ': reminder</h3><p class="sm mu">Baaki ' + inr(rp.due) + ' · Mobile: ' + (esc(p.phone) || '<span class="bad">daala nahi (Edit me daalein)</span>') + ' · Email: ' + (esc(p.email) || '<span class="mu">daali nahi</span>') + '</p><label>Sandesh (badal sakte hain)<textarea id="remText" name="message">' + esc(txt) + '</textarea></label><div class="row">' +
        '<a class="btn" id="waBtn" target="_blank" rel="noopener" data-act="logwa" data-id="' + id + '" href="' + esc(P.waLink(p.phone, txt)) + '">WhatsApp se bhejein</a>' +
        (real ? '<button class="btn sec" data-act="sendmail" data-id="' + id + '">Email bhejein</button>' : '') +
        '<button class="btn sec" data-act="copytext">Copy</button><button class="btn sec" data-act="logcall" data-id="' + id + '">Phone kiya (note karein)</button><button class="btn sec" data-act="closepanel">Band karein</button></div>';
    }
  };

  function collect(form) { var fd = new FormData(form), o = {}; fd.forEach(function (v, k) { o[k] = v; }); return o; }
  function setMsg(t) { var m = $('#msg'); if (m) m.textContent = t || ''; else if (t) P.toast(t); }

  var FORMS = {
    setup: async function (f) { var o = collect(f); await api('POST', '/api/setup', o); P.toast('Account ban gaya. Ab login karein.'); loginScreen(); },
    login: async function (f) { var o = collect(f), r = await api('POST', '/api/admin/login', o); S.challenge = r.challenge; S.sentTo = r.sentTo; otpScreen(); },
    otp: async function (f) { var o = collect(f); await api('POST', '/api/admin/verify', { challenge: S.challenge, otp: o.otp }); S.challenge = null; await load(); },
    secsite: async function (f) { var o = collect(f), r = await api('POST', '/api/admin/sec-action', { act: 'baseline', url: o.url }); P.toast(r.msg); await secLoad(); },
    party: async function (f) {
      var o = collect(f), rates = $$('#rateRows tr', f).map(function (tr) { return { trade: $('.r-trade', tr).value, bill: $('.r-bill', tr).value, pay: $('.r-pay', tr).value, comm: $('.r-comm', tr).value }; }).filter(function (r) { return r.trade.trim(); });
      var item = { name: o.name, contact: o.contact, phone: o.phone, email: o.email, gstin: o.gstin, address: o.address, billPct: o.billPct, basisDays: o.basisDays, payDays: o.payDays, active: o.active === 'true', rates: rates, category: o.category || '', company: o.company || '', model: o.model || '', commKind: o.commKind || 'amt', labourPaidBy: o.model === 'labour' && o.labourPaidBy === 'party' ? 'party' : 'company' };
      item.shifts = $$('#shRows tr', f).map(function (tr) { return { name: $('.sh-name', tr).value.trim(), from: $('.sh-from', tr).value, to: $('.sh-to', tr).value, rot: $('.sh-rot', tr).checked }; }).filter(function (x) { return x.name || x.from || x.to; }); item.shiftRot = item.shifts.length > 1 ? (o.shiftRot || '') : ''; item.dutyFrom = o.dutyFrom || ''; item.dutyTo = o.dutyTo || ''; item.autoHazri = o.autoHazri === 'on' ? 'on' : ''; item.autoOffDay = o.autoOffDay || ''; item.otBill = o.otBill || 'with'; item.otBillMult = o.otBillMult === '' || o.otBillMult == null ? null : o.otBillMult; item.otAfterMin = o.otAfterMin === '' || o.otAfterMin == null ? null : o.otAfterMin; item.otRateHr = o.otRateHr === '' || o.otRateHr == null ? null : o.otRateHr;
      item.commPcts = o.ct_set === 'set' ? $$('.ct-box', f).filter(function (x) { return x.checked; }).map(function (x) { var pi = $('.ct-pct[data-id="' + x.value + '"]', f); return pi && pi.value !== '' ? { staffId: x.value, pct: pi.value } : null; }).filter(Boolean) : null;
      item.commTo = o.ct_set === 'set' ? $$('.ct-box', f).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }) : null;
      item.labourRates = $$('.lrt', f).filter(function (x) { return x.value !== ''; }).map(function (x) { return { labourId: x.dataset.id, rate: x.value }; });
      item.workRates = $$('.wr', f).filter(function (x) { return x.value !== ''; }).map(function (x) { return { workId: x.dataset.id, rate: x.value }; });
      item.machines = $$('#machRows tr', f).map(function (tr) { return { id: tr.dataset.mid || '', name: $('.mc-name', tr).value.trim(), unit: $('.mc-unit', tr).value, rate: $('.mc-rate', tr).value, roundMin: $('.mc-round', tr).value, minHours: $('.mc-min', tr).value }; }).filter(function (r) { return r.name || r.rate !== ''; });
      item.machNote = o.machNote || '';
      if (o.id) item.id = o.id; await save('parties', item);
    },
    staff: async function (f) {
      var o = collect(f), item = { name: o.name, phone: o.phone, email: o.email, type: o.type, commissionPct: o.commissionPct, commMode: o.type === 'office' ? 'none' : commRead(f).commMode, fixedRates: o.type === 'office' ? [] : commRead(f).fixedRates, payBasis: o.payBasis, fixedPay: o.fixedPay, fixedFrom: o.fixedFrom, active: o.active === 'true', father: o.father, dob: o.dob, address: o.address, aadhaar: o.aadhaar, bank: o.bank, ifsc: o.ifsc, upi: o.upi };
      if (o.id) item.id = o.id; await save('staff', item, S.pph, S.pdocs);
    },
    candcopy: async function (f) {
      var o = collect(f); if (!o.toPartyId) { setMsg('Kis party me copy karna hai wo chuniye'); return; }
      var r = await api('POST', '/api/admin/cand-copy', { ids: Object.keys(S.sel), toPartyId: o.toPartyId, rateMode: o.rateMode, leaveOld: o.leaveOld === 'true', joinDate: o.joinDate });
      S.sel = {}; S.copyRes = r; S.panel = { k: 'candcopyres' }; await load(); if (S.panel === null) S.panel = { k: 'candcopyres' }; render();
    },
    cand: async function (f) {
      var o = collect(f), item = { name: o.name, mobile: o.mobile, trade: o.trade, partyId: o.partyId, staffId: o.staffId || null, shift: o.shift || '', joinDate: o.joinDate, payRate: o.payRate, billRate: o.billRate, status: o.status, mobile2: o.mobile2, emergency: o.emergency, emergencyPhone: o.emergencyPhone, experience: o.experience, uan: o.uan, esic: o.esic, policeTill: o.policeTill, medicalTill: o.medicalTill, father: o.father, dob: o.dob, address: o.address, aadhaar: o.aadhaar, bank: o.bank, ifsc: o.ifsc, upi: o.upi };
      if (o.id) item.id = o.id;
      var r = await api('POST', '/api/admin/save', { col: 'candidates', item: item, consent: (document.getElementById('consentBox') && document.getElementById('consentBox').checked) || undefined, photo: S.pph || undefined, docs: Object.keys(S.pdocs).length ? S.pdocs : undefined });
      if (!o.id && o.days !== '' && o.days != null) await api('POST', '/api/admin/attendance', { candId: r.id, month: S.month, days: o.days });
      S.panel = null; await load(); await doneSum('candidates', r.id || o.id, o.id ? 'Candidate ki jankari save ho gayi' : 'Naya candidate jud gaya');
    },
    staffpw: async function (f) { var o = collect(f); await api('POST', '/api/admin/staff-password', { id: o.id, pass: o.pass }); S.panel = null; await load(); P.toast('Password set ho gaya. Ab approve / login chalega.'); },
    advance: async function (f) {
      var o = collect(f), kind = o.who.slice(0, 2) === 's:' ? 'staff' : 'cand';
      if (!o.who) throw new Error('Kisko advance diya wo chuniye');
      await save('advances', { kind: kind, refId: o.who.slice(2), month: S.month, amount: o.amount, date: o.date, note: o.note });
    },
    pay: async function (f) {
      var o = collect(f), row = payRows().filter(function (x) { return x.key === o.key; })[0], i = o.key.indexOf(':');
      if (!row) throw new Error('Entry nahi mili');
      if (!(o.amount > 0)) throw new Error('Rakam 0 se zyada likhein');
      if (o.amount > row.left + 0.5) throw new Error('Baaki sirf ' + inr(row.left) + ' hai. Isse zyada nahi chukaya ja sakta.');
      await save('payments', { kind: o.key.slice(0, i), refId: o.key.slice(i + 1), month: S.month, amount: o.amount, date: o.date, mode: o.mode, note: o.note });
    },
    purge: async function (f) { var o = collect(f); var r = await api('POST', '/api/admin/purge', { col: o.col, id: o.id, confirm: o.confirm, otp: o.otp }); S.panel = null; await load(); P.toast('Hamesha ke liye hata diya' + (r && r.lost ? '' : '')); },
    invadj: async function (f) { var o = collect(f), fm = f.querySelector('[name=f16a]'); await api('POST', '/api/admin/invoice-adjust', { id: o.id, tds: o.tds || 0, ret: o.ret || 0, retDue: o.retDue || '', f16a: !!(fm && fm.checked) }); S.panel = null; await load(); P.toast('TDS / retention likh diya'); },
    invret: async function (f) { var o = collect(f); await api('POST', '/api/admin/invoice-ret-release', { id: o.id, amount: o.amount, date: o.date }); S.panel = null; await load(); P.toast('Retention ki payment likh di gayi (receipt bhi ban gayi)'); },
    invpay: async function (f) { var o = collect(f); await api('POST', '/api/admin/invoice-pay', { id: o.id, amount: o.amount, date: o.date }); S.panel = null; await load(); P.toast('Payment likh di gayi (receipt bhi ban gayi)'); },
    invcancel: async function (f) { var o = collect(f); await api('POST', '/api/admin/invoice-cancel', { id: o.id, note: o.note }); S.panel = null; await load(); P.toast('Invoice cancel ho gaya. Karan list me "Cancel" filter me dikhega.'); },
    extra: async function (f) { var o = collect(f); await api('POST', '/api/admin/extra-add', { candId: o.candId, kind: o.kind, hours: o.hours, amount: o.amount, billAmt: o.billAmt, note: o.note, month: S.month }); await load(); P.toast('Jod diya gaya'); },
    khopen: async function (f) { var o = collect(f); S.khata.d = await api('POST', '/api/admin/khata-open', { month: S.khata.month, openMonth: o.openMonth, openBal: o.openBal }); render(); P.toast('Shuruat ka balance save ho gaya'); },
    company: async function (f) { var o = collect(f); await api('POST', '/api/admin/company-save', { company: { gstin: o.gstin, pan: o.pan, sac: o.sac, gstPct: o.gstPct, prefix: o.prefix, bank: o.bank } }); await load(); P.toast('Company ki jankari save ho gayi'); },
    partyadv: async function (f) { var o = collect(f); await save('receipts', { partyId: o.partyId, month: String(o.date).slice(0, 7), amount: o.amount, date: o.date, note: o.note, kind: 'advance' }); },
    receipt: async function (f) { var o = collect(f); await save('receipts', { partyId: o.partyId, month: S.month, amount: o.amount, date: o.date, note: o.note }); },
    expense: async function (f) { var o = collect(f); await save('expenses', { month: S.month, category: o.category, label: o.label, amount: o.amount }); },
    settings: async function (f) { await api('POST', '/api/admin/settings', { settings: collect(f) }); await load(); P.toast('Settings save ho gayi'); },
    partners: async function (f) {
      var o = collect(f), list = S.data.partners.map(function (p, i) { return { id: o['id' + i], name: o['name' + i], role: o['role' + i], phone: o['phone' + i], share: o['share' + i] }; });
      await api('POST', '/api/admin/partners', { list: list }); await load(); P.toast('Hissa save ho gaya');
    },
    contact: async function (f) { await api('POST', '/api/admin/contact', collect(f)); f.reset(); P.toast('OTP ki email badal di'); },
    password: async function (f) { var o = collect(f); await api('POST', '/api/admin/password', o); P.toast('Password badla. Dobara login karein.'); loginScreen(); }
  };
  async function save(col, item, photo, docs) {
    var r = await api('POST', '/api/admin/save', { col: col, item: item, photo: photo || undefined, docs: docs && Object.keys(docs).length ? docs : undefined }); S.panel = null; S.pph = ''; S.pdocs = {}; S.sph = {}; await load();
    var nw = !item.id, T = { staff: nw ? 'Naya staff ban gaya' : 'Staff ki jankari save ho gayi', parties: nw ? 'Nayi party jud gayi' : 'Party ki jankari save ho gayi' };
    if (T[col]) await doneSum(col, r.id || item.id, T[col]); else P.toast('\u2713 Save ho gaya');
  }

  /* ---------- render ---------- */
  /* Teeno partner ke login: har role ko sirf apne kaam ke tab dikhte hain (asli roak server par hai) */
  var ROLE_TABS = {
    site: ['dash', 'khoj', 'appr', 'staff', 'cands', 'machine', 'hazri', 'duty', 'scan', 'shift', 'work', 'sup', 'ids', 'ext', 'reg', 'comply', 'agr', 'kit', 'help'],
    mkt: ['dash', 'khoj', 'visit', 'madv', 'enq', 'parties', 'kit', 'remind', 'prates', 'agr', 'help'],
    bill: ['dash', 'audit', 'comply', 'pprofit', 'master', 'khata', 'visit', 'madv', 'online', 'sbi', 'money', 'gst', 'inv', 'ext', 'pay', 'reg', 'owners', 'remind', 'machine', 'help']
  };
  var ROLE_NAME = { site: 'Site prabandhan aur labour samanvay', mkt: 'Client marketing aur naye project', bill: 'Billing, GST aur accounting' };
  function myRole() { var r = S.data && S.data.role; return r && r !== 'owner' ? r : ''; }
  function myTabs() { var r = myRole(); return TABS.filter(function (t) { return r ? ROLE_TABS[r].indexOf(t[0]) >= 0 : true; }); }
  function keepScroll() { var e = $('#hzs'); S.hzKeep = e ? e.scrollLeft : null; }
  /* jin tab ka hisaab "Mahina" se chalta hai, unke upar saaf patti: kaun sa mahina dikh raha hai + pichhla / is mahine / agla */
  var MONTH_TABS = { pprofit: 1, /* audit ki apni tarikh hoti hai */ cands: 1, staff: 1, dash: 1, master: 1, hazri: 1, duty: 1, shift: 1, work: 1, pay: 1, sup: 1, money: 1, ext: 1, reg: 1, owners: 1, efund: 1, machine: 1, parties: 1, online: 1, comply: 1 };
  /* purane mahine ka record server se mangakar list me jodna (invoices / forms): 10 saal purana bhi dikhe */
  function oldFetch(kind, m) {
    return api('POST', '/api/admin/' + kind + '-month', { month: m }).then(function (r) {
      S.stash = S.stash || { invoices: {}, forms: {} }; (r[kind] || []).forEach(function (x) { S.stash[kind][x.id] = x; });
      render();
    }).catch(function (e) { P.toast('Purana record nahi aaya: ' + (e.message || '')); });
  }
  function ensureOld(kind, m) { S.oldDone = S.oldDone || {}; var k = kind + m; if (!m || S.oldDone[k] || !S.data || m >= monthShift(String(S.data.today || '').slice(0, 7), -15)) return; S.oldDone[k] = 1; oldFetch(kind, m); }
  /* chalu data + purane mahine jo mangwaye gaye (refresh par bhi bane rehte hain) */
  function allOf(kind) {
    var have = {}, out = []; ((S.data && S.data[kind]) || []).forEach(function (x) { have[x.id] = 1; out.push(x); });
    var st = (S.stash && S.stash[kind]) || {}; Object.keys(st).forEach(function (id) { if (!have[id]) out.push(st[id]); });
    return out.sort(function (a, b) { return String(b.date || b.createdAt || '').localeCompare(String(a.date || a.createdAt || '')); });
  }
  function monthShift(m, d) { var y = +m.slice(0, 4), k = +m.slice(5, 7) - 1 + d; y += Math.floor(k / 12); k = ((k % 12) + 12) % 12; return y + '-' + ('0' + (k + 1)).slice(-2); }
  function monthBar() {
    if (!MONTH_TABS[S.tab]) return '';
    var cur = String((S.data && S.data.today) || '').slice(0, 7), isCur = S.month === cur;
    return '<div class="note monthbar"><span>Abhi <b>' + esc(P.monthName(S.month)) + '</b> ka hisaab dikh raha hai' + (isCur ? ' (chalu mahina)' : (S.month < cur ? ' (purana mahina)' : ' (aane wala mahina)')) + '.</span> <button class="btn sm sec" data-act="mshift" data-id="-1">&larr; Pichhla mahina</button>' + (isCur ? '' : '<button class="btn sm sec" data-act="mshift" data-id="0">Chalu mahina</button>') + '<button class="btn sm sec" data-act="mshift" data-id="1">Agla mahina &rarr;</button></div>';
  }
  function render() {
    shell(true);
    if (!myTabs().some(function (t) { return t[0] === S.tab; })) S.tab = 'dash';
    tabPut(S.tab);
    if (!S.tabRestored) { S.tabRestored = 1; var tt = S.tab; if (tt === 'sec') secLoad().then(render, function () {}); else if (tt === 'master' && !S.master.d) masterLoad().then(render, function () {}); else if (tt === 'khata') khataLoad().then(render, function () {}); }
    $('#tabs').innerHTML = myTabs().map(function (t) { return '<button data-act="tab" data-id="' + t[0] + '" aria-current="' + (t[0] === S.tab) + '">' + t[1] + (t[0] === 'sec' && S.data.sec && S.data.sec.n ? ' <span class="pill bad">' + S.data.sec.n + '</span>' : '') + (t[0] === 'enq' && newEnq() ? ' <span class="pill warn">' + newEnq() + '</span>' : '') + (t[0] === 'agr' && newForms() ? ' <span class="pill warn">' + newForms() + '</span>' : '') + (t[0] === 'appr' && S.data.pendingCount ? ' <span class="pill warn">' + S.data.pendingCount + '</span>' : '') + '</button>'; }).join('');
    $('#month').value = S.month;
    var pn = S.panel ? '<div class="panel" id="panel">' + PANELS[S.panel.k](S.panel.id) + '</div>' : '';
    var ae = document.activeElement, keepId = ae && (ae.id === 'fq' || ae.id === 'kjq') ? ae.id : '', keep = keepId ? ae.selectionStart : null;
    var vfb = S.tab === 'dash' && S.data.visitFollow && S.data.visitFollow.length && myTabs().some(function (t) { return t[0] === 'visit'; }) ? '<div class="note warn">Marketing follow-up baaki / aane wale: <b>' + S.data.visitFollow.length + '</b> &nbsp;<button class="btn sm" data-act="tab" data-id="visit">Diary kholein</button></div>' : '';
    $('#app').innerHTML = pn + vfb + (myRole() ? '<div class="note">Aap <b>' + esc(ROLE_NAME[myRole()]) + '</b> ke login se hain. Aapko sirf is kaam ke tab dikhte hain; aapki har entry ka log "Overview" me dikhta hai.</div>' : '') + secBanner() + monthBar() + V[S.tab]();
    if (window.A2ZDash && S.tab === 'dash') window.A2ZDash.count($('#app'));
    if (S.tab === 'help' && window.A2ZHelp) window.A2ZHelp.mount($('#helpBox'), 'admin', { ai: function (q, kb, hist) { return api('POST', '/api/admin/ai', { q: q, kb: kb, hist: hist, month: S.month }); }, quick: ['a-setup', 'a-cand-admin', 'a-hazri', 'a-paid', 'a-money', 'a-staff-approve', 'a-excel'], hello: 'Admin ke saare kaam: staff / candidate approve karna, hazri, advance, kise kitna chukaya, owners ka hissa, Excel, backup. Apna sawal likhein ya chunein.' });
    if (S.tab !== 'scan' && window.A2ZScan) window.A2ZScan.stop();
    if (S.tab === 'scan' && window.A2ZScan && $('#scHost')) window.A2ZScan.mount($('#scHost'), { punch: function (code) { return api('POST', '/api/admin/scan-punch', { code: code }); }, photo: function (id) { return api('POST', '/api/admin/photo', { kind: 'cand', id: id }).then(function (r) { return r.photo || ''; }); }, faceList: function () { return api('POST', '/api/admin/face-list', {}); }, faceSave: function (code, d, consent) { return api('POST', '/api/admin/face-save', { code: code, d: d, consent: consent }); }, faceDel: function (code) { return api('POST', '/api/admin/face-del', { code: code }); }, report: function (o) { return api('POST', '/api/admin/scan-report', o); } });
    if (S.tab === 'naksha' && window.A2ZNaksha && $('#nkHost')) window.A2ZNaksha.mount($('#nkHost'), { read: function (b) { return api('POST', '/api/admin/naksha-read', b); }, files: { parties: function () { return S.data.parties.map(function (p) { return { id: p.id, name: p.name }; }); }, save: function (b) { return api('POST', '/api/admin/nk-save', b); }, list: function (b) { return api('POST', '/api/admin/nk-list', b); }, get: function (id) { return api('POST', '/api/admin/nk-get', { id: id }); }, del: function (id) { return api('POST', '/api/admin/nk-del', { id: id }); } } });
    if (S.panel && S.panel.k === 'bulkadv' && window.A2ZBulkAdv && $('#bulkHost')) {
      var pn2 = {}; S.data.parties.forEach(function (p) { pn2[p.id] = p.name; });
      window.A2ZBulkAdv.mount($('#bulkHost'), { cands: S.data.candidates.filter(function (c) { return c.status !== 'left'; }).map(function (c) { return { id: c.id, name: c.name, trade: c.trade, serial: c.serial, partyId: c.partyId, partyName: pn2[c.partyId] || '' }; }),
        state: (S.ba = S.ba || { sel: {}, amt: {}, common: '', q: '', party: '', date: S.data.today, note: '' }),
        close: function () { S.panel = null; S.ba = null; render(); },
        save: function (items, date, note) { return api('POST', '/api/admin/advance-bulk', { items: items, date: date, note: note }); },
        done: async function (r) { S.panel = null; S.ba = null; await load(); P.toast('\u2713 ' + r.count + ' candidate ko advance (kul \u20b9' + r.total + ') darj hua' + (r.skipped.length ? '. ' + r.skipped.length + ' pehle se darj the, chhod diye' : '') + (r.warn.length ? '. Dhyan: ' + r.warn.length + ' ka advance kamai se zyada hai' : '')); } });
    }
    if (S.panel && S.panel.k === 'party') { var pf = $('form[data-form=party]'); if (pf) rcAuto(pf); }
    if (S.panel) { var el = $('#panel'); if (el && S.panel.fresh) { el.scrollIntoView({ block: 'start' }); S.panel.fresh = false; } }
    if (S.hzKeep != null) { var hs = $('#hzs'); if (hs) hs.scrollLeft = S.hzKeep; S.hzKeep = null; }
    if (keep !== null) { var q = $('#' + keepId); if (q) { q.focus(); q.setSelectionRange(keep, keep); } }
    tblXl();
  }


  /* ---------- Har table ke upar Excel button (Duty, Payouts, Owners, Reminder, Emergency Fund): jo table screen par dikhti hai wahi Excel me ---------- */
  var XL_TABS = { duty: 1, pay: 1, owners: 1, remind: 1, efund: 1 };
  function tblHead(t) {
    var card = t.closest('.card'), e = card ? card.querySelector('h2,h3,h4,b') : null, n = t.closest('.scroll') || t;
    if (!e || (card && card.querySelectorAll('table').length > 1)) { var x = n.previousElementSibling; while (x && !/^H[2-4]$/.test(x.tagName)) x = x.previousElementSibling; if (x) return x.textContent; var y = (card || n).previousElementSibling; while (y && !/^H[2-4]$/.test(y.tagName)) y = y.previousElementSibling; if (y) return y.textContent; }
    return e ? e.textContent : 'Table';
  }
  function tblXl() {
    if (!XL_TABS[S.tab]) return;
    var app = $('#app'); if (!app) return; var i = 0;
    Array.prototype.forEach.call(app.querySelectorAll('table'), function (t) {
      if (t.closest('#panel') || t.querySelector('input,select')) return;
      var card = t.closest('.card') || t.parentNode; t.setAttribute('data-xi', i);
      if (card.querySelector('[data-act^="x"]') && card.querySelectorAll('table').length === 1) { i++; return; }
      var w = t.closest('.scroll') || t, b = document.createElement('div'); b.className = 'row';
      b.innerHTML = '<button class="btn sm sec" data-act="xtbl" data-i="' + i + '">Excel (ye table)</button>'; w.parentNode.insertBefore(b, w); i++;
    });
  }
  KA.xexp = function () {
    var a = [['Prakar', 'Vivaran', 'Rakam']]; (S.data.expenses || []).forEach(function (e) { a.push([e.category === 'office' ? 'Office salary' : 'Anya', e.label, e.amount]); });
    xbook([{ name: 'Kharch', rows: a, title: 'Is mahine ke kharch (' + P.monthName(S.month) + ')' }], 'A2Z-kharch');
  };
  KA.xtbl = function (b) {
    var t = $('#app table[data-xi="' + b.dataset.i + '"]'); if (!t) return;
    var num = function (v) { var c = String(v).replace(/[\u20b9,\s]/g, '').replace(/^\u2212/, '-'); return /^-?\d+(\.\d+)?$/.test(c) && c !== '' ? Number(c) : v; };
    var cols = [], hs = t.querySelectorAll('thead th'); Array.prototype.forEach.call(hs, function (th, k) { if (th.textContent.trim() || !t.querySelector('tbody button')) cols.push(k); });
    var cleanBtn = function (td) { var c = td.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('button,.link-box'), function (x) { x.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); };
    var rows = hs.length ? [Array.prototype.map.call(hs, function (th, k) { return th.textContent.trim(); }).filter(function (v, k) { return cols.indexOf(k) >= 0; })] : [];
    Array.prototype.forEach.call(t.querySelectorAll('tbody tr, tfoot tr'), function (tr) { var tds = tr.children, r = [], k = 0; Array.prototype.forEach.call(tds, function (td) { var span = +td.colSpan || 1, v = num(cleanBtn(td)); if (cols.indexOf(k) >= 0 || !hs.length) r.push(v); for (var j = 1; j < span; j++) { k++; if (cols.indexOf(k) >= 0) r.push(''); } k++; }); if (r.some(function (v) { return v !== ''; })) rows.push(r); });
    var title = tblHead(t).replace(/\s+/g, ' ').trim(), nm = title.replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 28) || 'Table';
    xbook([{ name: nm, rows: rows, title: title, total: false }], 'A2Z-' + (S.tab) + '-' + nm.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20));
  };

  /* ---------- exports ---------- */
  function exportRows(lines, withPool) {
    var head = ['Naam', 'Party', 'Trade', 'Staff', 'Din', 'Wage', 'Company bill'].concat(withPool ? ['Pool', 'Commission', 'GST', 'Net'] : []);
    return [head].concat(lines.map(function (l) { return [l.name, l.partyName, l.trade, whoS(l.staffId, l.staffName), l.days, l.pay, l.bill].concat(withPool ? [l.pool, l.commission, l.gst, l.net] : []); }));
  }
  var XW = [24, 18, 14, 16, 8, 12, 14, 12, 12, 10, 12];
  function dayHead(n) { var a = []; for (var i = 1; i <= n; i++) a.push(String(i)); return a; }
  function hzSheetRows(pids) {
    var n = dim(S.month), h = S.data.hazri || {}, rows = [['Party', 'Naam', 'Trade'].concat(dayHead(n), ['Kul din'])], cnt = [['Party'].concat(dayHead(n), ['Kul din (man-days)'])];
    pids.forEach(function (pid) {
      var p = party(pid), tot = [], sum = 0, i; for (i = 0; i < n; i++) tot.push(0);
      hzCands(pid).forEach(function (c) {
        var mk = (S.hz && S.hz.key === pid + '|' + S.month && S.hz.marks[c.id]) || pad31(h[c.id]), row = [p.name, c.name, c.trade], d = 0;
        for (i = 0; i < n; i++) { var v = mk[i] === '1' ? 1 : mk[i] === 'h' ? 0.5 : 0; row.push(v === 1 ? 'P' : v === 0.5 ? '½' : ''); tot[i] += v; d += v; }
        row.push(d); rows.push(row);
      });
      sum = tot.reduce(function (a, b) { return a + b; }, 0); cnt.push([p.name].concat(tot, [sum]));
    });
    return { rows: rows, cnt: cnt, w: [22, 22, 14].concat(dayHead(n).map(function () { return 4; }), [9]) };
  }
  function allSheets() {
    var d = S.data, r = d.report, f = r.firm, n = dim(S.month);
    var hz = hzSheetRows(d.parties.map(function (p) { return p.id; }));
    var st = [['Naam', 'Prakar', 'Commission ka tareeka', 'Candidates', 'Din', 'Candidates ka wage', 'Pool', 'Commission', 'GST kata', 'Net milega', 'Fixed payment']].concat(r.byStaff.map(function (x) { return [x.name, TYPE[x.type] || x.type, cmLabel(x), x.candidates, x.days, x.pay, x.pool, x.commission, x.gst, x.net, x.fixed]; }));
    var pt = [['Party', 'Candidates', 'Din', 'Bill', 'Wage', 'Margin', 'Company %', 'Pool', 'Milna chahiye', 'Mil chuka', 'Baaki']].concat(r.byParty.map(function (p) { return [p.name, p.headcount, p.days, p.bill, p.pay, p.margin, p.bonus, p.pool, p.receivable, p.received, p.due]; }));
    var ord = [['Kram', 'Kisko', 'Rakam']].concat([[1, 'Candidates ko wage (kul)', f.pay]], r.byParty.map(function (p) { return ['', '   ' + p.name, p.pay]; }),
      [[2, 'Staff / Supplier ko (GST ke baad + fixed)', r.byStaff.reduce(function (a, x) { return a + x.net + x.fixed; }, 0)]], r.byStaff.map(function (x) { return ['', '   ' + x.name, x.net + x.fixed]; }),
      [[3, 'Emergency fund (' + f.emergencyPct + '% net profit)', f.emergency], [4, 'Teeno owners me barabar', f.ownersNet]], r.owners.map(function (o) { return ['', '   ' + o.name, o.amount]; }));
    return [
      { name: 'Hazri (roz)', rows: hz.rows, widths: hz.w },
      { name: 'Party din-wise ginti', rows: hz.cnt, widths: [22].concat(dayHead(n).map(function () { return 4; }), [18]) },
      { name: 'Candidate hisaab', rows: exportRows(r.lines, true), widths: XW },
      { name: 'Staff payout', rows: st, widths: [22, 18, 6, 11, 8, 18, 12, 12, 10, 12, 14] },
      { name: 'Company-wise', rows: pt, widths: [22, 11, 8, 12, 12, 12, 12, 12, 14, 12, 12] },
      { name: 'Payment kram', rows: ord, widths: [8, 44, 14] },
      { name: 'Owners ka hissa', rows: ownersRows(), widths: [46, 16] },
      { name: 'Party-wise hisaab', rows: partyRows(), widths: [22, 11, 8, 12, 14, 14, 12, 12, 14, 12, 12, 12, 12] },
      { name: 'Staff-wise hisaab', rows: staffRows(), widths: [22, 22, 11, 8, 16, 12, 10, 12, 12, 12] },
      { name: 'Aaya-gaya', rows: flowRows(), widths: [46, 16] },
      { name: 'Chukaya (paid)', rows: [['Kisko', 'Prakar', 'Dena tha', 'Chukaya', 'Baaki']].concat(payRows().map(function (x) { return [x.name, x.kind === 'cand' ? 'Candidate' : x.kind === 'staff' ? 'Staff' : 'Owner', x.due, x.paid, x.left]; })), widths: [26, 12, 14, 14, 14] },
      { name: 'Payment record', rows: [['Tarikh', 'Kisko', 'Tareeka', 'Note', 'Rakam']].concat(S.data.payments.map(function (p) { return [P.dd(p.date), payName(p), MODE[p.mode] || p.mode, p.note, p.amount]; })), widths: [12, 28, 12, 26, 14] },
      { name: 'Advance', rows: [['Tarikh', 'Kisko', 'Naam', 'Note', 'Rakam']].concat(d.advances.map(function (a) { var w = a.kind === 'staff' ? staff(a.refId) : d.candidates.filter(function (c) { return c.id === a.refId; })[0]; return [P.dd(a.date), a.kind === 'staff' ? 'Staff' : 'Candidate', w ? w.name : '', a.note, a.amount]; })), widths: [12, 12, 24, 26, 12] },
      { name: 'Kharch', rows: [['Prakar', 'Vivaran', 'Rakam']].concat(d.expenses.map(function (e) { return [e.category === 'office' ? 'Office salary' : 'Anya', e.label, e.amount]; })), widths: [16, 36, 14] }
    ];
  }
  function partyRows() {
    var r = S.data.report, rows = [['Party', 'Candidates', 'Din', 'Company bill', 'Company commission', 'Candidates ka wage', 'Margin', 'Pool', 'Staff commission', 'Firm ka hissa', 'Aana', 'Aaya', 'Baaki']];
    r.byParty.forEach(function (p) { var sc = r.lines.filter(function (l) { return l.partyId === p.id; }).reduce(function (a, l) { return a + l.commission; }, 0); rows.push([p.name, p.headcount, p.days, p.bill, p.bonus, p.pay, p.margin, p.pool, sc, Math.round((p.pool - sc) * 100) / 100, p.receivable, p.received, p.due]); });
    return rows;
  }
  function staffRows() {
    var r = S.data.report, rows = [['Staff', 'Party', 'Candidates', 'Din', 'Candidates ka wage', 'Commission', 'GST', 'Net (fixed sahit)', 'Advance', 'Baaki dena']];
    r.byStaff.forEach(function (s) {
      var sa = S.data.advances.filter(function (a) { return a.kind === 'staff' && a.refId === s.id; }).reduce(function (a, x) { return a + x.amount; }, 0);
      rows.push([s.name, 'Kul', s.candidates, s.days, s.pay, s.commission, s.gst, s.net + s.fixed, sa, Math.round((s.net + s.fixed - sa) * 100) / 100]);
      var parts = {}; r.lines.filter(function (l) { return l.staffId === s.id; }).forEach(function (l) { var q = parts[l.partyId] || (parts[l.partyId] = [s.name, l.partyName, 0, 0, 0, 0, 0, 0, '', '']); q[2]++; q[3] += l.days; q[4] += l.pay; q[5] += l.commission; q[6] += l.gst; q[7] += l.net; });
      Object.keys(parts).forEach(function (k) { rows.push(parts[k]); });
    });
    return rows;
  }
  function flowRows() {
    var m = money(), rows = [['Hisaab', 'Rakam'], ['Companies se aana (kul)', m.recv], ['Aa chuka', m.got], ['Advance de chuke (staff)', m.advS], ['Advance de chuke (candidate)', m.advC], ['Kharch likha (office + anya)', m.kharch], ['Asli chukaya (cash / UPI / bank)', S.data.payments.reduce(function (a, p) { return a + p.amount; }, 0)], ['--- Jo paisa aayega wo kahan jayega ---', '']];
    m.out.forEach(function (x) { rows.push([x[0], x[1]]); }); rows.push(['Kul jana', m.total]); return rows;
  }
  function ownersRows() {
    var r = S.data.report, f = r.firm;
    return [['Hisaab', 'Rakam'], ['Company ka kul bill', f.bill], ['Candidates ko wage', f.pay], ['Margin', f.margin], ['Company ka commission', f.bonus], ['Pool', f.pool], ['Staff / supplier ka commission', f.staffCommission], ['Firm ka hissa', f.firmShare],
      ['GST firm ke hisse par', f.gstOnFirm], ['Site supervisor fixed', f.fixedPay], ['Office salary', f.officeSalaries], ['Anya kharch', f.otherExpenses], ['Net profit', f.distributable], ['Emergency fund (' + f.emergencyPct + '%)', f.emergency], ['Teeno me baantne ke liye bacha', f.ownersNet]]
      .concat(r.owners.map(function (o) { return [o.name + ' (' + o.role + ')', o.amount]; }));
  }
  /* Standard company format: har sheet par company naam, heading, period, total aur signature */
  var XT = { 'Party hisaab': 'Party Ledger', 'Advance list': 'Party Advance Entries', 'Enquiry': 'Website Enquiry Register', 'Website rates': 'Website Rates List', 'Hazri (roz)': 'Daily Attendance Register', 'Party din-wise ginti': 'Party-wise Man-days Summary', 'Candidate hisaab': 'Candidate-wise Payment Statement', 'Staff payout': 'Staff / Supplier Commission Statement',
    'Company-wise': 'Party-wise Billing Summary', 'Payment kram': 'Payment Sequence Statement', 'Owners ka hissa': 'Owners Profit Share Statement', 'Party-wise hisaab': 'Party-wise Account Statement', 'Staff-wise hisaab': 'Staff-wise Account Statement',
    'Aaya-gaya': 'Cash Inflow & Outflow Statement', 'Chukaya (paid)': 'Payments Made Statement', 'Payment record': 'Payment Register', 'Advance': 'Advance Register', 'Kharch': 'Expense Register', 'Supplier': 'Manpower Supplier Statement',
    'Site-wise': 'Site-wise Deployment Report', 'Candidates': 'Candidates List', 'Party': 'Client Party List', 'Staff': 'Staff List', 'Suraksha alerts': 'Security Alert Report', 'Hazri': 'Daily Attendance Register', 'Daily Kaam': 'Daily Work & Labour Cost Statement', 'Duty': 'Staff Duty (IN / OUT) Register', 'Kul jod': 'Overall Business Summary (Since Start)', 'Mahine-wise': 'Month-wise Business Summary', 'Sab entries': 'All Entries Register (Since Start)', 'Staff-wise': 'Staff-wise Attendance (Duty)', 'Party-wise': 'Party-wise Work & Labour Summary', 'Jagah-wise': 'Site-wise Work & Labour Summary', 'Team-wise': 'Team-wise Work & Labour Summary', 'Din-wise': 'Day-wise Work & Labour Summary', 'Din-wise ginti': 'Day-wise Man-days Summary' };
  var XNT = { 'Payment kram': 1, 'Staff-wise hisaab': 1, 'Owners ka hissa': 1, 'Aaya-gaya': 1, 'Suraksha alerts': 1, 'Party': 1, 'Candidates': 1, 'Staff': 1, 'Supplier': 1, 'Company khoj': 1, 'Candidate khoj': 1 };
  function xbook(sheets, name) {
    var meta = { period: P.monthName(S.month) };
    sheets = sheets.map(function (sh) { return { name: sh.name, rows: sh.rows, widths: sh.widths, title: sh.title || XT[sh.name] || sh.name, total: XNT[sh.name] ? false : sh.total, totalHeaders: sh.totalHeaders }; });
    P.download(A2ZXlsx.writeBook(sheets, meta), name + (/\d{4}-\d{2}$/.test(name) ? '' : '-' + S.month) + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); }

  /* "Sudhar chahiye" me pade Daily Kaam bill me nahi judte: admin ko saaf dikhao */
  function holdNote(pid) {
    var n = 0, v = 0; ((S.data && S.data.worklogs) || []).forEach(function (l) { if (l.partyId === pid && l.status === 'sudhar') { n++; v += Number(l.value) || 0; } });
    return n ? ' <b class="bad">' + n + ' entry (' + inr(Math.round(v * 100) / 100) + ') "Sudhar chahiye" me hain, isliye bill me nahi judi. Unhe "Theek hai" karein ya staff se sudhar karwayein.</b>' : '';
  }
  async function apStaffDo(id) {
      var box = $('#apb-' + id), cr = commRead(box);
      if (!cr.commMode) throw new Error('Pehle commission ka tareeka chuniye (percent / fixed rate / koi hissa nahi)');
      if (cr.commMode === 'fixed' && !cr.fixedRates.length) throw new Error('Fixed rate chuna hai to kam se kam ek trade ka rate likhiye');
      await api('POST', '/api/admin/staff-approve', { id: id, type: $('#aty-' + id).value, commMode: cr.commMode, fixedRates: cr.fixedRates, commissionPct: $('[name=commissionPct]', box).value });
  }
  /* Approvals: tick karke "chune hue sab ek saath" approve / reject */
  function tkBar(g, noun) {
    return '<div class="row between tkbar"><label class="row"><input type="checkbox" data-act="tkall" data-g="' + g + '" aria-label="Sab chunein"> <b>Sab chunein</b></label><span class="mu" id="tkc-' + g + '">0 chune</span><span class="row"><button class="btn sm" data-act="tkgo" data-g="' + g + '" data-ok="1">Chune hue approve karein</button>' + (g === 'work' ? '' : '<button class="btn sm sec" data-act="tkgo" data-g="' + g + '" data-ok="0">Chune hue reject / wapas</button>') + '</span></div>';
  }
  function tkBox(g, id, m) { return '<input type="checkbox" data-act="tk" data-g="' + g + '" data-id="' + esc(id) + '"' + (m ? ' data-m="' + esc(m) + '"' : '') + ' aria-label="Chunein">'; }
  function tkCount(g) { var n = document.querySelectorAll('[data-act=tk][data-g="' + g + '"]:checked').length, e = document.getElementById('tkc-' + g); if (e) e.textContent = n + ' chune'; return n; }
  function invErr(m) { S.errMsg = m; S.panel = { k: 'errmsg', id: '', fresh: true }; render(); }
  P.backGuard(function () {
    if (P.closeTopModal()) return true;
    if (!S.data) return false;
    if (S.dstate && (S.dstate.view || S.dstate.close)) { S.dstate.view = null; S.dstate.close = null; render(); return true; }
    if (S.panel) { S.panel = null; render(); return true; }
    if (S.tab !== 'dash') { S.tab = 'dash'; render(); return true; }
    return false;
  });

  /* ---------- events ---------- */
  function docRefresh() { var el = document.querySelector('.docslots'); if (el && S.panel) { var rec = S.panel.k === 'staff' ? staff(S.panel.id) : cand(S.panel.id); el.outerHTML = P.docSlots(S.panel.id && rec ? rec.docKeys : [], S.pdocs, !!S.panel.id); } }
  var A = {
    olall: function () { olRows().forEach(function (r) { S.online.sel[r.key] = true; }); render(); },
    olnone: function () { S.online.sel = {}; render(); },
    olneftsel: function () { S.online.sel = {}; olRows().forEach(function (r) { if (r.bankOk) S.online.sel[r.key] = true; }); render(); },
    olpaid: async function (b) { var r = olRows().filter(function (x) { return x.key === b.dataset.key; })[0]; if (!r) { P.toast('Ye entry nahi mili'); return; } if (!confirm(r.name + ' ko ' + inr(r.left) + ' UPI se chala gaya? Haan to OK dabayein.')) return; await olMark([r], 'upi', 'UPI'); },
    olneftcsv: function () { var f = olFile(); if (!f.list.length) { P.toast('Koi sahi bank detail wala candidate nahi chuna'); return; } P.download(window.A2ZPay.csv(f.rows), 'neft-bulk-' + S.month + '.csv', 'text/csv;charset=utf-8'); },
    olneftxls: function () { var f = olFile(); if (!f.list.length) { P.toast('Koi sahi bank detail wala candidate nahi chuna'); return; } xbook([{ name: 'NEFT file', rows: f.rows, widths: [8, 30, 24, 14, 14, 14, 22], title: 'NEFT Bulk Payment (' + S.month + ')', total: false }], 'neft-bulk'); },
    olneftpaid: async function () { var rows = olChosen(true); if (!rows.length) return; if (!confirm(rows.length + ' candidate ka paisa bank se chala gaya hai? Tabhi OK dabayein. Ye sabke saamne "Chukaya" likh dega.')) return; await olMark(rows, 'bank', 'NEFT ' + S.data.today); },
    khrefresh: async function () { await khataLoad(); P.toast('Taza ho gaya'); },
    xkh: function (b) { var d = S.khata.d; if (!d) return; window.A2ZKhata.sheets(d); var sh = window.A2ZKhata.parts[b.dataset.k]; if (sh) xbook([sh], 'khata-' + b.dataset.k); },
    xkhata: function () { if (!S.khata.d) { P.toast('Pehle khata khulne dein'); return; } xbook(window.A2ZKhata.sheets(S.khata.d), 'khata'); },
    mrefresh: async function () { await masterLoad(); P.toast('Taza ho gaya'); },
    mtype: function (b) { S.master.st.type = b.dataset.id; S.master.st.page = 0; render(); },
    mpage: function (b) { S.master.st.page = Number(b.dataset.n) || 0; masterRes(); var r = $('#mres'); if (r) r.scrollIntoView({ block: 'start' }); },
    xmaster: function () { if (!S.master.d) { P.toast('Pehle dashboard khulne dein'); return; } xbook(window.A2ZMaster.sheets(S.master.d, S.master.st), 'A2Z-poora-dashboard'); },
    dduty: async function () { await load(); P.toast('Sthiti taza ho gayi'); },
    dphoto: async function (b) {
      var d = (S.data.duty.records.concat(S.data.duty.open)).filter(function (x) { return x.id === b.dataset.id; })[0], who = d ? staff(d.staffId) : null;
      S.dstate.view = { title: (who ? who.name : '') + ' - ' + (b.dataset.w === 'out' ? 'OUT' : 'IN') + ' selfie', loading: true, photo: '' }; render(); window.scrollTo(0, 0);
      try { var r = await api('POST', '/api/admin/duty-photo', { id: b.dataset.id, which: b.dataset.w }); S.dstate.view.photo = r.photo || ''; } catch (e) { P.toast(e.message); }
      S.dstate.view.loading = false; render();
    },
    dviewx: function () { S.dstate.view = null; render(); },
    dclose: function (b) { S.dstate.close = b.dataset.id; render(); var e = document.getElementById('dclosebox'); if (e) e.scrollIntoView({ block: 'center' }); },
    dclosex: function () { S.dstate.close = null; render(); },
    dclosego: async function (b) { var id = S.dstate.close; S.dstate.close = null; await api('POST', '/api/admin/duty-close', { id: id, count: b.dataset.c === '1', month: S.month }); await load(); P.toast('Duty band ho gayi'); },
    ddel: async function (b) { if (!window.confirm('Ye duty entry (selfie ke saath) hamesha ke liye hata dein?')) return; await api('POST', '/api/admin/duty-del', { id: b.dataset.id, month: S.month }); await load(); P.toast('Entry hata di'); },
    xledger: function () { var L = S.ledger; if (!L) return; var rows = [['Party', 'Kul bill', 'Machine katouti', 'Advance mila', 'Payment mila', 'Abhi bacha (baaki)']]; L.rows.forEach(function (x) { rows.push([x.name, x.bill, x.machine || 0, x.advances, x.payments, x.balance]); });
      var ad = [['Party', 'Tarikh', 'Advance rakam', 'Note']]; L.rows.forEach(function (x) { x.advList.forEach(function (a) { ad.push([x.name, a.date ? P.dd(a.date) : '', a.amount, a.note]); }); });
      xbook([{ name: 'Party hisaab', rows: rows, widths: [28, 16, 16, 16, 20], title: 'Party Ledger (Total Bill - Advance - Payment)', totalHeaders: ['Kul bill', 'Advance mila', 'Payment mila', 'Abhi bacha (baaki)'] }, { name: 'Advance list', rows: ad, widths: [28, 14, 16, 40], title: 'Party Advance Entries', totalHeaders: ['Advance rakam'] }], 'A2Z-party-hisaab'); },
    formf: function (b) { S.formF = b.dataset.f; render(); },
    formopen: function (b) { S.formOpen = S.formOpen === b.dataset.id ? null : b.dataset.id; render(); },
    formset: async function (b) { var id = b.dataset.id, inp = document.querySelector('[data-fnote="' + id + '"]'), r = await api('POST', '/api/admin/form-set', { id: id, status: b.dataset.st, note: inp ? inp.value : undefined }); await load(); P.toast(r.mailed ? 'Manzoor ho gaya; party ko email bhej di' : 'Halat badal di'); },
    formfile: async function (b) { var r = await api('POST', '/api/admin/form-file', { id: b.dataset.id, idx: +b.dataset.i }), bin = atob(r.data), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); P.download(u, r.name, r.mime); },
    formdel: async function (b) { if (S.armed !== b) { arm(b, 'Pakka hatayein? (file bhi Drive se hat jayegi)'); return; } await api('POST', '/api/admin/form-del', { id: b.dataset.id }); S.armed = null; S.formOpen = null; await load(); P.toast('Form hata diya'); },
    formprint: function (b) {
      var f = allOf('forms').filter(function (x) { return x.id === b.dataset.id; })[0]; if (!f) return;
      var w = window.open('', '_blank'); if (!w) { P.toast('Popup band hai: browser me allow karein'); return; }
      w.document.write('<!doctype html><meta charset="utf-8"><title>' + esc(window.A2ZAgr.title(f.ftype)) + '</title><style>body{font:14px/1.5 Arial,sans-serif;max-width:780px;margin:24px auto;padding:0 16px;color:#111}h1{font-size:20px;margin:0}h4{margin:18px 0 6px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:6px 8px;text-align:left;vertical-align:top}th{background:#eee;width:34%}.n{text-align:right}.sig{margin-top:60px;display:flex;justify-content:space-between}.sig div{border-top:1px solid #000;padding-top:4px;width:40%;text-align:center}</style><h1>A2Z Build Tech (All Type Manpower Supplier)</h1><div>Vivek Nagar, Ward 19, Maihar (M.P.) - 485771</div><h2>' + esc(window.A2ZAgr.title(f.ftype)) + '</h2><div>Form ki tarikh: ' + esc(String(f.createdAt).slice(0, 10)) + ' · ' + esc(formWho(f)) + '</div>' + window.A2ZAgr.detail(f).replace(/<table class="agr-detail">/, '<table>') + '<div class="sig"><div>Pehla paksh (A2Z Build Tech)</div><div>Doosra paksh</div></div>');
      w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300);
    },
    xforms: function () { var rows = [['Tarikh', 'Form', 'Naam', 'Mobile', 'Email', 'Kisne bheja', 'Halat', 'Note', 'File']]; allOf('forms').forEach(function (f) { rows.push([P.dd(String(f.createdAt).slice(0, 10)), window.A2ZAgr.title(f.ftype), f.name, f.phone, f.email, formWho(f), (window.A2ZAgr.status[f.status] || [f.status])[0], f.note, (f.files || []).length]); }); xbook([{ name: 'Agreement forms', rows: rows, widths: [14, 36, 28, 14, 28, 20, 12, 30, 8], title: 'Agreement Forms', total: false }], 'A2Z-agreement-forms'); },
    enqf: function (b) { S.enq = b.dataset.f; render(); },
    enqdel: async function (b) { if (!window.confirm('Ye enquiry hamesha ke liye hata dein?')) return; await api('POST', '/api/admin/enq-del', { id: b.dataset.id }); await load(); P.toast('Enquiry hata di'); },
    pwdone: async function (b) { await api('POST', '/api/admin/pwreset-done', { id: b.dataset.id }); await load(); P.toast('Request band ki'); },
    xenq: function () { var rows = [['Tarikh', 'Naam', 'Mobile', 'Kaam', 'Details', 'Halat', 'Note']]; (S.data.enquiries || []).forEach(function (q) { rows.push([P.dd(String(q.createdAt).slice(0, 10)), q.name, q.phone, q.work, q.msg, (ENQ[q.status] || [q.status])[0], q.note]); }); xbook([{ name: 'Enquiry', rows: rows, widths: [14, 24, 14, 30, 50, 12, 30], title: 'Website Enquiries', totalHeaders: [] }], 'A2Z-enquiry'); },
    practive: function (b) { prInit(); S.pr.push({ id: '', kind: b.dataset.k, name: b.dataset.k === 'labour' ? 'Naya trade' : 'Naya material', unit: b.dataset.k === 'labour' ? '' : 'nos', rate: 0, div: 'civil', active: true }); render(); },
    prdel: function (b) { prInit(); S.pr.splice(+b.dataset.i, 1); render(); },
    prseed: function () {
      prInit(); var D = window.A2ZData; if (!D) { P.toast('Website ki list nahi mili'); return; }
      if (S.pr.length && !window.confirm('Ye list me jo hai uski jagah website ki original list le aayegi. Aage badhein?')) return;
      var d = D.defaults(); S.pr = d.labour.map(function (r) { return { id: r.id, kind: 'labour', name: r.name, unit: '', rate: r.rate, div: r.div, active: true }; }).concat(d.mats.map(function (r) { return { id: r.id, kind: 'mat', name: r.name, unit: r.unit, rate: r.rate, div: r.div, active: true }; })); render();
    },
    prsave: async function () { prInit(); await api('POST', '/api/admin/pubrates-save', { items: S.pr }); S.pr = null; await load(); P.toast('Rate save ho gaye. Website par naye rate dikhenge.'); },
    xrates: function () { prInit(); var rows = [['Prakar', 'Naam', 'Ikai', 'Rate', 'Kaam', 'Dikhta hai']]; S.pr.forEach(function (r) { rows.push([r.kind === 'labour' ? 'Labour (per din)' : 'Material', r.name, r.unit, Number(r.rate) || 0, r.div === 'mech' ? 'Mechanical' : 'Civil', r.active === false ? 'Nahi' : 'Haan']); }); xbook([{ name: 'Website rates', rows: rows, widths: [18, 34, 10, 12, 14, 12], title: 'Website Rates', totalHeaders: [] }], 'A2Z-website-rates'); },
    xduty: function () { var d = S.data.duty || { records: [] }; xbook(window.A2ZDuty.sheets(d, S.data.staff, S.month, (S.data.report && S.data.report.byStaff) || []), 'A2Z-duty'); },
    xsup: function () { var L = supData(); if (!L.length) { P.toast('Koi manpower supplier nahi hai'); return; } xbook(supSheets(L), 'A2Z-supplier-hisaab'); },
    xsup1: function (b) { var L = supData().filter(function (x) { return x.s.id === b.dataset.id; }); if (L.length) xbook(supSheets(L), 'A2Z-supplier-' + (L[0].s.serial || 'x')); },
    docpend: function (b) { P.docOpen(S.pdocs[b.dataset.doc], b.dataset.doc); },
    docdrop: function (b) { delete S.pdocs[b.dataset.doc]; docRefresh(); },
    docview: async function (b) { var r = await api('POST', '/api/admin/photo', { kind: S.panel.k === 'staff' ? 'staff' : 'cand', id: S.panel.id, doc: b.dataset.doc }); P.docResult(r); },
    tab: async function (b) { S.tab = b.dataset.id; S.panel = null; render(); if (S.tab === 'sec') await secLoad(); if (S.tab === 'work' || S.tab === 'duty') await load(); if (S.tab === 'master' && !S.master.d) await masterLoad(); if (S.tab === 'khata') await khataLoad(); },
    secgo: function (b) { S.tab = b.dataset.id; S.panel = null; render(); },
    secack: async function (b) { await api('POST', '/api/admin/sec-ack', { id: b.dataset.id }); await secLoad(); },
    secackall: async function () { await api('POST', '/api/admin/sec-ack', { all: true }); await secLoad(); },
    secact: async function (b) {
      var k = b.dataset.k, info = SACT[k], hard = { revokeAdmin: 1, revokeStaff: 1, lockStaff: 1 }[k];
      if (hard && S.armed !== b) { arm(b, 'Pakka? Dobara dabayein'); return; }
      S.armed = null; var act = k === 'siteCheck' ? 'watch' : k, r = await api('POST', '/api/admin/sec-action', { act: act });
      if (r.relogin) { S.data = null; S.sec = null; loginScreen(); P.toast(r.msg); return; }
      P.toast(r.msg || 'Ho gaya'); await secLoad();
    },
    xsec: function () {
      var rows = [['Samay (IST)', 'Gambhirta', 'Kya hua', 'Vivaran', 'Kitni baar', 'Halat']].concat(S.sec.alerts.map(function (a) { return [secWhen(a.at), SEVL[a.sev] || a.sev, a.title, a.detail, a.count, a.status === 'new' ? 'dekhna baaki' : 'dekh liya']; }));
      xbook([{ name: 'Suraksha alerts', rows: rows, widths: [20, 14, 46, 60, 10, 14] }], 'A2Z-suraksha');
    },
    invoice: async function (b) {
      var id = b.getAttribute('data-id'), rp = S.data.report.byParty.filter(function (x) { return x.id === id; })[0], ex = ((S.data.invoices || []).filter(function (i) { return i.partyId === id && i.month === S.month && i.status !== 'cancelled' && (i.kind || 'main') === 'main'; }))[0];
      if (!window.A2ZInvoice) return;
      if (ex) return window.A2ZInvoice.view(ex, S.data.company || {});
      var pa0 = party(id) || {}; if (!rp && pa0.model !== 'measure') { invErr('Is party ka is mahine koi bill nahi bana (hazri / rate dekhein).'); return; }
      var pa = party(id) || {}, oi = otBillInfo(id, S.month), p2 = Object.assign({}, rp, { otLines: otMode(pa) === 'with' ? oi.ot : [], extraAmt: oi.other });
      var il = null; try { il = (await api('POST', '/api/admin/invoice-lines', { partyId: id, month: S.month })).lines; } catch (e) { invErr('Invoice ki lines nahi mili: ' + (e.message || '') + '. Agar "route/nahi mila" jaisa likha hai to Apps Script me Deploy > Manage deployments > Edit > New version karna baaki hai.'); return; }
      if (!il.length) { invErr(pa.model === 'measure' ? 'Is mahine is party ka Daily Kaam nahi bhara (ya sab entry "sudhar" me hai), isliye invoice nahi ban sakta.' : 'Is party ka is mahine koi bill nahi bana (hazri / rate dekhein).'); return; }
      window.A2ZInvoice.open(p2, pa, S.month, new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10), {
        company: S.data.company || {}, lines: il, note: holdNote(id),
        save: async function (v) { var r = await api('POST', '/api/admin/invoice-new', { partyId: id, month: S.month, date: v.date, gstPct: v.gstPct, sac: v.sac }); await load(); return r.invoice; }
      });
    },
    invoiceot: function (b) {
      var id = b.getAttribute('data-id'), pa = party(id) || {}, ex = ((S.data.invoices || []).filter(function (i) { return i.partyId === id && i.month === S.month && i.status !== 'cancelled' && i.kind === 'ot'; }))[0];
      if (!window.A2ZInvoice) return;
      if (ex) return window.A2ZInvoice.view(ex, S.data.company || {});
      if (otMode(pa) !== 'separate') { P.toast('Is party ka OT bill "alag" tarike par nahi hai - Edit me badlein'); return; }
      var oi = otBillInfo(id, S.month); if (!oi.ot.length) { P.toast('Is mahine is party ka koi Overtime bill nahi bana (Extras me OT likhein)'); return; }
      window.A2ZInvoice.open({ name: pa.name, trades: [], bonus: 0, otLines: oi.ot }, pa, S.month, new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10), {
        company: S.data.company || {}, kind: 'ot',
        save: async function (v) { var r = await api('POST', '/api/admin/invoice-new', { partyId: id, month: S.month, date: v.date, gstPct: v.gstPct, sac: v.sac, kind: 'ot' }); await load(); return r.invoice; }
      });
    },
    linkmake: async function (b) { var k = b.getAttribute('data-k'), r = await api('POST', '/api/admin/' + (k === 'acct' ? 'acct-link' : 'party-link'), { id: b.getAttribute('data-id') }); if (k === 'acct') S.acctTok = r.token; await load(); S.panel = k === 'acct' ? { k: 'acctlink' } : { k: 'partylink', id: b.getAttribute('data-id') }; render(); P.toast('Naya link ban gaya'); },
    exdel: async function (b) { await api('POST', '/api/admin/extra-del', { id: b.getAttribute('data-id') }); await load(); P.toast('Entry hata di gayi'); },
    linkoff: async function (b) { var k = b.getAttribute('data-k'); await api('POST', '/api/admin/' + (k === 'acct' ? 'acct-link' : 'party-link'), { id: b.getAttribute('data-id'), off: true }); if (k === 'acct') S.acctTok = ''; await load(); S.panel = k === 'acct' ? { k: 'acctlink' } : { k: 'partylink', id: b.getAttribute('data-id') }; render(); P.toast('Link band ho gaya'); },
    copylink: function (b) { var u = b.getAttribute('data-url'); try { navigator.clipboard.writeText(u).then(function () { P.toast('Link copy ho gaya'); }, function () { P.toast('Link ko dabakar chunein aur copy karein'); }); } catch (e) { P.toast('Link ko dabakar chunein aur copy karein'); } },
    invview: function (b) { var i = invById(b.getAttribute('data-id')); if (i && window.A2ZInvoice) window.A2ZInvoice.view(i, S.data.company || {}); },
    mshift: function (b) { var d = +b.getAttribute('data-id'), cur = String(S.data.today || '').slice(0, 7); S.month = d === 0 ? cur : monthShift(S.month, d); S.pend = null; var tm = $('#month'); if (tm) tm.value = S.month; guard(loadFast)(); },
    frmall: function () { S.frmMf = ''; render(); },
    invfmall: function () { S.invMf = ''; render(); },
    invf: function (b) { S.invF = b.getAttribute('data-id'); render(); },
    tdscalc: function (b) { var i = invById(b.dataset.id), pc = document.querySelector('[name=tdspct]'), t = document.querySelector('[name=tds]'); if (!i || !pc || !t || !(+pc.value > 0)) { P.toast('Pehle TDS % likhein'); return; } t.value = Math.round(i.taxable * (+pc.value) / 100 * 100) / 100; },
    invxls: function () { var rows = [['Invoice no.', 'Tarikh', 'Party', 'Party GSTIN', 'Mahina', 'SAC', 'GST %', 'Taxable', 'GST', 'Kul', 'Mila', 'TDS kata', 'Retention roka', 'Baaki', 'Halat']]; allOf('invoices').forEach(function (i) { rows.push([i.no, i.date, i.partyName, i.partyGstin, i.month, i.sac, i.gstPct, i.taxable, i.tax, i.total, i.paid, i.tds || 0, i.ret || 0, i.status === 'cancelled' ? 0 : i.total - i.paid - (i.tds || 0) - (i.ret || 0), i.status]); }); xbook([{ name: 'Invoices', rows: rows, title: 'Invoice register' }], 'invoices'); },
    regdo: function (b) { var R = window.A2ZReg, bb = R.build(S.data, S.regParty || (S.data.parties[0] && S.data.parties[0].id), S.month), w = b.getAttribute('data-id'); R.open(w === 'muster' ? R.musterHtml(bb) : w === 'wage' ? R.wageHtml(bb) : w === 'stat' ? R.statHtml(bb) : w === 'letter' ? R.lettersHtml(bb) : R.slipsHtml(bb), w !== 'slips' && w !== 'letter'); },
    regxls: function (b) { var R = window.A2ZReg, bb = R.build(S.data, S.regParty || (S.data.parties[0] && S.data.parties[0].id), S.month), w = b.getAttribute('data-id'); xbook([{ name: w === 'muster' ? 'Muster' : w === 'stat' ? 'PF-ESIC' : 'Wage', rows: w === 'muster' ? R.musterRows(bb) : w === 'stat' ? R.statTable(bb) : R.wageRows(bb), title: (w === 'muster' ? 'Muster Roll - ' : w === 'stat' ? 'PF ESIC - ' : 'Wage Register - ') + bb.party.name }], (w === 'muster' ? 'muster-roll-' : w === 'stat' ? 'pf-esic-' : 'wage-register-') + String(bb.party.name).replace(/[^A-Za-z0-9]+/g, '_')); },
    partyclone: function (b) {
      var o = party(b.dataset.id); if (!o) return; var to = o.category === 'mech' ? 'civil' : 'mech', base = o.company || String(o.name).replace(/\s*\((Civil|Mechanical)\)\s*$/i, '').replace(/\s+(Civil|Mechanical)$/i, '');
      S.pph = ''; S.pdocs = {}; S.panel = { k: 'party', id: '', fresh: true, preset: { name: base + (to === 'mech' ? ' Mechanical' : ' Civil'), contact: o.contact, phone: o.phone, email: o.email, gstin: o.gstin, address: o.address, billPct: '', basisDays: '', payDays: o.payDays == null ? '' : o.payDays, rates: [], active: true, category: to, company: base } }; render(); window.scrollTo(0, 0);
    },
    panel: function (b) { S.pph = ''; if (b.dataset.k === 'bulkadv') S.ba = null; S.pdocs = {}; S.panel = { k: b.dataset.k, id: b.dataset.id || '', fresh: true }; render(); },
    staffid: async function (b) {
      var st = staff(b.dataset.id), ph = st.hasPhoto ? await adminPhoto('staff', st.id) : '';
      P.idCardShow({ kind: 'staff', serial: st.serial || 'ID baaki', name: st.name, role: TYPE[st.type] || 'Staff', mobile: st.phone, joined: P.dd((st.approvedAt || st.createdAt || '').slice(0, 10)), photo: ph });
    },
    candid: async function (b) {
      var c = S.data.candidates.filter(function (x) { return x.id === b.dataset.id; })[0], p = party(c.partyId), ph = c.hasPhoto ? await adminPhoto('cand', c.id) : '';
      P.idCardShow({ kind: 'cand', serial: c.serial, name: c.name, role: c.trade + (p ? ' · ' + p.name : ''), mobile: c.mobile, joined: P.dd(c.joinDate), photo: ph, lines: c.emergency ? ['Emergency: ' + c.emergency + ' ' + (c.emergencyPhone || '')] : [] });
    },
    showphoto: async function (b) { var ph = await adminPhoto(b.dataset.kind, b.dataset.id); var el = $('#ph-' + (b.dataset.kind === 'staff' ? 's' : 'c') + b.dataset.id); if (el) el.innerHTML = ph ? '<img alt="photo" src="' + esc(ph) + '">' : 'Photo nahi'; },
    copyreg: function () { P.copy(location.origin + location.pathname.replace(/[^\/]*$/, '') + 'staff.html'); },
    apstaff: async function (b) {
      var id = b.dataset.id; await apStaffDo(id);
      await load(); await doneSum('staff', id, 'Staff approve ho gaya. Ab wo login kar sakta hai');
    },
    rjstaff: async function (b) { await api('POST', '/api/admin/staff-approve', { id: b.dataset.id, ok: false }); await load(); P.toast('Registration reject ho gaya'); },
    lvopen: function (b) { S.lv = { id: b.dataset.id, mode: b.dataset.mode }; render(); var e = $('#lvBox'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'center' }); },
    lvcancel: function () { S.lv = null; render(); },
    lvsave: async function () {
      var q = S.lv; if (!q) return; var d = ($('#lvDate') || {}).value, w = ($('#lvWhy') || {}).value || '';
      if (!d) { P.toast('Tarikh chunein'); return; }
      var r = await api('POST', '/api/admin/' + (q.mode === 'leave' ? 'cand-leave' : 'cand-rejoin'), q.mode === 'leave' ? { id: q.id, date: d, reason: w } : { id: q.id, date: d });
      S.lv = null; await load();
      P.toast(q.mode === 'leave' ? 'Kaam chhodna darj ho gaya. Ab auto hazri nahi lagegi.' + (r.after > 0 ? ' Dhyan: ' + r.after + ' din ki hazri us tarikh ke baad ki lagi hui hai, use Hazri tab me dekh lein.' : '') : 'Dobara join darj ho gaya. Auto hazri phir chalu.');
    },
    apcand: async function (b) { await api('POST', '/api/admin/cand-approve', { id: b.dataset.id }); await load(); await doneSum('candidates', b.dataset.id, 'Candidate approve ho gaya'); },
    rjcand: async function (b) { await api('POST', '/api/admin/cand-approve', { id: b.dataset.id, ok: false }); await load(); P.toast('Candidate reject ho gaya'); },
    apatt: async function (b) { await api('POST', '/api/admin/att-approve', { items: [{ candId: b.dataset.id, month: b.dataset.m }] }); await load(); P.toast('Hazri approve ho gayi'); },
    rjatt: async function (b) { await api('POST', '/api/admin/att-approve', { items: [{ candId: b.dataset.id, month: b.dataset.m }], ok: false }); await load(); P.toast('Hazri wapas kar di'); },
    apattall: async function () { var items = S.data.approvals.att.map(function (x) { return { candId: x.candId, month: x.month }; }); await api('POST', '/api/admin/att-approve', { items: items }); await load(); P.toast(items.length + ' hazri approve ho gayi'); },
    aprq: async function (b) { await api('POST', '/api/admin/request-decide', { id: b.dataset.id }); await load(); P.toast('Naya rate lag gaya'); },
    rjrq: async function (b) { await api('POST', '/api/admin/request-decide', { id: b.dataset.id, ok: false }); await load(); P.toast('Request mana kar di'); },
    purgeotp: async function (b) {
      var f = b.closest('form'), o = collect(f), m = f.querySelector('#msg'); m.textContent = '';
      try { b.disabled = true; var r = await api('POST', '/api/admin/purge-otp', { col: o.col, id: o.id, confirm: o.confirm }); P.toast('OTP bheja gaya: ' + (r.sent || 'admin email')); m.textContent = 'OTP ' + (r.sent || 'admin email') + ' par bheja gaya (5 minute chalega). Wo OTP neeche daalein.'; m.className = 'msg ok'; }
      catch (e) { m.textContent = e.message; m.className = 'msg'; } finally { b.disabled = false; }
    },
    closepanel: function () { S.panel = null; S.pph = ''; S.pdocs = {}; render(); },
    open: function (b) { S.open[b.dataset.id] = !S.open[b.dataset.id]; render(); },
    logout: async function () { try { await api('POST', '/api/admin/logout', {}); } catch (e) { /* ignore */ } S.data = null; loginScreen(); },
    relogin: function () { loginScreen(); },
    resend: async function () { await api('POST', '/api/admin/resend', { challenge: S.challenge }); P.toast('OTP dobara bheja'); },
    copylink: function (b) { P.copy(link(staff(b.dataset.id))); },
    newtoken: async function (b) {
      if (S.armed !== b) { arm(b, 'Pakka? purana link band ho jayega'); return; }
      await api('POST', '/api/admin/staff-token', { id: b.dataset.id }); await load(); P.toast('Naya link ban gaya. Staff ko bhejein.');
    },
    del: async function (b) {
      if (S.armed !== b) { arm(b, 'Pakka?'); return; }
      await api('POST', '/api/admin/delete', { col: b.dataset.col, id: b.dataset.id }); S.armed = null; await load(); P.toast('Hata diya');
    },
    verify: async function (b) { await api('POST', '/api/admin/save', { col: 'candidates', item: { id: b.dataset.id, verified: true } }); await load(); },
    verifyAll: async function () {
      var list = S.data.candidates.filter(function (c) { return !c.verified && c.status !== 'left'; });
      for (var i = 0; i < list.length; i++) await api('POST', '/api/admin/save', { col: 'candidates', item: { id: list[i].id, verified: true } });
      await load(); P.toast(list.length + ' candidate verify ho gaye');
    },
    addfix: function (b) { $('.fixRows', b.closest('.commbox')).insertAdjacentHTML('beforeend', fixRow()); },
    delfix: function (b) { var tb = b.closest('tbody'), tr = b.closest('tr'); if ($$('tr', tb).length > 1) tr.remove(); else $$('input', tr).forEach(function (i) { i.value = ''; }); },
    addmach: function () { $('#machRows').insertAdjacentHTML('beforeend', machRow()); },
    delmach: function (b) { b.closest('tr').remove(); },
    shxl: function () { guard(shiftXl)(); },
    shsplit: function (b) { guard(async function () { var m = b.dataset.m; if (m === 'all' && !window.confirm('Is party ke sabhi candidate ki shift dobara baant di jayegi. Aage badhein?')) return; var r = await api('POST', '/api/admin/shift-assign', { partyId: S.shp, mode: m }); await load(); P.toast('Shift baant di (' + r.r.changed + ' badle)'); })(); },
    addshift: function () { var b = $('#shRows'); if ($$('tr', b).length >= 4) { P.toast('Zyada se zyada 4 shift'); return; } b.insertAdjacentHTML('beforeend', shRow('', '', '')); },
    delshift: function (b) { b.closest('tr').remove(); },
    shifttpl: function (b) { var t = SH_TPL[b.dataset.n]; $('#shRows').innerHTML = t.map(function (x) { return shRow(x[0], x[1], x[2], x[3]); }).join(''); },
    addrate: function () { $('#rateRows').insertAdjacentHTML('beforeend', rateRow()); rcAuto($('#rateRows').closest('form')); },
    delrate: function (b) { var tr = b.closest('tr'); if ($$('#rateRows tr').length > 1) tr.remove(); else $$('input', tr).forEach(function (i) { i.value = ''; }); },
    copytext: function () { P.copy($('#remText').value); },
    logwa: function (b) { api('POST', '/api/admin/reminder', { partyId: b.dataset.id, month: S.month, channel: 'whatsapp' }).then(load).catch(function () { /* the link still opens */ }); },
    logcall: async function (b) { await api('POST', '/api/admin/reminder', { partyId: b.dataset.id, month: S.month, channel: 'call' }); S.panel = null; await load(); P.toast('Note kar liya'); },
    sendmail: async function (b) { await api('POST', '/api/admin/reminder', { partyId: b.dataset.id, month: S.month, channel: 'email', message: $('#remText').value }); S.panel = null; await load(); P.toast('Email bhej diya'); },
    backup: async function () { var r = await api('POST', '/api/admin/backup', {}); P.download(JSON.stringify(r.data, null, 1), r.name, 'application/json'); P.toast('Backup download ho gaya'); },
    xparty: function (b) { var ls = S.data.report.lines.filter(function (l) { return l.partyId === b.dataset.id; }); P.xlsxDownload(exportRows(ls, false), 'party-' + S.month + '.xlsx', 'Party', XW, 'Party-wise Candidate Statement', P.monthName(S.month)); },
    xstaff: function (b) { var ls = S.data.report.lines.filter(function (l) { return l.staffId === b.dataset.id; }); P.xlsxDownload(exportRows(ls, true), 'staff-' + S.month + '.xlsx', 'Staff', XW, 'Staff-wise Candidate Statement', P.monthName(S.month)); },
    xall: function () { xbook(allSheets(), 'A2Z-sab-hisaab'); },
    xowners: function () { xbook([{ name: 'Owners ka hissa', rows: ownersRows(), widths: [46, 16] }], 'A2Z-owners'); },
    xparties: function () {
      var rows = [['Party', 'Mobile', 'Email', 'Contact', 'Pata', 'GSTIN', 'Company %', 'Mahine ke din', 'Payment ke din', 'Halat', 'Duty shuru', 'Duty khatam', 'Staff-wise commission %', 'Rate card']].concat(S.data.parties.map(function (p) { return [p.name, p.phone, p.email || '', p.contact, p.address, p.gstin, p.billPct == null ? '' : p.billPct, p.basisDays == null ? '' : p.basisDays, p.payDays == null ? '' : p.payDays, p.active === false ? 'Band' : 'Chalu', p.dutyFrom || '', p.dutyTo || '', (p.commPcts || []).map(function (r) { var s = staff(r.staffId); return (s ? s.name : '?') + ' ' + r.pct + '%'; }).join(' | '), (p.rates || []).map(function (r) { return r.trade + ': company ' + r.bill + ' / candidate ' + r.pay; }).join(' | ')]; }));
      xbook([{ name: 'Party', rows: rows, widths: [24, 14, 24, 18, 30, 18, 10, 10, 10, 8, 10, 10, 30, 60] }], 'A2Z-parties');
    },
    kjk: function (b) { S.kj.k = b.dataset.k; S.kj.trade = ''; S.kj.st = ''; render(); },
    kjtrade: function (b) { S.kj.trade = b.dataset.t || ''; var r = $('#kjRes'); if (r) r.innerHTML = kjResult(); },
    xkhoj: function () {
      var x = kjData(), cc = kjCols(x);
      xbook([{ name: x.kind === 'party' ? 'Company khoj' : 'Candidate khoj', rows: [cc.head].concat(x.rows.map(cc.row)), widths: x.kind === 'party' ? [12, 26, 18, 14, 30, 18, 10, 10, 8] : [14, 22, 14, 16, 24, 18, 12, 8, 10] }], 'A2Z-khoj-' + (x.kind === 'party' ? 'company' : 'candidate'));
    },
    xcands: function () {
      var rows = [['Serial', 'Naam', 'Pita/pati', 'Mobile', 'Dusra mobile', 'Trade', 'Party', 'Staff', 'Joining', 'Janm tithi', 'Pata', 'Aadhaar', 'Bank', 'IFSC', 'UPI', 'Emergency', 'Emergency mobile', 'Anubhav', 'Candidate rate', 'Company rate', 'Halat', 'Approval', 'Entry date']].concat(S.data.candidates.map(function (c) { var p = party(c.partyId), t = c.staffId ? staff(c.staffId) : null; return [c.serial, c.name, c.father, c.mobile, c.mobile2, c.trade, p ? p.name : '', t ? t.name : 'Direct', c.joinDate, c.dob, c.address, c.aadhaar, c.bank, c.ifsc, c.upi, c.emergency, c.emergencyPhone, c.experience, c.payRate == null ? '' : c.payRate, c.billRate == null ? '' : c.billRate, c.status === 'left' ? 'Chhoda' : 'Chalu', c.approval, P.dt(c.createdAt)]; }));
      xbook([{ name: 'Candidates', rows: rows, widths: [14, 22, 20, 14, 14, 14, 22, 16, 12, 12, 30, 16, 18, 13, 18, 18, 14, 18, 12, 12, 9, 10, 22] }], 'A2Z-candidates');
    },
    xstafflist: function () {
      var rows = [['Staff ID', 'Naam', 'Pita/pati', 'Mobile', 'Email', 'Prakar', 'Commission ka tareeka', 'Commission %', 'Fixed rates (trade: \u20b9/din)', 'Fixed payment', 'Janm tithi', 'Pata', 'Aadhaar', 'Bank', 'IFSC', 'UPI', 'Registration', 'Halat']].concat(S.data.staff.map(function (x) { return [x.serial, x.name, x.father, x.phone, x.email, TYPE[x.type] || x.type, CMODE[x.commMode] || 'Tay nahi', x.commMode === 'percent' && x.commissionPct != null ? x.commissionPct : '', (x.fixedRates || []).map(function (r) { return r.trade + ': ' + r.rate; }).join(', '), x.fixedPay, x.dob, x.address, x.aadhaar, x.bank, x.ifsc, x.upi, x.regStatus, x.active === false ? 'Band' : 'Chalu']; }));
      xbook([{ name: 'Staff', rows: rows, widths: [14, 22, 20, 14, 24, 20, 24, 12, 24, 14, 12, 30, 16, 18, 13, 18, 12, 8] }], 'A2Z-staff');
    },
    xhazri: function () { var pid = hzActiveParty(), x = hzSheetRows([pid]); xbook([{ name: 'Hazri', rows: x.rows, widths: x.w }, { name: 'Din-wise ginti', rows: x.cnt, widths: [22].concat(x.w.slice(3, -1), [18]) }], 'A2Z-hazri'); },
    xhazriall: function () { var x = hzSheetRows(S.data.parties.map(function (p) { return p.id; })); xbook([{ name: 'Hazri', rows: x.rows, widths: x.w }, { name: 'Party din-wise ginti', rows: x.cnt, widths: [22].concat(x.w.slice(3, -1), [18]) }], 'A2Z-hazri-sab'); },
    hzcell: function (b) {
      var dr = S.hz, id = b.dataset.id, i = +b.dataset.d - 1, mk = dr.marks[id], v = mk[i], nx = v === '-' ? '1' : v === '1' ? 'h' : '-';
      dr.marks[id] = mk.slice(0, i) + nx + mk.slice(i + 1); dr.dirty[id] = true; keepScroll(); render();
    },
    hzday: function (b) {
      var dr = S.hz, i = +b.dataset.d - 1, cs = hzCands(dr.pid).filter(function (c) { return c.status !== 'left'; });
      var all = cs.length && cs.every(function (c) { return dr.marks[c.id][i] === '1'; }), nx = all ? '-' : '1';
      cs.forEach(function (c) { var mk = dr.marks[c.id]; if (mk[i] !== nx) { dr.marks[c.id] = mk.slice(0, i) + nx + mk.slice(i + 1); dr.dirty[c.id] = true; } });
      keepScroll(); render();
    },
    tk: function (b) { tkCount(b.dataset.g); },
    tkall: function (b) { document.querySelectorAll('[data-act=tk][data-g="' + b.dataset.g + '"]').forEach(function (x) { x.checked = b.checked; }); tkCount(b.dataset.g); },
    tkgo: async function (b) {
      var g = b.dataset.g, ok = b.dataset.ok !== '0', boxes = Array.prototype.slice.call(document.querySelectorAll('[data-act=tk][data-g="' + g + '"]:checked'));
      if (!boxes.length) { P.toast('Pehle tick karke chuniye'); return; }
      if (!window.confirm(boxes.length + ' ko ek saath ' + (ok ? 'approve' : 'reject / wapas') + ' karein?')) return;
      var ids = boxes.map(function (x) { return x.dataset.id; }), done = 0, fail = [];
      if (g === 'cand') { var r1 = await api('POST', '/api/admin/cand-approve', { ids: ids, ok: ok }); done = r1.done; }
      else if (g === 'att') { var r2 = await api('POST', '/api/admin/att-approve', { items: boxes.map(function (x) { return { candId: x.dataset.id, month: x.dataset.m }; }), ok: ok }); done = r2.done; }
      else if (g === 'rq') { var r3 = await api('POST', '/api/admin/request-decide', { ids: ids, ok: ok }); done = r3.done; }
      else if (g === 'staff') {
        for (var i = 0; i < ids.length; i++) {
          try { if (ok) await apStaffDo(ids[i]); else await api('POST', '/api/admin/staff-approve', { id: ids[i], ok: false }); done++; }
          catch (e) { var st = S.data.approvals.staff.filter(function (x) { return x.id === ids[i]; })[0]; fail.push((st ? st.name : ids[i]) + ': ' + (e.message || 'nahi hua')); }
        }
      }
      await load();
      if (fail.length) { S.errTitle = 'Kuch approve nahi hue'; S.errMsg = done + ' ho gaye. Ye ruke: ' + fail.join(' | '); S.panel = { k: 'errmsg', id: '', fresh: true }; render(); }
      else P.toast('\u2713 ' + done + (ok ? ' approve ho gaye' : ' reject / wapas ho gaye'));
    },
    selc: function (b) { if (b.checked) S.sel[b.dataset.id] = 1; else delete S.sel[b.dataset.id]; selUpd(); },
    selall: function (b) { candList().slice(0, 400).forEach(function (c) { if (b.checked) S.sel[c.id] = 1; else delete S.sel[c.id]; }); var rs = $('#candRes'); if (rs) rs.innerHTML = candTable(candList()); selUpd(); },
    selclear: function () { S.sel = {}; var rs = $('#candRes'); if (rs) rs.innerHTML = candTable(candList()); selUpd(); },
    tmsave: async function () {
      var T = S.tm, ids = Object.keys(T.dirty); if (!ids.length) return;
      await api('POST', '/api/admin/times-save', { date: T.date, items: ids.map(function (id) { return { candId: id, inT: T.vals[id][0], outT: T.vals[id][1] }; }) });
      var keep = S.hzParty, kd = T.date; await load(); S.hzParty = keep; S.tmDate = kd; S.tm = null; render(); P.toast('IN / OUT samay save ho gaya.');
    },
    otx: async function (b) {
      var r = await api('POST', '/api/admin/ot-to-extra', { month: S.month, candId: b.dataset.id }), keep = S.hzParty; await load(); S.hzParty = keep; render();
      P.toast('Overtime ' + r.extra.hours + ' ghante (' + inr(r.extra.amount) + ') Extras me jud gaya');
    },
    autofill: async function () {
      var r = await api('POST', '/api/admin/autohazri-fill', { month: S.month }), keep = S.hzParty; await load(); S.hzParty = keep;
      P.toast(r.filled ? r.filled + ' IN/OUT entry bhari gayi (party ke duty samay par, ' + r.days + ' din).' : 'Koi khali IN/OUT nahi mila (sab bhara hua hai).');
    },
    hzsave: async function () {
      var dr = S.hz, ids = Object.keys(dr.dirty); if (!ids.length) return;
      await api('POST', '/api/admin/hazri-save', { month: S.month, items: ids.map(function (id) { return { candId: id, marks: dr.marks[id] }; }) });
      var keep = S.hzParty; await load(); S.hzParty = keep; P.toast('Hazri save ho gayi. Hisaab badal gaya.');
    }
  };
  function arm(b, text) {
    if (S.armed) S.armed.textContent = S.armed.dataset.label || S.armed.textContent;
    b.dataset.label = b.textContent; b.textContent = text; S.armed = b; clearTimeout(armT);
    armT = setTimeout(function () { if (S.armed === b) { b.textContent = b.dataset.label; S.armed = null; } }, 3500);
  }
  function guard(fn) { return function (a, b) { return Promise.resolve().then(function () { return fn(a, b); }).catch(function (e) { if (e && e.status === 401 && S.data) { S.data = null; loginScreen(); P.toast('Login dobara karein'); } else setMsg(e.message || String(e)); }); }; }

  Object.keys(KA).forEach(function (n) { A[n] = KA[n]; });
  Object.keys(KF).forEach(function (n) { FORMS[n] = KF[n]; });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var fn = A[b.dataset.act]; if (!fn) return;
    if (b.tagName === 'A' && b.dataset.act !== 'logwa') e.preventDefault();
    guard(fn)(b, e);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-form]'); if (!f) return;
    e.preventDefault(); setMsg('');
    var fn = FORMS[f.dataset.form]; if (fn) guard(fn)(f);
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.shp) { S.shp = t.value; render(); return; }
    if (t.dataset && t.dataset.tmsh) { var tcid = t.dataset.tmsh, tsv = t.value; guard(async function () { if (S.tm && Object.keys(S.tm.dirty).length && !window.confirm('Bina save ki IN/OUT entry hai, shift badalne par wo hat jayegi. Aage badhein?')) { render(); return; } await api('POST', '/api/admin/shift-day', { candId: tcid, date: S.tm.date, shift: tsv }); var kd2 = S.tm.date, kp = S.hzParty; await load(); S.hzParty = kp; S.tmDate = kd2; S.tm = null; render(); P.toast('Us din ki shift badal di'); })(); return; }
    if (t.dataset && t.dataset.shd) { S.shd = t.value || S.data.today; render(); return; }
    if (t.dataset && t.dataset.shday) { guard(async function () { await api('POST', '/api/admin/shift-day', { candId: t.dataset.shday, date: S.shd, shift: t.value }); await load(); P.toast('Us din ki shift badal di'); })(); return; }
    if (t.dataset && t.dataset.shc) { guard(async function () { await api('POST', '/api/admin/shift-assign', { partyId: S.shp, mode: 'set', set: (function () { var o = {}; o[t.dataset.shc] = t.value; return o; })() }); await load(); P.toast('Shift badal di'); })(); return; }
    if (t.name === 'partyId' && t.form && t.form.dataset.form === 'cand') { var cb = $('#cShiftBox'); if (cb) cb.innerHTML = shiftSel(t.value, ''); return; }
    if (t.dataset && t.dataset.tmdate) { if (S.tm && Object.keys(S.tm.dirty).length && !window.confirm('Bina save ki IN/OUT entry hai. Tarikh badalne par hat jayegi. Aage badhein?')) { t.value = S.tm.date; return; } S.tmDate = t.value; S.tm = null; render(); return; }
    if (t.classList.contains('doc-file') && t.files && t.files[0]) { var dk = t.dataset.doc, df = t.files[0]; t.value = ''; P.docFromFile(df, dk).then(function (u) { S.pdocs[dk] = u; docRefresh(); }, function (x) { if (x.message !== 'cancel') P.toast(x.message); }); return; }
    if ((t.id === 'pfile' || t.id === 'pfileCam') && t.files && t.files[0]) { P.photoFromFile(t.files[0], { kind: 'photo' }).then(function (u) { S.pph = u; var pb = $('#pbox'); if (pb) pb.innerHTML = '<img alt="photo" src="' + esc(u) + '">'; }, function (x) { P.toast(x.message); }); t.value = ''; return; }
    if (t.dataset && t.dataset.reg === 'party') { S.regParty = t.value; render(); return; }
    if (t.dataset && t.dataset.enqset) { guard(async function () { await api('POST', '/api/admin/enq-set', { id: t.dataset.enqset, status: t.value }); await load(); })(); return; }
    if (t.dataset && t.dataset.enqnote !== undefined && t.dataset.enqnote !== '') { guard(async function () { var q = (S.data.enquiries || []).filter(function (x) { return x.id === t.dataset.enqnote; })[0]; await api('POST', '/api/admin/enq-set', { id: t.dataset.enqnote, status: q ? q.status : 'new', note: t.value }); P.toast('Note save ho gaya'); })(); return; }
    if (t.dataset && t.dataset.pr !== undefined && S.pr) { var pi = +t.dataset.pr, pk = t.dataset.k; if (S.pr[pi]) S.pr[pi][pk] = pk === 'active' ? t.checked : t.value; return; }
    if (t.dataset && t.dataset.dset) { guard(async function () { var r = await api('POST', '/api/admin/duty-set', { id: t.dataset.dset, credit: Number(t.value), month: S.month }); await load(); P.toast('Ginti badal di'); })(); return; }
    if (t.dataset && t.dataset.kit) { var kk = S.kit, kd = t.dataset.kit; if (kd === 'party') { kk.party = t.value; kk.sel = {}; } else if (kd === 'sel') { if (t.checked) kk.sel[t.dataset.id] = true; else delete kk.sel[t.dataset.id]; } else if (kd === 'doc') kk.docs[t.dataset.k] = t.checked ? 1 : 0; else if (kd === 'aad') kk.aad = t.value; else if (kd === 'bnk') kk.bnk = t.value; else kk[kd] = t.checked; render(); return; }
    if (t.dataset && t.dataset.ol === 'chk') { if (t.checked) S.online.sel[t.dataset.key] = true; else delete S.online.sel[t.dataset.key]; render(); return; }
    if (t.dataset && t.dataset.kh === 'month') { if (/^\d{4}-\d{2}$/.test(t.value)) { S.khata.month = t.value; guard(khataLoad)(); } return; }
    if (t.dataset && t.dataset.p) {
      var ms = S.master.st; if (t.dataset.p === 'month') { ms.pm = t.value; var bb = window.A2ZMaster.bounds(t.value); ms.pf = bb[0]; ms.pt = bb[1]; } else { ms.pm = 'custom'; ms[t.dataset.p === 'from' ? 'pf' : 'pt'] = t.value; }
      ms.page = 0; ms.type = ''; guard(masterLoad)(); return;
    }
    if (t.dataset && t.dataset.m) { S.master.st[t.dataset.m] = t.value; S.master.st.page = 0; masterRes(); return; }
    if (t.classList.contains('cm-sel')) { commShow(t.closest('.commbox')); return; }
    if (t.name === 'type' && t.form && t.form.dataset.form === 'staff') { t.form.dataset.type = t.value; return; }
    if (t.name === 'model' || t.name === 'commKind') { var fm = t.form; if (fm) { if (t.name === 'model') fm.dataset.model = t.value; rcAuto(fm); } return; }
    if (t.classList.contains('js-days')) {
      guard(async function () { await api('POST', '/api/admin/attendance', { candId: t.dataset.id, month: S.month, days: t.value || 0 }); await load(); P.toast('Din save ho gaye'); })();
    } else if (t.name === 'kjst') { S.kj.st = t.value; S.kj.trade = ''; var kr = $('#kjRes'); if (kr) kr.innerHTML = kjResult(); } else if (t.name === 'fparty') { S.f.party = t.value; render(); } else if (t.name === 'fmon') { S.f.mon = t.value; render(); } else if (t.name === 'fsmon') { S.fsmon = t.value; render(); } else if (t.name === 'fstaff') { S.f.staff = t.value; render(); } else if (t.name === 'hzp') { S.hzParty = t.value; S.hz = null; render(); }
  });
  document.addEventListener('input', function (e) {
    var tt = e.target;
    if (tt && tt.dataset && tt.dataset.tm && S.tm) {
      var id = tt.dataset.id, v = S.tm.vals[id] || (S.tm.vals[id] = ['', '']); v[tt.dataset.tm === 'in' ? 0 : 1] = tt.value; S.tm.dirty[id] = 1;
      var st = document.querySelector('[data-tmst="' + id + '"]'); if (st) st.innerHTML = window.A2ZHours.status(tmDutyC(S.tm.pid, id), v[0], v[1]) + '<span class="pill warn">save nahi hua</span>';
      var n = Object.keys(S.tm.dirty).length, nn = $('#tmN'); if (nn) { nn.textContent = n + ' candidate ka samay save nahi hua'; nn.className = 'pill warn'; }
      var sb = document.querySelector('[data-act="tmsave"]'); if (sb) sb.disabled = false; return;
    }
    if (e.target && (e.target.classList.contains('r-pay') || e.target.classList.contains('r-comm'))) { rcAuto(e.target.form); return; }
    if (e.target && e.target.id === 'mq') { S.master.st.q = e.target.value; S.master.st.page = 0; clearTimeout(S.mT); S.mT = setTimeout(masterRes, 150); return; }
    if (e.target && e.target.id === 'idq') { S.idq = e.target.value; clearTimeout(S.idT); S.idT = setTimeout(function () { var rs = $('#idres'); if (rs) rs.innerHTML = idRows(S.idq); }, 100); return; }
    if (e.target && e.target.id === 'kjq') { S.kj.q = e.target.value; clearTimeout(S.kjT); S.kjT = setTimeout(function () { var r = $('#kjRes'); if (r && S.tab === 'khoj') r.innerHTML = kjResult(); }, 120); return; }
    var t = e.target;
    if (t.id === 'fq') {
      S.f.q = t.value; clearTimeout(S.fqT);
      S.fqT = setTimeout(function () { var rs = $('#candRes'); if (!rs || S.tab !== 'cands') { render(); return; } var l = candList(); rs.innerHTML = candTable(l); var n = $('#candN'); if (n) n.textContent = l.length; }, 120);
    }
    if (t.id === 'remText') { var a = $('#waBtn'); if (a && S.panel) { var p = party(S.panel.id); a.href = P.waLink(p.phone, t.value); } }
  });
  $('#month').addEventListener('change', function (e) { if (/^\d{4}-\d{2}$/.test(e.target.value)) { S.month = e.target.value; S.pend = null; guard(loadFast)(); } });

  boot();
})();
