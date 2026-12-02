/* Staff ki Payment Slip (Pay Slip). Staff apna hi data dekhta hai (staff/me ka view). Mahina poora hone ke baad (agle mahine ki 1 tarikh se) slip khulti hai.
   Slip page par dikhti hai; "PDF / Print" dabane par phone/computer ka "Save as PDF" se download hoti hai. */
(function () {
  'use strict';
  var FIRM = { name: 'A2Z BUILD TECH', line: 'All Type Manpower Supplier', addr: 'Vivek Nagar, Ward No. 19, Maihar, Madhya Pradesh - 485771', mail: 'a2zbuildtech@gmail.com' };
  var TYPE = { supplier: 'Supplier (labour supply)', agent: 'Agent / Placement', office: 'Office Staff', contractor: 'Contractor' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function r2(n) { return Math.round((+n || 0) * 100) / 100; }
  function inr(n) { n = r2(n); return (n < 0 ? '-' : '') + 'Rs. ' + Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function two(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''); }
  function three(n) { return (n >= 100 ? ONES[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' : '') : '') + (n % 100 ? two(n % 100) : ''); }
  /* Rakam shabdon me (Indian tareeka: Lakh, Crore) */
  function words(amount) {
    var n = Math.floor(Math.abs(r2(amount))), p = Math.round((Math.abs(r2(amount)) - n) * 100);
    if (n === 0 && p === 0) return 'Rupees Zero Only';
    var parts = [], cr = Math.floor(n / 10000000), lk = Math.floor(n / 100000) % 100, th = Math.floor(n / 1000) % 100, rest = n % 1000;
    if (cr) parts.push(three(cr) + ' Crore'); if (lk) parts.push(two(lk) + ' Lakh'); if (th) parts.push(two(th) + ' Thousand'); if (rest) parts.push(three(rest));
    var s = n ? 'Rupees ' + parts.join(' ') : '';
    if (p) s += (n ? ' and ' : 'Paise ') + (n ? two(p) + ' Paise' : two(p));
    return (amount < 0 ? 'Minus ' : '') + s + ' Only';
  }
  function dmy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function monthLabel(m) { return MN[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
  function lastDay(m) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate(); }
  function nextMonthFirst(m) { var y = +m.slice(0, 4), mo = +m.slice(5, 7); if (mo === 12) { y++; mo = 1; } else mo++; return y + '-' + (mo < 10 ? '0' : '') + mo + '-01'; }
  /* Slip tabhi jab mahina poora ho chuka ho (aaj ki IST tarikh >= agle mahine ki 1 tarikh) */
  function available(month, today) { return !!(/^\d{4}-\d{2}$/.test(month) && /^\d{4}-\d{2}-\d{2}$/.test(today) && today >= nextMonthFirst(month)); }
  function mask(a) { a = String(a || '').replace(/\s/g, ''); return a ? 'XXXXXX' + a.slice(-4) : ''; }
  var MODE = { cash: 'Cash', upi: 'UPI', bank: 'Bank transfer', other: 'Other' };

  function html(v, today) {
    var m = v.month, st = v.staff, t = v.totals, d = v.duty || {}, pay = d.pay || {};
    var gstPct = v.gstPct, fixed = r2(t.fixed), comm = r2(t.commission), gst = r2(t.gst), adv = r2(t.advance), net = r2(t.net + t.fixed - t.advance), paid = r2(t.paid), bal = r2(net - paid);
    var provisional = v.pendingHazri > 0, no = 'A2Z/' + (st.serial || st.id) + '/' + m.replace('-', '');
    var earnRows = '', i;
    (v.byParty || []).forEach(function (p) { earnRows += '<tr><td>Commission – ' + esc(p.name) + ' <small>(' + p.candidates + ' candidate, ' + p.days + ' din)</small></td><td class="n">' + inr(p.commission) + '</td></tr>'; });
    if (!earnRows && !fixed) earnRows = '<tr><td class="mu">Is mahine koi kamai darj nahi</td><td class="n">' + inr(0) + '</td></tr>';
    if (fixed) earnRows += '<tr><td>Fixed pay' + (pay.basis === 'perday' || pay.perDay ? ' <small>(' + (pay.days || 0) + ' din × ' + inr(pay.perDay) + ')</small>' : ' <small>(mahine ka tay vetan)</small>') + '</td><td class="n">' + inr(fixed) + '</td></tr>';
    var dedRows = '';
    if (gst) dedRows += '<tr><td>GST ' + esc(gstPct) + '% (commission par)</td><td class="n">' + inr(gst) + '</td></tr>';
    if (adv) dedRows += '<tr><td>Advance recovery</td><td class="n">' + inr(adv) + '</td></tr>';
    if (!dedRows) dedRows = '<tr><td class="mu">Koi katauti nahi</td><td class="n">' + inr(0) + '</td></tr>';
    var payRows = '';
    (v.payments || []).filter(function (p) { return p.kind === 'staff'; }).forEach(function (p) { payRows += '<tr><td>' + esc(dmy(p.date)) + '</td><td>' + esc(MODE[p.mode] || p.mode || '') + '</td><td>' + esc(p.note || '') + '</td><td class="n">' + inr(p.amount) + '</td></tr>'; });
    var totalEarn = r2(comm + fixed), totalDed = r2(gst + adv);
    return '<div class="slip" id="slipDoc">' +
      '<div class="slip-h"><div class="slip-firm"><b>' + FIRM.name + '</b><div>' + FIRM.line + '</div><div>' + FIRM.addr + '</div><div>' + FIRM.mail + '</div></div>' +
      '<div class="slip-t"><h1>PAYMENT SLIP</h1><div>Pay period: <b>' + esc(monthLabel(m)) + '</b></div><div>01-' + m.slice(5, 7) + '-' + m.slice(0, 4) + ' to ' + lastDay(m) + '-' + m.slice(5, 7) + '-' + m.slice(0, 4) + '</div></div></div>' +
      (provisional ? '<div class="slip-prov">PROVISIONAL – ' + v.pendingHazri + ' candidate ki hazri abhi admin ke approval me hai; approve hone par rakam badal sakti hai.</div>' : '') +
      '<table class="slip-meta"><tr><td>Slip No.</td><td>' + esc(no) + '</td><td>Date of issue</td><td>' + esc(dmy(today)) + '</td></tr>' +
      '<tr><td>Staff name</td><td><b>' + esc(st.name) + '</b></td><td>Staff ID</td><td>' + esc(st.serial || st.id) + '</td></tr>' +
      '<tr><td>Designation</td><td>' + esc(TYPE[st.type] || st.type || '') + '</td><td>Date of joining</td><td>' + esc(dmy(st.joinedAt)) + '</td></tr>' +
      '<tr><td>Father\'s name</td><td>' + esc(st.father || '–') + '</td><td>Mobile</td><td>' + esc(st.phone || '') + '</td></tr>' +
      '<tr><td>Bank A/c</td><td>' + esc(mask(st.bank) || '–') + (st.ifsc ? ' <small>(IFSC ' + esc(st.ifsc) + ')</small>' : '') + '</td><td>UPI</td><td>' + esc(st.upi || '–') + '</td></tr>' +
      '<tr><td>Candidates (active)</td><td>' + (t.candidates || 0) + '</td><td>Total candidate-days</td><td>' + (t.days || 0) + (d.office || fixed ? ' <small>/ duty ' + (d.days || 0) + ' din</small>' : '') + '</td></tr></table>' +
      '<div class="slip-cols"><div><table class="slip-tb"><thead><tr><th>EARNINGS</th><th class="n">Amount</th></tr></thead><tbody>' + earnRows + '</tbody><tfoot><tr><td>Total earnings (A)</td><td class="n">' + inr(totalEarn) + '</td></tr></tfoot></table></div>' +
      '<div><table class="slip-tb"><thead><tr><th>DEDUCTIONS</th><th class="n">Amount</th></tr></thead><tbody>' + dedRows + '</tbody><tfoot><tr><td>Total deductions (B)</td><td class="n">' + inr(totalDed) + '</td></tr></tfoot></table></div></div>' +
      '<table class="slip-net"><tr><td>NET PAY (A − B)</td><td class="n">' + inr(net) + '</td></tr>' +
      '<tr><td>Paid during the month</td><td class="n">' + inr(paid) + '</td></tr><tr class="bal"><td>BALANCE PAYABLE</td><td class="n">' + inr(bal) + '</td></tr></table>' +
      '<div class="slip-words">Net pay in words: <b>' + esc(words(net)) + '</b></div>' +
      (payRows ? '<table class="slip-tb slip-pays"><thead><tr><th>Payment date</th><th>Mode</th><th>Note</th><th class="n">Amount</th></tr></thead><tbody>' + payRows + '</tbody></table>' : '') +
      '<div class="slip-sign"><div><span></span>Employee signature</div><div><span></span>Authorised signatory<br><small>' + FIRM.name + '</small></div></div>' +
      '<div class="slip-f">Yah computer se bani slip hai. Hisaab admin dwara approve ki gayi hazri aur tay niyam ke anusaar hai. Galti ho to admin se sampark karein.</div></div>';
  }
  function open(v, today) {
    var old = document.getElementById('slipmodal'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'slipmodal'; box.className = 'modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="modal-in slipcard"><div class="row noprint gap8 mb10"><button class="btn" data-sl="print">PDF / Print</button><button class="btn sec" data-sl="close">Band karein</button></div>' + html(v, today) + '<div class="note noprint">PDF ke liye "PDF / Print" dabayein, phir printer ki jagah "Save as PDF" chunein.</div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-sl]') : null;
      if (e.target === box || (a && a.getAttribute('data-sl') === 'close')) { box.remove(); return; }
      if (a && a.getAttribute('data-sl') === 'print') { document.body.classList.add('printing-slip'); window.print(); setTimeout(function () { document.body.classList.remove('printing-slip'); }, 600); }
    });
  }
  window.A2ZSlip = { html: html, open: open, words: words, available: available, monthLabel: monthLabel, nextMonthFirst: nextMonthFirst, mask: mask };
}());
