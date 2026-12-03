"use strict";
__def["js/features/member.js"] = function () {
/* =========================================================
   Kartu member digital (#/member): daftar, lihat poin & level, kode hadiah (berlaku 7 hari).
   Poin & aktivasi diatur admin (lihat features/admin.js).
   ========================================================= */
const { MEMBER_EXPIRE_MONTHS, MEMBER_PRICE, MEMBER_RENEW_PRICE, MEMBER_REWARD_MONTHS, MEMBER_VOUCHER_DAYS, MENU_WA } = __req("js/config/constants.js");
const { onRoute } = __req("js/core/router.js");
const { toast } = __req("js/core/toast.js");
const { activeVouchers, defaultSettings, expiryDate, getMember, getSettings, isExpired, nextTier, normPhone, pointsOf, progressOf, saveMember, tierOf } = __req("js/state/members.js");
const { $, esc } = __req("js/utils/dom.js");
const { rupiah } = __req("js/utils/format.js");
const { load, save } = __req("js/utils/storage.js");

var PHONE_KEY = "nuvella_member_phone";
var myPhone = load(PHONE_KEY, null);
var member = null;
var settings = defaultSettings();
var timer = null;

function validPhone(p) { return /^08[0-9]{8,11}$/.test(p); }

function dateOnly(ts) { return new Date(ts).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
function daysLeft(ts) {
  var d = Math.ceil((ts - Date.now()) / 86400000);
  return d <= 1 ? "kurang dari 1 hari lagi" : d + " hari lagi";
}

/* Penanda target tiap level di bawah batang kemajuan: Silver 15 · Gold 30 · Platinum 60 */
function milestonesHTML(m) {
  var top = settings.tiers[settings.tiers.length - 1].target, p = pointsOf(m);
  return '<div class="mcard__ms" aria-hidden="true">' + settings.tiers.map(function (t) {
    return '<span class="' + (p >= t.target ? "is-on" : "") + '" style="left:' + (t.target / top * 100) + '%">' + esc(t.name) + " " + t.target + "</span>";
  }).join("") + "</div>";
}

function paintCard() {
  var m = member;
  var dead = isExpired(m);
  var tier = tierOf(m, settings), next = nextTier(m, settings), pr = progressOf(m, settings);
  var top = settings.tiers[settings.tiers.length - 1].target;
  var live = m.active && !dead;
  var dateFmt = { day: "numeric", month: "long", year: "numeric" };

  $("#mbrCardBox").innerHTML =
    '<div class="mcard mcard--' + tier.id + (live ? "" : " is-pending") + '">' +
      '<div class="mcard__top"><span class="mcard__brand">Nuvella <small>CAFFE</small></span><span class="mcard__tag">' + (live ? esc(tier.name).toUpperCase() : "MEMBER") + '</span></div>' +
      '<p class="mcard__name">' + esc(m.name) + '</p>' +
      '<p class="mcard__phone">' + esc(m.phone) + '</p>' +
      '<div class="mcard__bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + top + '" aria-valuenow="' + Math.min(pr.points, top) + '" aria-label="Poin ' + pr.points + ' dari ' + top + '"><span style="width:' + Math.min(100, Math.round(pr.points / top * 100)) + '%"></span></div>' +
      milestonesHTML(m) +
      '<p class="mcard__count"><b>' + pr.points + '</b> / ' + pr.target + ' poin' + (pr.done ? '' : ' · level ' + esc(tier.name)) + '</p>' +
      (!m.active ? '<div class="mcard__lock">Menunggu aktivasi</div>' : (dead ? '<div class="mcard__lock">Membership hangus</div>' : "")) +
    '</div>';

  var side = "";
  if (!m.active) {
    var wa = "https://wa.me/" + MENU_WA + "?text=" + encodeURIComponent("Halo Nuvella Caffe, saya " + m.name + " (" + m.phone + ") ingin mengaktifkan kartu member digital. Biaya " + rupiah(MEMBER_PRICE) + ".");
    side += '<h2 class="summary__title">Aktifkan kartumu</h2>' +
      '<p class="mbr-text">Bayar <b>' + rupiah(MEMBER_PRICE) + '</b> ke kasir atau konfirmasi lewat WhatsApp. Setelah admin mengaktifkan, poin mulai dihitung.</p>' +
      '<a class="btn btn--primary btn--block" href="' + wa + '" target="_blank" rel="noopener">Konfirmasi aktivasi via WhatsApp</a>';
  } else if (dead) {
    var wa2 = "https://wa.me/" + MENU_WA + "?text=" + encodeURIComponent("Halo Nuvella Caffe, saya " + m.name + " (" + m.phone + ") ingin mengaktifkan ulang kartu member yang hangus. Biaya " + rupiah(MEMBER_RENEW_PRICE) + ".");
    side += '<h2 class="summary__title">Membership hangus</h2>' +
      '<p class="mbr-text">Kartumu tidak aktif lebih dari ' + MEMBER_EXPIRE_MONTHS + ' bulan, jadi hangus. Aktifkan ulang dengan <b>' + rupiah(MEMBER_RENEW_PRICE) + '</b>. Poin dan level mulai dari awal.</p>' +
      '<a class="btn btn--primary btn--block" href="' + wa2 + '" target="_blank" rel="noopener">Aktifkan ulang via WhatsApp</a>';
  } else {
    side += '<div class="mbr-tier mbr-tier--' + tier.id + '"><b>Level ' + esc(tier.name) + '</b><span>' + (pr.done ? 'Semua level sudah selesai.' : 'Selesaikan <b>' + pr.target + '</b> poin untuk hadiah ' + esc(tier.name) + '.') + '</span></div>';
    if (!pr.done) side += '<p class="mbr-text">Kurang <b>' + pr.left + '</b> poin lagi' + (next ? ', lalu lanjut ke level <b>' + esc(next.name) + '</b>' : '') + '. Tiap pesanan selesai mendapat 1 poin' + (settings.minPurchase ? " (minimal " + rupiah(settings.minPurchase) + ")" : "") + '.</p>';
    else side += '<p class="mbr-text">Selamat, kamu sudah menyelesaikan semua level. 🎉</p>';

    /* kode hadiah yang masih berlaku */
    var vs = activeVouchers(m);
    vs.forEach(function (v) {
      side += '<div class="mbr-redeem"><p class="mbr-redeem__label">Hadiah level ' + esc(v.tierName || "") + ' terbuka! 🎉</p>' +
        '<p class="mbr-redeem__title">' + esc(v.title) + '</p>' +
        (v.desc ? '<p class="mbr-text">' + esc(v.desc) + '</p>' : "") +
        '<p class="mbr-redeem__code" aria-label="Kode hadiah">' + esc(v.code) + '</p>' +
        '<p class="mbr-text">Tunjukkan kode ini ke kasir. <b>Tukar sebelum ' + dateOnly(v.expiresAt) + '</b> (' + daysLeft(v.expiresAt) + '). Lewat ' + MEMBER_VOUCHER_DAYS + ' hari dan belum ditukar, kode hangus dan hadiahnya tidak bisa diambil.</p></div>';
    });

    /* hadiah tiap level (makin tinggi, makin besar) */
    side += '<h2 class="summary__title">Hadiah tiap level</h2><ul class="rw-levels">' + settings.tiers.map(function (t) {
      var done = (m.issued || []).indexOf(t.id) >= 0 || pointsOf(m) >= t.target, now = !done && tier.id === t.id;
      return '<li class="rw-level' + (done ? " is-done" : "") + (now ? " is-now" : "") + '"><div><b>' + esc(t.name) + ' · ' + t.target + ' poin</b><small>' + esc(settings.rewards[t.id].title) + (settings.rewards[t.id].desc ? " · " + esc(settings.rewards[t.id].desc) : "") + '</small></div>' +
        '<span>' + (done ? "Selesai" : (now ? "Sedang dijalani" : "Terkunci")) + '</span></li>';
    }).join("") + '</ul>' +
      '<p class="mbr-text">Hadiah tiap level berganti tiap ' + MEMBER_REWARD_MONTHS + ' bulan (berikutnya ' + dateOnly(settings.nextChange) + ').</p>';
    side += '<p class="mbr-text">Aktif sampai <b>' + expiryDate(m).toLocaleDateString("id-ID", dateFmt) + '</b>. Tiap ada poin baru, masa aktif diperpanjang ' + MEMBER_EXPIRE_MONTHS + ' bulan.</p>';
  }
  var used = (m.vouchers || []).filter(function (v) { return v.status === "used"; }).length;
  if (m.active && used) side += '<p class="mbr-text">Hadiah sudah ditukar <b>' + used + '×</b>.</p>';
  side += '<button type="button" class="btn btn--secondary btn--block" id="mbrRefresh">Cek poin terbaru</button>' +
    '<button type="button" class="mbr-forget" id="mbrForget">Keluar dari kartu ini</button>';
  $("#mbrSide").innerHTML = side;
}

function paint() {
  $("#mbrJoin").hidden = !!member;
  $("#mbrCard").hidden = !member;
  if (!member) return;
  paintCard();
}

async function load_() {
  try { settings = await getSettings(); } catch (e) {}
  if (myPhone) {
    try { member = await getMember(myPhone); }
    catch (e) { /* offline: tetap tampilkan data terakhir */ }
  }
  paint();
}

function renderMember() {
  clearInterval(timer);
  var savedPhone = load(PHONE_KEY, null);
  if (savedPhone && savedPhone !== myPhone) { myPhone = savedPhone; member = null; }
  load_();
  timer = setInterval(function () { if (!document.hidden) load_(); }, 8000);
}

function setErr(id, msg) { var el = $(id); el.textContent = msg || ""; el.hidden = !msg; }

function initMember() {
  onRoute(function (page) { if (page !== "member") clearInterval(timer); });
  window.addEventListener("storage", load_);

  $("#mbrForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    var name = $("#mbrName").value.trim();
    var phone = normPhone($("#mbrPhone").value);
    setErr("#mbrNameErr", name.length < 2 ? "Isi nama minimal 2 huruf." : "");
    setErr("#mbrPhoneErr", validPhone(phone) ? "" : "Nomor HP harus 10–13 angka dan diawali 08, contoh: 081234567890.");
    if (name.length < 2 || !validPhone(phone)) return;
    try {
      var found = await getMember(phone);
      if (found) {
        member = found;
        toast("Nomor ini sudah punya kartu member. Kartumu dibuka.");
      } else {
        member = { phone: phone, name: name, createdAt: Date.now(), active: false, lifetime: 0, stamps: 0, stampedOrders: [], history: [], vouchers: [], issued: [] };
        await saveMember(member);
        toast("Kartu dibuat. Tinggal aktivasi " + rupiah(MEMBER_PRICE) + ".");
      }
      myPhone = phone; save(PHONE_KEY, phone);
      $("#mbrForm").reset();
      paint();
    } catch (err) {
      toast("Gagal membuat kartu. Periksa koneksi lalu coba lagi.");
    }
  });

  $("#mbrLookupForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    var phone = normPhone($("#mbrLookupPhone").value);
    if (!validPhone(phone)) { setErr("#mbrLookupErr", "Masukkan nomor HP yang diawali 08."); return; }
    try {
      var found = await getMember(phone);
      if (!found) { setErr("#mbrLookupErr", "Nomor ini belum terdaftar sebagai member."); return; }
      setErr("#mbrLookupErr", "");
      member = found; myPhone = phone; save(PHONE_KEY, phone);
      $("#mbrLookupForm").reset();
      paint();
    } catch (err) {
      setErr("#mbrLookupErr", "Tidak bisa mengambil data. Periksa koneksi.");
    }
  });

  $("#mbrSide").addEventListener("click", async function (e) {
    if (e.target.closest("#mbrRefresh")) { await load_(); toast("Kartu diperbarui."); }
    if (e.target.closest("#mbrForget")) {
      if (!confirm("Keluar dari kartu ini di perangkat ini? Poinmu tetap aman dan bisa dibuka lagi dengan nomor HP.")) return;
      myPhone = null; member = null; save(PHONE_KEY, null);
      paint();
    }
  });
}

return { renderMember, initMember };
};
