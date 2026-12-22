/* Party ko GST Tax Invoice (admin). Mahine ka bill (candidates ka din x rate + commission) se banta hai; GST %, GSTIN, bank, SAC admin bhar sakta hai.
   Page par dikhta hai; "PDF / Print" dabane par "Save as PDF" se download hota hai. Ye sirf banane/dikhane ka tool hai: koi data server par nahi badalta. */
(function () {
  'use strict';
  var OWN_STATE = '23';   // Madhya Pradesh (A2Z ka pata Maihar, M.P.)
  var FIRM = { name: 'A2Z BUILD TECH', line: 'All Type Manpower Supplier', addr: 'Vivek Nagar, Ward No. 19, Maihar, Madhya Pradesh - 485771', mail: 'a2zbuildtech@gmail.com' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function r2(n) { return Math.round((+n || 0) * 100) / 100; }
  function inr(n) { return (+n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function dmy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function lastDay(m) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate(); }
  function stateOf(g) { g = String(g || '').trim(); return /^\d{2}[A-Z0-9]{13}$/i.test(g) ? g.slice(0, 2) : ''; }
  /* Taiyar rakam (testable): lines -> taxable, CGST/SGST ya IGST, total */
  function calc(lines, extra, gstPct, partyGstin) {
    var taxable = r2(lines.reduce(function (a, l) { return a + l.amount; }, 0) + (+extra || 0)), pct = +gstPct || 0, ps = stateOf(partyGstin);
    var inter = !!(ps && ps !== OWN_STATE), tax = r2(taxable * pct / 100), cgst = inter ? 0 : r2(tax / 2), sgst = inter ? 0 : r2(tax - r2(tax / 2)), igst = inter ? tax : 0;
    var raw = taxable + tax, total = Math.round(raw), round = r2(total - raw);
    return { taxable: taxable, pct: pct, inter: inter, tax: tax, cgst: cgst, sgst: sgst, igst: igst, round: round, total: total };
  }
  function lineRows(p) {
    var out = (p.trades || []).map(function (t) { var d = +t.days || 0; return { desc: 'Manpower supply – ' + t.trade + ' (' + t.count + ' persons)', days: d, rate: d ? r2(t.bill / d) : 0, amount: r2(t.bill) }; }).filter(function (l) { return l.amount; });
    (p.otLines || []).forEach(function (l) { out.push(l); });
    if (+p.extraAmt) out.push({ desc: 'Extra work charges', days: 0, rate: 0, amount: r2(p.extraAmt), noqty: true });
    if (+p.bonus) out.push({ desc: 'Service / commission charges', days: 0, rate: 0, amount: r2(p.bonus), noqty: true });
    return out;
  }

  /* Naap wali party: har kaam ke neeche din / jagah ka naap (annexure) */
  function annex(lines) {
    var any = lines.filter(function (l) { return l.sub && l.sub.length; }); if (!any.length) return '';
    return '<div class="inv-annex"><b>Annexure - Naap ka vivaran</b>' + any.map(function (l) {
      return '<table class="slip-tb annex"><thead><tr><th colspan="4">' + esc(l.desc) + (l.unit ? ' (' + esc(l.unit) + ')' : '') + ' - rate ' + inr(l.rate) + '</th></tr><tr><th>Tarikh</th><th>Jagah</th><th>Naap (L x B x H x Sankhya)</th><th class="n">Qty</th></tr></thead><tbody>' +
        l.sub.map(function (x) { return '<tr><td>' + esc(dmy(x.d)) + '</td><td>' + esc(x.s) + '</td><td>' + esc(x.t) + '</td><td class="n">' + inr(x.q) + '</td></tr>'; }).join('') +
        '<tr><td colspan="3"><b>Kul</b></td><td class="n"><b>' + inr(l.days) + '</b></td></tr></tbody></table>';
    }).join('') + '</div>';
  }
  function html(o) {
    var lines = o.lines, c = calc(lines, 0, o.gstPct, o.partyGstin), W = window.A2ZSlip && window.A2ZSlip.words ? window.A2ZSlip.words(c.total) : '';
    var m = o.month, per = '01-' + m.slice(5, 7) + '-' + m.slice(0, 4) + ' to ' + lastDay(m) + '-' + m.slice(5, 7) + '-' + m.slice(0, 4);
    var rows = lines.map(function (l, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(l.desc) + '</td><td>' + esc(o.sac) + '</td><td class="n">' + (l.noqty ? '–' : l.days) + '</td><td class="n">' + (l.noqty ? '–' : inr(l.rate)) + '</td><td class="n">' + inr(l.amount) + '</td></tr>'; }).join('') || '<tr><td colspan="6" class="mu">Is mahine ka bill nahi bana</td></tr>';
    var taxRows = c.pct ? (c.inter ? '<tr><td>IGST @ ' + c.pct + '%</td><td class="n">' + inr(c.igst) + '</td></tr>' : '<tr><td>CGST @ ' + (c.pct / 2) + '%</td><td class="n">' + inr(c.cgst) + '</td></tr><tr><td>SGST @ ' + (c.pct / 2) + '%</td><td class="n">' + inr(c.sgst) + '</td></tr>') : '<tr><td>GST</td><td class="n">Nil</td></tr>';
    return '<div class="slip inv' + (o.cancelled ? ' cancelled' : '') + '" id="invDoc">' + (o.cancelled ? '<div class="inv-cx"><b>CANCELLED</b>' + (o.cancelNote ? ' - Karan: ' + esc(o.cancelNote) : '') + (o.cancelBy ? ' (' + esc(o.cancelBy) + ')' : '') + '</div>' : '') + '<div class="slip-h"><div class="slip-firm"><b>' + FIRM.name + '</b><div>' + FIRM.line + '</div><div>' + FIRM.addr + '</div><div>' + FIRM.mail + '</div>' + (o.gstin ? '<div>GSTIN: <b>' + esc(o.gstin) + '</b></div>' : '') + (o.pan ? '<div>PAN: ' + esc(o.pan) + '</div>' : '') + '</div>' +
      '<div class="slip-t"><h1>' + (c.pct ? 'TAX INVOICE' : 'INVOICE') + (o.kind === 'ot' ? ' - OVERTIME' : '') + '</h1><div>Invoice No.: <b>' + esc(o.no) + '</b></div><div>Date: <b>' + esc(dmy(o.date)) + '</b></div></div></div>' +
      '<table class="slip-meta"><tr><td>Bill to</td><td><b>' + esc(o.party) + '</b><br>' + esc(o.partyAddr || '') + '</td><td>Service period</td><td>' + esc(MN[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4)) + '<br><small>' + per + '</small></td></tr>' +
      '<tr><td>Party GSTIN</td><td>' + esc(o.partyGstin || 'Unregistered / –') + '</td><td>Place of supply</td><td>' + (stateOf(o.partyGstin) ? 'State code ' + stateOf(o.partyGstin) : 'Madhya Pradesh (23)') + '</td></tr></table>' +
      '<table class="slip-tb"><thead><tr><th>#</th><th>Description of service</th><th>SAC</th><th class="n">Days / Qty</th><th class="n">Rate (Rs.)</th><th class="n">Amount (Rs.)</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<table class="slip-net inv-sum"><tr><td>Taxable value</td><td class="n">' + inr(c.taxable) + '</td></tr>' + taxRows + (c.round ? '<tr><td>Round off</td><td class="n">' + inr(c.round) + '</td></tr>' : '') + '<tr class="bal"><td>INVOICE TOTAL</td><td class="n">Rs. ' + inr(c.total) + '</td></tr></table>' +
      annex(lines) + '<div class="slip-words">Amount in words: <b>' + esc(W) + '</b></div>' +
      (o.bank ? '<div class="slip-words">Bank details: <b>' + esc(o.bank) + '</b></div>' : '') +
      '<div class="slip-words inv-terms">Terms: Payment as per agreed credit days. Hazri / days are as recorded and approved. Subject to Maihar (M.P.) jurisdiction.</div>' +
      '<div class="slip-sign"><div><span></span>Customer signature</div><div><span></span>For ' + FIRM.name + '<br><small>Authorised signatory</small></div></div><div class="slip-f">Computer generated invoice.</div></div>';
  }
  function shell(inner) {
    var old = document.getElementById('slipmodal'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'slipmodal'; box.className = 'modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="modal-in slipcard">' + inner + '</div>'; document.body.appendChild(box); return box;
  }
  function bind(box, extra) {
    box.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-sl]') : null;
      if (e.target === box || (a && a.getAttribute('data-sl') === 'close')) { box.remove(); return; }
      if (a && a.getAttribute('data-sl') === 'print') { document.body.classList.add('printing-slip'); window.print(); setTimeout(function () { document.body.classList.remove('printing-slip'); }, 600); return; }
      if (a && extra) extra(a.getAttribute('data-sl'), a);
    });
  }

  /* Download: (1) Invoice file (.html: kisi bhi phone / computer par khulti hai, wahan se Print > Save as PDF) (2) Excel */
  function fname(inv) { return String(inv && inv.no || 'invoice').replace(/[^A-Za-z0-9_-]+/g, '-'); }
  function saveFile(kind, host, name, lines, c) {
    var P = window.P; if (!P || !P.download) return;
    if (kind === 'xlsx') {
      if (!window.A2ZXlsx) return;
      var rows = [['#', 'Description', 'SAC', 'Qty / Days', 'Unit', 'Rate', 'Amount']];
      lines.forEach(function (l, i) { rows.push([i + 1, l.desc, c.sac, l.noqty ? '' : l.days, l.unit || '', l.noqty ? '' : l.rate, l.amount]); });
      rows.push(['', 'Taxable value', '', '', '', '', c.taxable]);
      if (c.inter) rows.push(['', 'IGST @ ' + c.pct + '%', '', '', '', '', c.igst]); else { rows.push(['', 'CGST @ ' + c.pct / 2 + '%', '', '', '', '', c.cgst]); rows.push(['', 'SGST @ ' + c.pct / 2 + '%', '', '', '', '', c.sgst]); }
      if (c.round) rows.push(['', 'Round off', '', '', '', '', c.round]);
      rows.push(['', 'INVOICE TOTAL', '', '', '', '', c.total]);
      var an = [['Line', 'Tarikh', 'Jagah', 'Naap', 'Qty']]; lines.forEach(function (l) { (l.sub || []).forEach(function (x) { an.push([l.desc, dmy(x.d), x.s, x.t, x.q]); }); });
      var sheets = [{ name: 'Invoice', rows: rows, widths: [5, 50, 10, 12, 10, 12, 16], title: 'Invoice ' + name }]; if (an.length > 1) sheets.push({ name: 'Naap vivaran', rows: an, widths: [34, 12, 20, 50, 12], title: 'Naap ka vivaran' });
      P.download(window.A2ZXlsx.writeBook(sheets, { period: name }), name + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); return;
    }
    var css = 'body{font:13px Arial,sans-serif;margin:16px;color:#000}table{border-collapse:collapse;width:100%;margin:8px 0}td,th{border:1px solid #333;padding:4px 6px;text-align:left}.n{text-align:right}h1{font-size:20px;margin:0}.slip-h{display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:8px}.slip-t{text-align:right}.slip-sign{display:flex;justify-content:space-between;margin-top:40px}.slip-sign span{display:block;border-top:1px solid #000;margin-bottom:4px;width:180px}.mu{color:#666}@media print{body{margin:0}}';
    P.download('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(name) + '</title><style>' + css + '</style></head><body>' + host.innerHTML + '</body></html>', name + '.html', 'text/html');
  }
  function dlBar(box, getInv) {
    box.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-sl="dlhtml"],[data-sl="dlxlsx"]') : null; if (!a) return;
      var i = getInv(); if (!i) return; var host = document.getElementById('invHost'); saveFile(a.getAttribute('data-sl') === 'dlxlsx' ? 'xlsx' : 'html', host, i.name, i.lines, Object.assign(calc(i.lines, 0, i.gstPct, i.partyGstin), { sac: i.sac }));
      var T = window.P && window.P.toast; if (T) T('Download shuru: file "Downloads" folder me aayegi');
    });
  }
  /* Save hua invoice dekhna / PDF */
  function view(inv, co) {
    var box = shell('<div class="row noprint gap8 mb10"><button class="btn" data-sl="print">PDF / Print</button><button class="btn sec" data-sl="dlhtml">Download (file)</button><button class="btn sec" data-sl="dlxlsx">Download (Excel)</button><button class="btn sec" data-sl="close">Band karein</button></div><div id="invHost">' +
      html({ lines: inv.lines, gstPct: inv.gstPct, partyGstin: inv.partyGstin, party: inv.partyName, partyAddr: inv.partyAddr, month: inv.month, no: inv.no, date: inv.date, gstin: co.gstin, pan: co.pan, bank: co.bank, sac: inv.sac, kind: inv.kind, cancelled: inv.status === 'cancelled', cancelNote: /admin\.html/.test(location.pathname) ? inv.note : '', cancelBy: /admin\.html/.test(location.pathname) ? inv.cancelBy : '' }) + '</div>');
    bind(box); dlBar(box, function () { return { name: fname(inv), lines: inv.lines, gstPct: inv.gstPct, partyGstin: inv.partyGstin, sac: inv.sac }; });
  }
  /* Naya invoice: pehle dekhein, theek lage to "Save karke number lein" (server rakam khud nikalta hai) */
  function open(p, raw, month, today, opt) {
    opt = opt || {}; var co = opt.company || {}, st = { sac: co.sac || '9985', gstPct: co.gstPct == null ? 18 : co.gstPct, date: today || (month + '-' + lastDay(month)) }, lines = opt.lines || lineRows(p), saved = null;
    function build() { return html({ lines: saved ? saved.lines : lines, gstPct: saved ? saved.gstPct : st.gstPct, partyGstin: raw.gstin || '', party: p.name, partyAddr: raw.address || '', month: month, no: saved ? saved.no : '(Save karne par number milega)', date: saved ? saved.date : st.date, gstin: co.gstin, pan: co.pan, bank: co.bank, sac: saved ? saved.sac : st.sac, kind: opt.kind }); }
    function f(l, k, v, w) { return '<label class="invf">' + l + '<input data-inv="' + k + '" value="' + esc(v) + '"' + (w ? ' maxlength="' + w + '"' : '') + '></label>'; }
    var warn = (opt.note ? '<div class="note bad noprint">' + opt.note + '</div>' : '') + (!co.gstin ? '<div class="note warn noprint">Aapka GSTIN abhi bhara nahi hai. "Invoices" tab me "Company ki jankari" bharein, tab ye invoice par chhapega.</div>' : '');
    var box = shell('<div class="row noprint gap8 mb10"><button class="btn" data-sl="save">Save karke number lein</button><button class="btn sec" data-sl="print">PDF / Print</button><span class="dlb" hidden><button class="btn sec" data-sl="dlhtml">Download (file)</button><button class="btn sec" data-sl="dlxlsx">Download (Excel)</button></span><button class="btn sec" data-sl="close">Band karein</button></div>' + warn +
      '<div class="noprint invform" id="invForm">' + f('Invoice ki tarikh (YYYY-MM-DD)', 'date', st.date, 10) + f('GST % (0 = bina GST)', 'gstPct', st.gstPct, 5) + f('SAC code', 'sac', st.sac, 8) + '</div><div class="msg noprint" id="invMsg" role="alert"></div><div id="invHost">' + build() + '</div><div class="note noprint">GST % aur SAC apne CA se pakka kar lein. Save karne ke baad invoice ka number tay ho jata hai aur "Invoices" tab me dikhega.</div>');
    box.addEventListener('input', function (e) {
      var k = e.target && e.target.getAttribute ? e.target.getAttribute('data-inv') : null; if (!k || saved) return;
      var v = e.target.value; if (k === 'gstPct') { v = parseFloat(v); if (!(v >= 0 && v <= 100)) v = 0; } st[k] = v; document.getElementById('invHost').innerHTML = build();
    });
    dlBar(box, function () { return saved ? { name: fname(saved), lines: saved.lines, gstPct: saved.gstPct, partyGstin: saved.partyGstin, sac: saved.sac } : null; });
    bind(box, function (what, btn) {
      if (what !== 'save' || saved) return; btn.disabled = true;
      Promise.resolve(opt.save ? opt.save(st) : null).then(function (inv) {
        if (!inv) { btn.disabled = false; return; } saved = inv; document.getElementById('invForm').hidden = true; btn.hidden = true; var db = box.querySelector('.dlb'); if (db) db.hidden = false;
        document.getElementById('invHost').innerHTML = build(); var m = document.getElementById('invMsg'); m.className = 'msg ok noprint'; m.textContent = 'Invoice ' + inv.no + ' save ho gaya.';
      }, function (err) { btn.disabled = false; var m = document.getElementById('invMsg'); m.className = 'msg noprint'; m.textContent = (err && err.message) || 'Save nahi ho paya'; });
    });
  }
  window.A2ZInvoice = { html: html, open: open, view: view, calc: calc, lineRows: lineRows, stateOf: stateOf };
}());
