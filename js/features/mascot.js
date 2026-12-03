"use strict";
__def["js/features/mascot.js"] = function () {
/* =========================================================
   Maskot Nuvella Caffe di beranda (suara dan lompat).
   ========================================================= */
const { playMascotVoice, unlockAudio } = __req("js/core/audio.js");
const { $ } = __req("js/utils/dom.js");

/* ---------- Maskot Nuvella Caffe di beranda (suara + lompat) ---------- */
function initHomeMascot() {
  var mascot = $("#mascot"), bubble = $("#bubbleText");
  if (!mascot) return;
  var tapped = 0;
  /* teks gelembung mengikuti suara yang sedang dimainkan (urutannya sama dengan MASCOT_VOICES di audio.js) */
  var lines = [
    "Selamat datang di <b>Nuvella Caffe</b>! ☕",
    "Hahaha, geli! 😆",
    "Hihihi~ 😄",
    "Halo! Yuk pesan kopi favoritmu ☕",
    "Hehehe 😊",
    "Hore! Terima kasih sudah mampir 🎉",
    "Wahahaha! Jangan digelitik terus 🤭",
    "Selamat datang lagi! 🤗"
  ];
  mascot.addEventListener("click", function () {
    unlockAudio();
    var vi = playMascotVoice();
    mascot.classList.remove("is-jump"); void mascot.offsetWidth; mascot.classList.add("is-jump");
    setTimeout(function () { mascot.classList.remove("is-jump"); }, 760);
    if (bubble) bubble.innerHTML = lines[vi % lines.length];
    var bub = $("#bubble"); if (bub) { bub.classList.remove("pop"); void bub.offsetWidth; bub.classList.add("pop"); }
    tapped++;
  });
}

return { initHomeMascot };
};
