/* FILE: khata.js  (GitHub par isi naam se upload karein) */
/* A2Z Build Tech - KHATA: shuruat ka balance + is mahine aaya - gaya = khate me bacha. Har rupaye ki list. Sirf admin ko. */
(function () {
  'use strict';
  var P = window.P, esc = P.esc, K = {};
  var inr = function (n) { return P.inr ? P.inr(n) : '₹' + (Number(n) || 0).toLocaleString('en-IN'); };
  var mname = function (m) { return P.monthName ? P.monthName(m) : m; };
  var kpi = function (l, v, cls) { return '<div class="card"><span class="lbl">' + esc(l) + '</span><span class="kpi' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
  function tbl(head, rows, tot) {
    return '<div class="card scroll"><table><thead><tr>' + head.map(function (h) { return '<th' + (h[1] ? ' class="n"' : '') + '>' + esc(h[0]) + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + head.length + '" class="mu">Koi entry nahi</td></tr>') + (tot || '') + '</tbody></table></div>';
  }
  function hx(t, k) { return '<div class="row between"><h3>' + esc(t) + '</h3><button class="btn sm sec" data-act="xkh" data-k="' + k + '">Excel</button></div>'; }
  K.html = function (d) {
    var h = '<div class="row between"><h2>Khata: ' + esc(mname(d.month)) + '</h2><div class="row"><input type="month" value="' + esc(d.month) + '" data-kh="month" aria-label="Mahina"><button class="btn sec" data-act="khrefresh">Taza karein</button><button class="btn sec" data-act="xkhata">Excel</button></div></div>';
    if (!d.openSet) h += '<div class="note warn">' + esc(d.note) + ' Neeche "Shuruat ka balance" bhar dein, tab "khate me bacha" asli balance dikhayega.</div>';
    h += '<div class="cards">' + kpi('Is mahine ka kul bill (party ko)', inr(d.billing)) + kpi('Mahine ki shuruat me khate me', inr(d.opening)) + kpi('Is mahine kul AAYA', inr(d.in), 'good') + kpi('Is mahine kul GAYA', inr(d.out), 'bad') + kpi('Mahine ke ant me khate me BACHA', inr(d.closing)) + kpi('Aaj tak ka kul bacha (khata)', inr(d.nowBalance)) + '</div>';
    h += '<div class="note">Bacha = shuruat ka balance + aaya - gaya. Cash aur bank dono milakar. Aaya = party se mila. Gaya = candidate / staff / owner ko diya + advance + kharch.</div>';
    h += '<h3>Shuruat ka balance (ek baar bharein)</h3><form data-form="khopen" class="row"><label>Kis mahine ki shuruat se<input type="month" name="openMonth" value="' + esc(d.openMonth || d.month) + '" required></label><label>Us din khate me kitna tha (₹)<input type="number" step="any" name="openBal" value="' + esc(d.openSet ? d.openBal : '') + '" required></label><button class="btn" type="submit">Save</button></form>';
    h += hx('Party-wise: bill aur is mahine kitna mila', 'pt') + tbl([['Party'], ['Is mahine ka bill', 1], ['Is mahine mila', 1]], d.parties.map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td class="n">' + inr(p.bill) + '</td><td class="n">' + inr(p.got) + '</td></tr>'; }));
    h += hx('AAYA (kahan se kitna)', 'in') + tbl([['Kahan se'], ['Rakam', 1]], d.inGroups.map(function (g) { return '<tr><td>' + esc(g.cat) + '</td><td class="n">' + inr(g.amt) + '</td></tr>'; }), '<tr class="tot"><td>Kul aaya</td><td class="n">' + inr(d.in) + '</td></tr>');
    h += hx('GAYA (kahan kitna gaya)', 'out') + tbl([['Kis kaam me'], ['Rakam', 1]], d.outGroups.map(function (g) { return '<tr><td>' + esc(g.cat) + '</td><td class="n">' + inr(g.amt) + '</td></tr>'; }), '<tr class="tot"><td>Kul gaya</td><td class="n">' + inr(d.out) + '</td></tr>');
    h += hx('Kisko kitna diya gaya', 'whom') + tbl([['Kisko / Kis cheez ka'], ['Kis kaam me'], ['Baar', 1], ['Rakam', 1]], d.outWhom.map(function (g) { return '<tr><td><b>' + esc(g.who) + '</b></td><td>' + esc(g.cat) + '</td><td class="n">' + g.n + '</td><td class="n">' + inr(g.amt) + '</td></tr>'; }));
    h += hx('Ek-ek rupaye ka hisaab (tarikh-wise)', 'lines') + tbl([['Tarikh'], ['Aaya / Gaya'], ['Kis kaam me'], ['Kisko / Kahan se'], ['Tareeka'], ['Note'], ['Rakam', 1]], d.lines.map(function (e) { return '<tr><td>' + esc(P.dd ? P.dd(e.d) : e.d) + '</td><td>' + (e.dir === 'in' ? '<span class="pill good">Aaya</span>' : '<span class="pill warn">Gaya</span>') + '</td><td>' + esc(e.cat) + '</td><td>' + esc(e.who) + '</td><td>' + esc(e.mode) + '</td><td>' + esc(e.note) + '</td><td class="n">' + (e.dir === 'in' ? '+' : '-') + inr(e.amt) + '</td></tr>'; }),
      '<tr class="tot"><td colspan="6">Aaya - Gaya (is mahine)</td><td class="n">' + inr(d.in - d.out) + '</td></tr>');
    return h;
  };
  K.sheets = function (d) {
    var sm = [['Vivaran', 'Rakam'], ['Mahina', d.month], ['Is mahine ka kul bill (party ko)', d.billing], ['Mahine ki shuruat me khate me', d.opening], ['Is mahine kul AAYA', d.in], ['Is mahine kul GAYA', d.out], ['Mahine ke ant me khate me BACHA', d.closing], ['Aaj tak ka kul bacha (khata)', d.nowBalance]];
    var ln = [['Tarikh', 'Aaya / Gaya', 'Kis kaam me', 'Kisko / Kahan se', 'Tareeka', 'Note', 'Aaya', 'Gaya']];
    d.lines.forEach(function (e) { ln.push([e.d, e.dir === 'in' ? 'Aaya' : 'Gaya', e.cat, e.who, e.mode, e.note, e.dir === 'in' ? e.amt : '', e.dir === 'out' ? e.amt : '']); });
    var wh = [['Kisko / Kis cheez ka', 'Kis kaam me', 'Baar', 'Rakam']]; d.outWhom.forEach(function (g) { wh.push([g.who, g.cat, g.n, g.amt]); });
    var pt = [['Party', 'Is mahine ka bill', 'Is mahine mila']]; d.parties.forEach(function (p) { pt.push([p.name, p.bill, p.got]); });
    var ig = [['Kahan se', 'Rakam']]; d.inGroups.forEach(function (g) { ig.push([g.cat, g.amt]); });
    var og = [['Kis kaam me', 'Rakam']]; d.outGroups.forEach(function (g) { og.push([g.cat, g.amt]); });
    K.parts = { pt: { name: 'Party-wise', rows: pt, widths: [30, 18, 18], title: 'Party-wise Bill and Receipts (' + d.month + ')' }, 'in': { name: 'Aaya', rows: ig, widths: [34, 18], title: 'Money In - by Source (' + d.month + ')' }, out: { name: 'Gaya', rows: og, widths: [34, 18], title: 'Money Out - by Purpose (' + d.month + ')' }, whom: { name: 'Kisko diya', rows: wh, widths: [30, 26, 10, 16], title: 'Payments By Person (' + d.month + ')' }, lines: { name: 'Ek-ek rupaya', rows: ln, widths: [12, 12, 26, 28, 10, 34, 14, 14], title: 'Cash Book (' + d.month + ')' } };
    return [{ name: 'Khata sar', rows: sm, widths: [38, 18], title: 'Khata Summary (' + d.month + ')', totalHeaders: [] },
      { name: 'Party-wise', rows: pt, widths: [30, 18, 18], title: 'Party-wise Bill and Receipts (' + d.month + ')' },
      { name: 'Aaya', rows: ig, widths: [34, 18], title: 'Money In - by Source (' + d.month + ')' },
      { name: 'Gaya', rows: og, widths: [34, 18], title: 'Money Out - by Purpose (' + d.month + ')' },
      { name: 'Kisko diya', rows: wh, widths: [30, 26, 10, 16], title: 'Payments By Person (' + d.month + ')' },
      { name: 'Ek-ek rupaya', rows: ln, widths: [12, 12, 26, 28, 10, 34, 14, 14], title: 'Cash Book (' + d.month + ')' }];
  };
  window.A2ZKhata = K;
})();
