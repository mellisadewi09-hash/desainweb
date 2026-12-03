"use strict";
__def["js/effects/kelas-anim.js"] = function () {
/* =========================================================
   Animasi Kelas Kreasi Kue (beranda): bergerak saat dipencet.
   Dipicu dengan menyentuh gambar animasinya atau tombol pendaftaran.
   ========================================================= */
function initKelasAnim() {
  var anim = document.getElementById("kelasAnim");
  var card = document.getElementById("kelasKue");
  if (!anim || !card) return;
  var timer = 0;
  function pop() {
    anim.classList.remove("is-pop");
    void anim.offsetWidth; /* mulai ulang animasi kalau dipencet berulang */
    anim.classList.add("is-pop");
    clearTimeout(timer);
    timer = setTimeout(function () { anim.classList.remove("is-pop"); }, 950);
  }
  anim.addEventListener("click", pop);
  var btn = card.querySelector(".btn");
  if (btn) btn.addEventListener("click", pop);
}

return { initKelasAnim };
};
