'use strict';
/* CHEHRA pehchan (face-api, MIT licence; web/face/ me library aur model files). Sab kuch phone ke andar chalta hai:
 * camera ki tasveer kahin nahi bhejte, sirf chehre ka 128 ank ka number (descriptor) save / milaya jata hai. */
(function (root) {
  var ST = { p: null }, TH = 0.5, GAP = 0.05;
  function inject(src) { return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error('Chehra pehchan ki file nahi mili (face/face-api.js upload karein)')); }; document.head.appendChild(s); }); }
  function load() {
    if (ST.p) return ST.p;
    ST.p = (async function () {
      if (!root.faceapi) await inject('face/face-api.js');
      var fa = root.faceapi; if (!fa) throw new Error('Chehra pehchan load nahi hui');
      try { await fa.tf.setBackend('webgl'); await fa.tf.ready(); } catch (e) { try { await fa.tf.setBackend('cpu'); await fa.tf.ready(); } catch (e2) { /* default */ } }
      await fa.nets.tinyFaceDetector.loadFromUri('face/model'); await fa.nets.faceLandmark68Net.loadFromUri('face/model'); await fa.nets.faceRecognitionNet.loadFromUri('face/model');
      return fa;
    })().catch(function (e) { ST.p = null; throw e; });
    return ST.p;
  }
  /* video / image me ek chehra ho to uska number; nahi to null */
  async function describe(el) {
    var fa = await load(), r = await fa.detectSingleFace(el, new fa.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })).withFaceLandmarks().withFaceDescriptor();
    return r ? { desc: Array.prototype.slice.call(r.descriptor), score: r.detection.score } : null;
  }
  function dist(a, b) { var s = 0; for (var i = 0; i < a.length; i++) { var d = a[i] - b[i]; s += d * d; } return Math.sqrt(s); }
  function parse(list) { return (list || []).map(function (x) { return { serial: x.serial, name: x.name, v: String(x.d).split(',').map(Number) }; }).filter(function (x) { return x.v.length === 128 && x.v.every(isFinite); }); }
  /* sabse paas wala; tabhi "pakka" jab bahut paas ho (< 0.5) aur doosra kaafi door ho (>= 0.05 ka fark) */
  function match(desc, list) {
    var b = null, bd = 9, sd = 9;
    list.forEach(function (x) { var d = dist(desc, x.v); if (d < bd) { sd = bd; bd = d; b = x; } else if (d < sd) sd = d; });
    if (!b) return { ok: false, why: 'none' };
    if (bd >= TH) return { ok: false, why: 'far', dist: bd };
    if (sd - bd < GAP) return { ok: false, why: 'close', dist: bd };
    return { ok: true, item: b, dist: bd };
  }
  function average(ds) { var o = new Array(128).fill(0); ds.forEach(function (d) { for (var i = 0; i < 128; i++) o[i] += d[i] / ds.length; }); return o; }
  root.A2ZFace = { load: load, describe: describe, dist: dist, parse: parse, match: match, average: average, TH: TH, GAP: GAP };
})(typeof window !== 'undefined' ? window : globalThis);
