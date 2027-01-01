/* FILE: work.js  (GitHub par isi naam se upload karein) */
/* A2Z Build Tech - DAILY KAAM (civil / mechanical): staff aur admin dono ki screen ka saajha code.
 * Aaj ka kaam = aaj tak ka kul kaam - kal tak ka kul kaam. Kaam ki keemat = kaam x rate. Munafa = keemat - labour ka kharch.
 * Rate, keemat aur munafa sirf Admin ki screen par dikhte hain. */
(function () {
  'use strict';
  var esc = P.esc, nf = P.nf, inr = P.inr, $ = P.$;
  var W = { st: { f: {}, open: false, editId: null, prev: null, snap: null, rev: null, mail: null, cat: null, af: { party: '', cat: '' } }, host: null };
  var CAT = { civil: 'Civil', mech: 'Mechanical' }, CATIDS = ['civil', 'mech'], STATUS = { '': ['Admin ne dekha nahi', 'warn'], ok: ['Theek hai', 'good'], sudhar: ['Sudhar chahiye', 'bad'] };
  W.CAT = CAT;

  /* ---------- hisaab ---------- */
  function num(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(/,/g, '')); return isFinite(x) ? x : null; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function r2(x) { return Math.round(x * 100) / 100; }
  W.total = function (f) { var t = 1, any = false; ['l', 'b', 'h', 'n'].forEach(function (k) { var x = num(f[k]); if (x !== null) { any = true; t *= x; } }); return any ? r3(t) : null; };
  /* Steel ka vajan (kg): MS ka ghanatva 7.85 g/cm3. Mechanical ka kaam (fabrication / erection) aur civil ki saria (kg) dono ke liye.
     plate: lambai, chaudai, motai (mm) x sankhya | round: vyas (mm), lambai (m) | pipe: bahar ka vyas, deewar ki motai (mm), lambai (m) |
     rebar: vyas (mm), lambai (m) -> d2/162 kg/m | angle: bhuja a, b, motai t (mm), lambai (m) | flat/hollow-square: bhuja a (mm), motai t (mm), lambai (m) */
  var STEEL = { plate: ['Plate / Flat (mm x mm x mm)', ['Lambai (mm)', 'Chaudai (mm)', 'Motai (mm)']], round: ['Round bar (solid)', ['Vyas (mm)', 'Lambai (m)']], pipe: ['Pipe (gol)', ['Bahar ka vyas (mm)', 'Deewar ki motai (mm)', 'Lambai (m)']], rebar: ['Saria (rebar)', ['Vyas (mm)', 'Lambai (m)']], angle: ['Angle (L)', ['Bhuja a (mm)', 'Bhuja b (mm)', 'Motai (mm)', 'Lambai (m)']], sqtube: ['Square / chor hollow pipe', ['Bhuja (mm)', 'Deewar ki motai (mm)', 'Lambai (m)']] };
  W.STEEL = STEEL;
  W.steelKg = function (shape, v, n) {
    var x = (v || []).map(num), N = num(n); if (N === null) N = 1; if (!(N > 0) || !x.length || x.some(function (q) { return q === null || !(q > 0); })) return null;
    var D = 7.85e-6, kg;   // kg per mm3
    if (shape === 'plate') kg = x[0] * x[1] * x[2] * D;
    else if (shape === 'round') kg = Math.PI / 4 * x[0] * x[0] * x[1] * 1000 * D;
    else if (shape === 'pipe') { if (x[1] * 2 >= x[0]) return null; kg = Math.PI / 4 * (x[0] * x[0] - Math.pow(x[0] - 2 * x[1], 2)) * x[2] * 1000 * D; }
    else if (shape === 'rebar') kg = x[0] * x[0] / 162 * x[1];
    else if (shape === 'angle') { if (x[2] >= Math.min(x[0], x[1])) return null; kg = (x[0] + x[1] - x[2]) * x[2] * x[3] * 1000 * D; }
    else if (shape === 'sqtube') { if (x[1] * 2 >= x[0]) return null; kg = (x[0] * x[0] - Math.pow(x[0] - 2 * x[1], 2)) * x[2] * 1000 * D; }
    else return null;
    return r3(kg * N);
  };
  function kgBox(w) {
    var k = W.st.kg = W.st.kg || { shape: 'plate', v: [], n: '' }, S0 = STEEL[k.shape] || STEEL.plate;
    var kg = W.steelKg(k.shape, k.v.slice(0, S0[1].length), k.n);
    return '<fieldset class="card" id="wkg"><legend>Vajan (kg) nikalne me madad: ' + esc(w.name) + '</legend><div class="note sm">Is kaam ki ikai kg hai. Steel ka vajan (7.85 g/cm\u00b3) yahan se nikaal kar "Naap me bharein" dabayein; wo Lambai me aa jayega.</div><div class="grid"><label>Steel ka roop<select data-wk="shape">' + Object.keys(STEEL).map(function (q) { return '<option value="' + q + '"' + (q === k.shape ? ' selected' : '') + '>' + esc(STEEL[q][0]) + '</option>'; }).join('') + '</select></label>' +
      S0[1].map(function (lb, i) { return '<label>' + esc(lb) + '<input data-wk="v' + i + '" type="text" inputmode="decimal" value="' + esc(k.v[i] == null ? '' : k.v[i]) + '" autocomplete="off"></label>'; }).join('') +
      '<label>Kitne tukde (nos)<input data-wk="n" type="text" inputmode="decimal" value="' + esc(k.n) + '" autocomplete="off" placeholder="1"></label></div><div class="row"><b id="wkgout">' + (kg === null ? 'Naap bharein' : 'Vajan = ' + nf(kg) + ' kg') + '</b><button class="btn sec sm" data-wact="wkgfill">Naap me bharein</button></div></fieldset>';
  }
  function labourOf(f, c) { return c.labour.filter(function (x) { return x.category === f.category; }).map(function (x) { return { id: x.id, name: x.name, count: parseInt(f['lab_' + x.id], 10) || 0 }; }).filter(function (x) { return x.count > 0; }); }
  function workOf(f, c) { return c.works.filter(function (x) { return x.id === f.workId; })[0] || null; }
  /* alag-alag jagah ka naap: pehli jagah (l,b,h,n) + baaki rows (pp). Sabka jod = aaj ka kaam */
  function sumT(f, pp, mode) {
    var t = W.total(f); if (t == null) return null; if (mode !== 'direct') return t;
    for (var i = 0; i < (pp || []).length; i++) { var u = W.total(pp[i]); if (u == null) return null; t += u; }
    return r3(t);
  }
  function partRow(kind, xi, pi, p) {
    var at = function (k) { return kind === 'm' ? 'data-wp="' + pi + '.' + k + '"' : 'data-wxp="' + xi + '.' + pi + '.' + k + '"'; };
    var fld = function (lbl, k) { return '<label>' + lbl + '<input ' + at(k) + ' type="text" inputmode="decimal" value="' + esc(p[k] == null ? '' : p[k]) + '" autocomplete="off"></label>'; };
    return '<div class="card"><div class="row"><b>Jagah ' + (pi + 2) + '</b><button class="btn sec sm" data-wact="' + (kind === 'm' ? 'wpdel' : 'wxpdel') + '" data-xi="' + xi + '" data-i="' + pi + '">Ye jagah hatayein</button></div><div class="grid"><label>Jagah / hissa ka naam (zaruri nahi)<input ' + at('name') + ' type="text" maxlength="60" value="' + esc(p.name || '') + '" autocomplete="off"></label>' +
      fld('Lambai', 'l') + fld('Chaudai', 'b') + fld('Unchai / gehrai', 'h') + fld('Sankhya / matra', 'n') + '</div></div>';
  }
  function partsHtml(kind, xi, owner) {
    if (W.st.f.mode !== 'direct') return '';
    var pp = owner.pp || [];
    return pp.map(function (p, i) { return partRow(kind, xi, i, p); }).join('') + '<div class="row"><button class="btn sec sm" data-wact="' + (kind === 'm' ? 'wpadd' : 'wxpadd') + '" data-xi="' + xi + '">+ Ek aur jagah ka naap jodein</button></div>';
  }
  function partsTxt(l) { return (l.parts && l.parts.length > 1) ? '<div class="xs mu">' + l.parts.length + ' jagah: ' + l.parts.map(function (q) { return nf(q.total); }).join(' + ') + '</div>' : ''; }
  /* party ke hisaab se kaam / labour ki list (khali = sab dikhao) */
  function presetOf(c, pid) { var p = (c.preset && pid) ? c.preset(pid) : null; return { works: (p && p.works) || [], labour: (p && p.labour) || [] }; }
  function worksFor(c, f) { var pr = presetOf(c, f.partyId); return c.works.filter(function (x) { return x.category === f.category && (!pr.works.length || pr.works.indexOf(x.id) >= 0 || x.id === f.workId); }); }
  function labFor(c, f) { var pr = presetOf(c, f.partyId); return c.labour.filter(function (x) { return x.category === f.category && (!pr.labour.length || pr.labour.indexOf(x.id) >= 0 || f['lab_' + x.id] > 0); }); }
  function lineCalc(c, f, x, i) {
    var w = c.works.filter(function (y) { return y.id === x.workId; })[0] || null, tot = sumT(x, x.pp, f.mode), prev = (W.st.px && W.st.px[i] != null) ? W.st.px[i] : 0;
    var qty = tot == null ? null : (f.mode === 'direct' ? tot : r3(tot - prev)), o = { w: w, tot: tot, prev: prev, qty: qty, unit: w ? w.unit : '' };
    if (W.host.admin) { o.rate = c.rateOf ? c.rateOf(x.workId, f.partyId) : 0; o.value = qty == null ? 0 : r2(qty * o.rate); }
    return o;
  }
  W.payload = function () {
    var f = W.st.f, c = W.ctx();
    return { id: W.st.editId || undefined, date: f.date, partyId: f.partyId, site: (f.site || '').trim(), team: (f.team || '').trim(), category: f.category, workId: f.workId, mode: f.mode || 'cum', scope: f.scope === 'all' ? 'all' : 'month', l: f.l, b: f.b, h: f.h, n: f.n, note: f.note || '', labour: f._sec ? [] : labourOf(f, c).map(function (x) { return { id: x.id, count: x.count }; }), reprice: f.reprice ? true : undefined,
      pname: f.mode === 'direct' ? f.pname : undefined, more: f.mode === 'direct' && (f.pp || []).length ? f.pp.map(function (q) { return { name: q.name, l: q.l, b: q.b, h: q.h, n: q.n }; }) : undefined,
      extra: W.st.editId ? undefined : (f.x || []).map(function (x) { return { workId: x.workId, l: x.l, b: x.b, h: x.h, n: x.n, pname: f.mode === 'direct' ? x.pname : undefined, more: f.mode === 'direct' && (x.pp || []).length ? x.pp.map(function (q) { return { name: q.name, l: q.l, b: q.b, h: q.h, n: q.n }; }) : undefined }; }) };
  };

  function calc() {
    var st = W.st, f = st.f, c = W.ctx(), w = workOf(f, c), tot = sumT(f, f.pp, f.mode), prev = st.prev == null ? 0 : st.prev, lab = labourOf(f, c), people = lab.reduce(function (a, x) { return a + x.count; }, 0);
    var qty = tot == null ? null : (f.mode === 'direct' ? tot : r3(tot - prev)), o = { w: w, tot: tot, prev: prev, qty: qty, people: people, lab: lab, unit: w ? w.unit : '' };
    if (W.host.admin) {
      var rate = st.snap && !f.reprice ? st.snap.rate : (c.rateOf ? c.rateOf(f.workId, f.partyId) : 0), cost = 0;
      lab.forEach(function (x) { var lr = st.snap && !f.reprice && st.snap.labour[x.id] != null ? st.snap.labour[x.id] : (c.lrate ? c.lrate(x.id, f.partyId) : 0); cost += x.count * lr; });
      o.rate = rate; o.cost = r2(cost); o.value = qty == null ? 0 : r2(qty * rate);
    }
    o.xs = (f.x || []).map(function (x, i) { return lineCalc(c, f, x, i); });
    if (W.host.admin) { o.valueAll = r2(o.value + o.xs.reduce(function (a, y) { return a + (y.value || 0); }, 0)); o.profit = r2(o.valueAll - o.cost); }
    return o;
  }
  function previewHtml() {
    var o = calc(), f = W.st.f, u = esc(o.unit), h = '';
    if (!W.st.f.partyId || !f.site || !f.workId) h += '<div>Party, jagah aur kaam chunne par "kal tak ka kul kaam" yahan dikhega.</div>';
    else h += '<div>' + (f.scope === 'all' ? 'Kal tak ka kul kaam (is jagah ka)' : 'Is mahine me kal tak ka kul kaam (is jagah ka)') + ': <b>' + nf(o.prev) + ' ' + u + '</b></div>';
    if (o.tot == null) h += '<div class="mu">Naap likhein (lambai × chaudai × unchai × sankhya).</div>';
    else if (f.mode === 'direct') h += '<div>' + (o.xs.length && o.w ? esc(o.w.name) + ': aaj ka kaam' : 'Aaj ka kaam:') + ' <b>' + nf(o.tot) + ' ' + u + '</b></div>';
    else h += '<div>Aaj tak ka kul: <b>' + nf(o.tot) + '</b> − ' + (f.scope === 'all' ? 'kal tak ka kul' : 'is mahine me kal tak ka kul') + ' <b>' + nf(o.prev) + '</b> = <b class="' + (o.qty > 0 ? 'good' : 'bad') + '">' + (o.xs.length && o.w ? esc(o.w.name) + ': ' : '') + 'aaj ka kaam ' + nf(o.qty) + ' ' + u + '</b>' + (o.qty <= 0 ? ' (aaj tak ka kul kal se zyada hona chahiye)' : '') + '</div>';
    if (f.mode === 'direct' && (f.pp || []).length && o.tot != null) h += '<div>Jagah-wise: ' + [W.total(f)].concat(f.pp.map(W.total)).map(nf).join(' + ') + ' = <b>' + nf(o.tot) + '</b></div>';
    o.xs.forEach(function (y, i) {
      var nm = y.w ? esc(y.w.name) : 'Aur kaam ' + (i + 2);
      if (!y.w) h += '<div class="mu">Aur kaam ' + (i + 2) + ': kaam chuniye.</div>';
      else if (y.tot == null) h += '<div class="mu">' + nm + ': naap likhein.</div>';
      else h += '<div>' + nm + ': aaj ka kaam <b class="' + (y.qty > 0 ? 'good' : 'bad') + '">' + nf(y.qty) + ' ' + esc(y.unit) + '</b>' + (f.mode === 'direct' ? '' : ' (kul ' + nf(y.tot) + ' − kal tak ' + nf(y.prev) + ')') + (W.host.admin && y.qty > 0 ? ' = ' + inr(y.value) + (!y.rate ? ' <span class="bad">· rate tay nahi</span>' : '') : '') + '</div>';
    });
    var c = W.ctx(), st = W.st, nr = !c.lrate ? [] : o.lab.filter(function (x) { return !(c.lrate && c.lrate(x.id, f.partyId) > 0) && !(st.snap && !f.reprice && st.snap.labour[x.id] > 0); });
    if (nr.length) h += '<div class="bad"><b>Dhyan do:</b> ' + nr.map(function (x) { return esc(x.name); }).join(', ') + ' ka rate tay nahi hai, labour kharch \u20b90 judega. ' + (W.host.admin ? 'Pehle party ke labour rate me bharein.' : 'Admin ko batayein ki rate bhar de.') + '</div>';
    h += '<div>Aaj ke labour: <b>' + o.people + '</b> ' + (o.lab.length ? '(' + o.lab.map(function (x) { return esc(x.name) + ' ' + x.count; }).join(', ') + ')' : '') + '</div>';
    if (W.host.admin && o.qty > 0) {
      h += '<div>Kaam ki keemat ' + inr(o.valueAll) + (o.xs.length ? ' (' + (1 + o.xs.length) + ' kaam)' : ' (' + nf(o.qty) + ' × ' + inr(o.rate) + ')') + ' − labour kharch ' + inr(o.cost) + ' = ' + (o.profit >= 0 ? 'munafa' : 'GHATA') + ' <b class="' + (o.profit >= 0 ? 'good' : 'bad') + '">' + inr(Math.abs(o.profit)) + '</b>' + (!o.rate ? ' <span class="bad">· is kaam ka rate tay nahi</span>' : '') + '</div>';
      if (o.profit < 0) h += '<div class="bad"><b>Dhyan do:</b> is hisaab me labour ka kharch kaam ki keemat se zyada hai.</div>';
    }
    return h;
  }
  W.refresh = function () { var e = $('#wprev'); if (e) e.innerHTML = previewHtml(); };
  function fetchPrevX() {
    var f = W.st.f; W.st.px = W.st.px || [];
    (f.x || []).forEach(function (x, i) {
      W.st.px[i] = null; if (!f.date || !f.partyId || !(f.site || '').trim() || !x.workId) return;
      var key = [f.date, f.partyId, f.site, x.workId, i, f.scope].join('|'); x.pk = key;
      W.host.call('work-prev', { date: f.date, partyId: f.partyId, site: f.site, workId: x.workId, scope: f.scope === 'all' ? 'all' : 'month' }).then(function (r) { if (x.pk === key) { W.st.px[i] = r.prev; W.refresh(); } }).catch(function () {});
    });
  }
  function fetchPrev() {
    var f = W.st.f; W.st.prev = null; fetchPrevX();
    if (!f.date || !f.partyId || !(f.site || '').trim() || !f.workId) { W.refresh(); return Promise.resolve(); }
    var key = [f.date, f.partyId, f.site, f.workId, W.st.editId, f.scope].join('|'); W.st.pk = key;
    return W.host.call('work-prev', { date: f.date, partyId: f.partyId, site: f.site, workId: f.workId, id: W.st.editId || undefined, scope: f.scope === 'all' ? 'all' : 'month' }).then(function (r) { if (W.st.pk === key) { W.st.prev = r.prev; W.refresh(); } }).catch(function () { W.refresh(); });
  }

  /* ---------- form ---------- */
  function opts(list, cur, ph) { return (ph ? '<option value="">' + esc(ph) + '</option>' : '') + list.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(cur) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); }
  function inp(label, key, o) {
    o = o || {}; var f = W.st.f;
    return '<label>' + esc(label) + (o.req ? ' *' : '') + '<input data-w="' + key + '" type="' + (o.type || 'text') + '" value="' + esc(f[key] == null ? '' : f[key]) + '"' + (o.list ? ' list="' + o.list + '"' : '') + (o.max ? ' max="' + o.max + '"' : '') + (o.num ? ' inputmode="decimal" min="0" step="any"' : '') + (o.maxlen ? ' maxlength="' + o.maxlen + '"' : '') + ' autocomplete="off">' + (o.hint ? '<span class="hint">' + esc(o.hint) + '</span>' : '') + '</label>';
  }
  function xinp(i, label, key, x, o) { return '<label>' + esc(label) + '<input data-wx="' + i + '.' + key + '" type="text" inputmode="decimal" value="' + esc(x[key] == null ? '' : x[key]) + '" autocomplete="off"' + (o && o.hint ? '' : '') + '></label>'; }
  function extraHtml(c, f, works) {
    if (W.st.editId || f._sec) return '';
    var rows = (f.x || []).map(function (x, i) {
      return '<fieldset class="card"><legend>Doosra kaam ' + (i + 2) + ' (isi din ka)</legend><div class="grid"><label>Kaun sa kaam *<select data-wx="' + i + '.workId">' + opts(works.map(function (y) { return [y.id, y.name + ' (' + y.unit + ')']; }), x.workId, '— kaam chuniye —') + '</select></label>' +
        xinp(i, 'Lambai', 'l', x) + xinp(i, 'Chaudai', 'b', x) + xinp(i, 'Unchai / gehrai', 'h', x) + xinp(i, 'Sankhya / matra', 'n', x) + '</div>' + partsHtml('x', i, x) + '<div class="row"><button class="btn sec sm" data-wact="wxdel" data-i="' + i + '">Ye kaam hatayein</button></div></fieldset>';
    }).join('');
    return rows + '<div class="row"><button class="btn sec" data-wact="wxadd">+ Ek aur kaam jodein (isi din ka)</button></div><span class="hint">Naap ka tareeka (upar) sabhi kaam par lagega. Labour neeche ek hi baar likhein, wo saare kaam ke saath ginta hai.</span>';
  }
  W.form = function (title) {
    var st = W.st, f = st.f, c = W.ctx(), works = worksFor(c, f), labs = labFor(c, f), pr = presetOf(c, f.partyId);
    var sites = c.sites.filter(function (s) { return !f.partyId || s.partyId === f.partyId; }), w = workOf(f, c);
    var h = '<div class="card" id="wform"><h3>' + esc(title) + '</h3><div class="grid">' +
      inp('Tarikh', 'date', { type: 'date', max: c.today, req: 1, hint: 'Jis din kaam hua' }) +
      '<label>Party *<select data-w="partyId">' + opts(c.parties.filter(function (p) { return !p.category || p.category === f.category || p.id === f.partyId; }).map(function (p) { return [p.id, p.name + (p.category ? (' (' + (CAT[p.category] || p.category) + ')') : '')]; }), f.partyId, '— party chuniye —') + '</select></label>' +
      inp('Jagah (site) *', 'site', { list: 'wsites', maxlen: 80, hint: 'Party ki kaun si jagah / block par kaam hua. Pehle likhi jagah suggestion me aayegi.' }) +
      inp('Team ka naam *', 'team', { list: 'wteams', maxlen: 60, hint: 'Jaise "Team 1", "Rakesh ki team". Alag-alag team alag likhein.' }) +
      '<label>Kaam ka prakar *<select data-w="category">' + opts(catOpts(), f.category) + '</select></label>' +
      '<label>' + (st.editId ? 'Kaun sa kaam *' : 'Pehla kaam *') + '<select data-w="workId">' + opts(works.map(function (x) { return [x.id, x.name + ' (' + x.unit + ')']; }), f.workId, works.length ? '— kaam chuniye —' : '— list khali: Admin se kahein —') + '</select>' + (pr.works.length ? '<span class="hint">Is party ke tay kaam hi dikh rahe hain.</span>' : '') + '</label></div>' +
      '<datalist id="wsites">' + sites.map(function (s) { return '<option value="' + esc(s.site) + '">'; }).join('') + '</datalist><datalist id="wteams">' + c.teams.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>' +
      '<fieldset class="card"><legend>Kal tak ka kaam kahan se ginein</legend><label class="row"><input type="radio" name="wscope" data-w="scope" value="month"' + (f.scope !== 'all' ? ' checked' : '') + '> Har mahine ka alag (sirf isi mahine ka kaam gine; mahine ki 1 tarikh se naya hisaab)</label><label class="row"><input type="radio" name="wscope" data-w="scope" value="all"' + (f.scope === 'all' ? ' checked' : '') + '> Shuru se ab tak ka (pichhle mahino ka kaam bhi jodkar)</label></fieldset>' +
      '<fieldset class="card"><legend>Naap kaise likhna hai</legend><label class="row"><input type="radio" name="wmode" data-w="mode" value="cum"' + (f.mode !== 'direct' ? ' checked' : '') + '> Aaj tak ka kul naap likhunga (aaj ka kaam apne aap nikal jayega)</label>' +
      '<label class="row"><input type="radio" name="wmode" data-w="mode" value="direct"' + (f.mode === 'direct' ? ' checked' : '') + '> Aaj ka naap likhunga (alag-alag jagah ho to har jagah ka naap jodein; sabka jod = aaj ka kaam)</label>' +
      (f.mode === 'direct' ? '<div class="grid">' + inp('Jagah / hissa ka naam (zaruri nahi)', 'pname', { maxlen: 60 }) + '</div>' : '') + '<div class="grid">' + inp('Lambai', 'l', { num: 1 }) + inp('Chaudai', 'b', { num: 1 }) + inp('Unchai / gehrai', 'h', { num: 1 }) + inp('Sankhya / matra', 'n', { num: 1, hint: 'Nos, kg, ya kitni baar. Jo na ho use khali chhodein (1 maana jayega).' }) + '</div>' +
      partsHtml('m', 0, f) + '<span class="hint">Pehla tareeka: 15 m lamba × 1 × 1 = 15 m³. Kal tak ka kul 15 tha aur aaj tak ka kul 17 hai to aaj ka kaam 17 − 15 = 2 m³. Doosra tareeka (alag-alag jagah): jagah 1 ka 6 + jagah 2 ka 4 + jagah 3 ka 8 = aaj ka kaam 18 m³; kal tak ka kaam usme jodkar kul nikalta hai.</span></fieldset>' + extraHtml(c, f, works) +
      (w && w.unit === 'kg' && !f._sec ? kgBox(w) : '') + (f._sec ? '<div class="note">Ye entry isi din ke pehle kaam ke saath likhi gayi thi, isliye labour wahin ginti hai. Yahan sirf naap badal sakte hain.</div>' : '<fieldset class="card"><legend>Aaj kitne labour lage (' + esc(CAT[f.category] || '') + ') · saare kaam milakar</legend>' + (labs.length ? '<div class="grid">' + labs.map(function (x) { return inp(x.name, 'lab_' + x.id, { type: 'number', num: 1 }).replace('step="any"', 'step="1"'); }).join('') + '</div>' : '<div class="note warn">Labour ki list khali hai. Admin ko "Daily Kaam" tab me "Kaam / labour ki list" bharni hogi.</div>') + (pr.labour.length ? '<span class="hint">Is party ke tay labour grade hi dikh rahe hain.</span>' : '') + '</fieldset>') +
      (f._sec || f.id ? '' : '<div class="note">Ek din me ek hi jagah aur ek hi team ki doosri entry likhein to labour dobara nahi ginega (jitne labour pehle likhe the wahi maane jayenge; kisi grade ki ginti zyada likhein to sirf wo badhegi). Alag jagah ya alag team ho to labour alag ginega.</div>') + '<div class="note" id="wprev">' + previewHtml() + '</div>' + inp('Note (zaruri nahi)', 'note', { maxlen: 300 });
    if (W.host.admin && st.editId) h += '<label class="row"><input type="checkbox" data-w="reprice"' + (f.reprice ? ' checked' : '') + '> Aaj ke rate lagayein (nahi to is entry ke purane rate hi rahenge)</label>';
    h += '<div class="msg" id="wmsg" role="alert"></div><div class="row"><button class="btn" data-wact="wsave">' + (st.editId ? 'Badlav save karein' : 'Save karein') + '</button><button class="btn sec" data-wact="wcancel">Band karein</button></div></div>';
    return h;
  };

  /* ---------- tables ---------- */
  function labCell(l) { return l.grpSec === 'S' ? '<span class="xs mu">pehle kaam ke saath (wahi labour)</span>' : l.people + '<div class="xs mu">' + labTxt(l) + '</div>'; }
  function labTxt(l) { return (l.labour || []).map(function (x) { return esc(x.name) + ' ' + x.count; }).join(', '); }
  function sp(l) { var s = STATUS[l.status || ''] || STATUS['']; return '<span class="pill ' + s[1] + '">' + s[0] + '</span>'; }
  W.staffList = function (logs) {
    if (!logs.length) return '<div class="note">Is mahine abhi koi kaam darj nahi hua. "+ Aaj ka kaam likhein" dabayein.</div>';
    return '<div class="card scroll"><table><thead><tr><th>Tarikh</th><th>Party / jagah</th><th>Team</th><th>Kaam</th><th class="n">Aaj ka kaam</th><th class="n">Labour</th><th>Admin ka jawab</th><th></th></tr></thead><tbody>' + logs.map(function (l) {
      return '<tr><td>' + P.dd(l.date) + '</td><td>' + esc(l.partyName) + '<div class="xs mu">' + esc(l.site) + '</div></td><td>' + esc(l.team) + '</td><td>' + esc(l.workName) + '</td><td class="n">' + nf(l.qty) + ' ' + esc(l.unit) + '<div class="xs mu">kul ' + nf(l.cumTotal) + '</div>' + partsTxt(l) + '</td><td class="n">' + labCell(l) + '</td><td>' + sp(l) + (l.remark ? '<div class="sm">' + esc(l.remark) + '</div>' : '') + '</td><td>' +
        (l.status === 'sudhar' ? '<span class="xs mu">Admin khud sudhaarega</span>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  };

  function agg(logs, keyFn, labelFn) {
    var m = {}, order = [];
    logs.forEach(function (l) { var k = keyFn(l), g = m[k]; if (!g) { g = m[k] = { label: labelFn(l), n: 0, people: 0, value: 0, cost: 0, profit: 0, dates: {}, teams: {} }; order.push(k); } g.n++; g.people += l.people; g.value += l.value; g.cost += l.cost; g.profit += l.profit; g.dates[l.date] = 1; g.teams[String(l.team).toLowerCase().trim()] = 1; });
    return order.map(function (k) { var g = m[k]; g.value = r2(g.value); g.cost = r2(g.cost); g.profit = r2(g.profit); g.days = Object.keys(g.dates).length; g.nteams = Object.keys(g.teams).length; return g; });
  }
  function aggTable(title, head, rows, extra) {
    var t = { n: 0, people: 0, value: 0, cost: 0, profit: 0 };
    return '<div class="row between"><h3>' + title + '</h3><button class="btn sm sec" data-wact="wxs" data-s="' + title.split(' (')[0] + '">Excel</button></div><div class="card scroll"><table><thead><tr><th>' + head + '</th>' + (extra ? '<th class="n">' + extra[0] + '</th>' : '') + '<th class="n">Entry</th><th class="n">Labour (din)</th><th class="n">Kaam ki keemat</th><th class="n">Labour kharch</th><th class="n">Munafa</th></tr></thead><tbody>' + rows.map(function (g) {
      t.n += g.n; t.people += g.people; t.value += g.value; t.cost += g.cost; t.profit += g.profit;
      return '<tr><td>' + g.label + '</td>' + (extra ? '<td class="n">' + extra[1](g) + '</td>' : '') + '<td class="n">' + g.n + '</td><td class="n">' + g.people + '</td><td class="n">' + inr(g.value) + '</td><td class="n">' + inr(g.cost) + '</td><td class="n ' + (g.profit >= 0 ? 'good' : 'bad') + '">' + inr(g.profit) + '</td></tr>';
    }).join('') + '<tr class="tot"><td>Kul</td>' + (extra ? '<td></td>' : '') + '<td class="n">' + t.n + '</td><td class="n">' + t.people + '</td><td class="n">' + inr(t.value) + '</td><td class="n">' + inr(t.cost) + '</td><td class="n">' + inr(t.profit) + '</td></tr></tbody></table></div>';
  }
  var pName = function (c, id) { var p = c.parties.filter(function (x) { return x.id === id; })[0]; return p ? p.name : '?'; };
  var sName = function (c, id) { var p = (c.staff || []).filter(function (x) { return x.id === id; })[0]; return p ? p.name : ''; };
  W.filtered = function (logs) { var a = W.st.af; return logs.filter(function (l) { return (!a.party || l.partyId === a.party) && (!a.cat || l.category === a.cat); }); };
  W.sheets = function (logs, c) {
    var rows = [['Tarikh', 'Party', 'Jagah', 'Team', 'Prakar', 'Kaam', 'Ikai', 'Aaj tak ka kul', 'Aaj ka kaam', 'Rate', 'Labour', 'Labour ka vivaran', 'Kaam ki keemat', 'Labour kharch', 'Munafa', 'Staff', 'Halat', 'Admin ka jawab']];
    logs.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).forEach(function (l) { rows.push([l.date, pName(c, l.partyId), l.site, l.team, CAT[l.category] || l.category, l.workName, l.unit, l.cumTotal, l.qty, l.rate, l.people, (l.labour || []).map(function (x) { return x.name + ' ' + x.count; }).join(', '), l.value, l.cost, l.profit, sName(c, l.staffId), (STATUS[l.status || ''] || [''])[0], l.remark || '']); });
    function g(name, head, list, widths) { var r = [[head, 'Entry', 'Labour (din)', 'Kaam ki keemat', 'Labour kharch', 'Munafa']]; list.forEach(function (x) { r.push([x.label, x.n, x.people, x.value, x.cost, x.profit]); }); return { name: name, rows: r, widths: widths || [34, 10, 14, 16, 16, 16] }; }
    return [{ name: 'Daily Kaam', rows: rows, widths: [12, 22, 20, 16, 11, 24, 8, 12, 12, 10, 9, 30, 14, 14, 14, 16, 16, 30], title: 'Daily Work & Labour Cost Statement', totalHeaders: ['Labour', 'Kaam ki keemat', 'Labour kharch', 'Munafa'] },
      g('Party-wise', 'Party', agg(logs, function (l) { return l.partyId; }, function (l) { return pName(c, l.partyId); })),
      g('Jagah-wise', 'Party / Jagah', agg(logs, function (l) { return (l.partyId + '|' + l.site).toLowerCase().replace(/\s+/g, ' '); }, function (l) { return pName(c, l.partyId) + ' / ' + l.site; })),
      g('Team-wise', 'Party / Jagah / Team', agg(logs, function (l) { return (l.partyId + '|' + l.site + '|' + l.team).toLowerCase().replace(/\s+/g, ' '); }, function (l) { return pName(c, l.partyId) + ' / ' + l.site + ' / ' + l.team; }), [44, 10, 14, 16, 16, 16]),
      { name: 'Party-Din hisaab', rows: (function () { var r = [['Tarikh', 'Party', 'Kaam ki keemat', 'Labour kharch', 'Antar (munafa / -ghata)']], seen = {}, days = {}; logs.forEach(function (l) { days[l.date] = 1; }); Object.keys(days).sort().forEach(function (dy) { W.dayRows(logs, dy).forEach(function (g) { r.push([dy, pName(c, g.id), g.v, g.c, g.d]); }); }); return r; })(), widths: [12, 30, 16, 16, 20] },
      g('Din-wise', 'Tarikh', agg(logs, function (l) { return l.date; }, function (l) { return l.date; }).sort(function (a, b) { return a.label.localeCompare(b.label); })),
      W.kaamSheet(logs, c), W.naapSheet(logs, c)];
  };

  /* Kaam-wise: har party ka har kaam: kul naap x rate = keemat (invoice / bill ka aadhar) */
  W.kaamSheet = function (logs, c) {
    var g = {}, ord = [];
    logs.forEach(function (l) { if (l.status === 'sudhar') return; var k = l.partyId + '|' + (l.workId || l.workName) + '|' + (l.rate || 0); if (!g[k]) { g[k] = { p: pName(c, l.partyId), w: l.workName, u: l.unit, r: l.rate || 0, q: 0, v: 0 }; ord.push(k); } g[k].q += l.qty || 0; g[k].v += l.value || 0; });
    var r = [['Party', 'Kaam', 'Ikai', 'Kul naap', 'Rate (per ikai)', 'Kaam ki keemat']]; ord.sort().forEach(function (k) { var x = g[k]; r.push([x.p, x.w, x.u, r2(x.q), x.r, r2(x.v)]); });
    return { name: 'Kaam-wise', rows: r, widths: [26, 28, 8, 12, 14, 16], title: 'Kaam-wise kul naap x rate (Sudhar wali entry nahi judi)', total: false };
  };
  /* Naap vivaran: har entry / har jagah ka L x B x H x Sankhya */
  W.naapSheet = function (logs, c) {
    var r = [['Tarikh', 'Party', 'Jagah', 'Kaam', 'Ikai', 'Naap ka tarika', 'Jagah / hissa', 'Lambai', 'Chaudai', 'Unchai', 'Sankhya', 'Naap', 'Aaj ka kaam']];
    logs.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).forEach(function (l) {
      var md = l.mode === 'direct' ? 'Aaj ka naap' : 'Aaj tak ka kul', base = [l.date, pName(c, l.partyId), l.site, l.workName, l.unit, md];
      if (l.parts && l.parts.length) l.parts.forEach(function (x, i) { r.push(base.concat([x.name || ('Jagah ' + (i + 1)), x.l, x.b, x.h, x.n, x.total, i ? '' : l.qty])); });
      else r.push(base.concat(['', l.l, l.b, l.h, l.n, l.mode === 'cum' ? l.cumTotal : l.qty, l.qty]));
    });
    return { name: 'Naap vivaran', rows: r, widths: [12, 22, 18, 24, 8, 14, 16, 9, 9, 9, 9, 11, 12], title: 'Naap ka vivaran (L x B x H x Sankhya)', total: false };
  };
  /* ---------- admin ki poori screen ---------- */
  W.adminView = function (d, month) {
    var st = W.st, c = W.ctx(), logs = W.filtered(d.worklogs || []), h = '<div class="row between"><h2>Daily Kaam – ' + P.monthName(month) + '</h2><div class="row"><button class="btn sec" data-wact="wmailopen">Party ko bhejein</button><button class="btn sec" data-wact="wxl">Excel</button></div></div>';
    h += '<div class="note">Staff roz ka kaam yahan likhta hai. Aap dekh sakte hain, badal sakte hain aur "Jawab" likh sakte hain (staff ko dikhega). Rate aur munafa sirf aapko dikhte hain.</div>';
    h += '<div class="grid"><label>Party<select data-wf="party">' + opts(c.parties.map(function (p) { return [p.id, p.name]; }), st.af.party, 'Sabhi party') + '</select></label><label>Kaam ka prakar<select data-wf="cat">' + opts(catOpts(), st.af.cat, 'Sabhi') + '</select></label></div>';
    var t = logs.reduce(function (a, l) { a.v += l.value; a.c += l.cost; a.p += l.profit; a.n += l.people; if (!l.status) a.w++; if (!l.rate || (l.labour || []).some(function (x) { return !x.rate; })) a.nr++; return a; }, { v: 0, c: 0, p: 0, n: 0, w: 0, nr: 0 });
    var zg = {}, z0 = 0, zfix = 0;
    if (W.host.fixlab) logs.forEach(function (l) { var bad = false; (l.labour || []).forEach(function (x) { if (!(Number(x.rate) > 0)) { bad = true; var k = l.partyId + '|' + x.id, r = c.lrate ? c.lrate(x.id, l.partyId) : 0; (zg[k] = zg[k] || { p: pName(c, l.partyId), n: x.name, r: r, d: {} }).d[l.date] = 1; } }); if (bad) z0++; });
    Object.keys(zg).forEach(function (k) { if (zg[k].r > 0) zfix++; });
    if (z0) h += '<div class="note warn"><b>' + z0 + ' entry me labour ka rate 0 save hai</b>, isliye unka labour kharch kam (\u20b90) aur munafa zyada dikh raha hai.<ul>' + Object.keys(zg).map(function (k) { var g = zg[k]; return '<li>' + esc(g.p) + ' \u00b7 <b>' + esc(g.n) + '</b> (' + Object.keys(g.d).length + ' din): ' + (g.r > 0 ? 'ab rate ' + inr(g.r) + ' tay hai, neeche button se theek hoga' : '<span class="bad">rate tay hi nahi hai</span> - Party / Company me is party ke "labour grade aur rate" me ' + esc(g.n) + ' ka rate bharein, phir button dabayein') + '</li>'; }).join('') + '</ul><button class="btn sm" data-wact="fixlab">Rate theek karein</button></div>';
    h += '<div class="grid"><div class="card"><span class="xs mu">Kaam ki keemat</span><b>' + inr(t.v) + '</b></div><div class="card"><span class="xs mu">Labour kharch</span><b>' + inr(t.c) + '</b></div><div class="card"><span class="xs mu">Munafa</span><b class="' + (t.p >= 0 ? 'good' : 'bad') + '">' + inr(t.p) + '</b></div><div class="card"><span class="xs mu">Labour (kul din)</span><b>' + t.n + '</b></div><div class="card"><span class="xs mu">Aapke dekhne baaki</span><b>' + t.w + '</b></div></div>';
    h += W.dayBox(c, d.worklogs || []);
    if (t.nr) h += '<div class="note warn">' + t.nr + ' entry me kaam ya labour ka rate tay nahi tha (0). Neeche "Kaam / labour ki list" me rate bharein, phir us entry ko "Dekhein / badlein" me "Aaj ke rate lagayein" tick karke save karein.</div>';
    if (st.mail) h += W.mailBox(c);
    if (st.open || st.rev) h += W.adminPanel(c, logs);
    h += W.reviewQueue(c, logs);
    if (!logs.length) h += '<div class="note">Is mahine / filter me koi kaam darj nahi hai.</div>';
    else {
      h += aggTable('Party-wise', 'Party', agg(logs, function (l) { return l.partyId; }, function (l) { return esc(pName(c, l.partyId)); }));
      h += aggTable('Jagah-wise (kaun si party ki kaun si jagah)', 'Party / Jagah', agg(logs, function (l) { return (l.partyId + '|' + l.site).toLowerCase().replace(/\s+/g, ' '); }, function (l) { return esc(pName(c, l.partyId)) + ' / ' + esc(l.site); }), ['Team', function (g) { return g.nteams; }]);
      h += aggTable('Team-wise (kaun si team ne kahan kitna kaam kiya)', 'Party / Jagah / Team', agg(logs, function (l) { return (l.partyId + '|' + l.site + '|' + l.team).toLowerCase().replace(/\s+/g, ' '); }, function (l) { return esc(pName(c, l.partyId)) + ' / ' + esc(l.site) + ' / ' + esc(l.team); }), ['Din', function (g) { return g.days; }]);
      h += aggTable('Din-wise', 'Tarikh', agg(logs, function (l) { return l.date; }, function (l) { return P.dd(l.date); }).reverse(), null);
      h += '<div class="row between"><h3>Poori entry (' + logs.length + ')</h3><button class="btn sm sec" data-wact="wxs" data-s="Daily Kaam">Excel</button></div><div class="card scroll"><table><thead><tr><th>Tarikh</th><th>Party / jagah</th><th>Team</th><th>Kaam</th><th class="n">Naap</th><th class="n">Labour</th><th class="n">Keemat</th><th class="n">Kharch</th><th class="n">Munafa</th><th>Staff / halat</th><th></th></tr></thead><tbody>' + logs.map(function (l) {
        return '<tr><td>' + P.dd(l.date) + '</td><td>' + esc(pName(c, l.partyId)) + '<div class="xs mu">' + esc(l.site) + '</div></td><td>' + esc(l.team) + '</td><td>' + esc(l.workName) + '<div class="xs mu">' + esc(CAT[l.category] || l.category) + '</div></td><td class="n">' + nf(l.qty) + ' ' + esc(l.unit) + '<div class="xs mu">kul ' + nf(l.cumTotal) + '</div>' + partsTxt(l) + '</td><td class="n">' + labCell(l) + '</td><td class="n">' + inr(l.value) + '<div class="xs mu">@ ' + inr(l.rate) + '</div></td><td class="n">' + inr(l.cost) + '</td><td class="n ' + (l.profit >= 0 ? 'good' : 'bad') + '">' + inr(l.profit) + '</td><td>' + esc(sName(c, l.staffId)) + '<div>' + sp(l) + '</div>' + (l.remark ? '<div class="xs">' + esc(l.remark) + '</div>' : '') + '</td><td><button class="btn sec sm" data-wact="wrev" data-id="' + esc(l.id) + '">Dekhein / badlein</button></td></tr>';
      }).join('') + '</tbody></table></div>';
    }
    return h + W.catalogView(d);
  };
  /* Review baaki: party -> din -> jagah/team ke hisaab se group; ek click me "Theek hai", ya wahin likhkar "Sudhar" (scroll nahi) */
  function wtkCount() { var n = document.querySelectorAll('[data-wact=wtk]:checked').length, e = document.getElementById('wtkc'); if (e) e.textContent = n + ' group chune'; }
  W.reviewQueue = function (c, logs) {
    var pend = logs.filter(function (l) { return !l.status; }); W._rq = {};
    if (!pend.length) return '<div class="note good">\u2713 Review ke liye koi entry baaki nahi hai.</div>';
    var G = {}, ord = [];
    pend.slice().sort(function (a, b) { return (pName(c, a.partyId) + a.date + a.site + a.team).localeCompare(pName(c, b.partyId) + b.date + b.site + b.team); }).forEach(function (l) {
      var k = (l.partyId + '|' + l.date + '|' + l.site + '|' + l.team).toLowerCase().replace(/\s+/g, ' '); if (!G[k]) { G[k] = { k: k, p: l.partyId, d: l.date, site: l.site, team: l.team, rows: [], v: 0, c: 0, ppl: 0 }; ord.push(k); }
      var g = G[k]; g.rows.push(l); g.v += l.value || 0; g.c += l.cost || 0; g.ppl += l.people || 0;
    });
    var h = '<h3>Review baaki (' + pend.length + ' entry, ' + ord.length + ' group)</h3><div class="note xs">Har group = ek party ka ek din ka (jagah / team ka) saara kaam. "Theek hai" dabate hi us group ki saari entry approve. Kuch galat ho to wahin neeche likhkar "Sudhar bhejein". Detail me badlav karna ho tab hi "Dekhein / badlein" dabayein.</div>';
    h += '<div class="row between tkbar"><label class="row"><input type="checkbox" data-wact="wtkall" aria-label="Sab chunein"> <b>Sab chunein</b></label><span class="mu" id="wtkc">0 group chune</span><span class="row"><button class="btn sm" data-wact="wokSel">Chune hue sab Theek hai</button><button class="btn sm sec" data-wact="wokAll" data-n="' + pend.length + '">Sabhi ' + pend.length + ' entry Theek hai</button></span></div>';
    ord.forEach(function (k, gi) {
      var g = G[k], ids = g.rows.map(function (x) { return x.id; }), d = r2(g.v - g.c); W._rq[gi] = ids;
      h += '<div class="card rqg"><div class="row between"><label class="row"><input type="checkbox" data-wact="wtk" data-gi="' + gi + '" aria-label="Chunein"> <b>' + esc(pName(c, g.p)) + '</b> <span class="mu">\u00b7 ' + P.dd(g.d) + ' \u00b7 ' + esc(g.site) + ' \u00b7 ' + esc(g.team) + '</span></label><span class="xs mu">' + esc(sName(c, g.rows[0].staffId)) + '</span></div>' +
        '<div class="scroll"><table class="rqt"><thead><tr><th>Kaam</th><th class="n">Aaj ka naap</th><th class="n">Kul naap</th><th class="n">Keemat</th><th></th></tr></thead><tbody>' + g.rows.map(function (l) {
          return '<tr><td>' + esc(l.workName) + partsTxt(l) + '</td><td class="n">' + nf(l.qty) + ' ' + esc(l.unit) + '</td><td class="n mu">' + nf(l.cumTotal) + '</td><td class="n">' + inr(l.value) + '</td><td><button class="btn sec sm" data-wact="wrev" data-id="' + esc(l.id) + '">Dekhein / badlein</button></td></tr>';
        }).join('') + '<tr class="tot"><td>Kul (labour ' + g.ppl + ' log)</td><td></td><td></td><td class="n">' + inr(r2(g.v)) + '</td><td class="n ' + (d >= 0 ? 'good' : 'bad') + '">' + (d >= 0 ? 'munafa ' : 'GHATA ') + inr(Math.abs(d)) + '</td></tr></tbody></table></div>' +
        '<div class="row"><button class="btn sm" data-wact="wok" data-gi="' + gi + '">\u2713 Theek hai (sab ' + ids.length + ')</button><input class="grow" data-wrem="' + gi + '" maxlength="300" placeholder="Sudhar chahiye to yahan likhein: kya galat hai"><button class="btn sec sm" data-wact="wsud" data-gi="' + gi + '">Sudhar bhejein</button></div></div>';
    });
    return h;
  };
  /* din ka hisaab: har party ka kaam ki keemat, labour ka kharch aur antar (ghata ho to saaf message) */
  W.dayRows = function (logs, day) {
    var m = {}, order = [];
    logs.forEach(function (l) { if (l.date !== day || l.status === 'sudhar') return; var g = m[l.partyId]; if (!g) { g = m[l.partyId] = { id: l.partyId, v: 0, c: 0, n: 0, people: 0, norate: 0 }; order.push(l.partyId); } g.v += l.value; g.c += l.cost; g.n++; g.people += l.people; if (!l.rate) g.norate++; });
    return order.map(function (k) { var g = m[k]; g.v = r2(g.v); g.c = r2(g.c); g.d = r2(g.v - g.c); return g; });
  };
  W.lossMsg = function (g, name) { return 'Aaj ' + name + ' me ' + inr(g.v) + ' ka kaam hua aur ' + inr(g.c) + ' ki labour lagi. Ghata ' + inr(Math.abs(g.d)) + '.'; };
  W.dayBox = function (c, logs) {
    var st = W.st, day = st.day || c.today, rows = W.dayRows(logs, day), tv = 0, tc = 0;
    var h = '<div class="row between"><h3>Din ka hisaab (kaam ki keemat − labour ka kharch)</h3><button class="btn sm sec" data-wact="wxday">Excel</button></div><div class="card"><div class="grid"><label>Tarikh<input type="date" data-wday="1" value="' + esc(day) + '" max="' + esc(c.today) + '"></label></div>';
    if (!rows.length) return h + '<div class="note">' + (day === c.today ? 'Aaj' : 'Is din') + ' kisi party ka kaam darj nahi hua (ya ye tarikh upar chune hue mahine ki nahi hai).</div></div>';
    h += rows.map(function (g) { return g.d < 0 ? '<div class="note warn"><b class="bad">' + esc(W.lossMsg(g, pName(c, g.id))) + '</b></div>' : ''; }).join('');
    h += '<div class="scroll"><table><thead><tr><th>Party</th><th class="n">Entry</th><th class="n">Labour</th><th class="n">Kaam ki keemat</th><th class="n">Labour kharch</th><th class="n">Antar (munafa / ghata)</th></tr></thead><tbody>' + rows.map(function (g) {
      tv += g.v; tc += g.c;
      return '<tr><td>' + esc(pName(c, g.id)) + (g.norate ? '<div class="xs bad">rate tay nahi (' + g.norate + ' entry)</div>' : '') + '</td><td class="n">' + g.n + '</td><td class="n">' + g.people + '</td><td class="n">' + inr(g.v) + '</td><td class="n">' + inr(g.c) + '</td><td class="n ' + (g.d >= 0 ? 'good' : 'bad') + '">' + (g.d >= 0 ? 'munafa ' : 'GHATA ') + inr(Math.abs(g.d)) + '</td></tr>';
    }).join('') + '<tr class="tot"><td>Kul</td><td></td><td></td><td class="n">' + inr(r2(tv)) + '</td><td class="n">' + inr(r2(tc)) + '</td><td class="n ' + (tv >= tc ? 'good' : 'bad') + '">' + (tv >= tc ? 'munafa ' : 'GHATA ') + inr(Math.abs(r2(tv - tc))) + '</td></tr></tbody></table></div></div>';
    return h;
  };
  /* Ek party ka din-wise hisaab (party card ke "Din ka hisaab" button se): har din ka kaam ki keemat, labour, antar + kaam-wise mahine ka total */
  W.partyDay = function (c, logs, partyId, month) {
    var by = {}, days = [], kw = {}, kord = [], tv = 0, tc = 0, tp = 0;
    logs.forEach(function (l) {
      if (l.partyId !== partyId || l.status === 'sudhar') return;
      var g = by[l.date]; if (!g) { g = by[l.date] = { d: l.date, v: 0, c: 0, n: 0, people: 0, works: {} }; days.push(g); }
      g.v += l.value || 0; g.c += l.cost || 0; g.n++; g.people += l.people || 0; g.works[l.workName || '?'] = 1;
      var k = (l.workId || l.workName) + '|' + (l.rate || 0), w = kw[k]; if (!w) { w = kw[k] = { name: l.workName || '?', unit: l.unit || '', rate: l.rate || 0, q: 0, v: 0 }; kord.push(k); }
      w.q += l.qty || 0; w.v += l.value || 0;
    });
    days.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var nm = pName(c, partyId), h = '<div class="row between"><h3>' + esc(nm) + ': Din ka hisaab (' + esc(month) + ')</h3><button class="btn sm sec" data-wact="wxpd">Excel</button></div>';
    if (!days.length) return h + '<div class="note">Is mahine is party ka Daily Kaam darj nahi hua.</div><div class="row"><button class="btn sec" data-act="closepanel">Band karein</button></div>';
    W._pd = { name: nm.replace(/[^A-Za-z0-9]+/g, '-'), days: days, kw: kw, kord: kord, c: c, month: month };
    var td = by[c.today];
    h += '<div class="cards"><div class="card"><span class="lbl">Aaj ka kaam ki keemat</span><span class="kpi">' + inr(r2(td ? td.v : 0)) + '</span></div><div class="card"><span class="lbl">Aaj labour (log)</span><span class="kpi">' + (td ? td.people : 0) + '</span></div><div class="card"><span class="lbl">Aaj labour ka kharch</span><span class="kpi">' + inr(r2(td ? td.c : 0)) + '</span></div><div class="card"><span class="lbl">Aaj ka antar</span><span class="kpi ' + (td && td.v < td.c ? 'bad' : 'good') + '">' + (td ? (td.v >= td.c ? '+' : '-') + inr(Math.abs(r2(td.v - td.c))) : '0') + '</span></div></div>';
    if (!td) h += '<div class="note xs">Aaj (' + esc(c.today) + ') is party ka kaam darj nahi hua, ya chuna hua mahina aaj ka nahi hai.</div>';
    h += '<h4>Din-wise</h4><div class="scroll"><table><thead><tr><th>Tarikh</th><th>Kaam</th><th class="n">Labour (log)</th><th class="n">Kaam ki keemat</th><th class="n">Labour kharch</th><th class="n">Antar</th></tr></thead><tbody>' + days.map(function (g) {
      tv += g.v; tc += g.c; tp += g.people; var d = r2(g.v - g.c);
      return '<tr><td>' + P.dd(g.d) + '</td><td>' + esc(Object.keys(g.works).join(', ')) + '</td><td class="n">' + g.people + '</td><td class="n">' + inr(r2(g.v)) + '</td><td class="n">' + inr(r2(g.c)) + '</td><td class="n ' + (d >= 0 ? 'good' : 'bad') + '">' + (d >= 0 ? '' : '-') + inr(Math.abs(d)) + '</td></tr>';
    }).join('') + '<tr class="tot"><td>Kul</td><td></td><td class="n">' + tp + '</td><td class="n">' + inr(r2(tv)) + '</td><td class="n">' + inr(r2(tc)) + '</td><td class="n ' + (tv >= tc ? 'good' : 'bad') + '">' + (tv >= tc ? '' : '-') + inr(Math.abs(r2(tv - tc))) + '</td></tr></tbody></table></div>';
    h += '<h4>Kaam-wise (pure mahine ka)</h4><div class="scroll"><table><thead><tr><th>Kaam</th><th class="n">Kul naap</th><th class="n">Rate (per ikai)</th><th class="n">Keemat</th></tr></thead><tbody>' + kord.map(function (k) { var w = kw[k]; return '<tr><td>' + esc(w.name) + '</td><td class="n">' + r2(w.q) + (w.unit ? ' ' + esc(w.unit) : '') + '</td><td class="n">' + inr(w.rate) + '</td><td class="n">' + inr(r2(w.v)) + '</td></tr>'; }).join('') + '<tr class="tot"><td>Kul</td><td></td><td></td><td class="n">' + inr(r2(tv)) + '</td></tr></tbody></table></div>';
    return h + '<div class="note xs">Kaam ki keemat = naap x us party ka rate. Labour kharch = labour ke grade x us party ke labour rate. Antar minus ho to ghata.</div><div class="row"><button class="btn sec" data-act="closepanel">Band karein</button></div>';
  };
  /* Overview ke liye: aaj kin party me ghata hai */
  W.todayAlert = function (d) {
    var c = W.ctx(), rows = W.dayRows(d.worklogs || [], c.today).filter(function (g) { return g.d < 0; });
    return rows.length ? '<div class="note warn">' + rows.map(function (g) { return '<div><b class="bad">' + esc(W.lossMsg(g, pName(c, g.id))) + '</b></div>'; }).join('') + '<div class="xs">Detail: Daily Kaam tab.</div></div>' : '';
  };
  W.adminPanel = function (c, logs) {
    var st = W.st, l = (W.host.logs() || []).filter(function (x) { return x.id === st.editId; })[0];
    if (!l) return '';
    return W.form('Entry dekhein / badlein: ' + P.dd(l.date) + ' · ' + esc(pName(c, l.partyId)) + ' · ' + esc(l.team)).replace('<div class="msg" id="wmsg"', '<div class="grid"><label>Aapka jawab (staff ko dikhega)<input data-w="remark" maxlength="300" value="' + esc(st.f.remark || '') + '"></label><label>Halat<select data-w="status">' + opts([['', 'Abhi dekha nahi'], ['ok', 'Theek hai'], ['sudhar', 'Sudhar chahiye']], st.f.status) + '</select></label></div><div class="msg" id="wmsg"').replace('<button class="btn sec" data-wact="wcancel">', '<button class="btn sec" data-wact="wdel" data-id="' + esc(l.id) + '">Entry hatayein</button><button class="btn sec" data-wact="wcancel">');
  };
  W.mailBox = function (c) {
    var m = W.st.mail, p = c.parties.filter(function (x) { return x.id === m.partyId; })[0];
    return '<div class="card"><h3>Party ko kaam ka vivaran email se bhejein</h3><div class="grid"><label>Party<select data-wm="partyId">' + opts(c.parties.map(function (x) { return [x.id, x.name + (x.email ? '' : ' (email nahi)')]; }), m.partyId, '— party chuniye —') + '</select></label><label>Se<input type="date" data-wm="from" value="' + esc(m.from) + '"></label><label>Tak<input type="date" data-wm="to" value="' + esc(m.to) + '"></label></div>' +
      '<span class="hint">Party ko sirf kaam, rate aur keemat jati hai. Labour ka kharch aur munafa nahi jata. Aapke "jawab" (note) saath jate hain.' + (p && !p.email ? ' Is party ki email nahi hai (Party / Company me Edit karke daalein).' : '') + '</span><div class="msg" id="wmsg" role="alert"></div><div class="row"><button class="btn" data-wact="wmailsend">Email bhejein</button><button class="btn sec" data-wact="wmailclose">Band karein</button></div></div>';
  };
  /* kaam ke prakar: Civil, Mechanical + admin ke jode hue naye prakar */
  W.ctx = function () { var c = W.host.ctx(); CATIDS = ['civil', 'mech']; (c.cats || []).forEach(function (x) { CAT[x.id] = x.name; if (CATIDS.indexOf(x.id) < 0) CATIDS.push(x.id); }); return c; };
  function catOpts() { W.ctx(); return CATIDS.map(function (k) { return [k, CAT[k]]; }); }
  W.catalogView = function (d) {
    var cat = d.catalog || [], st = W.st, e = st.cat;
    var h = '<h3>Kaam / labour ki list aur rate</h3><div class="note">Yahan tay hota hai ki kaun-kaun se kaam hote hain (aur unka rate) aur har tarah ke labour ka roz ka kharch. Kisi party ka alag rate ho to "Party / Company" me us party ke Edit me likhein. Rate 0 = abhi tay nahi.</div>';
    if (!cat.length) h += '<div class="row"><button class="btn" data-wact="wseed">Civil + Mechanical ki shuruaati list bhar dein</button></div>';
    h += '<div class="card"><div class="grid"><label>Kya<select data-wc="kind">' + opts([['work', 'Kaam'], ['labour', 'Labour']], e && e.kind || 'work') + '</select></label><label>Kaam ka prakar<select data-wc="category">' + opts(catOpts(), e && e.category || 'civil') + '</select></label>' +
      '<label>Naam<input data-wc="name" maxlength="60" value="' + esc(e ? e.name : '') + '"></label><label>Ikai (sirf kaam ke liye)<input data-wc="unit" maxlength="12" placeholder="m3, m2, rmt, kg, nos" value="' + esc(e ? e.unit : '') + '"></label><label>Rate (₹) – kaam ka per ikai, labour ka per din<input data-wc="rate" type="number" min="0" step="any" value="' + esc(e ? e.rate : '') + '"></label></div><div class="msg" id="wcmsg" role="alert"></div><div class="row"><button class="btn" data-wact="wcatsave">' + (e && e.id ? 'Badlav save karein' : 'List me jodein') + '</button>' + (e ? '<button class="btn sec" data-wact="wcatnew">Naya likhein</button>' : '') + '</div></div>';
    CATIDS.forEach(function (k) {
      [['work', 'kaam'], ['labour', 'labour']].forEach(function (kk) {
        var rows = cat.filter(function (x) { return x.category === k && x.kind === kk[0]; });
        h += '<h4>' + esc(CAT[k]) + ' – ' + kk[1] + ' <button class="btn sec sm" data-wact="wcatadd" data-k="' + kk[0] + '" data-c="' + esc(k) + '">+ Naya ' + (kk[0] === 'work' ? 'kaam' : 'labour') + ' jodein</button></h4>';
        if (!rows.length) { h += '<div class="note sm">Abhi koi ' + kk[1] + ' nahi jora. "+ Naya ' + (kk[0] === 'work' ? 'kaam' : 'labour') + ' jodein" dabayein.</div>'; return; }
        h += '<div class="card scroll"><table><thead><tr><th>Naam</th><th>' + (kk[0] === 'work' ? 'Ikai' : '') + '</th><th class="n">Rate (₹)</th><th>Halat</th><th></th></tr></thead><tbody>' + rows.map(function (x) {
          return '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.unit) + '</td><td class="n">' + (x.rate ? inr(x.rate) : '<span class="bad">tay nahi</span>') + '</td><td>' + (x.active === false ? '<span class="pill">band</span>' : '<span class="pill good">chalu</span>') + '</td><td><button class="btn sec sm" data-wact="wcatedit" data-id="' + esc(x.id) + '">Badlein</button> <button class="btn sec sm" data-wact="wcatdel" data-id="' + esc(x.id) + '">Hatayein</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      });
    });
    if (W.host.admin) {
      var extra = (d.workcats || []).filter(function (x) { return x.id !== 'civil' && x.id !== 'mech'; });
      h += '<h3>Kaam ke prakar (Civil, Mechanical ke alawa aur jodein)</h3><div class="card"><div class="note sm">Civil aur Mechanical hamesha rahenge. Koi aur prakar chahiye (jaise Electrical, Plumbing, Painting) to naam likhkar jodein. Jodte hi wo party ke form, daily kaam, filter aur list me aa jata hai.</div><div class="grid"><label>Naya prakar ka naam<input data-wcn="1" maxlength="30" placeholder="jaise Electrical" value="' + esc(st.newCat || '') + '"></label></div><div class="msg" id="wcatmsg" role="alert"></div><div class="row"><button class="btn" data-wact="wcatnewadd">Prakar jodein</button></div>' +
        (extra.length ? '<table><thead><tr><th>Jode hue prakar</th><th></th></tr></thead><tbody>' + extra.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td><button class="btn sec sm" data-wact="wcatrename" data-id="' + esc(x.id) + '">Naam badlein</button> <button class="btn sec sm" data-wact="wcatremove" data-id="' + esc(x.id) + '">Hatayein</button></td></tr>'; }).join('') + '</tbody></table>' : '') + '</div>';
    }
    return h;
  };

  /* ---------- events ---------- */
  function setF(k, v) { W.st.f[k] = v; }
  function formFromLog(l) {
    var f = { date: l.date, partyId: l.partyId, site: l.site, team: l.team, category: l.category, workId: l.workId, mode: l.mode, scope: l.scope || 'all', l: l.l == null ? '' : l.l, b: l.b == null ? '' : l.b, h: l.h == null ? '' : l.h, n: l.n == null ? '' : l.n, note: l.note || '', status: l.status || '', remark: l.remark || '', _sec: l.grpSec === 'S', x: [], pname: (l.parts && l.parts[0] && l.parts[0].name) || '', pp: (l.parts || []).slice(1).map(function (q) { return { name: q.name || '', l: q.l == null ? '' : q.l, b: q.b == null ? '' : q.b, h: q.h == null ? '' : q.h, n: q.n == null ? '' : q.n }; }) };
    (l.labour || []).forEach(function (x) { f['lab_' + x.id] = x.count; }); return f;
  }
  document.addEventListener('input', function (e) {
    var t = e.target, d = t.dataset || {};
    if (d.wk) { var k = W.st.kg = W.st.kg || { shape: 'plate', v: [], n: '' }; if (d.wk === 'shape') return; if (d.wk === 'n') k.n = t.value; else k.v[+d.wk.slice(1)] = t.value; var S1 = STEEL[k.shape] || STEEL.plate, kk = W.steelKg(k.shape, k.v.slice(0, S1[1].length), k.n), o = $('#wkgout'); if (o) o.textContent = kk === null ? 'Naap bharein' : 'Vajan = ' + nf(kk) + ' kg'; return; }
    if (d.wp) { var mp = d.wp.split('.'), pr0 = (W.st.f.pp || [])[+mp[0]]; if (pr0) { pr0[mp[1]] = t.value; W.refresh(); } return; }
    if (d.wxp) { var mq = d.wxp.split('.'), xq = (W.st.f.x || [])[+mq[0]], pq = xq && (xq.pp || [])[+mq[1]]; if (pq) { pq[mq[2]] = t.value; W.refresh(); } return; }
    if (d.wx) { var m = d.wx.split('.'), xr = (W.st.f.x || [])[+m[0]]; if (xr && m[1] !== 'workId') { xr[m[1]] = t.value; W.refresh(); } return; }
    if (d.w) { if (d.w === 'mode' || d.w === 'scope') return; setF(d.w, t.value); if (d.w === 'site') { clearTimeout(W.st.pt); W.st.pt = setTimeout(fetchPrev, 350); } else W.refresh(); }
    else if (d.wm) W.st.mail[d.wm] = t.value;
  });
  document.addEventListener('change', function (e) {
    var t = e.target, d = t.dataset || {};
    if (d.wk === 'shape') { var k2 = W.st.kg = W.st.kg || { v: [], n: '' }; k2.shape = t.value; k2.v = []; W.host.render(); return; }
    if (d.wx) { var m = d.wx.split('.'), xr = (W.st.f.x || [])[+m[0]]; if (xr && m[1] === 'workId') { xr.workId = t.value; W.host.render(); fetchPrevX(); } }
    else if (d.wday !== undefined) { W.st.day = t.value; W.host.render(); }
    else if (d.w === 'mode') { setF('mode', t.value); W.host.render(); }
    else if (d.w === 'scope') { setF('scope', t.value); W.host.render(); fetchPrev(); }
    else if (d.w === 'category') { setF('category', t.value); setF('workId', ''); W.st.f.x = []; W.st.px = []; (function () { var c0 = W.ctx(), p0 = c0.parties.filter(function (p) { return p.id === W.st.f.partyId; })[0]; if (p0 && p0.category && p0.category !== t.value) setF('partyId', ''); })(); W.host.render(); }
    else if (d.w === 'partyId' || d.w === 'date' || d.w === 'workId') { setF(d.w, t.value); if (d.w === 'partyId') { W.st.f.x = []; W.st.px = []; (function () { var c1 = W.ctx(), pr = presetOf(c1, t.value), f1 = W.st.f; if (pr.works.length && f1.workId && pr.works.indexOf(f1.workId) < 0) setF('workId', ''); })(); } W.host.render(); fetchPrev(); }
    else if (d.w === 'status' || d.w === 'reprice') { setF(d.w, d.w === 'reprice' ? t.checked : t.value); if (d.w === 'reprice') W.refresh(); }
    else if (d.w === 'site') { setF('site', t.value); fetchPrev(); }
    else if (d.wf) { W.st.af[d.wf] = t.value; W.host.render(); }
    else if (d.wm) { W.st.mail[d.wm] = t.value; }
    else if (d.wc) { var c = W.st.cat = W.st.cat || {}; c[d.wc] = t.value; }
  });
  document.addEventListener('input', function (e) { var d = e.target.dataset || {}; if (d.wc) { var c = W.st.cat = W.st.cat || {}; c[d.wc] = e.target.value; } });
  function msg(t, id) { var m = $('#' + (id || 'wmsg')); if (m) m.textContent = t || ''; else if (t) P.toast(t); }
  var ACT = {
    wnew: function () { var c = W.ctx(); W.st.f = { date: c.today, mode: 'cum', scope: 'month', category: 'civil', x: [], pp: [], partyId: c.parties.length === 1 ? c.parties[0].id : '' }; W.st.px = []; W.st.editId = null; W.st.prev = null; W.st.snap = null; W.st.open = true; W.host.render(); window.scrollTo(0, 0); },
    wedit: function (b) { var l = W.host.logs().filter(function (x) { return x.id === b.dataset.id; })[0]; if (!l) return; W.st.f = formFromLog(l); W.st.editId = l.id; W.st.snap = null; W.st.open = true; W.st.rev = null; W.host.render(); fetchPrev(); window.scrollTo(0, 0); },
    wrev: function (b) { var l = W.host.logs().filter(function (x) { return x.id === b.dataset.id; })[0]; if (!l) return; W.st.f = formFromLog(l); W.st.editId = l.id; W.st.snap = { rate: l.rate, labour: {} }; (l.labour || []).forEach(function (x) { W.st.snap.labour[x.id] = x.rate; }); W.st.rev = l.id; W.st.open = false; W.host.render(); fetchPrev(); var p = $('#wform'); if (p) p.scrollIntoView({ block: 'center' }); },
    wkgfill: function () { var k = W.st.kg || {}, S1 = STEEL[k.shape] || STEEL.plate, kg = W.steelKg(k.shape || 'plate', (k.v || []).slice(0, S1[1].length), k.n); if (kg === null) return P.toast('Pehle poora naap sahi bharein'); var f = W.st.f; f.l = String(kg); f.b = ''; f.h = ''; f.n = ''; W.host.render(); },
    wpadd: function () { var f = W.st.f; f.pp = f.pp || []; if (f.pp.length >= 19) return P.toast('20 se zyada jagah nahi'); f.pp.push({ name: '', l: '', b: '', h: '', n: '' }); W.host.render(); },
    wpdel: function (b) { (W.st.f.pp || []).splice(+b.dataset.i, 1); W.host.render(); },
    wxpadd: function (b) { var x = (W.st.f.x || [])[+b.dataset.xi]; if (!x) return; x.pp = x.pp || []; if (x.pp.length >= 19) return P.toast('20 se zyada jagah nahi'); x.pp.push({ name: '', l: '', b: '', h: '', n: '' }); W.host.render(); },
    wxpdel: function (b) { var x = (W.st.f.x || [])[+b.dataset.xi]; if (x) x.pp.splice(+b.dataset.i, 1); W.host.render(); },
    wxadd: function () { var f = W.st.f; f.x = f.x || []; if (f.x.length >= 9) return P.toast('Ek baar me 9 se zyada kaam nahi'); f.x.push({ workId: '', l: '', b: '', h: '', n: '' }); W.host.render(); },
    wxdel: function (b) { var f = W.st.f; (f.x || []).splice(+b.dataset.i, 1); W.st.px = []; W.host.render(); fetchPrevX(); },
    wcancel: function () { W.st.open = false; W.st.rev = null; W.st.editId = null; W.host.render(); },
    wsave: async function (b) {
      var p = W.payload(); msg('');
      if (!p.partyId) return msg('Party chuniye'); if (!p.site) return msg('Jagah likhein'); if (!p.team) return msg('Team ka naam likhein'); if (!p.workId) return msg('Kaam chuniye');
      var o = calc(); if (W.st.f.mode === 'direct') { var pe = (W.st.f.pp || []).findIndex(function (q) { return W.total(q) == null; }); if (pe >= 0 && W.total(W.st.f) != null) return msg('Jagah ' + (pe + 2) + ': naap likhein ya us jagah ko hata dein'); }
      if (o.tot == null) return msg('Naap likhein'); if (!(o.qty > 0)) return msg('Aaj ka kaam 0 se zyada hona chahiye. Aaj tak ka kul kal se zyada likhein.');
      for (var xi = 0; xi < o.xs.length; xi++) { var y = o.xs[xi]; if (!y.w) return msg('Doosra kaam ' + (xi + 2) + ': kaam chuniye'); if (y.tot == null) return msg(y.w.name + ': naap likhein (har jagah ka)'); if (!(y.qty > 0)) return msg(y.w.name + ': aaj ka kaam 0 se zyada hona chahiye'); }
      if (!o.people && !W.st.f._sec) return msg('Kam se kam 1 labour likhein');
      if (W.host.admin) { p.status = W.st.f.status || ''; p.remark = W.st.f.remark || ''; }
      b.disabled = true; try { await W.host.save(p, o); W.st.open = false; W.st.rev = null; W.st.editId = null; } catch (x) { b.disabled = false; msg(x.message); }
    },
    wdel: async function (b) { if (!window.confirm('Ye entry hata dein?')) return; try { await W.host.del(b.dataset.id); W.st.open = false; W.st.rev = null; W.st.editId = null; } catch (x) { P.toast(x.message); } },
    wxs: function (b) {
      var logs = W.filtered(W.host.logs()); if (!logs.length) { P.toast('Is mahine koi kaam darj nahi'); return; }
      var nm = b.dataset.s, sh = W.sheets(logs, W.host.ctx()).filter(function (x) { return x.name === nm; });
      if (sh.length) W.host.xlsx(sh, 'A2Z-daily-kaam-' + nm.replace(/[^A-Za-z0-9]+/g, '-'));
    },
    wxday: function () {
      var c = W.host.ctx(), day = W.st.day || c.today, rows = W.dayRows(W.host.logs(), day); if (!rows.length) { P.toast('Is din koi kaam darj nahi'); return; }
      var r = [['Party', 'Entry', 'Labour (din)', 'Kaam ki keemat', 'Labour kharch', 'Antar (munafa / -ghata)']]; rows.forEach(function (g) { r.push([pName(c, g.id), g.n, g.people, g.v, g.c, g.d]); });
      W.host.xlsx([{ name: 'Din ka hisaab', rows: r, widths: [30, 10, 14, 16, 16, 20], title: 'Din ka hisaab ' + day, total: false }], 'A2Z-din-ka-hisaab-' + day);
    },
    wxpd: function () {
      var d = W._pd; if (!d) return; var c = d.c;
      var a = [['Tarikh', 'Kaam', 'Labour (log)', 'Kaam ki keemat', 'Labour kharch', 'Antar']]; d.days.forEach(function (g) { a.push([g.d, Object.keys(g.works).join(', '), g.people, r2(g.v), r2(g.c), r2(g.v - g.c)]); });
      var k = [['Kaam', 'Ikai', 'Kul naap', 'Rate (per ikai)', 'Keemat']]; d.kord.forEach(function (x) { var w = d.kw[x]; k.push([w.name, w.unit, r2(w.q), w.rate, r2(w.v)]); });
      W.host.xlsx([{ name: 'Din-wise', rows: a, widths: [12, 36, 14, 16, 16, 16], title: d.name + ' Din-wise', total: false }, { name: 'Kaam-wise', rows: k, widths: [30, 8, 14, 16, 16], title: d.name + ' Kaam-wise', total: false }], 'A2Z-' + d.name + '-din-hisaab');
    },
    wtk: function () { wtkCount(); },
    wtkall: function (b) { document.querySelectorAll('[data-wact=wtk]').forEach(function (x) { x.checked = b.checked; }); wtkCount(); },
    fixlab: async function () { await W.host.fixlab(); },
    wok: async function (b) { var ids = W._rq && W._rq[b.dataset.gi]; if (!ids) return; await W.host.review({ ids: ids, status: 'ok', remark: '' }, ids.length + ' entry Theek hai'); },
    wsud: async function (b) {
      var ids = W._rq && W._rq[b.dataset.gi], inp = document.querySelector('[data-wrem="' + b.dataset.gi + '"]'), rm = inp ? inp.value.trim() : '';
      if (!ids) return; if (!rm) { P.toast('Pehle likhein ki kya sudharna hai'); if (inp) inp.focus(); return; }
      await W.host.review({ ids: ids, status: 'sudhar', remark: rm }, ids.length + ' entry staff ko sudhar ke liye bhej di');
    },
    wokSel: async function () {
      var ids = []; document.querySelectorAll('[data-wact=wtk]:checked').forEach(function (x) { ids = ids.concat(W._rq[x.dataset.gi] || []); });
      if (!ids.length) { P.toast('Pehle group par tick karein'); return; }
      if (!window.confirm(ids.length + ' entry ek saath "Theek hai" karein?')) return;
      await W.host.review({ ids: ids, status: 'ok', remark: '' }, ids.length + ' entry Theek hai');
    },
    wokAll: async function (b) {
      var ids = []; Object.keys(W._rq || {}).forEach(function (k) { ids = ids.concat(W._rq[k]); });
      if (!ids.length) return; if (!window.confirm('Dikh rahi sabhi ' + ids.length + ' entry "Theek hai" karein? (Party / category ka filter laga ho to sirf wahi)')) return;
      await W.host.review({ ids: ids, status: 'ok', remark: '' }, ids.length + ' entry Theek hai');
    },
    wxl: function () { W.host.excel(W.filtered(W.host.logs())); },
    wmailopen: function () { var m = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10); W.st.mail = { partyId: W.st.af.party || '', from: m.slice(0, 7) + '-01', to: m }; W.host.render(); },
    wmailclose: function () { W.st.mail = null; W.host.render(); },
    wmailsend: async function (b) { var m = W.st.mail; if (!m.partyId) return msg('Party chuniye'); b.disabled = true; try { var r = await W.host.call('work-mail', m); P.toast('Email bhej di (' + r.sent + ' entry, kul ' + inr(r.total) + ')'); W.st.mail = null; W.host.render(); } catch (x) { b.disabled = false; msg(x.message); } },
    wcatedit: function (b) { var x = (W.ctx().catalog || []).filter(function (y) { return y.id === b.dataset.id; })[0]; if (x) { W.st.cat = Object.assign({}, x); W.host.render(); var el = $('[data-wc="name"]'); if (el) el.scrollIntoView({ block: 'center' }); } },
    wcatnew: function () { W.st.cat = null; W.host.render(); },
    wcatadd: function (b) { W.st.cat = { kind: b.dataset.k, category: b.dataset.c, name: '', unit: '', rate: '' }; W.host.render(); var el = $('[data-wc="name"]'); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } },
    wcatnewadd: async function (b) { var inp = $('[data-wcn="1"]'), n = inp ? inp.value.trim() : ''; if (!n) return msg('Prakar ka naam likhein', 'wcatmsg'); b.disabled = true; try { await W.host.catKind({ name: n }); W.st.newCat = ''; } catch (x) { b.disabled = false; msg(x.message, 'wcatmsg'); } },
    wcatrename: async function (b) { var cur = (W.ctx().cats || []).filter(function (x) { return x.id === b.dataset.id; })[0], n = window.prompt('Naya naam', cur ? cur.name : ''); if (!n || !n.trim()) return; try { await W.host.catKind({ id: b.dataset.id, name: n.trim() }); } catch (x) { P.toast(x.message); } },
    wcatremove: async function (b) { if (!window.confirm('Ye prakar hata dein? (Jab tak isme kaam / party / entry judi hain tab tak nahi hatega.)')) return; try { await W.host.catKindDel(b.dataset.id); } catch (x) { P.toast(x.message); } },
    wcatsave: async function (b) { var c = W.st.cat || {}; b.disabled = true; try { await W.host.catSave({ id: c.id, kind: c.kind || 'work', category: c.category || 'civil', name: c.name, unit: c.unit || '', rate: c.rate === '' || c.rate == null ? 0 : c.rate, active: c.active !== false }); W.st.cat = null; } catch (x) { b.disabled = false; msg(x.message, 'wcmsg'); } },
    wcatdel: async function (b) { if (!window.confirm('Ye list se hata dein? Purani entry me iska naam bana rahega.')) return; try { await W.host.catDel(b.dataset.id); } catch (x) { P.toast(x.message); } },
    wseed: async function () { try { await W.host.seed(); } catch (x) { P.toast(x.message); } }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wact]'); if (!b || !ACT[b.dataset.wact] || !W.host) return;
    Promise.resolve(ACT[b.dataset.wact](b)).catch(function (x) { P.toast(x.message || String(x)); });
  });
  W.ACT = ACT;
  window.A2ZWork = W;
})();
