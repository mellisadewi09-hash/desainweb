"use strict";
__def["js/state/members.js"] = function () {
/* =========================================================
   Penyimpanan kartu member + level + hadiah.
   - ORDERS_DB_URL kosong  → localStorage (hanya browser yang sama)
   - ORDERS_DB_URL terisi  → Firebase Realtime Database lewat REST (semua perangkat)
   Kunci member = nomor HP (format 08xxxxxxxxxx).

   Aturan level (mirip member digital):
   - 1 transaksi selesai = 1 poin.
   - Level Silver: selesaikan 15 poin, hadiah Silver terbuka. Lanjut ke Gold.
   - Level Gold:   selesaikan 30 poin (total), hadiah Gold terbuka. Lanjut ke Platinum.
   - Level Platinum: selesaikan 60 poin (total), hadiah Platinum terbuka.
   - Makin tinggi level, makin besar hadiahnya. Admin bisa mengatur hadiah tiap level.
   - Hadiah tiap level otomatis berganti tiap 2 bulan, dan tidak boleh sama dengan hadiah periode sebelumnya.
   - Kode hadiah hanya berlaku 7 hari sejak terbuka. Lewat itu kode hangus dan hadiahnya tidak bisa ditukar.
   ========================================================= */
const { MEMBER_EXPIRE_MONTHS, MEMBER_REWARD_MONTHS, MEMBER_TIERS, MEMBER_VOUCHER_DAYS, ORDERS_DB_URL } = __req("js/config/constants.js");
const { load, save } = __req("js/utils/storage.js");

const { remoteOn } = __req("js/state/db.js");
var KEY_MEMBERS = "nuvella_members";
var KEY_SETTINGS = "nuvella_member_settings_v2";
var DAY = 86400000;

function url(path) { return ORDERS_DB_URL.replace(/\/+$/, "") + "/" + path + ".json"; }
function send(method, u, body) {
  return fetch(u, { method: method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
}

/* "+62 812-3456-7890" / "6281234567890" → "081234567890" */
function normPhone(v) {
  var d = String(v || "").replace(/[^0-9]/g, "");
  if (d.indexOf("62") === 0) d = "0" + d.slice(2);
  return d;
}

function toArray(v) {
  if (!v) return [];
  return Array.isArray(v) ? v.filter(Boolean) : Object.keys(v).map(function (k) { return v[k]; });
}

function makeRedeemCode() {
  var abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "RW-";
  for (var i = 0; i < 6; i++) out += abc.charAt(Math.floor(Math.random() * abc.length));
  return out;
}

function log(m, type, note, at) {
  m.history.push({ type: type, at: at || Date.now(), note: note || "" });
  if (m.history.length > 60) m.history = m.history.slice(-60);
}

/* Firebase membuang array kosong, jadi selalu lengkapi bentuk datanya. Kode hadiah yang lewat 7 hari dihapus di sini. */
function fix(m) {
  if (!m) return null;
  m.stampedOrders = toArray(m.stampedOrders);
  m.history = toArray(m.history);
  m.vouchers = toArray(m.vouchers);
  m.issued = toArray(m.issued);
  if (typeof m.lifetime !== "number") m.lifetime = (m.cycles || 0) * 15 + (m.stamps || 0);   /* poin total (data lama ikut terbaca) */
  m.stamps = m.lifetime;
  /* data lama: kode penukaran yang masih terbuka dijadikan 1 kode hadiah */
  if (m.redeem && m.redeem.code) {
    var at = m.redeem.at || Date.now();
    m.vouchers.push({ id: "old-" + m.redeem.code, tier: "silver", code: m.redeem.code, title: m.redeem.title || "Hadiah member", desc: m.redeem.desc || "", at: at, expiresAt: at + MEMBER_VOUCHER_DAYS * DAY, status: "active" });
  }
  m.redeem = null;
  var now = Date.now();
  m.vouchers = m.vouchers.filter(function (v) {
    if (v.status === "active" && v.expiresAt && v.expiresAt < now) { log(m, "expire", v.code + " · " + v.title, v.expiresAt); return false; }
    return true;
  });
  return m;
}

async function getMember(phone) {
  if ((await remoteOn())) return fix(await send("GET", url("members/" + encodeURIComponent(phone))));
  return fix(load(KEY_MEMBERS, {})[phone] || null);
}

async function listMembers() {
  var map = (await remoteOn()) ? (await send("GET", url("members"))) || {} : load(KEY_MEMBERS, {});
  return Object.keys(map).map(function (k) { return fix(map[k]); })
    .sort(function (a, b) { return b.createdAt - a.createdAt; });
}

async function saveMember(m) {
  if ((await remoteOn())) { await send("PUT", url("members/" + encodeURIComponent(m.phone)), m); return; }
  var all = load(KEY_MEMBERS, {});
  all[m.phone] = m;
  save(KEY_MEMBERS, all);
}

/* Simpan banyak member sekaligus (satu permintaan) */
async function putMembers(list) {
  var map = {};
  list.forEach(function (m) { map[m.phone] = m; });
  if ((await remoteOn())) { await send("PATCH", url("members"), map); return; }
  var all = load(KEY_MEMBERS, {});
  Object.keys(map).forEach(function (k) { all[k] = map[k]; });
  save(KEY_MEMBERS, all);
}

/* Hapus banyak member sekaligus: phones = daftar nomor HP */
async function removeMembers(phones) {
  if (!phones.length) return;
  if ((await remoteOn())) { var patch = {}; phones.forEach(function (p) { patch[p] = null; }); await send("PATCH", url("members"), patch); return; }
  var all = load(KEY_MEMBERS, {});
  phones.forEach(function (p) { delete all[p]; });
  save(KEY_MEMBERS, all);
}

async function removeMember(phone) {
  if ((await remoteOn())) { await send("DELETE", url("members/" + encodeURIComponent(phone))); return; }
  var all = load(KEY_MEMBERS, {});
  delete all[phone];
  save(KEY_MEMBERS, all);
}

/* ---------- Hadiah per level ---------- */
/* Pilihan hadiah bawaan. Tiap 2 bulan hadiah tiap level otomatis pindah ke pilihan berikutnya (tidak pernah sama dengan periode sebelumnya).
   Makin tinggi level, makin besar hadiahnya. Admin bisa menggantinya sendiri di tab Hadiah & Level. */
var REWARD_POOL = {
  silver: [
    { title: "Potongan Rp5.000", desc: "Potongan harga untuk 1 transaksi." },
    { title: "Es krim cone", desc: "1 es krim cone gratis." },
    { title: "Cookies pilihan", desc: "1 cookies pilihan dari etalase." }
  ],
  gold: [
    { title: "Potongan Rp10.000", desc: "Potongan harga untuk 1 transaksi." },
    { title: "1 Pastry", desc: "Pilih 1 pastry dari etalase." },
    { title: "Minuman non-coffee gratis", desc: "1 minuman non-coffee pilihan." }
  ],
  platinum: [
    { title: "Potongan Rp20.000", desc: "Potongan harga untuk 1 transaksi." },
    { title: "Minuman & dessert spesial", desc: "1 minuman dan 1 dessert pilihan kami." },
    { title: "Cheesecake gratis", desc: "1 slice cheesecake pilihan." }
  ]
};
var TIER_OFFSET = { silver: 0, gold: 1, platinum: 2 };

/* Nomor periode: berganti tiap MEMBER_REWARD_MONTHS bulan (kalender) */
function periodOf(ts) {
  var d = new Date(ts || Date.now());
  return Math.floor((d.getFullYear() * 12 + d.getMonth()) / MEMBER_REWARD_MONTHS);
}
function periodStart(p) {
  var months = p * MEMBER_REWARD_MONTHS;
  return new Date(Math.floor(months / 12), months % 12, 1);
}
function poolReward(tierId, p) {
  var pool = REWARD_POOL[tierId] || REWARD_POOL.silver;
  var i = (((p + (TIER_OFFSET[tierId] || 0)) % pool.length) + pool.length) % pool.length;
  return { title: pool[i].title, desc: pool[i].desc, custom: false };
}
/* Hadiah efektif sebuah level di periode p: buatan admin kalau ada, kalau tidak dari pilihan bawaan */
function rewardFor(custom, tierId, p) {
  var c = custom && custom[p] && custom[p][tierId];
  if (c && c.title) return { title: c.title, desc: c.desc || "", custom: true };
  return poolReward(tierId, p);
}

function defaultSettings() {
  return {
    tiers: MEMBER_TIERS.map(function (t) { return { id: t.id, name: t.name, target: t.target }; }),
    custom: {},
    minPurchase: 0,
    updatedAt: 0
  };
}

function decorate(s) {
  var p = periodOf(), rewards = {}, prev = {};
  s.tiers.forEach(function (t) { rewards[t.id] = rewardFor(s.custom, t.id, p); prev[t.id] = rewardFor(s.custom, t.id, p - 1); });
  s.period = p; s.rewards = rewards; s.prevRewards = prev;
  s.periodStart = periodStart(p).getTime();
  s.nextChange = periodStart(p + 1).getTime();
  return s;
}

async function getSettings() {
  var d = defaultSettings();
  var s = null;
  try { s = (await remoteOn()) ? await send("GET", url("settings_v2")) : load(KEY_SETTINGS, null); }
  catch (e) { s = load(KEY_SETTINGS, null); }   /* database tidak terjangkau: pakai simpanan di perangkat / bawaan */
  if (s) {
    d.minPurchase = Number(s.minPurchase) || 0;
    d.updatedAt = s.updatedAt || 0;
    d.custom = s.custom && typeof s.custom === "object" ? s.custom : {};
    var tiers = toArray(s.tiers);
    d.tiers = d.tiers.map(function (t, i) {
      var o = tiers.filter(function (x) { return x && x.id === t.id; })[0] || {};
      var target = Number(o.target);
      return { id: t.id, name: t.name, target: target > 0 ? Math.floor(target) : t.target };
    });
    /* target harus makin besar */
    for (var i = 1; i < d.tiers.length; i++) if (d.tiers[i].target <= d.tiers[i - 1].target) d.tiers[i].target = d.tiers[i - 1].target + 1;
  }
  return decorate(d);
}

async function saveSettings(s) {
  var out = { tiers: s.tiers.map(function (t) { return { id: t.id, name: t.name, target: t.target }; }), custom: s.custom || {}, minPurchase: s.minPurchase || 0, updatedAt: Date.now() };
  if ((await remoteOn())) { try { await send("PUT", url("settings_v2"), out); return; } catch (e) { /* database menolak: simpan di perangkat ini */ } }
  save(KEY_SETTINGS, out);
}

/* Admin mengatur hadiah satu level untuk periode sekarang. Tidak boleh sama dengan hadiah periode sebelumnya. */
async function saveTierReward(tierId, title, desc) {
  title = String(title || "").trim(); desc = String(desc || "").trim();
  if (!title) return { ok: false, error: "Judul hadiah wajib diisi." };
  var s = await getSettings();
  var before = s.prevRewards[tierId];
  if (before && before.title.trim().toLowerCase() === title.toLowerCase()) {
    return { ok: false, error: "Hadiah ini sama dengan hadiah periode sebelumnya (" + before.title + "). Pilih hadiah yang berbeda." };
  }
  var key = String(s.period);
  s.custom = s.custom || {};
  s.custom[key] = s.custom[key] || {};
  s.custom[key][tierId] = { title: title, desc: desc };
  await saveSettings(s);
  return { ok: true };
}

async function saveTiers(targets, minPurchase) {
  var s = await getSettings();
  s.tiers.forEach(function (t) { if (targets[t.id]) t.target = targets[t.id]; });
  s.minPurchase = minPurchase || 0;
  await saveSettings(s);
}

/* ---------- Level & poin ---------- */
function pointsOf(m) { return (m && m.lifetime) || 0; }

/* Level yang sedang dijalani: Silver sampai selesai 15 poin, lalu Gold sampai 30, lalu Platinum sampai 60 */
function tierIndex(m, settings) {
  var p = pointsOf(m), t = settings.tiers, i;
  for (i = 0; i < t.length; i++) if (p < t[i].target) return i;
  return t.length - 1;
}
function tierOf(m, settings) { return settings.tiers[tierIndex(m, settings)]; }
function nextTier(m, settings) {
  var p = pointsOf(m), t = settings.tiers, i = tierIndex(m, settings);
  if (p >= t[t.length - 1].target) return null;
  return t[i + 1] || null;
}
function isComplete(m, settings) { return pointsOf(m) >= settings.tiers[settings.tiers.length - 1].target; }

/* Kemajuan di level sekarang: dari target level sebelumnya ke target level ini */
function progressOf(m, settings) {
  var t = settings.tiers, i = tierIndex(m, settings), p = pointsOf(m);
  var from = i > 0 ? t[i - 1].target : 0, to = t[i].target;
  var done = isComplete(m, settings);
  var pct = done ? 100 : Math.max(0, Math.min(100, Math.round((p - from) / (to - from) * 100)));
  return { points: p, from: from, target: to, left: Math.max(0, to - p), pct: pct, done: done };
}

/* ---------- Kode hadiah ---------- */
function activeVouchers(m) {
  var now = Date.now();
  return (m.vouchers || []).filter(function (v) { return v.status === "active" && (!v.expiresAt || v.expiresAt >= now); });
}

function issueVoucher(m, settings, tier, at) {
  var r = settings.rewards[tier.id], now = at || Date.now();
  var v = { id: "v" + now + Math.floor(Math.random() * 1000), tier: tier.id, tierName: tier.name, code: makeRedeemCode(), title: r.title, desc: r.desc || "", at: now, expiresAt: now + MEMBER_VOUCHER_DAYS * DAY, status: "active" };
  m.vouchers.push(v);
  m.issued.push(tier.id);
  log(m, "unlock", tier.name + " · " + v.code, now);
  return v;
}

/* Kasir mengonfirmasi penukaran satu kode */
function redeemVoucher(m, id) {
  var now = Date.now();
  var v = (m.vouchers || []).filter(function (x) { return x.id === id && x.status === "active"; })[0];
  if (!v) return false;
  if (v.expiresAt && v.expiresAt < now) return false;
  v.status = "used"; v.usedAt = now;
  log(m, "redeem", v.code + " · " + v.title);
  return true;
}

/* ---------- Aturan poin (dipakai halaman admin) ---------- */
/* Tambah 1 poin. Hasil: "ok" | "inactive" | "expired" (hangus) | "full" (semua level sudah selesai) */
function giveStamp(m, settings, note) {
  if (!m.active) return "inactive";
  if (isExpired(m)) return "expired";
  if (isComplete(m, settings)) return "full";
  m.lifetime = pointsOf(m) + 1;
  m.stamps = m.lifetime;
  m.lastActiveAt = Date.now();
  log(m, "stamp", note);
  settings.tiers.forEach(function (t) {
    if (m.lifetime >= t.target && m.issued.indexOf(t.id) < 0) issueVoucher(m, settings, t);
  });
  return "ok";
}

/* Kurangi 1 poin (koreksi salah input). Hadiah yang sudah terbuka tidak ditarik kembali. */
function takeStamp(m) {
  if (pointsOf(m) <= 0) return false;
  m.lifetime = pointsOf(m) - 1;
  m.stamps = m.lifetime;
  log(m, "unstamp", "");
  return true;
}

/* ---------- Hangus ---------- */
/* Terakhir aktif: aktivasi, poin terakhir, atau pesanan terakhir */
function lastActive(m) { return m.lastActiveAt || m.activatedAt || m.createdAt || 0; }

/* Hangus = sudah aktif tetapi 5 bulan tanpa aktivitas */
function expiryDate(m) { var d = new Date(lastActive(m)); d.setMonth(d.getMonth() + MEMBER_EXPIRE_MONTHS); return d; }
function isExpired(m) { return !!(m && m.active && Date.now() > expiryDate(m).getTime()); }

/* Member aktif dan belum hangus */
function isLive(m) { return !!(m && m.active && !isExpired(m)); }

/* Aktifkan / aktifkan ulang kartu. Hangus: poin, level, dan kode hadiah kembali ke awal. */
function activate(m, renew) {
  var now = Date.now();
  if (renew) { m.lifetime = 0; m.stamps = 0; m.issued = []; m.vouchers = []; m.stampedOrders = m.stampedOrders || []; }
  m.active = true; m.activatedAt = now; m.lastActiveAt = now;
  log(m, renew ? "renew" : "activate", "");
}

return { normPhone, getMember, listMembers, saveMember, putMembers, removeMember, removeMembers, defaultSettings, getSettings, saveSettings, saveTierReward, saveTiers, makeRedeemCode, log, fix,
  giveStamp, takeStamp, redeemVoucher, activeVouchers, issueVoucher, lastActive, expiryDate, isExpired, isLive, tierOf, nextTier, progressOf, pointsOf, isComplete, activate, periodOf, periodStart, REWARD_POOL };
};
