/* FILE: onlinepay.js  (GitHub par isi naam se upload karein) */
/* A2Z Build Tech - Online Payment ke chhote madadgaar: UPI link, bank detail jaanch, NEFT bulk file (CSV). Sirf admin panel me chalta hai. */
(function () {
  'use strict';
  var Z = {};
  Z.r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };
  Z.validUpi = function (v) { return /^[a-zA-Z0-9._\-]{2,}@[a-zA-Z][a-zA-Z0-9.\-]{1,}$/.test(String(v || '').trim()); };
  Z.validIfsc = function (v) { return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(String(v || '').replace(/\s/g, '').toUpperCase()); };
  Z.validAcct = function (v) { return /^\d{9,18}$/.test(String(v || '').replace(/\s/g, '')); };
  Z.bankOk = function (c) { return Z.validAcct(c && c.bank) && Z.validIfsc(c && c.ifsc); };
  Z.upiOk = function (c) { return Z.validUpi(c && c.upi); };
  /* bank sirf saaf akshar leta hai: special chaar (& , . ' - /) se file fail ho sakti hai */
  Z.cleanName = function (n) { return String(n || '').replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 35); };
  Z.cleanNote = function (n) { return String(n || '').replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30); };
  /* UPI link: phone me UPI app (GPay / PhonePe / Paytm) khulta hai, rakam aur naam bhara hua. Dabane ke baad PIN khud daalna hota hai. */
  Z.upiLink = function (upi, name, amount, note) {
    return 'upi://pay?pa=' + encodeURIComponent(String(upi).trim()) + '&pn=' + encodeURIComponent(Z.cleanName(name) || 'Payee') + '&am=' + Z.r2(amount).toFixed(2) + '&cu=INR&tn=' + encodeURIComponent(Z.cleanNote(note) || 'Wages');
  };
  /* NEFT bulk file ki pankti: [Sr, Naam, Account, IFSC, Rakam, Tareeka, Remark] */
  Z.neftRows = function (list, remark) {
    var out = [['Sr No', 'Beneficiary Name', 'Beneficiary Account No', 'IFSC Code', 'Amount', 'Payment Mode', 'Remarks']];
    list.forEach(function (x, i) { out.push([i + 1, Z.cleanName(x.name), String(x.bank).replace(/\s/g, ''), String(x.ifsc).replace(/\s/g, '').toUpperCase(), Z.r2(x.amount).toFixed(2), 'NEFT', Z.cleanNote(remark)]); });
    return out;
  };
  Z.csv = function (rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n') + '\r\n'; };
  window.A2ZPay = Z;
})();
