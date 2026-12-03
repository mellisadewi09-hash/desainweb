"use strict";
__def["js/features/account.js"] = function () {
/* =========================================================
   Halaman Akun (#/akun): tanya sudah punya akun atau belum → daftar / masuk.
   Pelanggan: pesanan aktif & statusnya, jumlah pesanan, riwayat pesanan, kartu member, custom kue.
   Admin: pintasan ke panel admin (#/admin).
   ========================================================= */
const { MEMBER_PRICE, MEMBER_REWARD_MONTHS, MEMBER_VOUCHER_DAYS } = __req("js/config/constants.js");
const { toast } = __req("js/core/toast.js");
const { onRoute, navigate } = __req("js/core/router.js");
const { getSession, getUser, listUsers, updateUser, login, verifyAdminPin, cancelAdminPin, register, logout, onSession, listCakeOrders } = __req("js/state/accounts.js");
const { memberAction, matchCustomer } = __req("js/features/admin.js");
const { listOrders } = __req("js/state/orders.js");
const { activeVouchers, getMember, getSettings, isExpired, listMembers, nextTier, normPhone, pointsOf, progressOf, saveMember, tierOf } = __req("js/state/members.js");
const { $, $all, esc } = __req("js/utils/dom.js");
const { rupiah } = __req("js/utils/format.js");
const { save } = __req("js/utils/storage.js");

var PHONE_KEY = "nuvella_member_phone";
var STATUS = ["Menunggu", "Sedang dibuat", "Siap diambil", "Selesai"];
var CAKE_STATUS = ["Menunggu konfirmasi admin", "Disetujui admin", "Ditolak admin"];
var CAKE_BADGE = ["s0", "s3", "s1"];
var timer = null;
var mode = "choose";   /* choose | login | register | pin (verifikasi PIN admin) */
var accQuery = "";     /* kata kunci pencarian di daftar Semua akun (admin) */
var accData = [];      /* data baris akun terakhir, dipakai saat mengetik pencarian */

function validPhone(p) { return /^08[0-9]{8,11}$/.test(p); }
function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
function when(ts) { return new Date(ts).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
function setErr(sel, msg) { var el = $(sel); el.textContent = msg || ""; el.hidden = !msg; }

function headerLabel() {
  var s = getSession(), el = $("#akunOpen");
  if (!el) return;
  var lab = el.querySelector(".cart-btn__label");
  if (lab) lab.textContent = s ? (s.role === "admin" ? "Admin" : String(s.name || "Akun").split(" ")[0]) : "Akun";
  el.setAttribute("aria-label", s ? "Buka akun " + (s.name || "") : "Masuk atau daftar akun");
}

function paintAuth() {
  $("#akunChoose").hidden = mode !== "choose";
  $("#akunLoginBox").hidden = mode !== "login";
  $("#akunRegBox").hidden = mode !== "register";
  $("#akunPinBox").hidden = mode !== "pin";
  setErr("#akunLoginErr", ""); setErr("#akunRegErr", ""); setErr("#akunPinErr", "");
}

/* ---------- Tampilan pelanggan ---------- */
function stageLabel(o) {
  var st = o.status || 0;
  return o.delivery && st === 2 ? "Dalam pengantaran" : STATUS[st];
}

function orderCard(o) {
  var st = o.status || 0;
  var steps = STATUS.map(function (n, i) {
    return '<li class="' + (i <= st ? "is-on" : "") + (i === st ? " is-now" : "") + '"><span aria-hidden="true"></span>' + n + "</li>";
  }).join("");
  var lines = (o.lines || []).map(function (l) {
    return "<li><span>" + l.qty + "× " + esc(l.name) + "</span><span>" + rupiah(l.price * l.qty) + "</span></li>";
  }).join("");
  return '<li class="adm-card adm-card--s' + st + '">' +
    '<div class="adm-card__head"><strong class="adm-card__code">' + esc(o.code) + '</strong><span class="adm-badge adm-badge--s' + st + '">' + stageLabel(o) + "</span><small>" + when(o.createdAt) + "</small></div>" +
    (st < 3 ? '<ol class="akun-steps" aria-label="Status pesanan">' + steps + "</ol>" : "") +
    '<ul class="summary__items">' + lines + "</ul>" +
    '<div class="summary__total"><span>Total</span><strong>' + rupiah(o.total) + "</strong></div>" +
  "</li>";
}

function memberBlock(m, settings, phone) {
  if (!phone) return '<p class="field__hint">Tambahkan nomor HP yang valid ke akunmu untuk memakai kartu member.</p>';
  if (!m) {
    return '<p class="mbr-text">Kamu belum punya kartu member. Daftar sekarang, lalu tunggu admin menyetujui dan mengaktifkannya (biaya ' + rupiah(MEMBER_PRICE) + ").</p>" +
      '<button type="button" class="btn btn--primary" data-akun="join">Daftar kartu member</button>';
  }
  if (!m.active) {
    return '<span class="adm-badge adm-badge--s0">Menunggu persetujuan admin</span>' +
      '<p class="mbr-text">Permintaan member sudah masuk. Kartu aktif setelah admin menyetujui pembayaranmu.</p>';
  }
  var dead = isExpired(m), tier = tierOf(m, settings), pr = progressOf(m, settings), nxt = nextTier(m, settings);
  return '<div class="akun-member akun-member--' + esc(tier.id) + '">' +
    '<div class="akun-member__top"><span>Nuvella <small>CAFFE</small></span><b>' + (dead ? "HANGUS" : esc(tier.name).toUpperCase()) + "</b></div>" +
    '<p class="akun-member__name">' + esc(m.name) + "</p>" +
    '<p class="akun-member__pts"><b>' + pr.points + "</b> / " + pr.target + " poin</p>" +
    '<div class="adm-meter" aria-hidden="true"><span style="width:' + pr.pct + '%"></span></div>' +
    (dead ? "" : "<small>" + (pr.done ? "Semua level sudah kamu selesaikan." : "Selesaikan " + pr.target + " poin untuk hadiah " + esc(tier.name) + (nxt ? ", lalu lanjut ke " + esc(nxt.name) + "." : ".")) + "</small>") +
  "</div>" +
  '<div class="akun-actions"><a class="btn btn--secondary" href="#/member">Buka kartu lengkap</a></div>';
}

function dateOnly(ts) { return new Date(ts).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
function daysLeft(ts) {
  var d = Math.ceil((ts - Date.now()) / 86400000);
  return d <= 1 ? "kurang dari 1 hari lagi" : d + " hari lagi";
}

/* Hadiah member: kode yang masih berlaku (7 hari) + hadiah tiap level */
function rewardsBlock(m, settings) {
  if (!m || !m.active) return '<p class="field__hint">Hadiah member muncul setelah kartu membermu diaktifkan admin.</p>';
  var vs = activeVouchers(m), pts = pointsOf(m), cur = tierOf(m, settings);
  var codes = vs.length ? '<ul class="rw-codes">' + vs.map(function (v) {
    return '<li class="rw-code"><div><b>' + esc(v.title) + '</b><small>Level ' + esc(v.tierName || "") + (v.desc ? " · " + esc(v.desc) : "") + '</small></div>' +
      '<div class="rw-code__c"><strong>' + esc(v.code) + '</strong><small>Tukar sebelum ' + dateOnly(v.expiresAt) + " (" + daysLeft(v.expiresAt) + ')</small></div></li>';
  }).join("") + '</ul><p class="field__hint">Tunjukkan kode ke kasir. Kode hanya berlaku ' + MEMBER_VOUCHER_DAYS + ' hari. Kalau lewat dan belum ditukar, kode hangus dan hadiahnya tidak bisa diambil.</p>'
    : '<p class="field__hint">Belum ada kode hadiah yang aktif. Kode muncul di sini saat kamu menyelesaikan satu level, dan berlaku ' + MEMBER_VOUCHER_DAYS + ' hari.</p>';
  var levels = settings.tiers.map(function (t) {
    var done = (m.issued || []).indexOf(t.id) >= 0 || pts >= t.target;
    var now = !done && cur.id === t.id;
    return '<li class="rw-level' + (done ? " is-done" : "") + (now ? " is-now" : "") + '"><div><b>' + esc(t.name) + ' · ' + t.target + ' poin</b><small>' + esc(settings.rewards[t.id].title) + '</small></div>' +
      '<span>' + (done ? "Selesai" : (now ? "Sedang dijalani" : "Terkunci")) + '</span></li>';
  }).join("");
  return codes + '<h3 class="rw-sub">Hadiah tiap level</h3><ul class="rw-levels">' + levels + '</ul>' +
    '<p class="field__hint">Makin tinggi levelnya, makin besar hadiahnya. Hadiah berganti tiap ' + MEMBER_REWARD_MONTHS + ' bulan (berikutnya ' + dateOnly(settings.nextChange) + ').</p>';
}

function initial(name) { return esc(String(name || "?").trim().charAt(0).toUpperCase() || "?"); }
function avatar(cls, photo, name) {
  return photo ? '<img class="' + cls + '" src="' + esc(photo) + '" alt="Foto profil ' + esc(name || "") + '" />' : '<span class="' + cls + '" aria-hidden="true">' + initial(name) + "</span>";
}

/* Foto profil: dipotong persegi & diperkecil 256px supaya ringan disimpan */
function resizePhoto(file) {
  function draw(src, w, h) {
    var c = document.createElement("canvas"); c.width = c.height = 256;
    var sz = Math.min(w, h), ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 256, 256);
    ctx.drawImage(src, (w - sz) / 2, (h - sz) / 2, sz, sz, 0, 0, 256, 256);
    return c.toDataURL("image/jpeg", 0.82);
  }
  function viaImage(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { try { resolve(draw(img, img.naturalWidth || img.width, img.naturalHeight || img.height)); } catch (e) { reject(e); } };
      img.onerror = function () { reject(new Error("foto")); };
      img.src = url;
    });
  }
  function viaReader() {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { viaImage(r.result).then(resolve, reject); };
      r.onerror = function () { reject(new Error("baca")); };
      r.readAsDataURL(file);
    });
  }
  /* 1) bitmap (menghormati rotasi foto HP), 2) <img> via FileReader sebagai cadangan */
  if (window.createImageBitmap) {
    return createImageBitmap(file, { imageOrientation: "from-image" }).then(function (bm) {
      var out = draw(bm, bm.width, bm.height); if (bm.close) bm.close(); return out;
    }).catch(viaReader);
  }
  return viaReader();
}

