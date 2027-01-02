/* Labour ke registers (Contract Labour Act ke Form XVI Muster Roll, Form XVII Wage Register, Form XIX Wage Slip jaise format).
   Data wahi hai jo admin ke paas pehle se hai (hazri, rate, advance, payment); yahan sirf unhe register ki tarah sajaya jata hai (Excel + print). */
(function () {
  'use strict';
  var FIRM = 'A2Z BUILD TECH', ADDR = 'Vivek Nagar, Ward No. 19, Maihar, Madhya Pradesh - 485771';
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function r2(n) { return Math.round((+n || 0) * 100) / 100; }
  function money(n) { return r2(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function dim(m) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate(); }
  function label(m) { return MN[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
  function mark(ch) { return ch === '1' ? 'P' : ch === 'h' ? 'H' : 'A'; }
  var MODE = { cash: 'Cash', upi: 'UPI', bank: 'Bank', other: 'Other' };

  /* ek party ke approved candidates + unka us mahine ka hisaab */
  function build(d, partyId, m) {
    var party = (d.parties || []).filter(function (p) { return p.id === partyId; })[0] || { name: '' };
    var lineBy = {}; ((d.report && d.report.lines) || []).forEach(function (l) { lineBy[l.id] = l; });
    var hz = d.hazri || {}, adv = {}, paid = {}, last = {}, ext = {}, exl = {};
    (d.extras || []).forEach(function (x) { ext[x.candId] = (ext[x.candId] || 0) + x.amount; (exl[x.candId] = exl[x.candId] || []).push(x); });
    (d.advances || []).forEach(function (a) { if (a.kind === 'cand') adv[a.refId] = (adv[a.refId] || 0) + a.amount; });
    (d.payments || []).forEach(function (p) { if (p.kind === 'cand') { paid[p.refId] = (paid[p.refId] || 0) + p.amount; last[p.refId] = p; } });
    var rows = (d.candidates || []).filter(function (c) { return c.partyId === partyId && c.approval === 'approved' && (c.status !== 'left' || lineBy[c.id] && lineBy[c.id].days > 0); }).map(function (c, i) {
      var l = lineBy[c.id] || {}, marks = String(hz[c.id] || ''); while (marks.length < dim(m)) marks += '-';
      var gross = r2(l.pay), a = r2(adv[c.id]), p = r2(paid[c.id]), xt = r2(ext[c.id]);
      return { sl: i + 1, c: c, days: l.days || 0, rate: r2(l.payRate), gross: gross, adv: a, extra: xt, extras: exl[c.id] || [], net: r2(gross + xt - a), paid: p, bal: r2(gross + xt - a - p), marks: marks.slice(0, dim(m)), lastPay: last[c.id] || null };
    });
    return { party: party, month: m, rows: rows, n: dim(m) };
  }
  function head(title, form, b) {
    return '<div class="reg-h"><div><b>' + FIRM + '</b><div>' + ADDR + '</div></div><div class="reg-t"><h1>' + title + '</h1><div>' + form + '</div></div></div>' +
      '<table class="slip-meta reg-meta"><tr><td>Principal employer / Party</td><td><b>' + esc(b.party.name) + '</b></td><td>Month</td><td><b>' + esc(label(b.month)) + '</b></td></tr>' +
      '<tr><td>Contractor</td><td>' + FIRM + '</td><td>Place of work</td><td>' + esc(b.party.address || '') + '</td></tr></table>';
  }
  /* ---------------- Muster Roll (Form XVI jaisa) ---------------- */
  function musterRows(b) {
    var h = ['Sl', 'Serial', 'Naam', 'Pita / pati', 'Trade'], i; for (i = 1; i <= b.n; i++) h.push(String(i)); h.push('Kul din');
    var out = [h]; b.rows.forEach(function (r) { var x = [r.sl, r.c.serial || '', r.c.name, r.c.father || '', r.c.trade]; for (var k = 0; k < b.n; k++) x.push(mark(r.marks[k])); x.push(r.days); out.push(x); });
    return out;
  }
  function musterHtml(b) {
    var th = '<th>Sl</th><th>Name</th><th>Father / husband</th><th>Trade</th>', i; for (i = 1; i <= b.n; i++) th += '<th class="d">' + i + '</th>'; th += '<th>Days</th>';
    var body = b.rows.map(function (r) { var td = '<td>' + r.sl + '</td><td>' + esc(r.c.name) + '</td><td>' + esc(r.c.father || '') + '</td><td>' + esc(r.c.trade) + '</td>'; for (var k = 0; k < b.n; k++) td += '<td class="d">' + mark(r.marks[k]) + '</td>'; return '<tr>' + td + '<td class="n">' + r.days + '</td></tr>'; }).join('') || '<tr><td colspan="' + (b.n + 5) + '">Koi candidate nahi</td></tr>';
    return '<div class="slip reg" id="regDoc">' + head('MUSTER ROLL', 'Form XVI (Contract Labour) jaisa', b) + '<div class="reg-sc"><table class="slip-tb reg-tb"><thead><tr>' + th + '</tr></thead><tbody>' + body + '</tbody></table></div><div class="slip-f">P = poora din, H = aadha din, A = anupasthit. Hazri admin dwara approve ki gayi entry se.</div>' + sign() + '</div>';
  }
  /* ---------------- Wage Register (Form XVII jaisa) ---------------- */
  function wageRows(b) {
    var out = [['Sl', 'Serial', 'Naam', 'Pita / pati', 'Trade', 'UAN', 'ESIC', 'Kul din', 'Rate (Rs/din)', 'Kul mazdoori', 'Overtime / extra', 'Advance kata', 'Net dena', 'Chukaya', 'Baaki', 'Aakhri payment (tarikh / tareeka)']];
    b.rows.forEach(function (r) { out.push([r.sl, r.c.serial || '', r.c.name, r.c.father || '', r.c.trade, r.c.uan || '', r.c.esic || '', r.days, r.rate, r.gross, r.extra, r.adv, r.net, r.paid, r.bal, r.lastPay ? (r.lastPay.date + ' / ' + (MODE[r.lastPay.mode] || r.lastPay.mode)) : '']); });
    return out;
  }
  function wageHtml(b) {
    var tot = { days: 0, gross: 0, extra: 0, adv: 0, net: 0, paid: 0, bal: 0 };
    var body = b.rows.map(function (r) { Object.keys(tot).forEach(function (k) { tot[k] += r[k]; });
      return '<tr><td>' + r.sl + '</td><td>' + esc(r.c.name) + '</td><td>' + esc(r.c.father || '') + '</td><td>' + esc(r.c.trade) + '</td><td>' + esc(r.c.uan || '') + '<br>' + esc(r.c.esic || '') + '</td><td class="n">' + r.days + '</td><td class="n">' + money(r.rate) + '</td><td class="n">' + money(r.gross) + '</td><td class="n">' + money(r.extra) + '</td><td class="n">' + money(r.adv) + '</td><td class="n">' + money(r.net) + '</td><td class="n">' + money(r.paid) + '</td><td class="n">' + money(r.bal) + '</td><td class="sg"></td></tr>'; }).join('') || '<tr><td colspan="14">Koi candidate nahi</td></tr>';
    return '<div class="slip reg" id="regDoc">' + head('WAGE REGISTER', 'Form XVII (Contract Labour) jaisa', b) + '<div class="reg-sc"><table class="slip-tb reg-tb"><thead><tr><th>Sl</th><th>Name</th><th>Father / husband</th><th>Trade</th><th>UAN / ESIC</th><th>Days</th><th>Rate/day</th><th>Gross wages</th><th>Overtime / extra</th><th>Advance deducted</th><th>Net payable</th><th>Paid</th><th>Balance</th><th>Signature / thumb</th></tr></thead><tbody>' + body + '</tbody><tfoot><tr><td colspan="5">Total</td><td class="n">' + tot.days + '</td><td></td><td class="n">' + money(tot.gross) + '</td><td class="n">' + money(tot.extra) + '</td><td class="n">' + money(tot.adv) + '</td><td class="n">' + money(tot.net) + '</td><td class="n">' + money(tot.paid) + '</td><td class="n">' + money(tot.bal) + '</td><td></td></tr></tfoot></table></div>' + sign() + '</div>';
  }
  /* ---------------- Candidate wage slip (Form XIX jaisa) ---------------- */
  function slipOne(b, r) {
    var c = r.c;
    return '<div class="slip wslip"><div class="slip-h"><div class="slip-firm"><b>' + FIRM + '</b><div>' + ADDR + '</div></div><div class="slip-t"><h1>WAGE SLIP</h1><div>Form XIX jaisa</div><div><b>' + esc(label(b.month)) + '</b></div></div></div>' +
      '<table class="slip-meta"><tr><td>Name</td><td><b>' + esc(c.name) + '</b></td><td>Serial / ID</td><td>' + esc(c.serial || '') + '</td></tr><tr><td>Father / husband</td><td>' + esc(c.father || '–') + '</td><td>Trade</td><td>' + esc(c.trade) + '</td></tr>' +
      '<tr><td>Principal employer</td><td>' + esc(b.party.name) + '</td><td>UAN / ESIC</td><td>' + esc(c.uan || '–') + ' / ' + esc(c.esic || '–') + '</td></tr></table>' +
      '<table class="slip-tb"><tbody><tr><td>Days worked</td><td class="n">' + r.days + '</td></tr><tr><td>Rate of wages (per day)</td><td class="n">Rs. ' + money(r.rate) + '</td></tr><tr><td>Gross wages</td><td class="n">Rs. ' + money(r.gross) + '</td></tr>' + exRows(r) + '<tr><td>Deduction: advance</td><td class="n">Rs. ' + money(r.adv) + '</td></tr><tr><td><b>Net wages payable</b></td><td class="n"><b>Rs. ' + money(r.net) + '</b></td></tr><tr><td>Paid</td><td class="n">Rs. ' + money(r.paid) + '</td></tr><tr><td>Balance</td><td class="n">Rs. ' + money(r.bal) + '</td></tr></tbody></table>' +
      '<div class="slip-sign"><div><span></span>Worker signature / thumb impression</div><div><span></span>For ' + FIRM + '</div></div></div>';
  }
  var XK = { ot: 'Overtime', bonus: 'Bonus', leave: 'Leave / holiday pay', other: 'Other' };
  function exRows(r) { return (r.extras || []).map(function (x) { return '<tr><td>' + esc(XK[x.kind] || x.kind) + (x.kind === 'ot' ? ' (' + x.hours + ' hrs)' : '') + (x.note ? ' - ' + esc(x.note) : '') + '</td><td class="n">Rs. ' + money(x.amount) + '</td></tr>'; }).join(''); }
  /* PF / ESIC statement (challan ki taiyari): PF = 12% (taakat 15,000 tak ki mazdoori), ESIC = 0.75% + 3.25% (kul kamai 21,000 tak). Kata nahi jata, sirf hisaab. */
  function statRows(b) {
    return b.rows.map(function (r) {
      var pfw = Math.min(r.gross, 15000), pfE = Math.round(pfw * 0.12), pfR = Math.round(pfw * 0.12), pfA = Math.round(pfw * 0.01);
      var tot = r2(r.gross + r.extra), esw = tot > 0 && tot <= 21000 ? tot : 0, esE = Math.ceil(esw * 0.0075), esR = Math.ceil(esw * 0.0325);
      return { r: r, pfw: pfw, pfE: pfE, pfR: pfR, pfA: pfA, esw: esw, esE: esE, esR: esR };
    });
  }
  function statTable(b) {
    var o = [['Sl', 'Naam', 'UAN', 'ESIC No', 'Kul din', 'PF mazdoori', 'PF karmchari 12%', 'PF malik 12%', 'Admin/EDLI 1%', 'ESIC mazdoori', 'ESIC karmchari 0.75%', 'ESIC malik 3.25%']];
    statRows(b).forEach(function (x, i) { o.push([i + 1, x.r.c.name, x.r.c.uan || '', x.r.c.esic || '', x.r.days, x.pfw, x.pfE, x.pfR, x.pfA, x.esw, x.esE, x.esR]); });
    var t = ['', 'Total', '', '', 0, 0, 0, 0, 0, 0, 0, 0]; o.slice(1).forEach(function (row) { for (var k = 4; k < 12; k++) t[k] += row[k]; }); o.push(t); return o;
  }
  function statHtml(b) {
    var rows = statTable(b), th = '<tr>' + rows[0].map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>';
    var body = rows.slice(1).map(function (row) { return '<tr>' + row.map(function (v, k) { return '<td' + (k >= 4 ? ' class="n"' : '') + '>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('');
    return '<div class="slip reg" id="regDoc">' + head('PF / ESIC STATEMENT', 'Challan ke liye taiyari', b) + '<div class="reg-sc"><table class="slip-tb reg-tb"><thead>' + th + '</thead><tbody>' + body + '</tbody></table></div><div class="slip-f">PF mazdoori me overtime nahi judta; ESIC kamai me overtime judta hai. Dar / seema CA se pakki karein. Ye statement hai, mazdoori se kata nahi gaya.</div>' + sign() + '</div>';
  }
  /* ---------------- Niyukti Patra / Appointment Letter (nayi labour codes me har mazdoor ko dena zaroori bataya gaya hai) ---------------- */
  function letterOne(b, r) {
    var c = r.c, jd = c.joinDate ? c.joinDate : '', rate = money(r.rate);
    return '<div class="slip wslip"><div class="slip-h"><div class="slip-firm"><b>' + FIRM + '</b><div>' + ADDR + '</div></div><div class="slip-t"><h1>APPOINTMENT LETTER</h1><div>Niyukti Patra</div></div></div>' +
      '<table class="slip-meta"><tr><td>Name</td><td><b>' + esc(c.name) + '</b></td><td>Serial / ID</td><td>' + esc(c.serial || '') + '</td></tr><tr><td>Father / husband</td><td>' + esc(c.father || '–') + '</td><td>Mobile</td><td>' + esc(c.mobile || '') + '</td></tr>' +
      '<tr><td>Designation / trade</td><td>' + esc(c.trade) + '</td><td>Date of joining</td><td>' + esc(jd || '–') + '</td></tr><tr><td>Place of work (principal employer)</td><td colspan="3">' + esc(b.party.name) + '</td></tr></table>' +
      '<div class="letter"><p>Dear ' + esc(c.name) + ',</p><p>You are engaged by <b>' + FIRM + '</b> as a <b>' + esc(c.trade) + '</b> on contract basis to work at the site / establishment of <b>' + esc(b.party.name) + '</b>, on the following terms:</p><ol>' +
      '<li><b>Wages:</b> Rs. ' + rate + ' per day of 8 hours. Wages will not be less than the minimum wages notified by the Government of Madhya Pradesh from time to time.</li>' +
      '<li><b>Payment:</b> Wages are paid through bank transfer / cheque, on or before the 7th of the following month.</li>' +
      '<li><b>Working hours:</b> 8 hours a day and 48 hours a week, with a weekly rest day. Work beyond this is overtime and is paid at double the normal rate of wages.</li>' +
      '<li><b>Social security:</b> Provident Fund and ESI apply as per law where you are eligible. Your UAN / ESIC number: ' + esc(c.uan || '__________') + ' / ' + esc(c.esic || '__________') + '.</li>' +
      '<li><b>Deductions:</b> Only those permitted by law (such as advance taken, PF / ESI) will be made, and shown on your wage slip.</li>' +
      '<li><b>Conduct and safety:</b> You will follow site safety rules, use the safety equipment given and the lawful instructions of the site supervisor.</li>' +
      '<li><b>Period:</b> This engagement lasts while the work at the above site continues, and can be ended by either side with reasonable notice.</li></ol>' +
      '<p>Please sign below to confirm that you have read / been read these terms and received a copy.</p></div>' +
      '<div class="slip-sign"><div><span></span>Worker signature / thumb impression<br>Date: ________</div><div><span></span>For ' + FIRM + '<br>Authorised signatory</div></div></div>';
  }
  function lettersHtml(b) { return '<div id="regDoc">' + (b.rows.map(function (r) { return letterOne(b, r); }).join('') || '<p>Koi candidate nahi</p>') + '</div>'; }
  function slipsHtml(b) { return '<div id="regDoc">' + (b.rows.map(function (r) { return slipOne(b, r); }).join('') || '<p>Koi candidate nahi</p>') + '</div>'; }
  function sign() { return '<div class="slip-sign"><div><span></span>Contractor / authorised signatory</div><div><span></span>Principal employer representative</div></div>'; }

  function open(html, landscape) {
    var old = document.getElementById('slipmodal'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'slipmodal'; box.className = 'modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="modal-in slipcard regcard' + (landscape ? ' land' : '') + '"><div class="row noprint gap8 mb10"><button class="btn" data-sl="print">PDF / Print</button><button class="btn sec" data-sl="close">Band karein</button></div>' + html + '<div class="note noprint">PDF ke liye "PDF / Print" dabayein, phir printer ki jagah "Save as PDF" chunein.</div></div>';
    document.body.appendChild(box);
    if (landscape) document.body.classList.add('land-print');
    function done() { document.body.classList.remove('land-print'); box.remove(); }
    box.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-sl]') : null;
      if (e.target === box || (a && a.getAttribute('data-sl') === 'close')) { done(); return; }
      if (a && a.getAttribute('data-sl') === 'print') { document.body.classList.add('printing-slip'); window.print(); setTimeout(function () { document.body.classList.remove('printing-slip'); }, 600); }
    });
  }
  window.A2ZReg = { build: build, musterRows: musterRows, wageRows: wageRows, musterHtml: musterHtml, wageHtml: wageHtml, statHtml: statHtml, statTable: statTable, slipsHtml: slipsHtml, lettersHtml: lettersHtml, open: open, label: label };
}());
