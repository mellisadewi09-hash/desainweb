"use strict";
__def["js/features/order-status.js"] = function () {
/* =========================================================
   Status pesanan (Diterima → Disiapkan → Siap diambil → Selesai).
   ========================================================= */
const { MENU_WA } = __req("js/config/constants.js");
const { emit } = __req("js/core/events.js");
const { toast } = __req("js/core/toast.js");
const { onRoute } = __req("js/core/router.js");
const { getOrder, patchOrder } = __req("js/state/orders.js");
const { state } = __req("js/state/store.js");
const { $, $all, esc } = __req("js/utils/dom.js");
const { rupiah } = __req("js/utils/format.js");
const { save } = __req("js/utils/storage.js");

/* ---------- Status pesanan (bagian dari halaman Keranjang) ---------- */
var STAGES = [
  { title: "Pesanan diterima", sub: "Kami sudah menerima pesananmu." },
  { title: "Sedang disiapkan", sub: "Coffe dan dessertmu sedang dibuat." },
  { title: "Siap diambil", sub: "Pesananmu sudah siap. Sebutkan kode pesananmu saat mengambil." },
  { title: "Selesai", sub: "Terima kasih sudah memesan di Nuvella Caffe." }
];

var SHIP = [
  { t: "Mencari driver", s: "Admin sedang memanggil driver untuk pesananmu." },
  { t: "Driver menuju kafe", s: "Driver sedang menuju Nuvella Caffe untuk mengambil pesananmu." },
  { t: "Sedang diantar", s: "Pesananmu sedang dalam perjalanan menuju lokasimu." },
  { t: "Pesanan tiba", s: "Pesanan sudah sampai di lokasimu. Selamat menikmati!" }
];

function currentStage() {
  if (!state.order) return -1;
  if (state.order.done) return 3;
  return state.order.status || 0;   // status diatur admin (halaman #/admin)
}

/* Ambil status terbaru dari admin */
async function syncStatus() {
  if (!state.order || state.order.done) return;
  try {
    var remote = await getOrder(state.order.code);
    if (!remote) return;
    if (remote.paid !== undefined && !!remote.paid !== !!state.order.paid) { state.order.paid = !!remote.paid; save("nuvella_order", state.order); paintStatus(); }
    if (remote.ship !== undefined && remote.ship !== state.order.ship) { state.order.ship = remote.ship; save("nuvella_order", state.order); paintStatus(); }
    if (remote.status === undefined || remote.status === state.order.status) return;
    state.order.status = remote.status;
    if (remote.status === 3) state.order.done = true;
    save("nuvella_order", state.order);
    if (remote.status === 3 && !state.order.rating) toast("Pesananmu selesai. Yuk beri rating bintang di halaman Keranjang.");
    paintStatus();
  } catch (e) {}
}

var pickedStars = 0;
function paintStars(n) {
  pickedStars = n;
  $("#rateStars").innerHTML = [1, 2, 3, 4, 5].map(function (i) {
    return '<button type="button" class="rate__star' + (i <= n ? " is-on" : "") + '" data-star="' + i + '" role="radio" aria-checked="' + (i === n) + '" aria-label="' + i + ' bintang">★</button>';
  }).join("");
}

function paintStatus() {
  if (!state.order) { clearInterval(state.statusTimer); return; }
  var stage = currentStage();
  $("#statusCode").textContent = state.order.code;
  $("#statusHeadline").textContent = STAGES[stage].title;
  var dv = state.order.delivery, ship = state.order.ship || 0;
  $("#shipBox").hidden = !dv;
  if (dv) {
    $("#shipCourier").textContent = "via " + dv.courier;
    $("#shipSteps").innerHTML = SHIP.map(function (x, i) {
      return '<li class="' + (i < ship || ship === 3 ? "is-done" : (i === ship ? "is-current" : "")) + '"><b>' + x.t + '</b>' + (i === ship ? '<span>' + x.s + '</span>' : "") + '</li>';
    }).join("");
    $("#shipAddr").textContent = "Alamat: " + dv.address;
  }
  $("#statusSub").textContent = dv && stage !== 3 ? SHIP[ship].s : stage === 3 ? STAGES[3].sub : "Atas nama " + state.order.name + ". " + STAGES[stage].sub;
  $all("#timeline li").forEach(function (li) {
    var i = Number(li.getAttribute("data-step"));
    li.classList.toggle("is-done", i < stage || stage === 3);
    li.classList.toggle("is-current", i === stage && stage !== 3);
  });
  $("#statusItems").innerHTML = state.order.lines.map(function (l) {
    return '<li><span>' + l.qty + '× ' + esc(l.name) + '</span><span>' + rupiah(l.price * l.qty) + '</span></li>';
  }).join("");
  $("#statusTotal").textContent = rupiah(state.order.total);
  var ps = $("#payStatus"), o = state.order;
  if (!o.pay) { ps.hidden = true; }
  else {
    ps.hidden = false;
    if (o.paid) ps.innerHTML = '<p class="pay-status__ok">✓ Pembayaran ' + (o.pay === "qris" ? "QRIS" : "tunai") + ' sudah diterima admin.</p>';
    else if (o.pay === "qris") ps.innerHTML = '<p><b>Menunggu pembayaran QRIS</b></p><img src="assets/foto/qris.png" alt="Kode QRIS Nuvella Caffe" width="240" /><p>Scan kode ini untuk membayar ' + rupiah(o.total) + '. Admin akan memastikan pembayaranmu.</p>';
    else ps.innerHTML = '<p><b>Bayar tunai</b> di kasir saat mengambil pesanan (' + rupiah(o.total) + ').</p>';
  }
  $("#markDone").hidden = stage !== 2;
  var rated = !!state.order.rating;
  $("#rateBox").hidden = !(stage === 3 && !rated);
  $("#rateDone").hidden = !(stage === 3 && rated);
  if (stage === 3 && rated) $("#rateDone").textContent = "Terima kasih! Ratingmu: " + "★".repeat(state.order.rating) + "☆".repeat(5 - state.order.rating);
  $("#clearStatus").hidden = !(stage === 3 && rated);   // rating wajib sebelum status ditutup
  if (stage === 3 && !rated) paintStars(pickedStars);
  $("#waStatus").href = "https://wa.me/" + MENU_WA + "?text=" + encodeURIComponent("Halo Nuvella Caffe, saya ingin menanyakan pesanan " + state.order.code + " atas nama " + state.order.name + ".");
  if (stage === 3) clearInterval(state.statusTimer);
}

function initOrderStatus() {
  $("#rateStars").addEventListener("click", function (e) {
    var b = e.target.closest("[data-star]");
    if (!b) return;
    paintStars(Number(b.getAttribute("data-star")));
    $("#rateError").hidden = true;
  });
  $("#rateSubmit").addEventListener("click", function () {
    if (!pickedStars) { $("#rateError").hidden = false; return; }
    var note = $("#rateNote").value.trim();
    state.order.rating = pickedStars;
    state.order.review = note;
    save("nuvella_order", state.order);
    patchOrder(state.order.code, { rating: pickedStars, review: note }).catch(function () {});
    $("#rateNote").value = "";
    pickedStars = 0;
    toast("Terima kasih atas ratingmu!");
    paintStatus();
  });
  $("#markDone").addEventListener("click", function () {
    state.order.done = true; state.order.status = 3; save("nuvella_order", state.order); paintStatus();
    patchOrder(state.order.code, { status: 3 }).catch(function () {});
  });
  $("#clearStatus").addEventListener("click", function () {
    state.order = null; save("nuvella_order", null); emit("cart:render");
  });
  /* hentikan pembaruan status saat meninggalkan halaman Keranjang */
  onRoute(function (page) { if (page !== "keranjang") clearInterval(state.statusTimer); });
  setInterval(function () { if (!document.hidden && state.order && !state.order.done) syncStatus(); }, 5000);
  window.addEventListener("storage", syncStatus);
}

return { paintStatus, initOrderStatus };
};