function cakeBlock(list) {
  if (!list.length) return '<p class="field__hint">Belum ada custom kue. Rancang kuemu di <a href="#/cake-studio">Cake Studio</a>.</p>';
  return '<ul class="adm-list">' + list.map(function (c) {
    return '<li class="adm-card adm-card--' + CAKE_BADGE[c.status || 0] + '">' +
      '<div class="adm-card__head"><strong class="adm-card__code">' + esc(c.id) + '</strong><span class="adm-badge adm-badge--' + CAKE_BADGE[c.status || 0] + '">' + CAKE_STATUS[c.status || 0] + "</span><small>" + when(c.createdAt) + "</small></div>" +
      '<div class="adm-card__meta"><p><b>Ambil</b> ' + esc(c.date || "-") + "</p><p><b>Estimasi</b> " + rupiah(c.estimate || 0) + "</p></div>" +
    "</li>";
  }).join("") + "</ul>";
}

async function paintCustomer(s) {
  var phone = normPhone(s.phone);
  var all = await listOrders();
  var mine = all.filter(function (o) { return (o.account && o.account === s.email) || (phone && normPhone(o.phone) === phone); });
  var cakes = [];
  try { cakes = (await listCakeOrders()).filter(function (c) { return c.account === s.email; }); } catch (e) {}
  var m = null, settings = null, user = null;
  try { if (phone) { m = await getMember(phone); settings = await getSettings(); } } catch (e2) {}
  try { user = await getUser(s.email); } catch (e4) {}
  if (m && phone) save(PHONE_KEY, phone);   /* supaya halaman Member langsung membuka kartu ini */
  if (!getSession() || getSession().email !== s.email) return;

  var active = mine.filter(function (o) { return (o.status || 0) < 3; });
  var done = mine.filter(function (o) { return (o.status || 0) === 3; });
  var spent = mine.reduce(function (a, o) { return a + (o.total || 0); }, 0);

  $("#akunDash").innerHTML =
    '<div class="akun-grid">' +
      '<section class="summary akun-profile">' +
        '<div class="akun-head"><div class="akun-avatar">' + avatar("akun-avatar__img", user && user.photo, s.name) +
          '</div>' +
          '<div><h2 class="summary__title">Halo, ' + esc(s.name) + "!</h2>" +
          '<p class="mbr-text">' + esc(s.email) + "<br>" + esc(s.phone || "-") + "</p></div></div>" +
        '<div class="akun-stats">' +
          '<div><b>' + mine.length + "</b><small>Jumlah pesanan</small></div>" +
          '<div><b>' + active.length + "</b><small>Sedang diproses</small></div>" +
          '<div><b>' + rupiah(spent) + "</b><small>Total belanja</small></div>" +
        "</div>" +
        '<div class="akun-actions"><button type="button" class="btn btn--secondary" data-akun="refresh">Muat ulang</button>' +
        '<button type="button" class="btn btn--secondary" data-akun="logout">Keluar</button></div>' +
      "</section>" +
      '<section class="summary"><h2 class="summary__title">Kartu member</h2>' + memberBlock(m, settings, phone) + "</section>" +
    "</div>" +
    '<section class="akun-sec"><h2 class="section-title">Pesanan saya</h2>' +
      (active.length ? '<ul class="adm-list">' + active.map(orderCard).join("") + "</ul>" : '<p class="field__hint">Tidak ada pesanan yang sedang diproses. <a href="#/menu">Pesan sekarang</a></p>') +
    "</section>" +
    '<section class="akun-sec"><h2 class="section-title">Riwayat pesanan</h2>' +
      (done.length ? '<ul class="adm-list">' + done.map(orderCard).join("") + "</ul>" : '<p class="field__hint">Riwayat muncul setelah pesananmu selesai.</p>') +
    "</section>" +
    '<section class="akun-sec"><h2 class="section-title">Hadiah member</h2>' + rewardsBlock(m, settings) + "</section>" +
    '<section class="akun-sec"><h2 class="section-title">Custom kue</h2>' + cakeBlock(cakes) + "</section>";
}

