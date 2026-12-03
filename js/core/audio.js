"use strict";
__def["js/core/audio.js"] = function () {
/* =========================================================
   Semua suara: file .wav, bunyi sukses, pop, klik, dan salam maskot (Web Audio).
   ========================================================= */
const { SFX_FILE } = __req("js/config/constants.js");

/* ---------- Suara sukses pesanan (Web Audio, tanpa file) ---------- */
let audioCtx = null;
function unlockAudio() {
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (e) {}
}
/* Suara file .wav (taruh file di folder yang sama dengan index.html). Jika file tidak ada, pakai suara bawaan. */
var sfxEl = null;
function playWav(fallback) {
  try {
    if (!sfxEl) { sfxEl = new Audio(SFX_FILE); sfxEl.preload = "auto"; }
    sfxEl.currentTime = 0;
    var p = sfxEl.play();
    if (p && p.catch) p.catch(function () { if (fallback) fallback(); });
  } catch (e) { if (fallback) fallback(); }
}
function playSuccessSound() {
  try {
    unlockAudio();
    var ctx = audioCtx;
    if (!ctx) return;
    var t0 = ctx.currentTime + 0.05;
    var master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    /* gema lembut */
    var delay = ctx.createDelay(); delay.delayTime.value = 0.12;
    var fb = ctx.createGain(); fb.gain.value = 0.12;
    var wet = ctx.createGain(); wet.gain.value = 0.15;
    delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
    function bell(freq, start, dur, vol) {
      [[1, 1], [2.01, 0.35], [2.76, 0.18], [5.4, 0.07]].forEach(function (p) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = freq * p[0];
        g.gain.setValueAtTime(0.0001, t0 + start);
        g.gain.exponentialRampToValueAtTime(vol * p[1], t0 + start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur / p[0] * (p[0] > 1 ? 1.4 : 1));
        o.connect(g); g.connect(master); g.connect(delay);
        o.start(t0 + start); o.stop(t0 + start + dur + 0.2);
      });
    }
    /* ting singkat dua nada */
    bell(987.77, 0.00, 0.35, 0.22);  // B5
    bell(1318.5, 0.12, 0.55, 0.26);  // E6
  } catch (e) {}
}

