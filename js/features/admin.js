"use strict";
__def["js/features/admin.js"] = function () {
/* =========================================================
   Halaman Admin (#/admin): login, daftar pesanan pelanggan, ubah status, hapus.
   ========================================================= */
const { MEMBER_PRICE, MEMBER_RENEW_PRICE, MEMBER_REWARD_MONTHS, MEMBER_VOUCHER_DAYS } = __req("js/config/constants.js");
const { playSuccessSound, unlockAudio } = __req("js/core/audio.js");
const { onRoute, navigate } = __req("js/core/router.js");
const { isAdmin, logout, listCakeOrders, patchCakeOrder, removeCakeOrder } = __req("js/state/accounts.js");
const { toast } = __req("js/core/toast.js");
const { addFinance, listFinance, removeFinance } = __req("js/state/finance.js");
const { ensureDemo, removeDemo } = __req("js/state/demo.js");
const { activate, activeVouchers, expiryDate, getMember, getSettings, giveStamp, isExpired, listMembers, nextTier, normPhone, periodOf, progressOf, redeemVoucher, removeMember, saveMember, saveTierReward, saveTiers, takeStamp, tierOf, REWARD_POOL } = __req("js/state/members.js");
const { listOrders, patchOrder, removeOrder } = __req("js/state/orders.js");
const { $, $all, esc } = __req("js/utils/dom.js");
const { rupiah: rupiahAsli } = __req("js/utils/format.js");
/* Kalau ada pesanan yang total/harganya kosong, tampil Rp0 (tidak membuat seluruh daftar pesanan error) */
function rupiah(n) { return rupiahAsli(Number(n) || 0); }

var STAGES = ["Menunggu", "Sedang dibuat", "Siap diambil", "Selesai"];
var filter = "all";
var orders = [];
var knownCodes = null;
var timer = null;
var failCount = 0;
var members = [];
var cakes = [];
var tab = "orders";
var ratingFilter = "all";
var search = { orders: "", members: "", cakes: "", ratings: "" };
var finance = [];
var settings = null;
var finYear = new Date().getFullYear();
var finMonth = new Date().getMonth();
var MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
var selMonth = { orders: "", members: "", cakes: "" };   /* bulan yang sedang dibuka di tab Pesanan / Member, contoh "2026-05" */
var openKeys = {};                              /* kotak "Riwayat terbaru" / "Detail pesanan" yang sedang dibuka: tidak menutup sendiri saat data diperbarui */
var rwTier = "silver";
var lastSig = "";
var demoTried = false;

/* Login lewat halaman Akun (#/akun); panel ini hanya terbuka untuk akun admin */
const { dbMode } = __req("js/state/db.js");
function remoteMode() { return dbMode(); }
function loggedIn() { return isAdmin(); }

/* Kotak yang bisa dibuka-tutup: ingat statusnya supaya tidak menutup sendiri saat daftar digambar ulang */
function okey(key) { return ' data-okey="' + esc(key) + '"' + (openKeys[key] ? " open" : ""); }

/* ---------- Kelompok per bulan ---------- */
function monthId(ts) { var d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function monthLabel(id) { var p = id.split("-"); return MONTHS[Number(p[1]) - 1] + " " + p[0]; }
/* Satu pilihan bulan (dropdown): tahun sebagai grup, Januari–Desember sebagai pilihan. Hasil: { html, current } */
function monthSelect(items, tsOf, which) {
  var now = new Date(), thisYear = now.getFullYear(), count = {}, years = [thisYear], valid = [];
  years.forEach(function (y) { for (var m = 0; m < 12; m++) { var id = y + "-" + String(m + 1).padStart(2, "0"); count[id] = 0; valid.push(id); } });
  items.forEach(function (x) { var id = monthId(tsOf(x)); if (count[id] !== undefined) count[id]++; });
  var cur = valid.indexOf(selMonth[which]) >= 0 ? selMonth[which] : "";
  if (!cur) {
    var nowId = monthId(now.getTime());
    /* bulan terbaru yang ada isinya (bukan bulan depan); kalau kosong semua, bulan ini */
    var withData = valid.filter(function (id) { return count[id] > 0 && id <= nowId; }).sort();
    cur = withData.length ? withData[withData.length - 1] : nowId;
  }
  var html = '<select class="adm-select" data-mselect="' + which + '" aria-label="Pilih bulan">' + years.map(function (y) {
    return '<optgroup label="' + y + '">' + valid.filter(function (id) { return id.indexOf(y + "-") === 0; }).map(function (id) {
      return '<option value="' + id + '"' + (id === cur ? " selected" : "") + '>' + MONTHS[Number(id.split("-")[1]) - 1] + " " + y + " (" + count[id] + ")</option>";
    }).join("") + '</optgroup>';
  }).join("") + '</select>';
  return { html: html, current: cur };
}

/* ---------- Pencarian: nama pelanggan atau nomor HP ---------- */
function matchCustomer(name, phone, query) {
  var q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  var n = String(name || "").toLowerCase();
  var words = q.split(/\s+/);
  if (words.every(function (w) { return n.indexOf(w) >= 0; })) return true;
  var qd = q.replace(/[^0-9]/g, "");
  if (!qd) return false;
  var raw = String(phone || "").replace(/[^0-9]/g, "");
  var norm = normPhone(phone);
  return raw.indexOf(qd) >= 0 || norm.indexOf(qd) >= 0 || (qd.length >= 3 && norm.indexOf(normPhone(qd)) >= 0);
}

/* Pesan kosong: beda antara "belum ada data" dan "tidak ada yang cocok dengan pencarian" */
function showEmpty(sel, searching, shown) {
  var el = $(sel);
  if (!el.hasAttribute("data-def")) el.setAttribute("data-def", el.innerHTML);
  if (shown > 0) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = searching ? '<h2>Tidak ditemukan</h2><p>Tidak ada nama atau nomor HP yang cocok dengan pencarian.</p>' : el.getAttribute("data-def");
}

function waLink(phone) { return "https://wa.me/" + String(phone).replace(/^0/, "62"); }
function when(ts) {
  return new Date(ts).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

var pinned = {};   /* pesanan yang statusnya baru diubah admin: tetap tampil sampai filter diganti */
function paintFilters() {
  var open = orders.filter(function (o) { return (o.status || 0) < 3; });
  var opts = [{ id: "all", name: "Semua yang belum selesai", n: open.length }].concat(STAGES.slice(0, 3).map(function (name, i) {
    return { id: String(i), name: name, n: open.filter(function (o) { return (o.status || 0) === i; }).length };
  }));
  if (!opts.some(function (t) { return t.id === filter; })) filter = "all";
  $("#adminFilters").innerHTML = '<select class="adm-select" data-fsel="1" aria-label="Filter status pesanan">' + opts.map(function (t) {
    return '<option value="' + t.id + '"' + (t.id === filter ? " selected" : "") + '>' + t.name + ' (' + t.n + ')</option>';
  }).join("") + '</select>';
}

function showEmpty(sel, searching, shown) {
  var el = $(sel);
  if (!el.hasAttribute("data-def")) el.setAttribute("data-def", el.innerHTML);
  if (shown > 0) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = searching ? '<h2>Tidak ditemukan</h2><p>Tidak ada nama atau nomor HP yang cocok dengan pencarian.</p>' : el.getAttribute("data-def");
}

function waLink(phone) { return "https://wa.me/" + String(phone).replace(/^0/, "62"); }
function when(ts) {
  return new Date(ts).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

var pinned = {};   /* pesanan yang statusnya baru diubah admin: tetap tampil sampai filter diganti */
function paintFilters() {
  var opts = [{ id: "all", name: "Semua status", n: orders.length }].concat(STAGES.map(function (name, i) {
    return { id: String(i), name: name, n: orders.filter(function (o) { return (o.status || 0) === i; }).length };
  }));
  $("#adminFilters").innerHTML = '<select class="adm-select" data-fsel="1" aria-label="Filter status pesanan">' + opts.map(function (t) {
    return '<option value="' + t.id + '"' + (t.id === filter ? " selected" : "") + '>' + t.name + ' (' + t.n + ')</option>';
  }).join("") + '</select>';
}

function memberByPhone(phone) {
  var p = normPhone(phone);
  return members.filter(function (m) { return m.phone === p; })[0] || null;
}

function stampLine(o) {
  var m = memberByPhone(o.phone), st = o.status || 0;
  if (o.stamped) return '<p><b>Poin</b>✓ sudah diberikan</p>';
  if (!m) return "";
  if (!m.active) return '<p><b>Member</b>Kartu belum diaktifkan</p>';
  if (st === 3) return '<p><b>Poin</b><button type="button" class="adm-link" data-stamp="' + esc(o.code) + '">Beri poin member</button></p>';
  return '<p><b>Member</b>Poin otomatis saat status Selesai</p>';
}

var SHIP = ["Mencari driver", "Driver menuju kafe", "Sedang diantar", "Pesanan tiba"];

function deliveryBlock(o) {
  if (!o.delivery) return "";
  var ship = o.ship || 0, a = o.delivery.address;
  var btns = SHIP.map(function (name, i) {
    return '<button type="button" class="btn btn--secondary adm-stage" data-ship="' + i + '" data-code="' + esc(o.code) + '" aria-pressed="' + (i === ship) + '">' + name + '</button>';
  }).join("");
  var app = o.delivery.courier === "Grab" ? "https://www.grab.com/id/" : "https://www.gojek.com/";
  return '<div class="adm-ship"><p><b>Antar</b> ' + esc(o.delivery.courier) + '</p><p><b>Alamat</b> ' + esc(a) + '</p>' +
    '<p><a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a) + '" target="_blank" rel="noopener">Buka di Maps</a> · <a href="' + app + '" target="_blank" rel="noopener">Buka ' + esc(o.delivery.courier) + '</a> · <button type="button" class="adm-link" data-copy="' + esc(a) + '">Salin alamat</button></p>' +
    '<div class="adm-stages" role="group" aria-label="Status pengantaran ' + esc(o.code) + '">' + btns + '</div></div>';
}

function payLine(o) {
  if (!o.pay) return "";
  var label = o.pay === "qris" ? "QRIS" : "Tunai";
  if (o.paid) return '<p><b>Bayar</b> ' + label + ' · <span class="adm-paid">✓ sudah dibayar</span> <button type="button" class="adm-link" data-unpay="' + esc(o.code) + '">batalkan</button></p>';
  return '<p><b>Bayar</b> ' + label + ' · <span class="adm-unpaid">belum dibayar</span></p>' +
    '<button type="button" class="btn btn--primary adm-mbtn adm-mbtn--wide" data-pay="' + esc(o.code) + '">' + (o.pay === "qris" ? "Sudah scan, pembayaran diterima" : "Sudah dibayar tunai") + '</button>';
}

function card(o) {
  var st = o.status || 0;
  var lines = (o.lines || []).map(function (l) {
    return '<li><span>' + l.qty + '× ' + esc(l.name) + '</span><span>' + rupiah(l.price * l.qty) + '</span></li>';
  }).join("");
  var btns = STAGES.map(function (name, i) {
    return '<button type="button" class="btn btn--secondary adm-stage" data-set="' + i + '" data-code="' + esc(o.code) + '" aria-pressed="' + (i === st) + '">' + name + '</button>';
  }).join("");
  var TRASH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  return '<li class="adm-card adm-card--s' + st + '">' +
    '<div class="adm-card__head"><strong class="adm-card__code">' + esc(o.code) + '</strong><span class="adm-badge adm-badge--s' + st + '">' + STAGES[st] + '</span><small>' + when(o.createdAt) + '</small>' +
      '<button type="button" class="adm-trash" data-askdel="' + esc(o.code) + '" aria-label="Hapus pesanan ' + esc(o.code) + '" title="Hapus pesanan">' + TRASH + '</button></div>' +
    '<div class="adm-confirm" data-confirm="' + esc(o.code) + '" hidden><span>Hapus pesanan ini?</span><button type="button" class="btn btn--primary adm-mbtn" data-del="' + esc(o.code) + '">Ya, hapus</button><button type="button" class="btn btn--secondary adm-mbtn" data-nodel="' + esc(o.code) + '">Batal</button></div>' +
    '<div class="adm-card__meta">' +
      '<p><b>Nama</b> ' + esc(o.name) + '</p>' +
      '<p><b>HP</b> <a href="' + waLink(o.phone) + '" target="_blank" rel="noopener">' + esc(o.phone) + '</a></p>' +
      (o.note ? '<p><b>Catatan</b> ' + esc(o.note) + '</p>' : '') +
      payLine(o) +
      stampLine(o) +
      (o.rating ? '<p class="adm-rating"><b>Rating</b><span class="stars">' + '★'.repeat(o.rating) + '☆'.repeat(5 - o.rating) + '</span>' + (o.review ? ' ' + esc(o.review) : '') + '</p>' : (st === 3 ? '<p class="adm-rating"><b>Rating</b>Belum diberi</p>' : '')) +
    '</div>' +
    '<details class="adm-hist"' + okey("ord:" + o.code) + '><summary>Detail pesanan</summary>' +
      '<ul class="summary__items">' + lines + '</ul>' + deliveryBlock(o) +
      '<div class="summary__total"><span>Total</span><strong>' + rupiah(o.total) + '</strong></div>' +
      '<button type="button" class="btn btn--secondary adm-mbtn" data-closedet="1">Tutup detail pesanan</button>' +
    '</details>' +
    '<div class="summary__total adm-total-line"><span>Total</span><strong>' + rupiah(o.total) + '</strong></div>' +
    '<div class="adm-stages" role="group" aria-label="Ubah status ' + esc(o.code) + '">' + btns + '</div>' +
  '</li>';
}

function paintOrders() {
  var q = search.orders.trim();
  var match = function (o) { return !q || matchCustomer(o.name, o.phone, q); };
  /* 1) baru masuk (status 0), 2) sedang diproses (1–2): tetap di sini sampai "Selesai", 3) arsip bulan: hanya yang selesai */
  var fresh = orders.filter(function (o) { return (o.status || 0) === 0 && match(o); }).sort(function (a, b) { return a.createdAt - b.createdAt; });
  var proc = orders.filter(function (o) { var st = o.status || 0; return (st === 1 || st === 2) && match(o); }).sort(function (a, b) { return a.createdAt - b.createdAt; });
  var done = orders.filter(function (o) { return (o.status || 0) === 3; });
  var chips = monthSelect(done, function (o) { return o.createdAt; }, "orders");
  var dl = q ? done.filter(match) : done.filter(function (o) { return monthId(o.createdAt) === chips.current; });
  $("#orderMonths").innerHTML = chips.html;
  $("#newCount").textContent = fresh.length;
  $("#activeCount").textContent = proc.length;
  $("#newList").innerHTML = fresh.map(card).join("");
  $("#adminList").innerHTML = proc.map(card).join("");
  $("#doneList").innerHTML = dl.map(card).join("");
  $("#newNote").hidden = fresh.length > 0;
  $("#adminEmpty").hidden = proc.length > 0;
  $("#doneNote").hidden = dl.length > 0;
  $("#doneNote").textContent = q ? "Tidak ada pesanan selesai yang cocok." : "Tidak ada pesanan selesai di bulan ini.";
}

/* ---------- Tab admin ---------- */
var TABS = ["orders", "members", "reward", "cakes", "ratings", "finance"];
var PANES = { orders: "#admOrders", members: "#admMembers", reward: "#admRewardPane", cakes: "#admCakes", ratings: "#admRatings", finance: "#admFinance" };

function showTab(name) {
  tab = name;
  TABS.forEach(function (t) { $(PANES[t]).hidden = t !== name; });
  $all("#adminTabs [data-atab]").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-atab") === name); });
  if (name === "cakes") paintCakes();
  if (name === "reward") paintReward();
  if (name === "finance") paintFinance();
  if (typeof showMsg === "function") showMsg();
}

function stars(n) { return "★".repeat(n) + "☆".repeat(5 - n); }

/* ---------- Member ---------- */
function memberState(m) { return !m.active ? 0 : (isExpired(m) ? 3 : (activeVouchers(m).length ? 2 : 1)); }
var MEMBER_BADGE = ["Menunggu aktivasi", "Aktif", "Siap tukar hadiah", "Hangus"];
var HISTORY_LABEL = { stamp: "+ poin", unstamp: "− poin", unlock: "Hadiah level terbuka", redeem: "Hadiah ditukar", expire: "Kode hadiah hangus", activate: "Diaktifkan", renew: "Diaktifkan ulang" };
function dateOnly(ts) { return new Date(ts).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }); }

function memberCard(m) {
  var st = memberState(m), vs = activeVouchers(m);
  var pr = settings ? progressOf(m, settings) : null, tier = settings ? tierOf(m, settings) : null, nxt = settings ? nextTier(m, settings) : null;
  var used = (m.vouchers || []).filter(function (v) { return v.status === "used"; }).length;
  var btns = "";
  if (!m.active) btns += '<button type="button" class="btn btn--primary adm-mbtn adm-mbtn--wide" data-mact="activate" data-phone="' + esc(m.phone) + '">Setujui &amp; aktifkan (sudah bayar ' + rupiah(MEMBER_PRICE) + ')</button>';
  else if (st === 3) btns += '<button type="button" class="btn btn--primary adm-mbtn adm-mbtn--wide" data-mact="renew" data-phone="' + esc(m.phone) + '">Aktifkan ulang (bayar ' + rupiah(MEMBER_RENEW_PRICE) + ')</button>';
  else {
    btns += '<button type="button" class="btn btn--secondary adm-mbtn" data-mact="plus" data-phone="' + esc(m.phone) + '">+ Poin</button>' +
      '<button type="button" class="btn btn--secondary adm-mbtn" data-mact="minus" data-phone="' + esc(m.phone) + '">− Poin</button>';
    vs.forEach(function (v) {
      btns += '<button type="button" class="btn btn--primary adm-mbtn adm-mbtn--wide" data-mact="redeem" data-vid="' + esc(v.id) + '" data-phone="' + esc(m.phone) + '">Konfirmasi penukaran ' + esc(v.code) + '</button>';
    });
  }
  var hist = (m.history || []).slice(-8).reverse().map(function (h) {
    return '<li><span>' + (HISTORY_LABEL[h.type] || h.type) + (h.note ? " · " + esc(h.note) : "") + '</span><span>' + when(h.at) + '</span></li>';
  }).join("");
  var vlist = vs.map(function (v) {
    return '<p><b>Kode</b> <strong>' + esc(v.code) + '</strong> · ' + esc(v.title) + ' (' + esc(v.tierName || "") + ') · berlaku sampai ' + dateOnly(v.expiresAt) + '</p>';
  }).join("");
  return '<li class="adm-card adm-card--s' + st + '">' +
    '<div class="adm-card__head"><strong class="adm-card__code">' + esc(m.name) + '</strong><span class="adm-badge adm-badge--s' + st + '">' + MEMBER_BADGE[st] + '</span><small>Daftar ' + when(m.createdAt) + '</small></div>' +
    '<div class="adm-card__meta">' +
      '<p><b>HP</b> <a href="' + waLink(m.phone) + '" target="_blank" rel="noopener">' + esc(m.phone) + '</a></p>' +
      (m.active && pr ? '<p><b>Level</b> ' + esc(tier.name) + (pr.done ? " (semua level selesai)" : " · " + pr.points + " / " + pr.target + " poin" + (nxt ? " · berikutnya " + esc(nxt.name) : "")) + '</p>' +
        '<div class="adm-meter" aria-hidden="true"><span style="width:' + pr.pct + '%"></span></div>' +
        '<p><b>Aktif s/d</b> ' + dateOnly(expiryDate(m).getTime()) + '</p>' +
        '<p><b>Hadiah ditukar</b> ' + used + '×</p>' + vlist : "") +
    '</div>' +
    '<div class="adm-stages">' + btns + '</div>' +
    (hist ? '<details class="adm-hist"' + okey("hist:" + m.phone) + '><summary>Riwayat terbaru</summary><ul class="summary__items">' + hist + '</ul><button type="button" class="btn btn--secondary adm-mbtn" data-closedet="1">Tutup riwayat</button></details>' : '') +
    '<button type="button" class="adm-del" data-mact="delete" data-phone="' + esc(m.phone) + '">Hapus member</button>' +
  '</li>';
}

function paintMembers() {
  var q = search.members.trim();
  /* atas: member yang perlu tindakan (menunggu aktivasi / hadiah siap ditukar). Sisanya masuk arsip per bulan. */
  var need = members.filter(function (m) { var st = memberState(m); return (st === 0 || st === 2) && (!q || matchCustomer(m.name, m.phone, q)); });
  need.sort(function (a, b) { return memberState(b) - memberState(a) || a.createdAt - b.createdAt; });
  var rest = members.filter(function (m) { var st = memberState(m); return st === 1 || st === 3; });
  var chips = monthSelect(rest, function (m) { return m.createdAt; }, "members");
  var list = q ? rest.filter(function (m) { return matchCustomer(m.name, m.phone, q); }) : rest.filter(function (m) { return monthId(m.createdAt) === chips.current; });
  $("#memberMonths").innerHTML = chips.html;
  var pending = members.filter(function (m) { return !m.active; }).length;
  var ready = members.filter(function (m) { return m.active && activeVouchers(m).length; }).length;
  var dead = members.filter(function (m) { return isExpired(m); }).length;
  $("#memberSummary").textContent = members.length + " member · " + pending + " menunggu aktivasi · " + ready + " siap tukar hadiah · " + dead + " hangus";
  $("#memberNeedCount").textContent = need.length;
  $("#memberNeed").innerHTML = need.map(memberCard).join("");
  $("#memberList").innerHTML = list.map(memberCard).join("");
  $("#memberNote").hidden = list.length > 0;
  $("#memberNote").textContent = q ? "Tidak ada member yang cocok." : "Tidak ada member di bulan ini.";
  showEmpty("#memberEmpty", !!q, need.length + list.length);
}

async function memberAction(act, phone, vid) {
  if (!loggedIn()) { toast("Hanya akun admin yang bisa mengelola member."); return; }
  var m = await getMember(phone);
  if (!m) { toast("Member tidak ditemukan."); refresh(); return; }
  var st = await getSettings();
  if (act === "delete") {
    if (!confirm("Hapus kartu member " + m.name + "? Semua poinnya hilang dan tidak bisa dibatalkan.")) return;
    await removeMember(phone);
    toast("Member dihapus.");
    refresh();
    return;
  }
  if (act === "activate") {
    activate(m, false);
    await addFinance({ type: "in", cat: "Member", amount: MEMBER_PRICE, note: "Aktivasi " + m.name });
    toast("Kartu " + m.name + " aktif.");
  } else if (act === "renew") {
    activate(m, true);
    await addFinance({ type: "in", cat: "Member", amount: MEMBER_RENEW_PRICE, note: "Aktifkan ulang " + m.name });
    toast("Kartu " + m.name + " aktif lagi, mulai dari 0.");
  } else if (act === "plus") {
    var r = giveStamp(m, st, "Manual admin");
    if (r === "inactive") { toast("Aktifkan kartunya dulu."); return; }
    if (r === "expired") { toast("Membership hangus. Aktifkan ulang dulu."); return; }
    if (r === "full") { toast("Semua level sudah selesai."); return; }
    toast(m.name + ": " + m.lifetime + " poin");
  } else if (act === "minus") {
    if (!takeStamp(m)) { toast("Tidak ada poin yang bisa dikurangi."); return; }
    toast(m.name + ": " + m.lifetime + " poin");
  } else if (act === "redeem") {
    var v = activeVouchers(m).filter(function (x) { return x.id === vid; })[0];
    if (!v) { toast("Kode hadiah sudah tidak berlaku."); refresh(); return; }
    if (!confirm("Konfirmasi penukaran kode " + v.code + " (" + v.title + ") untuk " + m.name + "?")) return;
    redeemVoucher(m, vid);
    toast("Hadiah " + v.title + " ditukar.");
  }
  await saveMember(m);
  refresh();
}

/* Poin dari pesanan: 1 pesanan selesai = 1 poin, hanya sekali */
async function awardOrder(code, quiet) {
  var o = orders.filter(function (x) { return x.code === code; })[0];
  if (!o || o.stamped) return;
  var known = memberByPhone(o.phone);
  if (!known || !known.active) return;
  var m = await getMember(known.phone);
  if (!m || !m.active) return;
  if (isExpired(m)) { if (!quiet) toast("Membership " + m.name + " hangus, aktifkan ulang dulu."); return; }
  var st = await getSettings();
  if ((o.total || 0) < st.minPurchase) { if (!quiet) toast("Total pesanan di bawah minimal untuk dapat poin."); return; }
  if (m.stampedOrders.indexOf(code) < 0) {
    var r = giveStamp(m, st, "Pesanan " + code);
    if (r === "full") { toast(m.name + " sudah menyelesaikan semua level."); return; }
    m.stampedOrders.push(code);
    await saveMember(m);
    var newV = activeVouchers(m).filter(function (v) { return v.at >= Date.now() - 5000; })[0];
    toast(newV ? m.name + " menyelesaikan level " + newV.tierName + "! Kode hadiah: " + newV.code : m.name + ": " + m.lifetime + " poin");
  }
  await patchOrder(code, { stamped: true });
}

/* ---------- Pengaturan hadiah & level ---------- */
function periodText(ts) { return new Date(ts).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
async function paintReward() {
  var st;
  try { st = await getSettings(); } catch (e) { return; }
  settings = st;
  var tier = st.tiers.filter(function (t) { return t.id === rwTier; })[0] || st.tiers[0];
  rwTier = tier.id;
  $("#rwTierTabs").innerHTML = st.tiers.map(function (t) {
    return '<button type="button" class="tab" role="tab" data-rwtier="' + t.id + '" aria-selected="' + (t.id === rwTier) + '">' + esc(t.name) + ' · ' + t.target + ' poin</button>';
  }).join("");
  var cur = st.rewards[tier.id], prev = st.prevRewards[tier.id];
  $("#rwLegend").textContent = "Hadiah level " + tier.name;
  $("#rwTitle").value = cur.title;
  $("#rwDesc").value = cur.desc || "";
  $("#rwTarget").value = tier.target;
  $("#rwMin").value = st.minPurchase || "";
  $("#rwPresets").innerHTML = (REWARD_POOL[tier.id] || []).map(function (p, i) {
    return '<button type="button" class="tab" data-rwpreset="' + i + '">' + esc(p.title) + '</button>';
  }).join("");
  $("#rwNow").textContent = "Hadiah " + tier.name + " sekarang: " + cur.title + (cur.custom ? " (diatur admin)" : " (bawaan)") + ".";
  $("#rwPrev").textContent = "Hadiah periode sebelumnya: " + prev.title + ". Hadiah baru tidak boleh sama dengan ini.";
  $("#rewardMeta").textContent = "Hadiah tiap level otomatis berganti tiap " + MEMBER_REWARD_MONTHS + " bulan. Periode ini mulai " + periodText(st.periodStart) + ", ganti berikutnya " + periodText(st.nextChange) + ". Makin tinggi level, sebaiknya hadiahnya makin besar. Kode hadiah berlaku " + MEMBER_VOUCHER_DAYS + " hari sejak terbuka, lewat itu hangus.";
  $("#rewardError").hidden = true;
}

/* ---------- Rating pelanggan ---------- */
function paintRatings() {
  var rated = orders.filter(function (o) { return o.rating; });
  var waiting = orders.filter(function (o) { return (o.status || 0) === 3 && !o.rating; }).length;
  var sum = rated.reduce(function (a, o) { return a + o.rating; }, 0);
  var avg = rated.length ? (sum / rated.length).toFixed(1) : "–";
  var dist = [5, 4, 3, 2, 1].map(function (n) {
    return n + "★ " + rated.filter(function (o) { return o.rating === n; }).length;
  }).join(" · ");
  $("#ratingSummary").innerHTML = '<strong class="adm-ratesum__avg">' + avg + ' <span class="stars">★</span></strong>' +
    '<span>' + rated.length + ' rating · ' + waiting + ' pesanan selesai belum diberi rating</span><small>' + dist + '</small>';

  var tabs = [{ id: "all", name: "Semua", n: rated.length }].concat([5, 4, 3, 2, 1].map(function (n) {
    return { id: String(n), name: n + "★", n: rated.filter(function (o) { return o.rating === n; }).length };
  }));
  $("#ratingFilters").innerHTML = tabs.map(function (t) {
    return '<button type="button" class="tab" data-rfilter="' + t.id + '" aria-selected="' + (t.id === ratingFilter) + '">' + t.name + ' (' + t.n + ')</button>';
  }).join("");

  var list = rated.filter(function (o) { return (ratingFilter === "all" || String(o.rating) === ratingFilter) && matchCustomer(o.name, o.phone, search.ratings); });
  $("#ratingList").innerHTML = list.map(function (o) {
    return '<li class="adm-card adm-card--s3"><div class="adm-card__head"><strong class="adm-card__code">' + esc(o.name) + '</strong><span class="stars adm-rating">' + stars(o.rating) + '</span><small>' + when(o.createdAt) + '</small></div>' +
      '<div class="adm-card__meta"><p><b>HP</b> <a href="' + waLink(o.phone) + '" target="_blank" rel="noopener">' + esc(o.phone) + '</a></p>' +
      '<p><b>Pesanan</b> ' + esc(o.code) + ' · ' + rupiah(o.total) + '</p>' +
      '<p><b>Komentar</b> ' + (o.review ? esc(o.review) : "–") + '</p></div></li>';
  }).join("");
  showEmpty("#ratingEmpty", !!search.ratings.trim(), list.length);
}

/* ---------- Custom Kue (dari Cake Studio) ---------- */
var CAKE_LABEL = ["Menunggu konfirmasi", "Disetujui", "Ditolak"];
var CAKE_CLASS = ["s0", "s3", "s1"];

function cakeCardHTML(c) {
  var st = c.status || 0;
  return '<li class="adm-card adm-card--' + CAKE_CLASS[st] + '">' +
    '<div class="adm-card__head"><strong class="adm-card__code">' + esc(c.id) + '</strong><span class="adm-badge adm-badge--' + CAKE_CLASS[st] + '">' + CAKE_LABEL[st] + '</span><small>' + when(c.createdAt) + '</small></div>' +
    '<div class="adm-card__meta">' +
      '<p><b>Nama</b> ' + esc(c.name || "-") + '</p>' +
      (c.phone ? '<p><b>HP</b> <a href="' + waLink(c.phone) + '" target="_blank" rel="noopener">' + esc(c.phone) + '</a></p>' : '') +
      '<p><b>Akun</b> ' + (c.account ? esc(c.account) : 'tanpa akun') + '</p>' +
      '<p><b>Ambil</b> ' + esc(c.date || "-") + '</p>' +
      '<p><b>Estimasi</b> ' + rupiah(c.estimate || 0) + '</p>' +
    '</div>' +
    '<details class="adm-hist"' + okey("cake:" + c.id) + '><summary>Detail pesanan</summary><pre class="akun-pre">' + esc(c.detail || "") + '</pre><button type="button" class="btn btn--secondary adm-mbtn" data-closedet="1">Tutup detail pesanan</button></details>' +
    '<div class="adm-stages">' +
      '<button type="button" class="btn btn--primary adm-mbtn" data-cact="1" data-id="' + esc(c.id) + '" aria-pressed="' + (st === 1) + '">Setujui</button>' +
      '<button type="button" class="btn btn--secondary adm-mbtn" data-cact="2" data-id="' + esc(c.id) + '" aria-pressed="' + (st === 2) + '">Tolak</button>' +
      '<button type="button" class="btn btn--secondary adm-mbtn" data-cact="0" data-id="' + esc(c.id) + '" aria-pressed="' + (st === 0) + '">Menunggu</button>' +
    '</div>' +
    '<button type="button" class="adm-del" data-cdel="' + esc(c.id) + '">Hapus</button>' +
  '</li>';
}

function paintCakes() {
  var waiting = cakes.filter(function (c) { return (c.status || 0) === 0; }).length;
  var cq = search.cakes.trim();
  var cchips = monthSelect(cakes, function (c) { return c.createdAt; }, "cakes");
  $("#cakeMonths").innerHTML = cchips.html;
  var shown = cakes.filter(function (c) { return cq ? matchCustomer(c.name, c.phone, cq) : monthId(c.createdAt) === cchips.current; });
  $("#cakeSummary").textContent = cakes.length + " custom kue · " + waiting + " menunggu konfirmasi" + (search.cakes.trim() ? " · menampilkan " + shown.length + " hasil pencarian" : "");
  $("#cakeList").innerHTML = shown.sort(function (a, b) { return ((a.status || 0) === 0 ? 0 : 1) - ((b.status || 0) === 0 ? 0 : 1) || b.createdAt - a.createdAt; }).map(cakeCardHTML).join("");
  showEmpty("#cakeEmpty", !!search.cakes.trim(), shown.length);
}

var paintErr = "";
function paintAll() {
  /* tiap bagian digambar sendiri-sendiri: kalau satu error, bagian lain tetap tampil dan nama bagian yang error dicatat */
  paintErr = "";
  [["Pesanan", paintOrders], ["Member", paintMembers], ["Custom Kue", paintCakes], ["Rating", paintRatings], ["Ringkasan", paintSummary]].forEach(function (b) {
    try { b[1](); } catch (e) { if (!paintErr) paintErr = b[0] + " - " + (e && e.message || e); try { console.error("Admin " + b[0] + ":", e); } catch (e0) {} }
  });
  if (tab === "finance") { try { paintFinance(); } catch (e2) { if (!paintErr) paintErr = "Keuangan - " + (e2 && e2.message || e2); } }
}

/* ---------- Keuangan (hanya admin) ---------- */
function monthKey(ts) { var d = new Date(ts); return d.getFullYear() * 12 + d.getMonth(); }

/* Rekap satu bulan: pemasukan pesanan (status Selesai) + biaya member, pengeluaran manual */
function recap(year, month) {
  var key = year * 12 + month;
  var r = { orders: 0, orderCount: 0, memberIn: 0, otherIn: 0, discount: 0, out: 0, outList: [], inList: [] };
  orders.forEach(function (o) {
    if ((o.status || 0) !== 3 || monthKey(o.doneAt || o.createdAt) !== key) return;
    r.orders += o.total || 0; r.orderCount++; r.discount += o.discount || 0;
  });
  finance.forEach(function (e) {
    if (monthKey(e.at) !== key) return;
    if (e.type === "in") { if (e.cat === "Member") r.memberIn += e.amount; else r.otherIn += e.amount; r.inList.push(e); }
    else { r.out += e.amount; r.outList.push(e); }
  });
  r.income = r.orders + r.memberIn + r.otherIn;
  r.net = r.income - r.out;
  return r;
}

function paintSummary() {
  /* bulan terbaru yang sudah ada pemasukannya (bulan berjalan kalau sudah ada) */
  var now = new Date(), y = now.getFullYear(), m = now.getMonth(), r = recap(y, m);
  for (var i = 0; i < 12 && !r.income && !r.out; i++) { m--; if (m < 0) { m = 11; y--; } r = recap(y, m); }
  var el = $("#adminMode");
  el.hidden = false;
  el.innerHTML = '<b>' + MONTHS[m] + ' ' + y + '</b>' +
    '<span>Pemasukan <strong>' + rupiah(r.income) + '</strong></span>' +
    '<span>Pengeluaran <strong>' + rupiah(r.out) + '</strong></span>' +
    '<span>Bersih <strong>' + rupiah(r.net) + '</strong></span>';
}

var finPicked = false;
function paintFinance() {
  if (!finPicked) {   /* pertama kali: buka bulan terbaru yang sudah ada datanya */
    var fy = finYear, fm = finMonth, r0 = recap(fy, fm);
    for (var k = 0; k < 12 && !r0.income && !r0.out; k++) { fm--; if (fm < 0) { fm = 11; fy--; } r0 = recap(fy, fm); }
    if (r0.income || r0.out) { finYear = fy; finMonth = fm; finPicked = !!orders.length; }
  }
  var thisYear = new Date().getFullYear();
  $("#finPick").innerHTML = '<select class="adm-select" id="finSel" aria-label="Pilih bulan keuangan">' + [thisYear, thisYear - 1].map(function (y) {
    return '<optgroup label="' + y + '">' + MONTHS.map(function (name, i) {
      var rr = recap(y, i);
      return '<option value="' + y + '-' + i + '"' + (y === finYear && i === finMonth ? " selected" : "") + '>' + name + ' ' + y + ' · masuk ' + rupiah(rr.income) + ' · keluar ' + rupiah(rr.out) + '</option>';
    }).join("") + '</optgroup>';
  }).join("") + '</select>';

  var r = recap(finYear, finMonth), today = new Date();
  var dflt = (finYear === today.getFullYear() && finMonth === today.getMonth() ? today : new Date(finYear, finMonth, 1));
  var dstr = dflt.getFullYear() + "-" + String(dflt.getMonth() + 1).padStart(2, "0") + "-" + String(dflt.getDate()).padStart(2, "0");
  var rows = r.outList.map(function (e) {
    return '<li><span>' + esc(e.cat) + (e.note ? " · " + esc(e.note) : "") + ' <small>' + when(e.at) + '</small></span><span>' + rupiah(e.amount) + ' <button type="button" class="adm-link" data-fdel="' + esc(e.id) + '">hapus</button></span></li>';
  }).join("");
  $("#finDetail").innerHTML =
    '<div class="adm-card adm-card--s3 adm-fin__detail">' +
      '<h2 class="summary__title">' + MONTHS[finMonth] + ' ' + finYear + '</h2>' +
      '<div class="adm-card__meta">' +
        '<p><b>Pesanan</b> ' + rupiah(r.orders) + ' (' + r.orderCount + ' pesanan selesai)</p>' +
        '<p><b>Member</b> ' + rupiah(r.memberIn) + '</p>' +
        (r.otherIn ? '<p><b>Lainnya</b> ' + rupiah(r.otherIn) + '</p>' : '') +
        '<p><b>Pemasukan</b> <strong>' + rupiah(r.income) + '</strong></p>' +
        '<p><b>Pengeluaran</b> <strong>' + rupiah(r.out) + '</strong></p>' +
        '<p><b>Bersih</b> <strong>' + rupiah(r.net) + '</strong></p>' +
      '</div>' +
      '<p class="field__hint">Pemasukan ' + rupiah(r.income) + ' − pengeluaran ' + rupiah(r.out) + ' = bersih ' + rupiah(r.net) + '.</p>' +
      (rows ? '<ul class="summary__items">' + rows + '</ul>' : '<p class="field__hint">Belum ada pengeluaran bulan ini.</p>') +
      '<form class="adm-fin__form" id="finForm" novalidate>' +
        '<select id="finCat" aria-label="Jenis pengeluaran"><option>Kembalian</option><option>Belanja bahan</option><option>Gaji</option><option>Operasional</option><option>Lainnya</option></select>' +
        '<input id="finNote" type="text" maxlength="80" placeholder="Keterangan (opsional)" aria-label="Keterangan" />' +
        '<input id="finAmount" type="number" min="1" step="500" inputmode="numeric" placeholder="Jumlah (Rp)" aria-label="Jumlah pengeluaran" />' +
        '<input id="finDate" type="date" value="' + dstr + '" aria-label="Tanggal" />' +
        '<button type="submit" class="btn btn--primary">Catat pengeluaran</button>' +
        '<p class="field__error" id="finError" role="alert" hidden></p>' +
      '</form>' +
    '</div>' +
    (hasDemo() ? '<p class="field__hint">Ada data contoh (pelanggan palsu) agar keuangan terlihat lengkap. <button type="button" class="adm-link" id="finDemoDel">Hapus data contoh</button></p>' : '');
}

function hasDemo() {
  return orders.some(function (o) { return o.demo; }) || members.some(function (m) { return m.demo; }) || finance.some(function (e) { return e.demo; });
}

/* Banner + judul tab: pengingat pesanan pelanggan yang belum diproses */
var baseTitle = document.title;
function setBanner(n) {
  var b = document.getElementById("newOrderBanner");
  if (!b) {
    b = document.createElement("button");
    b.type = "button"; b.id = "newOrderBanner"; b.className = "new-order-banner";
    b.addEventListener("click", function () { try { showTab("orders"); } catch (e) {} var t = document.getElementById("newList"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); });
    var anchor = document.getElementById("adminMsg");
    anchor.parentNode.insertBefore(b, anchor);
  }
  b.hidden = !n;
  b.textContent = "🔔 " + n + " pesanan baru dari pelanggan menunggu diproses";
  document.title = n ? "(" + n + ") " + baseTitle : baseTitle;
}

/* Simpan perubahan pesanan: tampil langsung di layar, lalu kirim ke database.
   Kalau database menolak/terputus, perubahan ditahan dan dicoba lagi otomatis tiap beberapa detik. */
var pendingPatch = {};
function applyPending() {
  orders.forEach(function (o) { var p = pendingPatch[o.code]; if (p) Object.assign(o, p); });
}
async function flushPending() {
  var codes = Object.keys(pendingPatch);
  for (var i = 0; i < codes.length; i++) {
    var c = codes[i], p = pendingPatch[c];
    try { await patchOrder(c, p); if (pendingPatch[c] === p) delete pendingPatch[c]; } catch (e) { return e; }
  }
  return null;
}
/* Terjemahkan error teknis jadi alasan yang mudah dipahami (hanya untuk pesan di layar) */
function alasanErr(err) {
  var m = String(err && err.message || err || "");
  if (/HTTP 40[13]/.test(m)) return "Rules Firebase menolak (" + m + ")";
  if (/HTTP 404/.test(m)) return "alamat database tidak ditemukan (" + m + ")";
  if (/HTTP \d+/.test(m)) return "Firebase membalas error (" + m + ")";
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "tidak ada internet atau diblokir (VPN/ad-blocker)";
  return m || "penyebab tidak diketahui";
}
var connReason = "";

async function savePatch(code, patch) {
  pendingPatch[code] = Object.assign(pendingPatch[code] || {}, patch);
  orders.forEach(function (o) { if (o.code === code) Object.assign(o, patch); });
  lastSig = "";
  paintOrders(); paintSummary();
  var err = await flushPending();
  if (err) {
    var m = String(err && err.message || err);
    toast(/HTTP 40[13]/.test(m) ? "Firebase menolak perubahan (" + m + "). Ubah Rules database. Perubahan ditahan di layar ini." : "Belum tersambung ke database: " + alasanErr(err) + ". Perubahan ditahan dan dicoba lagi otomatis.");
  }
  return !err;
}

async function refresh() {
  if (!loggedIn()) return;
  if (document.hidden && lastSig) return;   /* tab tidak terlihat: jangan ambil data */
  try {
    if (!demoTried) { demoTried = true; try { await ensureDemo(); } catch (e0) { /* data contoh gagal dibuat, abaikan */ } }
    var ordersFailed = false;
    try { orders = await listOrders(); } catch (e1) { ordersFailed = true; connReason = alasanErr(e1); orders = orders || []; }
    if (!ordersFailed && Object.keys(pendingPatch).length) { await flushPending(); }
    applyPending();
    showMsg(ordersFailed);
    var codes = orders.map(function (o) { return o.code; });
    if (knownCodes) {
      var fresh = codes.filter(function (c) { return knownCodes.indexOf(c) < 0; });
      if (fresh.length) {
        toast("Pesanan baru masuk: " + fresh.join(", "));
        try { playSuccessSound(); } catch (es) {}
        try { if (window.Notification && Notification.permission === "granted") new Notification("Pesanan baru Nuvella", { body: fresh.join(", ") }); } catch (en) {}
      }
    }
    knownCodes = codes;
    var pending = orders.filter(function (o) { return o.status === 0 || o.status === undefined; }).length;
    setBanner(pending);
    try { members = await listMembers(); } catch (e2) { /* orders tetap tampil */ }
    try { cakes = await listCakeOrders(); } catch (e5) { /* custom kue tidak tampil */ }
    try { settings = await getSettings(); } catch (e3) { /* pakai bawaan */ }
    try { finance = await listFinance(); } catch (e4) { /* keuangan manual tidak tampil */ }
    /* hanya gambar ulang kalau datanya berubah: kotak yang sedang dibuka/diketik tidak ikut hilang */
    var sig = JSON.stringify([orders, members, cakes, finance, settings && settings.updatedAt, settings && settings.period]);
    if (sig === lastSig) return;
    lastSig = sig;
    paintAll();
    showMsg();
  } catch (e) {
    connReason = "error di aplikasi: " + (e && e.message || e);
    try { console.error("Admin refresh:", e); } catch (e8) {}
    showMsg(true);
    try { paintAll(); } catch (e9) {}
  }
}

/* Pesan koneksi hanya di tab Pesanan, dan tidak menghalangi tab lain (Hadiah, Member, Keuangan tetap tampil). */
var connFailed = false;
function showMsg(failed) {
  if (failed !== undefined) connFailed = failed;
  var m = $("#adminMsg");
  var txt = connFailed ? "Belum tersambung ke database, daftar pesanan terbaru belum bisa diambil" + (connReason ? " (" + connReason + ")" : "") + ". Mencoba lagi otomatis." : "";
  if (paintErr) txt += (txt ? " " : "Database tersambung, tetapi ") + "ada error saat menampilkan bagian " + paintErr + ".";
  m.textContent = txt;
  m.hidden = !((connFailed || paintErr) && tab === "orders");
}

function renderAdmin() {
  var on = loggedIn();
  $("#adminLogin").hidden = on;
  $("#adminPanel").hidden = !on;
  clearInterval(timer);
  if (on) {
    try { if (window.Notification && Notification.permission === "default") Notification.requestPermission(); } catch (e0) {}
    try { unlockAudio(); } catch (e1) {}
    document.addEventListener("pointerdown", function once() { try { unlockAudio(); } catch (e2) {} document.removeEventListener("pointerdown", once); });
    knownCodes = null;
    lastSig = "";
    showTab(tab);
    refresh();
    timer = setInterval(refresh, 8000);
  }
}

function initAdmin() {
  onRoute(function (page) { if (page !== "admin") { clearInterval(timer); document.title = baseTitle; } });

  $("#adminLogout").addEventListener("click", function () {
    logout();
    toast("Kamu sudah keluar.");
    navigate("/akun");
  });
  $("#adminRefresh").addEventListener("click", function () { lastSig = ""; refresh(); });

  /* kotak Riwayat terbaru / Detail pesanan: ingat mana yang dibuka, tutup hanya kalau ditekan lagi */
  $("#adminPanel").addEventListener("toggle", function (e) {
    var d = e.target;
    if (!d || d.tagName !== "DETAILS" || !d.getAttribute("data-okey")) return;
    var k = d.getAttribute("data-okey");
    if (d.open) openKeys[k] = 1; else delete openKeys[k];
  }, true);

  /* pilihan bulan dan filter status (dropdown) */
  $("#adminPanel").addEventListener("change", function (e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute("data-mselect")) {
      var w = t.getAttribute("data-mselect");
      selMonth[w] = t.value;
      if (w === "orders") paintOrders(); else if (w === "members") paintMembers(); else if (w === "cakes") paintCakes();
    } else if (t.getAttribute && t.getAttribute("data-fsel")) {
      filter = t.value; pinned = {};
      paintOrders();
    }
  });

  /* tombol "Tutup ..." di dalam kotak detail, dan konfirmasi hapus tanpa confirm() (diblokir di pratinjau) */
  $("#adminPanel").addEventListener("click", function (e) {
    var cl = e.target.closest("[data-closedet]");
    if (cl) { var dt = cl.closest("details"); if (dt) dt.open = false; return; }
    var ask = e.target.closest("[data-askdel]");
    if (ask) { var li = ask.closest("li"); var cf = li && li.querySelector("[data-confirm]"); if (cf) cf.hidden = !cf.hidden; return; }
    var no = e.target.closest("[data-nodel]");
    if (no) { var cf2 = no.closest("[data-confirm]"); if (cf2) cf2.hidden = true; }
  });

  $("#admOrders").addEventListener("click", async function (e) {
    var set = e.target.closest("[data-set]");
    var shipBtn = e.target.closest("[data-ship]");
    var copy = e.target.closest("[data-copy]");
    if (copy) { try { await navigator.clipboard.writeText(copy.getAttribute("data-copy")); toast("Alamat disalin."); } catch (e3) { toast("Tidak bisa menyalin."); } return; }
    var payB = e.target.closest("[data-pay]"), unpayB = e.target.closest("[data-unpay]");
    var del = e.target.closest("[data-del]");
    var stamp = e.target.closest("[data-stamp]");
    try {
      if (shipBtn) {
        var c1 = shipBtn.getAttribute("data-code"), n1 = Number(shipBtn.getAttribute("data-ship"));
        pinned[c1] = 1;
        await savePatch(c1, { ship: n1 });
        toast("Pengantaran " + c1 + ": " + SHIP[n1]);
        refresh();
      } else if (set) {
        var code0 = set.getAttribute("data-code"), n = Number(set.getAttribute("data-set"));
        pinned[code0] = 1;
        await savePatch(code0, n === 3 ? { status: n, doneAt: Date.now() } : { status: n });
        toast("Status " + code0 + ": " + STAGES[n]);
        if (n === 3) { try { await awardOrder(code0, true); } catch (e2) { toast("Status tersimpan, tapi stempel member gagal. Coba lagi."); } }
        refresh();
      } else if (payB) {
        var pc = payB.getAttribute("data-pay"); pinned[pc] = 1;
        await savePatch(pc, { paid: true, paidAt: Date.now() });
        toast("Pembayaran " + pc + " dicatat sudah diterima.");
        refresh();
      } else if (unpayB) {
        var uc = unpayB.getAttribute("data-unpay"); pinned[uc] = 1;
        await savePatch(uc, { paid: false, paidAt: null });
        refresh();
      } else if (stamp) {
        await awardOrder(stamp.getAttribute("data-stamp"), false);
        refresh();
      } else if (del) {
        var code = del.getAttribute("data-del");
        await removeOrder(code);
        refresh();
      }
    } catch (err) {
      toast("Gagal menyimpan perubahan. Coba lagi.");
    }
  });

  /* kolom pencarian (nama / nomor HP) */
  [["#searchOrders", "orders", paintOrders], ["#searchMembers", "members", paintMembers], ["#searchCakes", "cakes", paintCakes], ["#searchRatings", "ratings", paintRatings]].forEach(function (x) {
    $(x[0]).addEventListener("input", function (e) { search[x[1]] = e.target.value; x[2](); });
  });

  /* tab: Pesanan / Member / Hadiah / Rating */
  $("#adminTabs").addEventListener("click", function (e) {
    var b = e.target.closest("[data-atab]");
    if (b) showTab(b.getAttribute("data-atab"));
  });

  /* aksi custom kue */
  $("#cakeList").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-cact]"), d = e.target.closest("[data-cdel]");
    try {
      if (b) {
        var id = b.getAttribute("data-id"), n = Number(b.getAttribute("data-cact"));
        await patchCakeOrder(id, { status: n, decidedAt: Date.now() });
        toast("Custom kue " + id + ": " + CAKE_LABEL[n]);
        refresh();
      } else if (d) {
        var id2 = d.getAttribute("data-cdel");
        if (d.getAttribute("data-armed") !== "1") { d.setAttribute("data-armed", "1"); d.textContent = "Tekan lagi untuk hapus"; return; }
        await removeCakeOrder(id2);
        refresh();
      }
    } catch (err) { toast("Gagal menyimpan perubahan. Coba lagi."); }
  });

  /* aksi kartu member */
  $("#admMembers").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-mact]");
    if (!b) return;
    try { await memberAction(b.getAttribute("data-mact"), b.getAttribute("data-phone"), b.getAttribute("data-vid")); }
    catch (err) { toast("Gagal menyimpan perubahan member. Coba lagi."); }
  });

  /* keuangan */
  $("#finPick").addEventListener("change", function (e) {
    var p = String(e.target.value).split("-");
    finYear = Number(p[0]); finMonth = Number(p[1]); finPicked = true; paintFinance();
  });
  $("#finDetail").addEventListener("click", async function (e) {
    if (e.target.closest("#finDemoDel")) {
      if (!confirm("Hapus semua data contoh (pesanan, member, dan catatan keuangan palsu)? Data asli tidak ikut terhapus.")) return;
      try { await removeDemo(); lastSig = ""; toast("Data contoh dihapus."); await refresh(); }
      catch (err2) { toast("Gagal menghapus data contoh. Coba lagi."); }
      return;
    }
    var d = e.target.closest("[data-fdel]");
    if (!d) return;
    if (!confirm("Hapus catatan pengeluaran ini?")) return;
    try { await removeFinance(d.getAttribute("data-fdel")); finance = await listFinance(); paintAll(); }
    catch (err) { toast("Gagal menghapus. Coba lagi."); }
  });
  $("#finDetail").addEventListener("submit", async function (e) {
    if (e.target.id !== "finForm") return;
    e.preventDefault();
    var amount = Math.floor(Number($("#finAmount").value) || 0), err = $("#finError");
    var dv = $("#finDate").value;
    if (amount <= 0) { err.textContent = "Isi jumlah pengeluaran."; err.hidden = false; return; }
    var at = dv ? new Date(dv + "T12:00:00").getTime() : Date.now();
    try {
      await addFinance({ type: "out", cat: $("#finCat").value, amount: amount, note: $("#finNote").value.trim(), at: at });
      finance = await listFinance();
      toast("Pengeluaran dicatat.");
      paintAll();
    } catch (e2) { err.textContent = "Gagal menyimpan. Coba lagi."; err.hidden = false; }
  });

  /* filter rating */
  $("#ratingFilters").addEventListener("click", function (e) {
    var b = e.target.closest("[data-rfilter]");
    if (!b) return;
    ratingFilter = b.getAttribute("data-rfilter");
    paintRatings();
  });

  /* pengaturan hadiah per level: pilih Silver / Gold / Platinum */
  $("#rwTierTabs").addEventListener("click", function (e) {
    var b = e.target.closest("[data-rwtier]");
    if (!b) return;
    rwTier = b.getAttribute("data-rwtier");
    paintReward();
  });
  $("#rwPresets").addEventListener("click", function (e) {
    var b = e.target.closest("[data-rwpreset]");
    if (!b) return;
    var p = (REWARD_POOL[rwTier] || [])[Number(b.getAttribute("data-rwpreset"))];
    if (!p) return;
    $("#rwTitle").value = p.title;
    $("#rwDesc").value = p.desc;
  });
  $("#rewardForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    var err = $("#rewardError");
    var st = await getSettings();
    var title = $("#rwTitle").value.trim(), target = Math.floor(Number($("#rwTarget").value) || 0);
    if (!title) { err.textContent = "Judul hadiah wajib diisi."; err.hidden = false; return; }
    var idx = 0; st.tiers.forEach(function (t, i) { if (t.id === rwTier) idx = i; });
    var lo = idx > 0 ? st.tiers[idx - 1].target : 0, hi = idx < st.tiers.length - 1 ? st.tiers[idx + 1].target : Infinity;
    if (target <= lo || target >= hi) { err.textContent = "Poin " + st.tiers[idx].name + " harus lebih besar dari " + lo + (hi === Infinity ? "" : " dan lebih kecil dari " + hi) + "."; err.hidden = false; return; }
    try {
      var cur = st.rewards[rwTier];
      /* kalau judul tidak diubah dari hadiah sekarang, jangan dicek ke periode lalu: hanya simpan perubahan lain */
      if (title !== cur.title || ($("#rwDesc").value.trim() !== (cur.desc || ""))) {
        var r = await saveTierReward(rwTier, title, $("#rwDesc").value);
        if (!r.ok) { err.textContent = r.error; err.hidden = false; return; }
      }
      var targets = {}; targets[rwTier] = target;
      await saveTiers(targets, Math.max(0, Number($("#rwMin").value) || 0));
      err.hidden = true;
      toast("Pengaturan " + st.tiers[idx].name + " tersimpan.");
      lastSig = "";
      await paintReward();
    } catch (e2) {
      err.textContent = "Gagal menyimpan. Periksa koneksi lalu coba lagi.";
      err.hidden = false;
    }
  });
}

return { renderAdmin, initAdmin, memberAction, matchCustomer };
};