/* ---------- Tampilan admin ---------- */
function accFiltered() {
  return accData.filter(function (r) { return matchCustomer((r.u.name || "") + " " + (r.u.email || ""), r.u.phone, accQuery); });
}
function accListHTML() {
  if (!accData.length) return '<p class="field__hint">Belum ada akun pelanggan yang mendaftar.</p>';
  var list = accFiltered();
  if (!list.length) return '<p class="field__hint">Tidak ditemukan akun dengan nama, email, atau nomor HP itu.</p>';
  return '<ul class="uacc-list">' + list.map(function (r) { return accountRow(r.u, r.m, r.cnt); }).join("") + "</ul>";
}
function accCountText() {
  return accQuery.trim() ? accFiltered().length + " dari " + accData.length : String(accData.length);
}
function accountRow(u, m, ordCount) {
  var st = !m ? "Belum member" : (!m.active ? "Menunggu persetujuan member" : (isExpired(m) ? "Member hangus" : "Member aktif"));
  return '<li class="uacc' + (m && !m.active ? " uacc--pending" : "") + '">' + avatar("uacc__img", u.photo, u.name) +
    '<div class="uacc__body"><strong>' + esc(u.name) + "</strong><small>" + esc(u.email) + " · " + esc(u.phone || "-") + "</small><small>Daftar " + when(u.createdAt || 0) + " · " + ordCount + " pesanan · " + st + "</small></div>" +
    (m && !m.active ? '<div class="uacc__act"><button type="button" class="btn btn--primary" data-aadm="activate" data-phone="' + esc(m.phone) + '">Setujui member</button><button type="button" class="btn btn--secondary" data-aadm="delete" data-phone="' + esc(m.phone) + '">Tolak</button></div>' : "") +
  "</li>";
}

