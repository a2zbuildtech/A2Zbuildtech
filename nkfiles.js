/* Naksha tab: alag-alag tarah ki file (photo, PDF, Word, Excel, PowerPoint, text) ko AI ke padhne layak banana.
   Photo -> chhoti JPG; PDF -> pehle kuch page ki photo (pdf.js, apne hi server se); Word / Excel / PowerPoint / text -> likha hua text.
   Baaki (DWG, ZIP, purani .doc ...) list me rakhi ja sakti hain par AI unhe padh nahi sakta. */
(function (root) {
  'use strict';
  var MAX_BYTES = 12 * 1024 * 1024, MAX_PAGES = 3, MAX_TEXT = 12000;
  function ext(n) { var m = /\.([A-Za-z0-9]+)$/.exec(String(n || '')); return m ? m[1].toLowerCase() : ''; }
  function kind(f) {
    var e = ext(f.name), t = String(f.type || '');
    if (/^image\/(jpeg|png|webp|gif|bmp)/.test(t) || /^(jpe?g|png|webp|gif|bmp)$/.test(e)) return 'image';
    if (t === 'application/pdf' || e === 'pdf') return 'pdf';
    if (e === 'docx') return 'docx';
    if (e === 'xlsx') return 'xlsx';
    if (e === 'pptx') return 'pptx';
    if (/^text\//.test(t) || /^(txt|csv|md|json|xml|log|tsv)$/.test(e)) return 'text';
    return 'other';
  }
  var LABEL = { image: 'Photo', pdf: 'PDF', docx: 'Word', xlsx: 'Excel', pptx: 'PowerPoint', text: 'Text', other: 'Anya file' };
  function readBuf(f) { return new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { bad(new Error('File khul nahi payi')); }; r.readAsArrayBuffer(f); }); }
  function shrink(src, w, h, draw) {
    var m = 1500, sc = Math.min(1, m / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * sc)); c.height = Math.max(1, Math.round(h * sc));
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); draw(g, c.width, c.height, sc);
    var u = c.toDataURL('image/jpeg', 0.78); for (var q = 0.65; u.length > 2400000 && q > 0.25; q -= 0.15) u = c.toDataURL('image/jpeg', q); return u;
  }
  function imageOf(file) {
    return new Promise(function (ok, bad) {
      var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { ok(shrink(im, im.width, im.height, function (g, w, h) { g.drawImage(im, 0, 0, w, h); })); }; im.onerror = function () { bad(new Error('Ye photo khul nahi payi (JPG / PNG dalein)')); }; im.src = fr.result; };
      fr.onerror = function () { bad(new Error('Photo khul nahi payi')); }; fr.readAsDataURL(file);
    });
  }
  var pdfP = null;
  function loadPdfJs() {
    if (root.pdfjsLib) return Promise.resolve(root.pdfjsLib);
    if (pdfP) return pdfP;
    pdfP = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = 'pdf.min.js'; s.onload = function () { if (root.pdfjsLib) { root.pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js'; ok(root.pdfjsLib); } else { pdfP = null; bad(new Error('PDF padhne wala hissa nahi chala')); } };
      s.onerror = function () { pdfP = null; bad(new Error('PDF padhne wali file (pdf.min.js) nahi mili. Website update poora upload karein.')); }; document.head.appendChild(s);
    });
    return pdfP;
  }
  async function pdfImages(file) {
    var lib = await loadPdfJs(), buf = await readBuf(file), doc;
    try { doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, useSystemFonts: false }).promise; }
    catch (e) { throw new Error(e && e.name === 'PasswordException' ? 'Ye PDF password se band hai' : 'Ye PDF khul nahi payi'); }
    var n = Math.min(doc.numPages, MAX_PAGES), out = [];
    for (var i = 1; i <= n; i++) {
      var pg = await doc.getPage(i), v = pg.getViewport({ scale: 1 }), sc = Math.min(3, 1500 / Math.max(v.width, v.height)), vp = pg.getViewport({ scale: sc }), c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvasContext: g, viewport: vp }).promise;
      var u = c.toDataURL('image/jpeg', 0.78); for (var q = 0.65; u.length > 2400000 && q > 0.25; q -= 0.15) u = c.toDataURL('image/jpeg', q);
      out.push(u);
    }
    return { images: out, pages: doc.numPages };
  }
  /* chhota zip reader (docx / xlsx / pptx ke liye) */
  async function inflate(bytes) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Is browser me Word / Excel padhna nahi chalta. Naya Chrome use karein.');
    var ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(); w.write(bytes); w.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }
  function unzip(buf) {
    var u = new Uint8Array(buf), dv = new DataView(buf), i, eocd = -1;
    for (i = u.length - 22; i >= Math.max(0, u.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Ye file sahi Office file nahi lagti');
    var n = dv.getUint16(eocd + 10, true), p = dv.getUint32(eocd + 16, true), map = {};
    for (i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var method = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      var name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
      (function (name, method, csz, lo) {
        map[name] = async function () {
          var l2 = dv.getUint16(lo + 26, true), e2 = dv.getUint16(lo + 28, true), st = lo + 30 + l2 + e2, raw = u.subarray(st, st + csz);
          return method === 0 ? raw : inflate(raw);
        };
      })(name, method, csz, lo);
      p += 46 + nl + el + cl;
    }
    return map;
  }
  async function zText(map, name) { if (!map[name]) return ''; return new TextDecoder('utf-8').decode(await map[name]()); }
  function xmlDoc(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
  function decode(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }
  async function docxText(buf) {
    var m = unzip(buf), x = await zText(m, 'word/document.xml'); if (!x) throw new Error('Is Word file me likha hua kuch nahi mila');
    return decode(x.replace(/<w:tab\/>/g, '\t').replace(/<\/w:p>/g, '\n').replace(/<w:br[^>]*\/>/g, '\n').replace(/<[^>]+>/g, '')).replace(/\n{3,}/g, '\n\n').trim();
  }
  async function pptxText(buf) {
    var m = unzip(buf), names = Object.keys(m).filter(function (k) { return /^ppt\/slides\/slide\d+\.xml$/.test(k); }).sort(function (a, b) { return parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10); }), out = [];
    for (var i = 0; i < names.length && out.join('\n').length < MAX_TEXT; i++) { var x = await zText(m, names[i]); out.push('--- Slide ' + (i + 1) + ' ---\n' + decode(x.replace(/<\/a:p>/g, '\n').replace(/<[^>]+>/g, '')).replace(/\n{2,}/g, '\n').trim()); }
    return out.join('\n');
  }
  function colNo(ref) { var s = /^[A-Z]+/.exec(ref); var n = 0; if (s) for (var i = 0; i < s[0].length; i++) n = n * 26 + s[0].charCodeAt(i) - 64; return n - 1; }
  async function xlsxText(buf) {
    var m = unzip(buf), ss = [], sx = await zText(m, 'xl/sharedStrings.xml');
    if (sx) Array.prototype.forEach.call(xmlDoc(sx).getElementsByTagName('si'), function (si) { ss.push(Array.prototype.map.call(si.getElementsByTagName('t'), function (t) { return t.textContent; }).join('')); });
    var names = Object.keys(m).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(k); }).sort(function (a, b) { return parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10); }), out = [];
    var wb = xmlDoc(await zText(m, 'xl/workbook.xml')), sn = Array.prototype.map.call(wb.getElementsByTagName('sheet'), function (s) { return s.getAttribute('name'); });
    for (var k = 0; k < names.length && k < 4; k++) {
      var d = xmlDoc(await zText(m, names[k])), rows = d.getElementsByTagName('row'), lines = [];
      for (var r = 0; r < rows.length && r < 200; r++) {
        var cells = rows[r].getElementsByTagName('c'), arr = [];
        for (var c = 0; c < cells.length; c++) {
          var ce = cells[c], v = ce.getElementsByTagName('v')[0], t = ce.getAttribute('t'), val = '';
          if (t === 'inlineStr') val = ce.textContent; else if (v) val = t === 's' ? (ss[+v.textContent] || '') : v.textContent;
          arr[colNo(ce.getAttribute('r') || '')] = val;
        }
        var line = Array.from(arr, function (x) { return x == null ? '' : x; }).join('\t').replace(/\s+$/, ''); if (line) lines.push(line);
      }
      out.push('--- Sheet: ' + (sn[k] || ('Sheet' + (k + 1))) + ' ---\n' + lines.join('\n'));
    }
    return out.join('\n');
  }
  async function textOf(file) {
    var k = kind(file), t;
    if (k === 'text') t = await new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(String(r.result)); }; r.onerror = function () { bad(new Error('File khul nahi payi')); }; r.readAsText(file); });
    else { var buf = await readBuf(file); t = k === 'docx' ? await docxText(buf) : k === 'xlsx' ? await xlsxText(buf) : await pptxText(buf); }
    t = String(t || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ').trim();
    if (!t) throw new Error('Is file me padhne layak likha hua nahi mila');
    return { text: t.length > MAX_TEXT ? t.slice(0, MAX_TEXT) + '\n...(aage ka hissa kaat diya)' : t, cut: t.length > MAX_TEXT };
  }
  root.A2ZNkFiles = { kind: kind, label: function (k) { return LABEL[k] || LABEL.other; }, imageOf: imageOf, pdfImages: pdfImages, textOf: textOf, MAX_BYTES: MAX_BYTES, MAX_PAGES: MAX_PAGES, ext: ext, _unzip: unzip };
  if (typeof module !== 'undefined') module.exports = root.A2ZNkFiles;
})(typeof window !== 'undefined' ? window : globalThis);
