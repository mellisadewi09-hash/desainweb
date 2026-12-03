"use strict";
/* Titik mulai: jalankan modul utama, lalu isi foto menu di banner beranda. */
/* Di pratinjau yang diblokir (tanpa izin dialog), confirm() selalu "batal" sehingga tombol hapus tidak jalan. Di situ anggap setuju. */
(function () {
  var blocked = false;
  try { window.localStorage.getItem("nv_probe"); } catch (e) { blocked = true; }
  if (blocked) window.confirm = function () { return true; };
})();

/* Pratinjau/sandbox sering memblokir pengiriman <form> (tanpa izin allow-forms), sehingga tombol Masuk dan Konfirmasi tidak bereaksi.
   Jadi tombol submit dan tombol Enter kita jalankan sendiri: kirim event "submit" ke form, handler yang sudah ada tetap dipakai. */
function fireSubmit(form) {
  var ev;
  try { ev = new Event("submit", { bubbles: true, cancelable: true }); } catch (e) { ev = document.createEvent("Event"); ev.initEvent("submit", true, true); }
  form.dispatchEvent(ev);
}
/* pilihan "Cara terima pesanan": tandai yang dipilih (cadangan untuk browser tanpa :has) */
document.addEventListener("change", function (e) {
  var t = e.target;
  if (!t || t.type !== "radio" || !t.closest || !t.closest(".slot")) return;
  document.querySelectorAll('.slot input[name="' + t.name + '"]').forEach(function (r) { r.closest(".slot").classList.toggle("is-on", r.checked); });
}, true);
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("button, input[type=submit]");
  if (!b || b.disabled) return;
  var type = (b.getAttribute("type") || "submit").toLowerCase();
  if (type !== "submit") return;
  var form = b.form || (b.getAttribute("form") && document.getElementById(b.getAttribute("form")));
  if (!form) return;
  e.preventDefault();
  fireSubmit(form);
}, true);
document.addEventListener("keydown", function (e) {
  if (e.key !== "Enter" || e.isComposing) return;
  var t = e.target;
  if (!t || !t.form || t.tagName !== "INPUT") return;
  if (/^(button|submit|checkbox|radio|file|reset)$/i.test(t.type)) return;
  e.preventDefault();
  fireSubmit(t.form);
}, true);

__req("js/main.js");

/* Isi gambar banner beranda (foto menu asli Nuvella) */
document.querySelectorAll("img[data-foto]").forEach(function (im) { im.src = (window.__FOTO && window.__FOTO[im.getAttribute("data-foto")]) || ""; });