async function paintAdmin(s) {
  var ords = [], mems = [], users = [], cakes = [];
  try { ords = await listOrders(); } catch (e) {}
  try { mems = await listMembers(); } catch (e2) {}
  try { users = await listUsers(); } catch (e4) {}
  try { cakes = await listCakeOrders(); } catch (e3) {}
  if (!getSession() || getSession().role !== "admin") return;
  var waitingOrders = ords.filter(function (o) { return (o.status || 0) === 0; }).length;
  var pending = mems.filter(function (m) { return !m.active; });
  var waitingCakes = cakes.filter(function (c) { return (c.status || 0) === 0; }).length;
  var byPhone = {};
  mems.forEach(function (m) { byPhone[m.phone] = m; });
  var pendingHTML = pending.length ? '<ul class="uacc-list">' + pending.map(function (m) {
    return '<li class="uacc uacc--pending"><span class="uacc__img" aria-hidden="true">' + initial(m.name) + '</span><div class="uacc__body"><strong>' + esc(m.name) + "</strong><small>" + esc(m.phone) + " · minta member " + when(m.createdAt || 0) + "</small></div>" +
      '<div class="uacc__act"><button type="button" class="btn btn--primary" data-aadm="activate" data-phone="' + esc(m.phone) + '">Setujui (sudah bayar ' + rupiah(MEMBER_PRICE) + ')</button><button type="button" class="btn btn--secondary" data-aadm="delete" data-phone="' + esc(m.phone) + '">Tolak</button></div></li>';
  }).join("") + "</ul>" : '<p class="field__hint">Tidak ada permintaan member yang menunggu.</p>';
  accData = users.map(function (u) {
    var ph = normPhone(u.phone);
    var cnt = ords.filter(function (o) { return o.account === u.email || (ph && normPhone(o.phone) === ph); }).length;
    return { u: u, m: byPhone[ph], cnt: cnt };
  });
  var accHTML = accListHTML();
  /* pembaruan otomatis tiap 5 detik: jaga agar kolom cari tidak kehilangan fokus */
  var ae = document.activeElement, keepFocus = !!(ae && ae.id === "accSearch"), caret = keepFocus ? ae.selectionStart : 0;
  $("#akunDash").innerHTML =
    '<section class="summary akun-profile">' +
      '<h2 class="summary__title">Masuk sebagai Admin</h2>' +
      '<p class="mbr-text">' + esc(s.email) + "</p>" +
      '<div class="akun-stats">' +
        '<div><b>' + waitingOrders + "</b><small>Pesanan menunggu</small></div>" +
        '<div><b>' + pending.length + "</b><small>Member menunggu</small></div>" +
        '<div><b>' + waitingCakes + "</b><small>Custom kue menunggu</small></div>" +
      "</div>" +
      '<div class="akun-actions"><a class="btn btn--primary" href="#/admin">Buka panel admin</a>' +
      '<button type="button" class="btn btn--secondary" data-akun="logout">Keluar</button></div>' +
    "</section>" +
    '<section class="akun-sec"><h2 class="section-title">Permintaan member menunggu persetujuan</h2>' + pendingHTML + "</section>" +
    '<section class="akun-sec"><h2 class="section-title">Semua akun (<span id="accCount">' + accCountText() + '</span>)</h2>' +
      '<div class="adm-search"><input id="accSearch" type="search" placeholder="Cari nama, email, atau nomor HP…" aria-label="Cari akun berdasarkan nama, email, atau nomor HP" autocomplete="off" value="' + esc(accQuery) + '" /></div>' +
      '<div id="accList">' + accHTML + "</div></section>";
  if (keepFocus) { var inp = $("#accSearch"); if (inp) { inp.focus(); try { inp.setSelectionRange(caret, caret); } catch (e5) {} } }
}

