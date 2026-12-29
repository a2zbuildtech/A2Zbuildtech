'use strict';
/* SCAN IN / OUT: candidate ke ID card ka QR camera se scan karo -> naam + photo dikhta hai, pehli baar IN, doosri baar OUT.
 * Staff photo se chehra milata hai (kisi aur ka card dikhane se bachav). Camera na chale to ID likhkar bhi ho jata hai. */
(function (root) {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ST = null;
  /* host: { punch(code) -> result, photo(candId) -> dataUrl } */
  function mount(el, host) {
    if (!el) return;
    var S = ST = ST || { log: [], cnt: { IN: 0, OUT: 0 }, last: '', lastAt: 0, stream: null, timer: 0, busy: false, res: null };
    var hasCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), canCam = hasCam && typeof root.BarcodeDetector === 'function';
    el.innerHTML = '<h2>Scan IN / OUT (ID card QR)</h2><div class="note">Candidate ke <b>ID card ka QR</b> camera se scan karein: <b>pehli baar scan = IN</b> (hazri bhi lag jati hai), <b>doosri baar = OUT</b>. Scan par candidate ki <b>photo aur naam</b> dikhta hai: photo se chehra zaroor milayein. ID card admin ya staff ke "ID dekhein" se PNG / print karein (naye card par QR hota hai).</div>' +
      '<div class="card"><div class="row"><button class="btn" data-sc="cam">' + (canCam ? 'Camera chalu karein' : 'Camera yahan nahi chalta') + '</button><button class="btn sec" data-sc="stop">Camera band karein</button></div>' +
      (canCam ? '' : '<div class="note warn">Is phone / browser me QR scan nahi chalta (Chrome Android me chalta hai). Neeche ID likhkar IN / OUT karein.</div>') +
      '<video id="scVid" class="scvid" playsinline muted hidden></video><div class="grid"><label>Ya ID likhein (jaise A2Z-C-00012 ya sirf 12)<input id="scCode" maxlength="30" autocomplete="off" inputmode="text"></label></div><div class="row"><button class="btn sec" data-sc="manual">IN / OUT karein</button></div><div class="msg" id="scMsg" role="alert"></div></div>' +
      '<div class="card"><h3>Chehra (face) se IN / OUT</h3><div class="note">Candidate ka chehra ek baar register karein. Phir camera uske saamne rakhein: chehra pehchan kar <b>pehli baar IN, doosri baar OUT</b> lag jata hai. Photo bhi dikhti hai, chehra hamesha khud bhi milayein. Chehra pehchan 100% pakki nahi hoti; milte-julte chehre ya photo dikhane se galti ho sakti hai.</div>' +
      '<div class="row"><button class="btn" data-sc="fscan">Chehra scan chalu karein</button><button class="btn sec" data-sc="fflip">Camera badlein (aage / peeche)</button></div><div class="msg" id="scFmsg" role="status"></div>' +
      '<fieldset class="card"><legend>Chehra register karein (ek baar)</legend><div class="grid"><label>Candidate ki ID (A2Z-C-00012 ya 12)<input id="scFcode" maxlength="30" autocomplete="off"></label></div>' +
      '<label class="row"><input type="checkbox" id="scFcons"> Candidate ne apna chehra is kaam (hazri) ke liye save karne ki sahmati di hai</label>' +
      '<div class="row"><button class="btn sec" data-sc="fenroll">Camera se chehra save karein</button><button class="btn sec" data-sc="fdel">Is candidate ka chehra hataayein</button></div></fieldset></div><div id="scRes"></div>' +
      '<div class="card"><h3>Attendance Excel download</h3><div class="note">Scan se bani IN / OUT attendance ki Excel file. Tarikh chunein aur download karein (ek baar me 93 din tak).</div><div class="grid"><label>Se tarikh<input type="date" id="scRf"></label><label>Tak tarikh<input type="date" id="scRt"></label></div>' +
      '<label class="row"><input type="checkbox" id="scRall"> Auto (party samay) aur haath se bhari entry bhi jodein</label><div class="row"><button class="btn" data-sc="xl">Excel download</button></div><div class="msg" id="scRmsg" role="status"></div></div>' +
      '<div class="card scroll"><h3>Aaj ke scan: IN <span id="scIn"></span> | OUT <span id="scOut"></span></h3><table><thead><tr><th>Samay</th><th>Naam</th><th>ID</th><th>Kya hua</th></tr></thead><tbody id="scLog"></tbody></table></div>';
    function today() { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
    (function () { var f = el.querySelector('#scRf'), t = el.querySelector('#scRt'); if (f && t) { t.value = today(); f.value = t.value.slice(0, 8) + '01'; } })();
    async function xlReport() {
      var m = el.querySelector('#scRmsg'), f = el.querySelector('#scRf').value, t = el.querySelector('#scRt').value, all = el.querySelector('#scRall').checked;
      function say(x) { if (m) m.textContent = x || ''; }
      if (!f || !t) { say('Se aur Tak tarikh chunein.'); return; }
      if (!host.report) { say('Is page par Excel nahi hai.'); return; }
      say('Taiyar ho raha hai...');
      try {
        var r = await host.report({ from: f, to: t, all: all });
        if (!r.rows || !r.rows.length) { say('Is daayre me koi ' + (all ? '' : 'scan ') + 'entry nahi mili.'); return; }
        var rows = [['Tarikh', 'ID', 'Naam', 'Trade', 'Party', 'Staff', 'IN', 'OUT', 'Ghante', 'Kaise']];
        r.rows.forEach(function (x) { rows.push([x.date, x.serial, x.name, x.trade, x.party, x.staff, x.inT || '', x.outT || '', x.hours === '' ? '' : x.hours, x.how]); });
        var P = root.P; P.xlsxDownload(rows, 'scan-attendance-' + f + '-to-' + t + '.xlsx', 'Scan attendance', [12, 14, 22, 14, 22, 16, 8, 8, 8, 18], 'Scan IN / OUT attendance', f + ' se ' + t);
        say(r.rows.length + ' entry ki Excel file download ho gayi.');
      } catch (e) { say(e && e.message ? e.message : 'Excel nahi bani'); }
    }
    function beep(ok) { try { var C = root.AudioContext || root.webkitAudioContext, c = new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = ok ? 880 : 220; g.gain.value = 0.15; o.connect(g); g.connect(c.destination); o.start(); setTimeout(function () { o.stop(); c.close(); }, ok ? 120 : 350); } catch (e) { /* awaaz nahi to koi baat nahi */ } try { if (navigator.vibrate) navigator.vibrate(ok ? 60 : [120, 60, 120]); } catch (e2) { /* ignore */ } }
    function paintLog() { var b = el.querySelector('#scLog'); if (!b) return; b.innerHTML = S.log.slice(0, 25).map(function (r) { return '<tr><td>' + esc(r.time) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.serial) + '</td><td>' + esc(r.text) + '</td></tr>'; }).join('') || '<tr><td colspan="4" class="mu">Abhi koi scan nahi hua.</td></tr>'; var a = el.querySelector('#scIn'), o = el.querySelector('#scOut'); if (a) a.textContent = S.cnt.IN; if (o) o.textContent = S.cnt.OUT; }
    function paintRes() {
      var o = el.querySelector('#scRes'); if (!o) return; var r = S.res; if (!r) { o.innerHTML = ''; return; }
      var cls = r.err ? 'bad' : r.action === 'IN' ? 'good' : r.action === 'OUT' ? 'good' : 'warn';
      var head = r.err ? esc(r.err) : r.action === 'IN' ? 'IN ho gaya: ' + esc(r.inT) : r.action === 'OUT' ? 'OUT ho gaya: ' + esc(r.outT) + ' (IN ' + esc(r.inT) + ')' : r.action === 'dup' ? 'Abhi hi scan hua tha (IN ' + esc(r.inT) + ')' : 'Aaj IN (' + esc(r.inT) + ') aur OUT (' + esc(r.outT) + ') dono ho chuke';
      o.innerHTML = '<div class="card scres ' + cls + '"><div class="row ai-start g18"><div class="photo-box scph">' + (r.photo ? '<img alt="photo" src="' + esc(r.photo) + '">' : (r.err ? '' : 'Photo nahi')) + '</div><div class="grow"><div class="note ' + cls + '"><b>' + head + '</b></div>' + (r.err ? '' : '<h2>' + esc(r.name) + '</h2><div class="sm">' + esc(r.trade) + (r.party ? ' \u00b7 ' + esc(r.party) : '') + '</div><div class="b big-serial">' + esc(r.serial) + '</div><div class="sm mu">Photo se chehra milayein</div>') + '</div></div></div>';
    }
    async function punch(code) {
      code = String(code || '').trim(); if (!code || S.busy) return; var now = Date.now();
      if (code === S.last && now - S.lastAt < 4000) return; S.last = code; S.lastAt = now; S.busy = true;
      var msg = el.querySelector('#scMsg'); if (msg) msg.textContent = '';
      try {
        var r = await host.punch(code); S.res = r; beep(r.action === 'IN' || r.action === 'OUT');
        var text = r.action === 'IN' ? 'IN ' + r.inT : r.action === 'OUT' ? 'OUT ' + r.outT : r.action === 'dup' ? 'dobara scan (koi badlav nahi)' : 'pehle se IN/OUT ho chuka';
        if (r.action === 'IN') S.cnt.IN++; if (r.action === 'OUT') S.cnt.OUT++;
        S.log.unshift({ time: r.time, name: r.name, serial: r.serial, text: text }); paintLog(); paintRes();
        if (r.hasPhoto) { try { var ph = await host.photo(r.candId); if (S.res === r) { r.photo = ph; paintRes(); } } catch (e3) { /* photo na aaye to bhi IN/OUT ho chuka */ } }
      } catch (e) { S.res = { err: e && e.message ? e.message : 'Scan nahi hua' }; beep(false); paintRes(); }
      S.busy = false;
    }
    function stop() { S.fRun = (S.fRun || 0) + 1; if (S.timer) { clearInterval(S.timer); S.timer = 0; } if (S.stream) { S.stream.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; } var v = el.querySelector('#scVid'); if (v) { v.srcObject = null; v.hidden = true; } }
    async function start() {
      var msg = el.querySelector('#scMsg'), v = el.querySelector('#scVid');
      if (!canCam) { msg.textContent = 'Is browser me camera scan nahi chalta, ID likhkar karein.'; return; }
      try {
        stop(); S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: S.facing || 'environment' } }, audio: false });
        v.srcObject = S.stream; v.hidden = false; await v.play(); var det = new root.BarcodeDetector({ formats: ['qr_code'] }), busy = false;
        S.timer = setInterval(async function () { if (busy || S.busy || v.readyState < 2) return; busy = true; try { var f = await det.detect(v); if (f && f.length) await punch(f[0].rawValue); } catch (e) { /* frame padhne me galti: agla frame */ } busy = false; }, 300);
      } catch (e) { msg.textContent = 'Camera nahi khula. Browser me camera ki ijazat (Allow) dein, ya ID likhkar karein.'; }
    }
    function fmsg(t) { var m = el.querySelector('#scFmsg'); if (m) m.textContent = t || ''; }
    async function openCam() {
      stop(); S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: S.facing || 'environment' }, width: { ideal: 640 } }, audio: false });
      var v = el.querySelector('#scVid'); v.srcObject = S.stream; v.hidden = false; await v.play(); return v;
    }
    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    async function faceScan() {
      if (!hasCam || !root.A2ZFace) { fmsg('Is browser me camera / chehra pehchan nahi chalti. QR ya ID se karein.'); return; }
      var run; fmsg('Chehra pehchan taiyar ho rahi hai (pehli baar thoda samay lagta hai)...');
      try {
        var F = root.A2ZFace, res = await host.faceList(), list = F.parse(res.list);
        if (!list.length) { fmsg('Abhi kisi candidate ka chehra register nahi hai. Neeche se register karein.'); return; }
        await F.load(); var v = await openCam(); run = S.fRun; var streak = 0, lastSer = '', miss = 0;
        fmsg('Camera chalu. Candidate ka chehra saamne rakhein (' + list.length + ' chehre register hain).');
        while (S.fRun === run && S.stream) {
          var t0 = Date.now(), d = null; try { d = await F.describe(v); } catch (e) { d = null; }
          if (S.fRun !== run) break;
          if (!d) { streak = 0; fmsg('Chehra dikh nahi raha, camera ke saamne aayein.'); }
          else {
            var m = F.match(d.desc, list);
            if (m.ok) { if (m.item.serial === lastSer) streak++; else { streak = 1; lastSer = m.item.serial; }
              fmsg('Pehchana: ' + m.item.name + ' (' + m.dist.toFixed(2) + ')');
              if (streak >= 2) { streak = 0; miss = 0; await punch(m.item.serial); await sleep(2500); }
            } else { streak = 0; lastSer = ''; miss++; fmsg(m.why === 'close' ? 'Do chehre milte-julte lage, thoda seedha dekhein ya QR / ID se karein.' : 'Chehra pehchana nahi gaya (register hai?). ' + (miss > 8 ? 'QR ya ID se karein.' : '')); }
          }
          await sleep(Math.max(120, 450 - (Date.now() - t0)));
        }
      } catch (e) { fmsg(e && e.message ? e.message : 'Chehra scan nahi chala'); stop(); }
    }
    async function faceEnroll() {
      var code = (el.querySelector('#scFcode').value || '').trim(), cons = el.querySelector('#scFcons').checked;
      if (!code) { fmsg('Pehle candidate ki ID likhein.'); return; }
      if (!cons) { fmsg('Candidate ki sahmati ka box chunein, tabhi chehra save hoga.'); return; }
      if (!hasCam || !root.A2ZFace) { fmsg('Is browser me camera nahi chalta.'); return; }
      var run; fmsg('Chehra pehchan taiyar ho rahi hai...');
      try {
        var F = root.A2ZFace; await F.load(); var v = await openCam(); run = S.fRun; var got = [], tries = 0; fmsg('Candidate seedha camera me dekhe. Chehra kheencha ja raha hai...');
        while (got.length < 3 && tries < 40 && S.fRun === run) { tries++; var d = await F.describe(v); if (d && d.score > 0.7) { got.push(d.desc); await sleep(350); } else await sleep(250); }
        if (S.fRun !== run) return;
        if (got.length < 3) { fmsg('Chehra saaf nahi dikha. Roshni me, seedha dekhte hue dobara try karein.'); stop(); return; }
        for (var i = 1; i < got.length; i++) if (F.dist(got[0], got[i]) > 0.45) { fmsg('Chehra hil gaya, dobara try karein (sthir rahein).'); stop(); return; }
        var r = await host.faceSave(code, F.average(got), true); stop(); fmsg('Chehra save ho gaya: ' + r.name + ' (' + r.serial + ')');
      } catch (e) { stop(); fmsg(e && e.message ? e.message : 'Chehra save nahi hua'); }
    }
    async function faceDel() {
      var code = (el.querySelector('#scFcode').value || '').trim(); if (!code) { fmsg('Pehle candidate ki ID likhein.'); return; }
      try { await host.faceDel(code); fmsg('Chehra hata diya gaya.'); } catch (e) { fmsg(e && e.message ? e.message : 'Nahi hua'); }
    }
    el.onclick = function (e) { var b = e.target.closest && e.target.closest('[data-sc]'); if (!b) return; var w = b.getAttribute('data-sc'); if (w === 'cam') start(); else if (w === 'stop') stop(); else if (w === 'xl') xlReport(); else if (w === 'fscan') faceScan(); else if (w === 'fenroll') faceEnroll(); else if (w === 'fdel') faceDel(); else if (w === 'fflip') { S.facing = S.facing === 'user' ? 'environment' : 'user'; fmsg(S.facing === 'user' ? 'Aage wala camera' : 'Peeche wala camera'); }
      else if (w === 'manual') { var i = el.querySelector('#scCode'); S.last = ''; punch(i.value).then(function () { i.value = ''; i.focus(); }); } };
    el.onkeydown = function (e) { if (e.key === 'Enter' && e.target.id === 'scCode') { e.preventDefault(); var i = e.target; S.last = ''; punch(i.value).then(function () { i.value = ''; }); } };
    paintLog(); paintRes();
  }
  root.A2ZScan = { mount: mount, stop: function () { if (ST) ST.fRun = (ST.fRun || 0) + 1; if (ST && ST.stream) { ST.stream.getTracks().forEach(function (t) { t.stop(); }); ST.stream = null; } if (ST && ST.timer) { clearInterval(ST.timer); ST.timer = 0; } } };
})(typeof window !== 'undefined' ? window : globalThis);
