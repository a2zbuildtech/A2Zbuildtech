/* FILE: viewer.js  (GitHub par isi naam se upload karein) */
/* Party ka aur Accountant ka "sirf dekhne" wala page. Link me gupt token hota hai (#...). Yahan se kuch badla nahi ja sakta. */
(function () {
  'use strict';
  var $ = P.$, esc = P.esc, inr = P.inr, KIND = document.body.getAttribute('data-kind'), TOKEN = (location.hash || '').slice(1);
  var S = { month: P.thisMonth(), d: null };
  var MODE = { advance: 'Advance', payment: 'Payment' };
  function pill(st) { return '<span class="pill ' + (st === 'paid' ? 'ok' : '') + '">' + ({ issued: 'Baaki', paid: 'Chuka hua' })[st] + '</span>'; }
  function invTable(list) {
    if (!list.length) return '<div class="card mu">Abhi koi invoice nahi.</div>';
    return '<div class="card scroll"><table><thead><tr><th>Invoice no.</th><th>Tarikh</th>' + (KIND === 'acct' ? '<th>Party</th>' : '') + '<th>Mahina</th><th class="n">Kul</th><th class="n">Mila</th><th class="n">Baaki</th><th>Halat</th><th></th></tr></thead><tbody>' + list.map(function (i) {
      return '<tr><td><b>' + esc(i.no) + '</b></td><td>' + esc(P.dd(i.date)) + '</td>' + (KIND === 'acct' ? '<td>' + esc(i.partyName) + '</td>' : '') + '<td>' + esc(P.monthName(i.month)) + '</td><td class="n">' + inr(i.total) + '</td><td class="n">' + inr(i.paid) + '</td><td class="n">' + inr(i.status === 'cancelled' ? 0 : i.total - i.paid - (+i.tds || 0) - (+i.ret || 0)) + '</td><td>' + (i.status === 'cancelled' ? '<span class="pill bad">Cancel</span>' : pill(i.status)) + '</td><td><button class="btn sm sec" data-v="inv" data-id="' + esc(i.id) + '">Dekhein / PDF</button></td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function worksCard(d) {
    var w = d.works || [], tot = 0; w.forEach(function (x) { tot += x.amount; });
    if (!w.length) return '<div class="card"><h3>Is mahine ka kaam</h3><p class="mu">Is mahine ka kaam abhi darj nahi hua.</p></div>';
    var h = '<div class="card scroll"><h3>Is mahine ka kaam (kaam ke hisaab se)</h3><table><thead><tr><th>Kaam</th><th class="n">Matra</th><th class="n">Rate</th><th class="n">Rakam</th></tr></thead><tbody>';
    w.forEach(function (x) {
      h += '<tr><td><b>' + esc(x.desc) + '</b></td><td class="n">' + x.days + ' ' + esc(x.unit) + '</td><td class="n">' + inr(x.rate) + '/' + esc(x.unit) + '</td><td class="n">' + inr(x.amount) + '</td></tr>';
      (x.sub || []).forEach(function (r) { h += '<tr class="sm"><td colspan="2" class="mu">' + esc(P.dd(r.d)) + (r.s ? ' · ' + esc(r.s) : '') + ' · ' + esc(r.t) + '</td><td class="n mu">' + r.q + ' ' + esc(x.unit) + '</td><td></td></tr>'; });
    });
    return h + '</tbody><tfoot><tr><td colspan="3"><b>Kul (GST se pehle)</b></td><td class="n"><b>' + inr(tot) + '</b></td></tr></tfoot></table></div>';
  }
  function partyView(d) {
    var h = '<h2>' + esc(d.party.name) + ' - ' + esc(P.monthName(d.month)) + '</h2>' + (KIND === 'party' && d.party.duty ? '<div class="sm mu">Duty samay: ' + esc(d.party.duty.from) + ' se ' + esc(d.party.duty.to) + ' tak (' + esc(d.party.duty.hours) + ' ghante)</div>' : '');
    if (d.party.model !== 'measure') h += '<div class="card"><h3>Is mahine ka bill</h3>' + (d.bill.trades.length ? '<table><thead><tr><th>Kaam / trade</th><th class="n">Log</th><th class="n">Din</th><th class="n">Rakam</th></tr></thead><tbody>' + d.bill.trades.map(function (t) { return '<tr><td>' + esc(t.trade) + '</td><td class="n">' + t.count + '</td><td class="n">' + t.days + '</td><td class="n">' + inr(t.bill) + '</td></tr>'; }).join('') + (d.bill.bonus ? '<tr><td>Service / commission charges</td><td></td><td></td><td class="n">' + inr(d.bill.bonus) + '</td></tr>' : '') + '</tbody><tfoot><tr><td colspan="3"><b>Kul (GST se pehle)</b></td><td class="n"><b>' + inr(d.bill.receivable) + '</b></td></tr>' + (d.bill.machine ? '<tr><td colspan="3">− Aapki machine / gaadi ka charge (neeche detail)</td><td class="n">− ' + inr(d.bill.machine) + '</td></tr><tr><td colspan="3"><b>Dene yogya (GST se pehle)</b></td><td class="n"><b>' + inr(d.bill.net) + '</b></td></tr>' : '') + '</tfoot></table>' : '<p class="mu">Is mahine ka bill abhi nahi bana.</p>') + '</div>';
    if (d.machine && d.machine.length) h += '<div class="card scroll"><h3>Aapki machine / gaadi ka use (bill me se katouti)</h3><table><thead><tr><th>Tarikh</th><th>Gaadi</th><th>Samay / Matra</th><th class="n">Rate</th><th class="n">Rakam</th></tr></thead><tbody>' + d.machine.map(function (x) { return '<tr><td>' + esc(x.date) + '</td><td>' + esc(x.vehicle) + (x.vehNo ? ' (' + esc(x.vehNo) + ')' : '') + (x.note ? '<div class="sm mu">' + esc(x.note) + '</div>' : '') + '</td><td>' + (x.unit === 'hour' ? esc(x.inT) + ' → ' + esc(x.outT) + ' (' + x.hours + ' ghante)' : x.qty + (x.unit === 'day' ? ' din' : ' trip')) + '</td><td class="n">' + inr(x.rate) + '/' + (x.unit === 'hour' ? 'ghanta' : x.unit === 'day' ? 'din' : 'trip') + '</td><td class="n">' + inr(x.amount) + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><td colspan="4"><b>Kul machine charge</b></td><td class="n"><b>' + inr(d.bill.machine) + '</b></td></tr></tfoot></table></div>';
    if (d.ledger) h += '<div class="card"><h3>Ab tak ka hisaab (poora)</h3><div class="stats"><div><b>' + inr(d.ledger.bill) + '</b><span>Kul bill</span></div>' + (d.ledger.machine ? '<div><b>' + inr(d.ledger.machine) + '</b><span>Machine katouti</span></div>' : '') + '<div><b>' + inr(d.ledger.payments) + '</b><span>Payment mili</span></div><div><b>' + inr(d.ledger.advances) + '</b><span>Advance mila</span></div><div><b>' + inr(d.ledger.balance) + '</b><span>Baaki dena</span></div></div></div>';
    if (d.party.model === 'measure') h += worksCard(d);
    else {
    h += '<div class="card scroll"><h3>Hazri (' + d.candidates.length + ' log)</h3><table><thead><tr><th>Naam</th><th>Kaam</th><th>31 din ki hazri</th><th class="n">Kul din</th><th class="n">OT (ghante)</th></tr></thead><tbody>' + (d.candidates.map(function (c) { var m = String(c.marks || ''), s = ''; for (var i = 0; i < m.length && i < 31; i++) s += '<i class="hz ' + (m[i] === '1' ? 'p' : m[i] === 'h' ? 'h' : '') + '" title="' + (i + 1) + '"></i>'; return '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.trade) + '</td><td class="hzs">' + s + '</td><td class="n">' + c.days + '</td><td class="n">' + (c.otHours ? c.otHours + (c.otDays ? ' <span class="xs mu">(' + c.otDays + ' din)</span>' : '') : '-') + '</td></tr>'; }).join('') || '<tr><td colspan="5" class="mu">Is mahine koi hazri nahi.</td></tr>') + '</tbody></table></div>';
    }
    h += '<h3>Invoice (GST bill)</h3>' + invTable(d.invoices);
    h += '<div class="card scroll"><h3>Aapki payment / advance</h3>' + (d.receipts.length ? '<table><thead><tr><th>Tarikh</th><th>Kya</th><th>Note</th><th class="n">Rakam</th></tr></thead><tbody>' + d.receipts.map(function (r) { return '<tr><td>' + esc(P.dd(r.date)) + '</td><td>' + esc(MODE[r.kind] || r.kind) + '</td><td>' + esc(r.note) + '</td><td class="n">' + inr(r.amount) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="mu">Abhi koi entry nahi.</p>') + '</div>';
    return h + '<p class="xs mu">Ye page sirf dekhne ke liye hai. Koi sawal ho to A2Z Build Tech se sampark karein.</p>';
  }
  function acctView(d) {
    var live = d.invoices.filter(function (i) { return i.status !== 'cancelled'; }), g = {};
    live.forEach(function (i) { var x = g[i.month] = g[i.month] || { taxable: 0, tax: 0, total: 0 }; x.taxable += i.taxable; x.tax += i.tax; x.total += i.total; });
    var h = '<h2>Accountant view - ' + esc(P.monthName(d.month)) + '</h2><div class="row"><button class="btn sm sec" data-v="xinv">Invoices Excel</button><button class="btn sm sec" data-v="xled">Party hisaab Excel</button></div>';
    h += '<div class="card scroll"><h3>GST summary (jari invoice, mahine ke hisaab se)</h3><table><thead><tr><th>Mahina</th><th class="n">Taxable</th><th class="n">GST</th><th class="n">Kul</th></tr></thead><tbody>' + (Object.keys(g).sort().reverse().map(function (m) { return '<tr><td>' + esc(P.monthName(m)) + '</td><td class="n">' + inr(g[m].taxable) + '</td><td class="n">' + inr(g[m].tax) + '</td><td class="n">' + inr(g[m].total) + '</td></tr>'; }).join('') || '<tr><td colspan="4" class="mu">Koi invoice nahi</td></tr>') + '</tbody></table></div>';
    h += '<h3>Invoice register</h3>' + invTable(d.invoices);
    h += '<div class="card scroll"><h3>Party-wise hisaab (poora)</h3><table><thead><tr><th>Party</th><th class="n">Kul bill</th><th class="n">Payment</th><th class="n">Advance</th><th class="n">Baaki</th></tr></thead><tbody>' + d.ledger.rows.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td class="n">' + inr(r.bill) + '</td><td class="n">' + inr(r.payments) + '</td><td class="n">' + inr(r.advances) + '</td><td class="n">' + inr(r.balance) + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><td><b>Total</b></td><td class="n">' + inr(d.ledger.totals.bill) + '</td><td class="n">' + inr(d.ledger.totals.payments) + '</td><td class="n">' + inr(d.ledger.totals.advances) + '</td><td class="n">' + inr(d.ledger.totals.balance) + '</td></tr></tfoot></table></div>';
    h += '<div class="card scroll"><h3>Is mahine ki receipt</h3>' + (d.receipts.length ? '<table><thead><tr><th>Tarikh</th><th>Party</th><th>Kya</th><th>Note</th><th class="n">Rakam</th></tr></thead><tbody>' + d.receipts.map(function (r) { return '<tr><td>' + esc(P.dd(r.date)) + '</td><td>' + esc(r.party) + '</td><td>' + esc(MODE[r.kind] || r.kind) + '</td><td>' + esc(r.note) + '</td><td class="n">' + inr(r.amount) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="mu">Koi receipt nahi.</p>') + '</div>';
    h += '<div class="card scroll"><h3>Is mahine ka kharcha</h3>' + (d.expenses.length ? '<table><thead><tr><th>Prakar</th><th>Vivaran</th><th class="n">Rakam</th></tr></thead><tbody>' + d.expenses.map(function (e) { return '<tr><td>' + esc(e.category) + '</td><td>' + esc(e.label) + '</td><td class="n">' + inr(e.amount) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="mu">Koi kharcha nahi.</p>') + '</div>';
    return h + '<p class="xs mu">Ye page sirf dekhne ke liye hai. Staff / candidate ki nijji jankari yahan nahi dikhti.</p>';
  }
  function xbook(sheets, name) { P.download(A2ZXlsx.writeBook(sheets.map(function (s) { return { name: s.name, rows: s.rows, title: s.title }; }), { period: P.monthName(S.month) }), name + '-' + S.month + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); }
  function paint(d) {
    S.d = d; if (KIND === 'party') $('#who').textContent = d.party.name;
    var y = window.scrollY; $('#app').innerHTML = KIND === 'acct' ? acctView(d) : partyView(d); window.scrollTo(0, y);
  }
  var vbusy = false;
  async function load() {
    if (!/^[0-9a-f]{32}$/.test(TOKEN)) { $('#app').innerHTML = '<div class="card"><b>Link adhoora hai.</b> Admin se poora link maangein.</div>'; return; }
    var key = 'view:' + KIND + ':' + TOKEN + ':' + S.month, shown = false, at = 0;
    if (!S.d || S.shownKey !== key) {
      var r = await P.snap.get(key);
      if (r && r.d && (KIND === 'acct' ? r.d.invoices : r.d.party)) { try { paint(r.d); S.shownKey = key; shown = true; at = r.t; P.sync('syncing', r.t); } catch (e) { /* kharab purana data: seedha naya lenge */ } }
    }
    if (vbusy) return; vbusy = true;
    try {
      var d = await P.api('POST', '/api/' + (KIND === 'acct' ? 'portal/acct' : 'portal/party'), { vt: TOKEN, month: S.month }, null, { silent: shown });
      if (key !== 'view:' + KIND + ':' + TOKEN + ':' + S.month) return;
      P.snap.set(key, d); S.shownKey = key;
      if (JSON.stringify(d) !== JSON.stringify(S.d)) paint(d);
      P.sync(shown ? 'ok' : null, Date.now());
    } catch (e) {
      if (shown && e.offline) P.sync('offline', at);
      else { if (!e.offline) P.snap.clear('view:' + KIND + ':' + TOKEN); P.sync(null); $('#app').innerHTML = '<div class="card"><b>' + esc(e.message) + '</b></div>'; }
    } finally { vbusy = false; }
  }
  setInterval(function () { if (!document.hidden && navigator.onLine !== false && S.d) load(); }, 120000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.d) load(); });
  window.addEventListener('online', function () { if (S.d) load(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-v]') : null; if (!b || !S.d) return; var w = b.getAttribute('data-v');
    if (w === 'inv') { var inv = S.d.invoices.filter(function (i) { return i.id === b.getAttribute('data-id'); })[0]; if (inv) A2ZInvoice.view(inv, S.d.company || {}); }
    if (w === 'xinv') xbook([{ name: 'Invoices', title: 'Invoice register', rows: [['Invoice no.', 'Tarikh', 'Party', 'Party GSTIN', 'Mahina', 'SAC', 'GST %', 'Taxable', 'GST', 'Kul', 'Mila', 'Halat']].concat(S.d.invoices.map(function (i) { return [i.no, i.date, i.partyName, i.partyGstin, i.month, i.sac, i.gstPct, i.taxable, i.tax, i.total, i.paid, i.status]; })) }], 'invoices');
    if (w === 'xled') xbook([{ name: 'Party hisaab', title: 'Party ledger', rows: [['Party', 'Kul bill', 'Payment', 'Advance', 'Baaki']].concat(S.d.ledger.rows.map(function (r) { return [r.name, r.bill, r.payments, r.advances, r.balance]; })) }], 'party-ledger');
  });
  var mi = $('#vmonth'); mi.value = S.month; mi.addEventListener('change', function () { if (/^\d{4}-\d{2}$/.test(mi.value)) { S.month = mi.value; load(); } });
  $('#vprint').addEventListener('click', function () { window.print(); });
  load();
}());