async function loadDash() {
  var s = getSession();
  if (!s) return;
  try {
    if (s.role === "admin") await paintAdmin(s); else await paintCustomer(s);
  } catch (e) {
    $("#akunDash").innerHTML = '<p class="field__error" role="alert">Tidak bisa mengambil data. Periksa koneksi lalu tekan muat ulang.</p>' +
      '<div class="akun-actions"><button type="button" class="btn btn--secondary" data-akun="refresh">Muat ulang</button><button type="button" class="btn btn--secondary" data-akun="logout">Keluar</button></div>';
  }
}

function renderAkun() {
  clearInterval(timer);
  var s = getSession();
  headerLabel();
  $("#akunAuth").hidden = !!s;
  $("#akunDash").hidden = !s;
  $("#akunLead").textContent = s ? "Pantau pesanan, riwayat, dan kartu membermu di sini." : "Masuk atau buat akun untuk melihat pesanan, riwayat pesanan, dan kartu member.";
  if (!s) { mode = "choose"; paintAuth(); return; }
  loadDash();
  timer = setInterval(function () { if (!document.hidden) loadDash(); }, 8000);
}

function afterLogin(s) {
  if (s.phone && validPhone(normPhone(s.phone))) save(PHONE_KEY, normPhone(s.phone));
  if (s.role === "admin") { navigate("/admin"); return; }
  renderAkun();
}

/* titik-titik PIN: satu titik terisi tiap angka yang sudah ditekan */
function paintPin() {
  var n = $("#pinInput").value.length, d = "";
  for (var i = 0; i < Math.max(5, n); i++) d += '<span class="pin-dot' + (i < n ? " is-on" : "") + '"></span>';
  $("#pinDots").innerHTML = d;
}