/* ---------- Suara maskot & tombol Klik (Web Audio, tanpa file) ---------- */
function tone(freq, start, dur, vol, type, slideTo) {
  var ctx = audioCtx; if (!ctx) return;
  var t0 = ctx.currentTime + 0.02 + start;
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || "sine";
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur * 0.8);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
/* Suara kartun: nada bergetar (vibrato) yang meluncur naik/turun, seperti "boing" */
function toon(freq, start, dur, vol, slideTo, wobble) {
  var ctx = audioCtx; if (!ctx) return;
  var t0 = ctx.currentTime + 0.02 + start;
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur * 0.85);
  if (wobble) {
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = wobble; lg.gain.value = freq * 0.06;
    lfo.connect(lg); lg.connect(o.frequency);
    lfo.start(t0); lfo.stop(t0 + dur + 0.05);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function playPop() {
  try {
    unlockAudio(); if (!audioCtx) return;
    toon(260, 0, 0.22, 0.26, 820, 22);      // boing!
    toon(1100, 0.16, 0.12, 0.14, 1500, 0);  // cit!
  } catch (e) {}
}
function playKlik() {
  try {
    unlockAudio(); if (!audioCtx) return;
    tone(880, 0, 0.09, 0.16, "square", 660);
    tone(1318.5, 0.07, 0.5, 0.2, "sine");
    tone(1760, 0.15, 0.55, 0.16, "sine");
    tone(2637, 0.24, 0.7, 0.08, "sine");
  } catch (e) {}
}

/* Salam maskot: suara kartun "hai!" (dibuat dari gelombang suara, bukan suara robot/AI dan bukan pembaca teks) */
function cartoonVowel(t0, dur, f0a, f0b, f1, f2, vol) {
  var ctx = audioCtx;
  var o = ctx.createOscillator(); o.type = "sawtooth";
  o.frequency.setValueAtTime(f0a, t0);
  o.frequency.exponentialRampToValueAtTime(f0b, t0 + dur * 0.9);
  /* getar kartun */
  var lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 9; lg.gain.value = f0a * 0.035;
  lfo.connect(lg); lg.connect(o.frequency);
  var g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
  g.gain.setValueAtTime(vol, t0 + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  /* dua formant membentuk bunyi vokal (a / i) */
  [[f1, 1.0, 5], [f2, 0.6, 8]].forEach(function (f) {
    var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f[0]; bp.Q.value = f[2];
    var fg = ctx.createGain(); fg.gain.value = f[1] * 2.2;
    o.connect(bp); bp.connect(fg); fg.connect(g);
  });
  g.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
  lfo.start(t0); lfo.stop(t0 + dur + 0.05);
}
function playWelcome() {
  try {
    unlockAudio(); if (!audioCtx) return;
    var t = audioCtx.currentTime + 0.03;
    /* "ha" : napas pendek + vokal a */
    var len = Math.floor(audioCtx.sampleRate * 0.08), buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var ns = audioCtx.createBufferSource(), nf = audioCtx.createBiquadFilter(), ng = audioCtx.createGain();
    ns.buffer = buf; nf.type = "highpass"; nf.frequency.value = 2500; ng.gain.value = 0.12;
    ns.connect(nf); nf.connect(ng); ng.connect(audioCtx.destination); ns.start(t);
    cartoonVowel(t + 0.02, 0.24, 430, 560, 850, 1250, 0.3);
    /* "i" : naik tinggi seperti "haiii~" */
    cartoonVowel(t + 0.24, 0.5, 600, 980, 330, 2600, 0.3);
  } catch (e) {}
}

/* ---------- Suara maskot kartun: tawa, "selamat datang", dll. ----------
   Dibuat dari gelombang suara (sintesis formant ala suara karakter kartun), BUKAN suara robot/AI dan bukan pembaca teks.
   Tiap sentuhan memainkan suara berikutnya secara berurutan (ganti-ganti). */
var VOWELS = { a: [850, 1250, 2700], e: [520, 1900, 2600], i: [320, 2500, 3200], o: [500, 900, 2500], u: [330, 850, 2400] };

/* satu suku kata: [konsonan awal, vokal, durasi, nada awal Hz, nada akhir Hz, konsonan akhir] */
function sylable(ctx, dest, t0, s, vol) {
  var cons = s[0], v = VOWELS[s[1]] || VOWELS.a, dur = s[2], p0 = s[3], p1 = s[4] || s[3], endc = s[5] || "";
  var tv = t0;
  /* konsonan awal: desis / letupan / dengung pendek */
  if (cons) {
    var cd = cons === "s" ? 0.09 : cons === "h" ? 0.06 : (cons === "t" || cons === "d" || cons === "k") ? 0.03 : 0.05;
    if (cons === "m" || cons === "n" || cons === "l" || cons === "w" || cons === "y") {
      var hum = ctx.createOscillator(), hg = ctx.createGain(), lp = ctx.createBiquadFilter();
      hum.type = "sawtooth"; hum.frequency.value = p0 * 0.9; lp.type = "lowpass"; lp.frequency.value = 600;
      hg.gain.setValueAtTime(vol * 0.5, t0); hg.gain.linearRampToValueAtTime(0.0001, t0 + cd);
      hum.connect(lp); lp.connect(hg); hg.connect(dest); hum.start(t0); hum.stop(t0 + cd + 0.02);
    } else {
      var len = Math.max(1, Math.floor(ctx.sampleRate * cd)), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var ns = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
      ns.buffer = buf; nf.type = cons === "s" ? "highpass" : "bandpass";
      nf.frequency.value = cons === "s" ? 5200 : cons === "h" ? 1800 : 2800; nf.Q.value = 0.8;
      ng.gain.value = vol * (cons === "s" ? 0.35 : 0.5);
      ns.connect(nf); nf.connect(ng); ng.connect(dest); ns.start(t0);
    }
    tv = t0 + cd * 0.7;
  }
  /* vokal: gelombang gergaji + 3 formant + getar halus */
  var o = ctx.createOscillator(); o.type = "sawtooth";
  o.frequency.setValueAtTime(p0, tv);
  o.frequency.linearRampToValueAtTime(p1, tv + dur);
  var lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 6.5; lg.gain.value = p0 * 0.018; lfo.connect(lg); lg.connect(o.frequency);
  var g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, tv);
  g.gain.linearRampToValueAtTime(vol, tv + 0.02);
  g.gain.setValueAtTime(vol, tv + dur * 0.65);
  g.gain.linearRampToValueAtTime(0.0001, tv + dur);
  [[v[0], 1.0, 7], [v[1], 0.75, 9], [v[2], 0.35, 11]].forEach(function (f) {
    var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f[0]; bp.Q.value = f[2];
    var fg = ctx.createGain(); fg.gain.value = f[1] * 2.4;
    o.connect(bp); bp.connect(fg); fg.connect(g);
  });
  g.connect(dest);
  o.start(tv); o.stop(tv + dur + 0.03); lfo.start(tv); lfo.stop(tv + dur + 0.03);
  /* konsonan akhir: t (letupan kecil) atau ng/m (dengung) */
  if (endc === "t") {
    var l2 = Math.floor(ctx.sampleRate * 0.03), b2 = ctx.createBuffer(1, l2, ctx.sampleRate), d2 = b2.getChannelData(0);
    for (var j = 0; j < l2; j++) d2[j] = (Math.random() * 2 - 1) * (1 - j / l2);
    var n2 = ctx.createBufferSource(), f2 = ctx.createBiquadFilter(), g2 = ctx.createGain();
    n2.buffer = b2; f2.type = "bandpass"; f2.frequency.value = 3000; g2.gain.value = vol * 0.4;
    n2.connect(f2); f2.connect(g2); g2.connect(dest); n2.start(tv + dur);
  } else if (endc === "ng" || endc === "m" || endc === "l") {
    var h2 = ctx.createOscillator(), hg2 = ctx.createGain(), lp2 = ctx.createBiquadFilter();
    h2.type = "sawtooth"; h2.frequency.value = p1 * 0.9; lp2.type = "lowpass"; lp2.frequency.value = 500;
    hg2.gain.setValueAtTime(vol * 0.45, tv + dur * 0.8); hg2.gain.linearRampToValueAtTime(0.0001, tv + dur + 0.09);
    h2.connect(lp2); lp2.connect(hg2); hg2.connect(dest); h2.start(tv + dur * 0.8); h2.stop(tv + dur + 0.1);
  }
}

/* Daftar suara maskot (urutan = urutan sentuhan). gap = jeda antar suku kata (detik) */
var MASCOT_VOICES = [
  /* 0 Selamat datang! */
  { gap: 0.03, syl: [["s","e",.11,560,600],["l","a",.11,620,650],["m","a",.13,580,600,"t"],["d","a",.13,660,700],["t","a",.30,760,640,"ng"]] },
  /* 1 Hahaha! */
  { gap: 0.045, syl: [["h","a",.10,760,640],["h","a",.10,730,610],["h","a",.10,700,590],["h","a",.10,670,560],["h","a",.16,640,480]] },
  /* 2 Hihihi~ */
  { gap: 0.03, syl: [["h","i",.07,1000,1150],["h","i",.07,1080,950],["h","i",.07,1000,1150],["h","i",.07,1080,950],["h","i",.14,1000,1300]] },
  /* 3 Halo, selamat datang di Nuvella! */
  { gap: 0.03, syl: [["h","a",.10,620,680],["l","o",.18,760,640],["s","e",.10,600,620],["l","a",.10,660,680],["m","a",.11,620,640,"t"],["d","a",.11,700,720],["t","a",.18,780,700,"ng"],["n","u",.10,600,620],["v","e",.12,680,700,"l"],["l","a",.26,820,640]] },
  /* 4 Hehehe */
  { gap: 0.05, syl: [["h","e",.09,700,760],["h","e",.09,740,680],["h","e",.09,700,760],["h","e",.15,740,600]] },
  /* 5 Hore! */
  { gap: 0.04, syl: [["h","o",.14,560,760],["r","e",.26,820,1000]] },
  /* 6 Wahahaha! (tawa panjang) */
  { gap: 0.04, syl: [["w","a",.14,560,820],["h","a",.09,820,700],["h","a",.09,780,660],["h","a",.09,740,620],["h","a",.09,700,580],["h","a",.09,660,540],["h","a",.18,620,440]] },
  /* 7 Selamat datang lagi! */
  { gap: 0.03, syl: [["s","e",.11,600,640],["l","a",.11,660,690],["m","a",.13,620,640,"t"],["d","a",.13,700,740],["t","a",.20,800,700,"ng"],["l","a",.10,640,680],["g","i",.30,900,1150]] }
];
var voiceIdx = 0;
/* Jadwalkan satu suara ke ctx/dest mulai t0; hasil: durasi total (detik) */
function scheduleMascotVoice(ctx, dest, t0, idx, vol) {
  var vc = MASCOT_VOICES[idx % MASCOT_VOICES.length], t = t0, k = 0;
  vc.syl.forEach(function (s) {
    var v = vol * (idx === 1 || idx === 6 ? Math.max(0.55, 1 - k * 0.07) : 1);   /* tawa makin pelan di ujung */
    sylable(ctx, dest, t, s, v);
    t += (s[0] ? (s[0] === "s" ? 0.063 : s[0] === "h" ? 0.042 : 0.03) : 0) + s[2] + vc.gap; k++;
  });
  return t - t0;
}
/* Dipanggil tiap maskot disentuh. Hasil: nomor suara yang dimainkan (untuk teks gelembung) */
function playMascotVoice() {
  var idx = voiceIdx % MASCOT_VOICES.length; voiceIdx++;
  try {
    unlockAudio(); if (!audioCtx) return idx;
    var ctx = audioCtx, master = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    master.gain.value = 0.55; master.connect(comp); comp.connect(ctx.destination);
    scheduleMascotVoice(ctx, master, ctx.currentTime + 0.03, idx, 0.5);
  } catch (e) {}
  return idx;
}

/* Hanya suara maskot yang dimatikan; suara lain tetap aktif */
var noop = function () { return 0; };
return { audioCtx, unlockAudio, playWav, playSuccessSound, playPop, playKlik, playWelcome: noop, playMascotVoice: noop, scheduleMascotVoice: noop, MASCOT_VOICE_COUNT: MASCOT_VOICES.length };
};
