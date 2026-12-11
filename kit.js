/* FILE: kit.js  (GitHub par isi naam se upload karein) */
/* A2Z Build Tech - "Company Kit": kisi company (party) ko uske candidates ka form + document ek saath dena.
   Candidate Form (print / PDF), Excel list, aur sabhi document ki ZIP. Sirf admin panel me chalta hai; yahan sirf banane ke kaam hain. */
(function () {
  'use strict';
  var K = {};
  var FIRM = { name: 'A2Z BUILD TECH', line: 'All Type Manpower Supplier', addr: 'Vivek Nagar, Ward No. 19, Maihar, Madhya Pradesh - 485771', mail: 'a2zbuildtech@gmail.com' };
  /* document ke naam (server ke A2Z_DOC_KEYS se milte hain) */
  K.DOCS = [['aadhaar', 'Aadhaar (aage)'], ['aadhaarBack', 'Aadhaar (peeche)'], ['pan', 'PAN card'], ['marksheet', 'Marksheet / Padhai ka praman'], ['bank', 'Bank passbook / cheque'], ['police', 'Police verification'], ['medical', 'Medical certificate'], ['resume', 'Resume / CV (PDF ya Word)'], ['other', 'Anya document']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function dmy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] : String(iso || ''); }
  K.docLabel = function (k) { for (var i = 0; i < K.DOCS.length; i++) if (K.DOCS[i][0] === k) return K.DOCS[i][1]; return k; };
  /* Aadhaar: full / mask (sirf aakhri 4 ank) / hide */
  K.aadhaar = function (v, mode) {
    var d = String(v || '').replace(/\D/g, ''); if (!d || mode === 'hide') return '';
    if (mode === 'mask') return 'XXXX XXXX ' + d.slice(-4);
    return d.replace(/(\d{4})(?=\d)/g, '$1 ');
  };
  K.bank = function (v, mode) { var d = String(v || '').replace(/\s/g, ''); if (!d || mode === 'hide') return ''; if (mode === 'mask') return 'XXXXXX' + d.slice(-4); return d; };
  K.safeName = function (s) { return String(s || '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'x'; };
  /* o = {aadhaar:'full|mask|hide', bank:'full|mask|hide'} -> [[label, value], ...] */
  K.fields = function (c, partyName, o) {
    o = o || {};
    var rows = [['Candidate ID', c.serial], ['Naam', c.name], ['Pita / Pati ka naam', c.father], ['Janm tarikh', dmy(c.dob)], ['Mobile', c.mobile], ['Dusra mobile', c.mobile2], ['Pata', c.address], ['Kaam / Trade', c.trade], ['Anubhav', c.experience], ['Joining tarikh', dmy(c.joinDate)], ['Company / Site', partyName],
      ['Aadhaar no.', K.aadhaar(c.aadhaar, o.aadhaar)], ['Bank khata no.', K.bank(c.bank, o.bank)], ['IFSC', o.bank === 'hide' ? '' : c.ifsc], ['UPI ID', o.bank === 'hide' ? '' : c.upi], ['UAN (PF)', c.uan], ['ESIC no.', c.esic],
      ['Emergency me kisko bataye', c.emergency], ['Emergency mobile', c.emergencyPhone], ['Police verification tak', dmy(c.policeTill)], ['Medical tak', dmy(c.medicalTill)]];
    return rows.filter(function (r) { return r[1] !== '' && r[1] != null; });
  };
  /* company ke liye Excel list ki pankti */
  K.listRows = function (cands, partyName, o) {
    var head = ['Sr', 'Candidate ID', 'Naam', 'Pita / Pati', 'Janm tarikh', 'Mobile', 'Trade', 'Joining', 'Pata', 'Aadhaar', 'Bank khata', 'IFSC', 'UAN', 'ESIC', 'Police tak', 'Medical tak', 'Document'];
    var rows = [head];
    cands.forEach(function (c, i) {
      rows.push([i + 1, c.serial || '', c.name || '', c.father || '', dmy(c.dob), c.mobile || '', c.trade || '', dmy(c.joinDate), c.address || '', K.aadhaar(c.aadhaar, o.aadhaar), K.bank(c.bank, o.bank), o.bank === 'hide' ? '' : (c.ifsc || ''), c.uan || '', c.esic || '', dmy(c.policeTill), dmy(c.medicalTill), (c.docKeys || []).map(K.docLabel).join(', ')]);
    });
    return rows;
  };
  var CSS = '@page{size:A4;margin:12mm}body{font:13px/1.45 Arial,sans-serif;color:#111;margin:0}.pg{page-break-after:always;padding:2px}.pg:last-child{page-break-after:auto}' +
    '.lh{text-align:center;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:10px}.lh b{font-size:20px;letter-spacing:.04em}.lh div{font-size:12px}h2{text-align:center;font-size:16px;margin:8px 0}' +
    '.top{display:flex;gap:14px;align-items:flex-start}.top table{flex:1}.ph{width:110px;height:136px;border:1px solid #555;display:flex;align-items:center;justify-content:center;font-size:11px;color:#666;text-align:center;overflow:hidden}.ph img{width:100%;height:100%;object-fit:cover}' +
    'table{width:100%;border-collapse:collapse}th,td{border:1px solid #888;padding:5px 8px;text-align:left;vertical-align:top}th{background:#f1f1f1;width:36%;font-weight:600}.dc{font-size:12px;margin-top:12px}.sig{margin-top:54px;display:flex;justify-content:space-between}.sig div{border-top:1px solid #000;padding-top:4px;width:40%;text-align:center;font-size:12px}' +
    '.im{text-align:center}.im h3{margin:4px 0 8px;font-size:14px}.im img{max-width:100%;max-height:235mm;border:1px solid #bbb}.nodoc{color:#a00;font-size:12px;margin-top:8px}';
  /* items = [{c, party, photo (dataURL), docs:{key:dataURL}}]; opts = {aadhaar, bank, withDocs, withPhoto} */
  K.formHtml = function (items, opts) {
    opts = opts || {};
    var pages = items.map(function (it) {
      var c = it.c, h = '<div class="pg"><div class="lh"><b>' + esc(FIRM.name) + '</b><div>' + esc(FIRM.line) + '</div><div>' + esc(FIRM.addr) + ' | ' + esc(FIRM.mail) + '</div></div><h2>Candidate Joining Form / Bio-data</h2>';
      h += '<div class="top"><table>' + K.fields(c, it.party, opts).map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table><div class="ph">' + (it.photo ? '<img alt="photo" src="' + esc(it.photo) + '">' : 'Photo') + '</div></div>';
      h += '<div class="dc"><b>Ghoshna:</b> Maine upar likhi sab jankari sahi di hai. Ye jankari aur mere document kaam ke liye company ko dene ki mai apni marzi se anumati deta / deti hoon.</div>';
      h += '<div class="sig"><div>Candidate ke hastakshar</div><div>A2Z Build Tech ke hastakshar</div></div>';
      var miss = [];
      if (opts.withDocs) { (opts.docKeys || []).forEach(function (k) { if (k === 'resume') return; if (!(c.docKeys || []).length || (c.docKeys || []).indexOf(k) < 0) miss.push(K.docLabel(k)); }); }
      if (miss.length) h += '<div class="nodoc">Ye document abhi upload nahi hain: ' + esc(miss.join(', ')) + '</div>';
      h += '</div>';
      if (opts.withDocs) (opts.docKeys || []).forEach(function (k) { var u = (it.docs || {})[k]; if (k !== 'resume' && typeof u === 'string' && u) h += '<div class="pg im"><h3>' + esc(c.name) + (c.serial ? ' (' + esc(c.serial) + ')' : '') + ' - ' + esc(K.docLabel(k)) + '</h3><img alt="' + esc(k) + '" src="' + esc(u) + '"></div>'; });
      return h;
    }).join('');
    return '<!doctype html><html><head><meta charset="utf-8"><title>Candidate Forms - A2Z Build Tech</title><style>' + CSS + '</style></head><body>' + pages + '</body></html>';
  };
  /* ---------- ZIP (bina compress; kisi bhi computer par khulti hai) ---------- */
  var T = null;
  function crc32(b) { if (!T) { T = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } } var r = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) r = T[(r ^ b[i]) & 255] ^ (r >>> 8); return (r ^ 0xFFFFFFFF) >>> 0; }
  K.crc32 = crc32;
  function utf8(s) { if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s); var o = unescape(encodeURIComponent(s)), a = new Uint8Array(o.length); for (var i = 0; i < o.length; i++) a[i] = o.charCodeAt(i); return a; }
  /* files = [{name:'Folder/file.jpg', data:Uint8Array}] */
  K.zip = function (files) {
    var parts = [], cen = [], off = 0, dt = 0x5821, tm = 0;
    function u16(n) { return [n & 255, (n >>> 8) & 255]; } function u32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }
    files.forEach(function (f) {
      var nm = utf8(f.name), d = f.data, c = crc32(d);
      var lh = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(tm), u16(dt), u32(c), u32(d.length), u32(d.length), u16(nm.length), u16(0));
      parts.push(new Uint8Array(lh), nm, d);
      cen.push({ nm: nm, c: c, n: d.length, off: off }); off += lh.length + nm.length + d.length;
    });
    var cs = off, cl = 0;
    cen.forEach(function (e) {
      var h = [0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(tm), u16(dt), u32(e.c), u32(e.n), u32(e.n), u16(e.nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(e.off));
      parts.push(new Uint8Array(h), e.nm); cl += h.length + e.nm.length;
    });
    parts.push(new Uint8Array([0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(cen.length), u16(cen.length), u32(cl), u32(cs), u16(0))));
    var tot = 0; parts.forEach(function (p) { tot += p.length; }); var out = new Uint8Array(tot), o = 0; parts.forEach(function (p) { out.set(p, o); o += p.length; }); return out;
  };
  K.dataUrlBytes = function (u) { var m = /^data:[^;]+;base64,(.*)$/.exec(String(u || '')); if (!m) return null; var bin = atob(m[1]), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
  window.A2ZKit = K;
}());
