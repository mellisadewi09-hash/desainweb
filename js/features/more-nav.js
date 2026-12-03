"use strict";
__def["js/features/more-nav.js"] = function () {
/* =========================================================
   Menu titik tiga (Tentang, Reservasi, FAQ) dan bar keranjang melayang.
   ========================================================= */
const { $, $all } = __req("js/utils/dom.js");

function initMoreNav() {
  var btn = $("#moreBtn"), menu = $("#moreMenu");
  if (!btn || !menu) return;
  function close() { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); }
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = menu.hidden;
    menu.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  menu.addEventListener("click", close);
  document.addEventListener("click", function (e) { if (!$("#more").contains(e.target)) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  /* titik tiga menyala saat berada di Tentang / Reservasi / FAQ */
  function mark() {
    var on = $all("#moreMenu a").some(function (a) { return a.classList.contains("is-active"); });
    btn.classList.remove("is-active");
  }
  /* bar keranjang hanya di Beranda & Menu, dan hanya jika ada isi */
  window.__syncFloat = function () {
    var fl = $("#cartFloat"); if (!fl) return;
    var h = location.hash.replace(/^#\/?/, "").split("/")[0] || "beranda";
    fl.hidden = !(fl.dataset.has === "1" && (h === "menu" || h === "beranda"));
  };
  window.addEventListener("hashchange", function () { setTimeout(function () { mark(); window.__syncFloat(); close(); }, 30); });
  setTimeout(function () { mark(); window.__syncFloat(); }, 60);
}

return { initMoreNav };
};
