/* A2Z - party ka DUTY TIME, candidate ka IN / OUT samay, late aur OVERTIME (admin aur staff dono ki screen me).
   Hisaab ka niyam server (A2Z_Hours.gs) ke jaisa hi hai: duty ke baad 15 minute se zyada ruke to overtime, shuru ke 10 minute baad aaye to late. */
(function () {
  'use strict';
  var GRACE_LATE = 10, MIN_OT = 15;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hm(v) { var m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(v == null ? '' : v).trim()); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function mk(duty) {
    if (!duty) return null; var s = hm(duty.from), e = hm(duty.to); if (s === null || e === null || s === e) return null;
    if (e <= s) e += 1440; return { startM: s, endM: e, hours: (e - s) / 60, otMin: duty.otMin != null ? duty.otMin : MIN_OT };
  }
  function calc(duty, inT, outT) {
    var d = mk(duty), i = hm(inT), o = hm(outT), r = { worked: 0, late: 0, ot: 0 }, base = d ? d.startM - 360 : 0;
    if (i !== null && d && i < base) i += 1440; if (o !== null && d && o < base) o += 1440;
    if (i !== null && o !== null) { if (o <= i) o += 1440; r.worked = o - i; }
    if (d && i !== null) { var lt = i - d.startM; if (lt > GRACE_LATE) r.late = lt; }
    if (d && o !== null) { var ot = o - d.endM; if (ot > 0 && ot >= d.otMin) r.ot = ot; }
    return r;
  }
  function dur(min) { min = Math.round(min || 0); if (min <= 0) return '0'; var h = Math.floor(min / 60), m = min % 60; return (h ? h + ' ghanta ' : '') + (m ? m + ' min' : '') ; }
  function dutyText(duty) { var d = mk(duty); return d ? duty.from + ' se ' + duty.to + ' tak (' + (Math.round(d.hours * 100) / 100) + ' ghante)' : ''; }
  function status(duty, inT, outT) {
    if (!inT && !outT) return '';
    var r = calc(duty, inT, outT), h = '';
    if (r.worked) h += '<span class="pill">ruka: ' + esc(dur(r.worked)) + '</span> ';
    if (r.late) h += '<span class="pill warn">late ' + esc(dur(r.late)) + '</span> ';
    if (r.ot) h += '<span class="pill good">overtime ' + esc(dur(r.ot)) + '</span> ';
    if (!r.late && !r.ot && duty && (inT || outT)) h += '<span class="pill good">samay par</span>';
    return h;
  }
  /* o: { cands:[{id,name,trade,serial}], duty, date, vals:{id:[in,out]}, dirty:{id:1}, min, max, sums:{candId:{entries,late,lateDays,ot,otDays,otHours,worked}}, admin, month, monthName } */
  function section(o) {
    var shLbl = function (c) {
      var d0 = dOf(c), nm = o.shiftNames ? o.shiftNames(c) : null;
      if (nm && nm.length) return '<div class="xs"><select class="shsel" data-tmsh="' + esc(c.id) + '" aria-label="Is din ki shift"><option value="">— shift tay nahi —</option>' + nm.map(function (n) { return '<option value="' + esc(n) + '"' + (d0 && d0.shift === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></div>' + (d0 ? '<div class="xs mu">' + esc(d0.from) + '-' + esc(d0.to) + '</div>' : '');
      return d0 && d0.shift ? '<div class="xs mu">' + esc(d0.shift) + ' ' + esc(d0.from) + '-' + esc(d0.to) + '</div>' : '';
    };
    var duty = o.duty, dOf = o.dutyOf || function () { return duty; }, h = '<div class="card" id="tmBox"><h3>IN / OUT samay (zaruri nahi)</h3>';
    h += duty ? '<div class="note">Is party ka duty samay: <b>' + esc(dutyText(duty)) + '</b>. Isse zyada ruke to <b>overtime</b> ginta hai, der se aaye to <b>late</b> dikhta hai. Samay likhna <b>zaruri nahi</b> — khali chhod sakte hain; likhne se pata chalta hai kaun kitne baje aata hai.</div>'
      : '<div class="note warn">Is party ka duty samay abhi tay nahi hai (Admin: Party → Edit me "Duty ka samay" bharein). Tab tak sirf IN / OUT aur kitne ghante ruke wo dikhega, overtime nahi ginega.</div>';
    h += '<div class="grid"><label>Tarikh<input type="date" data-tmdate="1" value="' + esc(o.date) + '" min="' + esc(o.min) + '" max="' + esc(o.max) + '"></label></div>';
    if (!o.cands.length) return h + '<p class="mu">Is party me abhi koi candidate nahi.</p></div>';
    h += '<div class="scroll"><table><thead><tr><th>Naam</th><th>Trade</th><th>IN samay</th><th>OUT samay</th><th>Halat</th></tr></thead><tbody>' + o.cands.map(function (c) {
      var v = (o.vals && o.vals[c.id]) || ['', ''];
      return '<tr data-tmrow="' + esc(c.id) + '"><td>' + esc(c.name) + '<div class="xs mu">' + esc(c.serial || '') + '</div></td><td class="sm">' + esc(c.trade) + shLbl(c) + '</td>' +
        '<td><input type="time" data-tm="in" data-id="' + esc(c.id) + '" value="' + esc(v[0]) + '" aria-label="' + esc(c.name) + ' IN samay"></td>' +
        '<td><input type="time" data-tm="out" data-id="' + esc(c.id) + '" value="' + esc(v[1]) + '" aria-label="' + esc(c.name) + ' OUT samay"></td>' +
        '<td class="sm" data-tmst="' + esc(c.id) + '">' + status(dOf(c), v[0], v[1]) + (o.dirty && o.dirty[c.id] ? '<span class="pill warn">save nahi hua</span>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    var n = Object.keys(o.dirty || {}).length;
    h += '<div class="row"><span class="pill ' + (n ? 'warn' : 'good') + '" id="tmN">' + (n ? n + ' candidate ka samay save nahi hua' : 'Sab save hai') + '</span><button class="btn" data-act="tmsave"' + (n ? '' : ' disabled') + '>IN / OUT save karein</button></div>';
    /* mahine ka saar */
    var rows = o.cands.filter(function (c) { return o.sums && o.sums[c.id]; });
    h += '<h4>' + esc(o.monthName || '') + ' ka saar (IN / OUT wale din)</h4>';
    if (!rows.length) h += '<p class="mu">Is mahine abhi kisi ka IN / OUT likha nahi gaya.</p>';
    else h += '<div class="scroll"><table><thead><tr><th>Naam</th><th class="n">Din (samay wale)</th><th class="n">Late din</th><th class="n">Late kul</th><th class="n">Overtime din</th><th class="n">Overtime kul</th>' + (o.admin ? '<th></th>' : '') + '</tr></thead><tbody>' + rows.map(function (c) {
      var s = o.sums[c.id];
      return '<tr><td>' + esc(c.name) + '</td><td class="n">' + s.entries + '</td><td class="n">' + (s.lateDays || 0) + '</td><td class="n">' + esc(dur(s.late)) + '</td><td class="n">' + (s.otDays || 0) + '</td><td class="n"><b>' + (s.ot ? esc(dur(s.ot)) + ' (' + s.otHours + ' ghante)' : '0') + '</b></td>' +
        (o.admin ? '<td>' + (s.ot >= 30 ? '<button class="btn sm sec" data-act="otx" data-id="' + esc(c.id) + '">Overtime Extras me jodein</button>' : '') + '</td>' : '') + '</tr>';
    }).join('') + '</tbody></table></div>' + (o.admin ? '<div class="sm mu">"Overtime Extras me jodein" dabane se ghante (30 min ke hisaab se neeche tak) ki rakam candidate ke din ke rate ÷ party ke duty ghante × OT guna se apne-aap banti hai aur us mahine ke wage me judti hai. Ek candidate ke ek mahine ke liye ek hi baar.</div>' : '');
    return h + '</div>';
  }
  /* ek din ki shift: server (z_candShiftOn) jaisa hi - (1) us din ki haath se badli shift, (2) hafte-wise badlav, (3) pakki shift. Party me 2 se kam shift ho to null. */
  function shiftOn(p, c, date) {
    var L = p && p.shifts || []; if (L.length < 2) return null;
    var by = function (n) { for (var i = 0; i < L.length; i++) if (L[i].name === n) return L[i]; return null; };
    var ov = c && c.shiftDays && date ? c.shiftDays[date] : ''; if (ov && by(ov)) return by(ov);
    var base = by(c && c.shift), per = +(p.shiftRot) || 0; if (!base || !per || !date || !base.rot) return base;
    var R = L.filter(function (x) { return x.rot; }); if (R.length < 2) return base;
    var k = R.indexOf(base), wk = Math.floor(Math.round((Date.parse(date + 'T00:00:00Z') - Date.UTC(2024, 0, 1)) / 86400000) / (7 * per));
    return R[(((k + wk) % R.length) + R.length) % R.length];
  }
  window.A2ZHours = { shiftOn: shiftOn, calc: calc, dur: dur, dutyText: dutyText, status: status, section: section, hm: hm };
})();
