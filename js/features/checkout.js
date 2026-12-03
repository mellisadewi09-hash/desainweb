"use strict";
__def["js/features/checkout.js"] = function () {
/* =========================================================
   Form pesanan: validasi nama & HP, konfirmasi, link WhatsApp. (Tanpa jam ambil: pesan dulu, kami kabari saat siap.)
   ========================================================= */
const { MENU_WA } = __req("js/config/constants.js");
const { accountEmail } = __req("js/state/accounts.js");
const { playSuccessSound, playWav, unlockAudio } = __req("js/core/audio.js");
const { emit, on } = __req("js/core/events.js");
const { toast } = __req("js/core/toast.js");
const { cartLines, cartTotal } = __req("js/state/cart.js");
const { addOrder } = __req("js/state/orders.js");
const { state } = __req("js/state/store.js");
const { $ } = __req("js/utils/dom.js");
const { rupiah } = __req("js/utils/format.js");
const { save } = __req("js/utils/storage.js");

/* Ringkasan dan tautan WhatsApp */
function updateWaLink() {
  var lines = cartLines().map(function (l) { return "- " + l.qty + "x " + l.item.name + " (" + rupiah(l.item.price * l.qty) + ")"; });
  var text = "Halo Nuvella Caffe, saya ingin pesan:\n" + lines.join("\n") +
    "\nTotal: " + rupiah(cartTotal()) +
    "\nNama: " + ($("#name").value.trim() || "-") +
    "\nNo. HP: " + ($("#phone").value.trim() || "-") +
    "\nPembayaran: " + (pay() === "qris" ? "QRIS" : "Tunai") +
    (mode() === "delivery" ? "\nDiantar via " + $("#courier").value + "\nAlamat: " + ($("#address").value.trim() || "-") : "") +
    ($("#note").value.trim() ? "\nCatatan: " + $("#note").value.trim() : "");
  $("#waOrder").href = "https://wa.me/" + MENU_WA + "?text=" + encodeURIComponent(text);
}

/* Validasi nomor HP: hanya angka */
function validatePhone(showEmpty) {
  var input = $("#phone");
  var v = input.value.trim();
  var title = "", fix = "";
  if (!v) {
    if (showEmpty) { title = "Nomor HP belum diisi."; fix = "Ketik nomor HP aktif yang hanya berisi angka, contoh: 081234567890."; }
  } else if (/[^0-9]/.test(v)) {
    title = "Nomor HP hanya boleh berisi angka.";
    fix = "Cara memperbaiki: hapus huruf, spasi, atau simbol (seperti + - ( ) .) lalu tulis angkanya saja. Contoh: ubah +62 812-3456-7890 menjadi 081234567890.";
  } else if (v.length < 10 || v.length > 13) {
    title = v.length < 10 ? "Nomor HP terlalu pendek." : "Nomor HP terlalu panjang.";
    fix = "Cara memperbaiki: nomor HP Indonesia berisi 10–13 angka dan diawali 08. Sekarang ada " + v.length + " angka.";
  } else if (v.indexOf("08") !== 0) {
    title = "Nomor HP harus diawali 08.";
    fix = "Cara memperbaiki: jika diawali 62, ganti 62 dengan 0. Contoh: 6281234567890 menjadi 081234567890.";
  }
  var box = $("#phoneError");
  if (title) {
    $("#phoneErrorTitle").textContent = title;
    $("#phoneErrorFix").textContent = fix;
    box.hidden = false;
    input.setAttribute("aria-invalid", "true");
    $("#phoneHint").hidden = true;
    return false;
  }
  box.hidden = true;
  input.removeAttribute("aria-invalid");
  $("#phoneHint").hidden = false;
  return !!v;
}

function pay() { var r = document.querySelector('input[name="pay"]:checked'); return r ? r.value : "qris"; }
function mode() { var r = document.querySelector('input[name="mode"]:checked'); return r ? r.value : "pickup"; }
function validateAddress(show) {
  var ok = mode() !== "delivery" || $("#address").value.trim().length >= 10;
  $("#addressError").hidden = ok || !show;
  return ok;
}

function validateName(show) {
  var ok = $("#name").value.trim().length >= 2;
  var err = $("#nameError");
  if (!ok && show) { err.textContent = "Isi nama minimal 2 huruf agar kami bisa memanggilmu."; err.hidden = false; $("#name").setAttribute("aria-invalid", "true"); }
  if (ok) { err.hidden = true; $("#name").removeAttribute("aria-invalid"); }
  return ok;
}

/* Pembayaran: diantar wajib QRIS; ambil di kafe boleh QRIS atau tunai */
function syncPay() {
  var delivery = mode() === "delivery";
  var cash = document.querySelector('input[name="pay"][value="cash"]');
  var qris = document.querySelector('input[name="pay"][value="qris"]');
  cash.disabled = delivery;
  $("#payCashLbl").classList.toggle("is-disabled", delivery);
  if (delivery && cash.checked) { qris.checked = true; }
  document.querySelectorAll('input[name="pay"]').forEach(function (r) { r.closest(".slot").classList.toggle("is-on", r.checked); });
  $("#payHint").textContent = delivery ? "Pesanan diantar wajib dibayar dengan QRIS." : "Pilih QRIS atau bayar tunai di kasir saat mengambil pesanan.";
  $("#qrisBox").hidden = pay() !== "qris";
  $("#qrisTotal").textContent = rupiah(cartTotal());
  $("#payNote").textContent = pay() === "qris" ? "Bayar dengan scan QRIS, lalu admin memastikan pembayaranmu." : "Bayar tunai di kasir saat mengambil pesanan.";
}

/* Google Maps: cari alamat sendiri atau pakai lokasi saat ini */
function syncMaps() {
  var q = $("#address").value.trim() || "Madiun";
  $("#mapsOpen").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
}
function useMyLocation() {
  var btn = $("#mapsLocate"), hint = $("#mapsHint"), finished = false;
  function reset() { btn.disabled = false; btn.textContent = "Pakai lokasi saya"; }
  function fail(msg) {
    if (finished) return; finished = true; reset();
    hint.textContent = msg;
    toast(msg);
    /* cadangan: buka Google Maps supaya pelanggan bisa cari lokasinya, lalu salin dan tempel di kolom alamat */
    var q = $("#address").value.trim() || "Madiun";
    try { window.open("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q), "_blank", "noopener"); } catch (e) {}
    try { $("#address").focus(); } catch (e2) {}
  }
  if (!navigator.geolocation) { fail("Lokasi tidak bisa dibaca di sini. Google Maps dibuka: cari lokasimu, tekan Bagikan lalu Salin, dan tempel di kolom alamat."); return; }
  btn.disabled = true; btn.textContent = "Mencari lokasi…";
  var guard = setTimeout(function () { fail("Lokasi tidak terbaca (izin lokasi belum diberikan ke halaman ini). Google Maps dibuka: cari lokasimu, tekan Bagikan lalu Salin, dan tempel di kolom alamat."); }, 12000);
  try {
    navigator.geolocation.getCurrentPosition(function (pos) {
      if (finished) return;
      clearTimeout(guard); finished = true;
      var lat = pos.coords.latitude.toFixed(6), lng = pos.coords.longitude.toFixed(6);
      var link = "https://www.google.com/maps?q=" + lat + "," + lng;
      var done = function (text) {
        $("#address").value = text; syncMaps(); updateWaLink(); validateAddress(false); reset();
        hint.textContent = "Alamat terisi dari lokasimu. Tambahkan patokan atau nomor rumah, lalu periksa lewat Google Maps kalau perlu.";
        toast("Alamat terisi dari lokasimu.");
      };
      var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var t = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
      fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=id&lat=" + lat + "&lon=" + lng, ctl ? { signal: ctl.signal } : undefined)
        .then(function (r) { return r.json(); })
        .then(function (j) { clearTimeout(t); done((j && j.display_name ? j.display_name + "\n" : "") + "Titik lokasi: " + link); })
        .catch(function () { clearTimeout(t); done("Titik lokasi: " + link); });
    }, function () {
      clearTimeout(guard);
      fail("Lokasi tidak bisa dibaca (izin lokasi ditolak atau diblokir pratinjau). Google Maps dibuka: cari lokasimu, tekan Bagikan lalu Salin, dan tempel di kolom alamat.");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  } catch (e) { clearTimeout(guard); fail("Lokasi tidak bisa dibaca di sini. Google Maps dibuka: cari lokasimu, tekan Bagikan lalu Salin, dan tempel di kolom alamat."); }
}

function initCheckout() {
  document.querySelectorAll('input[name="pay"]').forEach(function (r) { r.addEventListener("change", function () { syncPay(); updateWaLink(); }); });
  $("#address").addEventListener("input", syncMaps);
  $("#mapsLocate").addEventListener("click", useMyLocation);
  syncMaps(); syncPay();
  on("cart:changed", syncPay); on("cart:render", syncPay);
  document.querySelectorAll('input[name="mode"]').forEach(function (r) {
    r.addEventListener("change", function () { $("#deliveryBox").hidden = mode() !== "delivery"; validateAddress(false); syncPay(); updateWaLink(); });
  });
  ["#address", "#courier"].forEach(function (s) { $(s).addEventListener("input", updateWaLink); });

  ["#name", "#phone", "#note"].forEach(function (s) { $(s).addEventListener("input", updateWaLink); });

  $("#phone").addEventListener("input", function () { validatePhone(false); });
  $("#phone").addEventListener("blur", function () { if ($("#phone").value) validatePhone(true); });
  $("#name").addEventListener("input", function () { validateName(false); });

  $("#orderForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var okName = validateName(true);
    var okPhone = validatePhone(true);
    var okAddr = validateAddress(true);
    if (!okName) { $("#name").focus(); return; }
    if (!okPhone) { $("#phone").focus(); return; }
    if (!okAddr) { $("#address").focus(); return; }

    unlockAudio();
    var btn = $("#submitOrder");
    btn.classList.add("is-loading");
    btn.disabled = true;
    setTimeout(async function () {
      var sub = cartTotal();
      state.order = {
        code: "NV-" + Math.floor(1000 + Math.random() * 9000),
        name: $("#name").value.trim(),
        phone: $("#phone").value.trim(),
        lines: cartLines().map(function (l) { return { name: l.item.name, qty: l.qty, price: l.item.price }; }),
        subtotal: sub,
        total: sub,
        note: $("#note").value.trim(),
        delivery: mode() === "delivery" ? { courier: $("#courier").value, address: $("#address").value.trim() } : null,
        ship: 0,
        pay: pay(),
        paid: false,
        account: accountEmail(),
        createdAt: Date.now(),
        status: 0,
        done: false
      };
      save("nuvella_order", state.order);
      addOrder(state.order).catch(function () { toast("Pesanan tersimpan di perangkatmu, tapi belum terkirim ke admin. Gunakan tombol WhatsApp."); });
      state.cart = {}; save("nuvella_cart", state.cart);
      btn.classList.remove("is-loading");
      btn.disabled = false;
      $("#orderForm").reset();
      $("#deliveryBox").hidden = true;
      syncPay();
      emit("cart:changed");
      try { unlockAudio(); } catch (eu) {}
      playSuccessSound();
      toast("Pesanan " + state.order.code + " berhasil dibuat");
      window.scrollTo(0, 0);
    }, 900);
  });
}

return { updateWaLink, initCheckout };
};