function initAkun() {
  onRoute(function (page) {
    if (page !== "akun") clearInterval(timer);
    /* isi otomatis data pemesan di keranjang */
    if (page === "keranjang") {
      var s = getSession();
      if (s && s.role !== "admin") {
        if ($("#name") && !$("#name").value) $("#name").value = s.name || "";
        if ($("#phone") && !$("#phone").value) $("#phone").value = s.phone || "";
      }
    }
  });
  onSession(headerLabel);
  headerLabel();

  $all("[data-aauth]").forEach(function (b) {
    b.addEventListener("click", function () { if (mode === "pin") cancelAdminPin(); mode = b.getAttribute("data-aauth"); paintAuth(); });
  });

  /* langkah 2 admin: keypad angka 1 sampai 10 (10 = angka 0), lalu tekan Masuk */
  $("#pinPad").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(function (n) {
    return '<button type="button" class="pin-key" data-pin="' + n + '" aria-label="Angka ' + (n === 0 ? 10 : n) + '">' + (n === 0 ? "10" : n) + "</button>";
  }).join("");
  $("#pinPad").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pin]");
    if (!b) return;
    var inp = $("#pinInput");
    if (inp.value.length < 8) inp.value += b.getAttribute("data-pin");
    setErr("#akunPinErr", ""); paintPin();
  });
  $("#pinInput").addEventListener("input", function (e) { e.target.value = e.target.value.replace(/[^0-9]/g, "").slice(0, 8); setErr("#akunPinErr", ""); paintPin(); });
  $("#pinClear").addEventListener("click", function () { var inp = $("#pinInput"); inp.value = inp.value.slice(0, -1); paintPin(); inp.focus(); });
  $("#akunPinForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    var pin = $("#pinInput").value;
    if (!pin) { setErr("#akunPinErr", "Tekan angka PIN dulu."); return; }
    var btn = $("#akunPinForm button[type=submit]");
    btn.disabled = true;
    try {
      var r = await verifyAdminPin(pin);
      $("#pinInput").value = ""; paintPin();
      if (!r.ok) {
        if (r.expired) { mode = "login"; paintAuth(); setErr("#akunLoginErr", r.error); return; }
        setErr("#akunPinErr", r.error); return;
      }
      toast("Masuk sebagai admin.");
      afterLogin(r.session);
    } catch (err) { setErr("#akunPinErr", "Tidak bisa memverifikasi. Coba lagi."); }
    finally { btn.disabled = false; }
  });

  $("#akunLoginForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    var email = $("#akunLoginEmail").value.trim(), pass = $("#akunLoginPass").value;
    if (!validEmail(email) || !pass) { setErr("#akunLoginErr", "Isi email dan kata sandi dengan benar."); return; }
    var btn = $("#akunLoginForm button[type=submit]");
    btn.disabled = true;
    try {
      var r = await login(email, pass);
      if (!r.ok) { setErr("#akunLoginErr", r.error); return; }
      $("#akunLoginForm").reset();
      if (r.needPin) {
        /* admin: email dan kata sandi benar → minta PIN angka dulu */
        mode = "pin"; paintAuth();
        $("#pinInput").value = ""; paintPin();
        setTimeout(function () { var pi = $("#pinInput"); if (pi) pi.focus(); }, 50);
        return;
      }
      toast(r.session.role === "admin" ? "Masuk sebagai admin." : "Selamat datang, " + r.session.name + "!");
      afterLogin(r.session);
    } catch (err) { setErr("#akunLoginErr", "Tidak bisa masuk. Periksa koneksi lalu coba lagi."); }
    finally { btn.disabled = false; }
  });

  $("#akunRegForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    var name = $("#akunRegName").value.trim(), phone = normPhone($("#akunRegPhone").value);
    var email = $("#akunRegEmail").value.trim(), pass = $("#akunRegPass").value;
    var msg = name.length < 2 ? "Isi nama minimal 2 huruf." :
      !validPhone(phone) ? "Nomor HP harus 10–13 angka dan diawali 08, contoh: 081234567890." :
      !validEmail(email) ? "Isi email yang valid." :
      pass.length < 6 ? "Kata sandi minimal 6 karakter." : "";
    if (msg) { setErr("#akunRegErr", msg); return; }
    var btn = $("#akunRegForm button[type=submit]");
    btn.disabled = true;
    try {
      var r = await register({ name: name, phone: phone, email: email, password: pass });
      if (!r.ok) { setErr("#akunRegErr", r.error); return; }
      $("#akunRegForm").reset();
      toast("Akun dibuat. Kamu sudah masuk.");
      afterLogin(r.session);
    } catch (err) { setErr("#akunRegErr", "Tidak bisa membuat akun. Periksa koneksi lalu coba lagi."); }
    finally { btn.disabled = false; }
  });

  /* admin: cari akun (nama / email / nomor HP) */
  $("#akunDash").addEventListener("input", function (e) {
    if (e.target.id !== "accSearch") return;
    accQuery = e.target.value;
    $("#accList").innerHTML = accListHTML();
    $("#accCount").textContent = accCountText();
  });

  /* admin: setujui / tolak permintaan member dari akun mana pun (tersambung ke semua perangkat) */
  $("#akunDash").addEventListener("click", async function (e) {
    var ab = e.target.closest("[data-aadm]");
    if (ab) {
      var act = ab.getAttribute("data-aadm"), ph = ab.getAttribute("data-phone");
      if (act === "activate" && !confirm("Setujui membership " + ph + "?\nPastikan pembayaran " + rupiah(MEMBER_PRICE) + " sudah diterima.")) return;
      ab.disabled = true;
      try { await memberAction(act, ph); toast(act === "activate" ? "Member disetujui dan diaktifkan." : "Permintaan member ditolak."); }
      catch (err) { toast("Gagal menyimpan. Coba lagi."); }
      loadDash();
      return;
    }
  });
  $("#akunDash").addEventListener("click", async function (e) {
    var ab = e.target.closest("[data-aadm]");
    if (ab) {
      var act = ab.getAttribute("data-aadm"), ph = ab.getAttribute("data-phone");
      if (act === "activate" && !confirm("Setujui membership " + ph + "?\nPastikan pembayaran " + rupiah(MEMBER_PRICE) + " sudah diterima.")) return;
      ab.disabled = true;
      try { await memberAction(act, ph); toast(act === "activate" ? "Member disetujui dan diaktifkan." : "Permintaan member ditolak."); }
      catch (err) { toast("Gagal menyimpan. Coba lagi."); }
      loadDash();
      return;
    }
  });
  $("#akunDash").addEventListener("click", async function (e) {
    var ab = e.target.closest("[data-aadm]");
    if (ab) {
      var act = ab.getAttribute("data-aadm"), ph = ab.getAttribute("data-phone");
      if (act === "activate" && !confirm("Setujui membership " + ph + "?\nPastikan pembayaran " + rupiah(MEMBER_PRICE) + " sudah diterima.")) return;
      ab.disabled = true;
      try { await memberAction(act, ph); toast(act === "activate" ? "Member disetujui dan diaktifkan." : "Permintaan member ditolak."); }
      catch (err) { toast("Gagal menyimpan. Coba lagi."); }
      loadDash();
      return;
    }
  });
  $("#akunDash").addEventListener("click", async function (e) {
    var ab = e.target.closest("[data-aadm]");
    if (ab) {
      var act = ab.getAttribute("data-aadm"), ph = ab.getAttribute("data-phone");
      if (act === "activate" && !confirm("Setujui membership " + ph + "?\nPastikan pembayaran " + rupiah(MEMBER_PRICE) + " sudah diterima.")) return;
      ab.disabled = true;
      try { await memberAction(act, ph); toast(act === "activate" ? "Member disetujui dan diaktifkan." : "Permintaan member ditolak."); }
      catch (err) { toast("Gagal menyimpan. Coba lagi."); }
      loadDash();
      return;
    }
  });

  $("#akunDash").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-akun]");
    if (!b) return;
    var act = b.getAttribute("data-akun");
    if (act === "logout") { logout(); renderAkun(); toast("Kamu sudah keluar."); return; }
    if (act === "refresh") { await loadDash(); toast("Data diperbarui."); return; }
    if (act === "join") {
      var s = getSession(); if (!s) return;
      var phone = normPhone(s.phone);
      try {
        var found = await getMember(phone);
        if (!found) await saveMember({ phone: phone, name: s.name, createdAt: Date.now(), active: false, lifetime: 0, stamps: 0, stampedOrders: [], history: [], vouchers: [], issued: [] });
        save(PHONE_KEY, phone);
        toast("Permintaan member terkirim. Menunggu persetujuan admin.");
        loadDash();
      } catch (err) { toast("Gagal mendaftar member. Coba lagi."); }
    }
  });
}

return { renderAkun, initAkun };
};
