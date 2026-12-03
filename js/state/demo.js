"use strict";
__def["js/state/demo.js"] = function () {
/* =========================================================
   Data contoh (pelanggan palsu) supaya konsep keuangan admin terlihat seimbang.
   Tiap bulan Januari sampai November 2026:
     Pemasukan = Rp1.000.000 = pesanan pelanggan Rp980.000 (jumlahnya persis) + 1 aktivasi member Rp20.000.
     Pengeluaran = daftar belanja bahan, gaji, operasional, dan kembalian (lihat OUT_PLAN).
   Semua data contoh bertanda demo:true dan bisa dihapus lewat tombol "Hapus data contoh" di tab Keuangan.
   Data dibuat sekali saja (penanda disimpan di database / browser), id-nya tetap sehingga tidak dobel.
   ========================================================= */
const { remoteOn } = __req("js/state/db.js");
const { MEMBER_PRICE, MEMBER_VOUCHER_DAYS, ORDERS_DB_URL } = __req("js/config/constants.js");
const { MENU } = __req("js/data/menu.js");
const { addFinanceMany, listFinance, removeFinanceMany } = __req("js/state/finance.js");
const { listMembers, putMembers, removeMembers, getSettings } = __req("js/state/members.js");
const { addOrders, listOrders, removeOrders } = __req("js/state/orders.js");
const { load, save } = __req("js/utils/storage.js");

var YEAR = 2026;
var LAST_MONTH = 10;            /* sampai November */
var INCOME = 1000000;           /* pemasukan per bulan */
var PER_MONTH = [3, 2, 4, 3, 2, 3, 4, 2, 3, 3, 4];   /* jumlah member baru tiap bulan */
var FLAG_KEY = "nuvella_demo_flag";
var FLAG_VER = "v3";
var DAY = 86400000;

/* [jenis, keterangan, jumlah] per bulan. Total pengeluaran tiap bulan dihitung dari sini. */
var OUT_PLAN = [
  [["Belanja bahan", "Biji kopi, susu, dan bahan dessert", 340000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 95000], ["Kembalian", "Uang kembalian kasir", 30000]],
  [["Belanja bahan", "Biji kopi, susu, dan bahan dessert", 310000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 90000], ["Kembalian", "Uang kembalian kasir", 30000]],
  [["Belanja bahan", "Bahan cheesecake dan pastry", 360000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 100000], ["Kembalian", "Uang kembalian kasir", 30000]],
  [["Belanja bahan", "Biji kopi, susu, dan bahan dessert", 330000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 95000], ["Lainnya", "Kemasan dan cup", 40000]],
  [["Belanja bahan", "Bahan mille crepe dan pastry", 370000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 105000], ["Kembalian", "Uang kembalian kasir", 30000]],
  [["Belanja bahan", "Biji kopi, susu, dan bahan dessert", 320000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 95000], ["Kembalian", "Uang kembalian kasir", 30000]],
  [["Belanja bahan", "Bahan cheesecake dan pastry", 350000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 100000], ["Lainnya", "Kemasan dan cup", 40000]],
  [["Belanja bahan", "Biji kopi, susu, dan bahan dessert", 335000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 95000], ["Kembalian", "Uang kembalian kasir", 30000]],
  [["Belanja bahan", "Bahan mille crepe dan pastry", 365000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 100000], ["Kembalian", "Uang kembalian kasir", 30000]],
  [["Belanja bahan", "Biji kopi, susu, dan bahan dessert", 325000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 95000], ["Lainnya", "Kemasan dan cup", 40000]],
  [["Belanja bahan", "Bahan cheesecake dan pastry", 355000], ["Gaji", "Gaji barista", 250000], ["Operasional", "Listrik dan internet", 100000], ["Kembalian", "Uang kembalian kasir", 30000]]
];

/* Pelanggan palsu: 11 yang punya kartu member (masing-masing daftar di bulan berbeda) dan 12 non-member */
var MEMBER_NAMES = ["Rina Kartika", "Dimas Prasetyo", "Salsa Maharani", "Bagas Wicaksono", "Nadia Putri", "Fajar Ramadhan", "Citra Lestari", "Yoga Pratama", "Aulia Rahma", "Rizky Hidayat", "Dewi Anggraini", "Farhan Alvaro", "Intan Permata", "Galih Nugroho", "Melati Kusuma", "Teguh Santoso", "Vina Oktaviani", "Ilham Syahputra", "Bella Anastasia", "Ratna Sari", "Doni Kurniawan", "Laras Wening", "Kevin Aditya", "Anisa Fitri", "Rangga Saputra", "Mega Safitri", "Bayu Setiawan", "Yuni Astuti", "Hafiz Maulana", "Zahra Amelia", "Gilang Permadi", "Novi Rahayu", "Arga Dwi", "Tari Handayani", "Fikri Anwar", "Dinda Maharani", "Satria Putra", "Kirana Dewi", "Wahyu Hidayat", "Elsa Margareta", "Ardi Nugraha", "Sekar Ayu", "Bima Prakoso", "Lutfi Rahman", "Mira Septiani"];
var OTHER_NAMES = ["Budi Santoso", "Maya Sari", "Eko Saputra", "Lina Marlina", "Andi Firmansyah", "Tika Wulandari", "Hendra Gunawan", "Putri Ayu", "Reza Mahendra", "Sinta Dewi", "Arif Setiawan", "Wulan Pertiwi"];
var REVIEWS = ["Enak banget, pesanan cepat.", "Kopinya mantap, dessertnya lembut.", "Tempatnya nyaman, pasti balik lagi.", "Cheesecake favorit saya.", "Pelayanan ramah.", "Porsinya pas, harga bersahabat.", "", "", ""];

/* Pengacak tetap (hasilnya sama setiap kali, jadi aman dibuat ulang) */
function rng(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
function pad(n) { return String(n).padStart(2, "0"); }

/* Harga menu yang dipakai + tabel "jumlah ini bisa dibentuk dari harga menu" */
var ITEMS = MENU.filter(function (x) { return x.price > 0; });
var MAXSUM = 400000;
var REACH = (function () {
  var r = [true], i;
  for (i = 1; i <= MAXSUM; i++) { r[i] = false; for (var k = 0; k < ITEMS.length; k++) { if (i >= ITEMS[k].price && r[i - ITEMS[k].price]) { r[i] = true; break; } } }
  return r;
})();

/* Susun daftar menu yang jumlahnya PERSIS = total */
function compose(total, r) {
  var lines = {}, left = total, count = 0, guard = 0;
  while (left > 0 && guard++ < 50) {
    var ok = ITEMS.filter(function (x) { return x.price <= left && REACH[left - x.price]; });
    if (!ok.length) return null;
    var it = count >= 3 ? ok.reduce(function (a, b) { return b.price > a.price ? b : a; }) : pick(r, ok);
    lines[it.id] = lines[it.id] || { name: it.name, qty: 0, price: it.price };
    lines[it.id].qty++; left -= it.price; count++;
  }
  if (left !== 0) return null;
  return Object.keys(lines).map(function (k) { return lines[k]; });
}

/* Bagi target bulan menjadi beberapa pesanan; jumlah semua pesanan = target persis */
function splitTotal(target, n, r) {
  var w = [], sum = 0, i;
  for (i = 0; i < n; i++) { w[i] = 0.6 + r(); sum += w[i]; }
  var t = w.map(function (x) { return Math.max(15000, Math.round(target * x / sum / 1000) * 1000); });
  var diff = target - t.reduce(function (a, b) { return a + b; }, 0);
  /* sisakan selisih ke dua pesanan terakhir sampai semuanya bisa dibentuk dari harga menu */
  var a = n - 2, b = n - 1;
  t[b] += diff;
  for (var d = 0; d < 200; d++) {
    var done = false;
    for (var s = -1; s <= 1; s += 2) {
      var ta = t[a] + s * d * 1000, tb = t[b] - s * d * 1000;
      if (ta >= 15000 && tb >= 15000 && REACH[ta] && REACH[tb]) { t[a] = ta; t[b] = tb; done = true; break; }
    }
    if (done) break;
  }
  for (i = 0; i < n - 2; i++) { while (!REACH[t[i]]) { t[i] += 1000; t[a] -= 1000; } }
  return t;
}

function build() {
  var orders = [], finance = [], members = [], byPhone = {}, memberSeq = 0;
  var phoneOf = function (base, i) { return "08" + base + String(1000000 + i * 7919).slice(-7); };
  var pool = [];   /* pelanggan non-member */
  OTHER_NAMES.forEach(function (n, i) { pool.push({ name: n, phone: phoneOf("57", i + 3) }); });

  for (var m = 0; m <= LAST_MONTH; m++) {
    var r = rng(YEAR * 100 + m);
    var mm = pad(m + 1);
    /* member baru bulan ini: tiap member daftar lalu diaktifkan (bayar Rp20.000 = pemasukan Member) */
    var kNew = PER_MONTH[m];
    for (var j = 0; j < kNew; j++) {
      var day = 2 + j * 6 + Math.floor(r() * 3);
      var joinTs = new Date(YEAR, m, day + 1, 10 + j, 20 + j * 7).getTime();
      var mem = { phone: phoneOf("81", memberSeq + 11), name: MEMBER_NAMES[memberSeq % MEMBER_NAMES.length], createdAt: new Date(YEAR, m, day, 19, 5).getTime(), active: true, activatedAt: joinTs, lastActiveAt: joinTs,
        lifetime: 0, stamps: 0, cycles: 0, stampedOrders: [], history: [{ type: "activate", at: joinTs, note: "" }], vouchers: [], issued: [], demo: true };
      memberSeq++;
      members.push(mem); byPhone[mem.phone] = mem;
      finance.push({ id: "demo-in-" + YEAR + "-" + mm + "-m" + (j + 1), type: "in", cat: "Member", amount: MEMBER_PRICE, note: "Aktivasi " + mem.name, at: joinTs, demo: true });
    }

    /* pesanan bulan ini */
    var n = 12 + Math.floor(r() * 5);
    var totals = splitTotal(INCOME - kNew * MEMBER_PRICE, n, r), days = [];
    for (var i = 0; i < n; i++) days.push(1 + Math.floor(r() * 27));
    days.sort(function (a, b) { return a - b; });
    for (i = 0; i < n; i++) {
      var ts = new Date(YEAR, m, days[i], 10 + Math.floor(r() * 11), Math.floor(r() * 60)).getTime();
      var joined = members.filter(function (x) { return x.activatedAt <= ts; });
      var useMember = joined.length && r() < 0.6;
      var who = useMember ? pick(r, joined) : pick(r, pool);
      var lines = compose(totals[i], r);
      var code = "DM-" + String(YEAR).slice(2) + mm + "-" + pad(i + 1);
      var rated = r() < 0.7;
      var o = { code: code, name: who.name, phone: who.phone, lines: lines, subtotal: totals[i], discount: 0, discountPct: 0, tier: "", total: totals[i], note: "", delivery: null, ship: 0,
        account: "", createdAt: ts, status: 3, done: true, doneAt: ts + (15 + Math.floor(r() * 20)) * 60000, stamped: useMember, demo: true };
      if (rated) { o.rating = r() < 0.75 ? 5 : 4; o.review = pick(r, REVIEWS); }
      orders.push(o);
      if (useMember) {
        var mb = byPhone[who.phone];
        mb.lifetime++; mb.stamps = mb.lifetime; mb.stampedOrders.push(code); mb.lastActiveAt = o.doneAt;
        mb.history.push({ type: "stamp", at: o.doneAt, note: "Pesanan " + code });
      }
    }

    /* pengeluaran bulan ini */
    OUT_PLAN[m].forEach(function (row, k) {
      finance.push({ id: "demo-out-" + YEAR + "-" + mm + "-" + (k + 1), type: "out", cat: row[0], amount: row[2], note: row[1], at: new Date(YEAR, m, 5 + k * 7, 13).getTime(), demo: true });
    });
  }
  return { orders: orders, members: members, finance: finance };
}

/* Hadiah member yang sudah dilewati ikut dibuat (sudah ditukar), sesuai jumlah poin tiap member */
function addVouchers(members, settings) {
  members.forEach(function (mb) {
    mb.history = mb.history.slice(-60);
    settings.tiers.forEach(function (t) {
      if (mb.lifetime >= t.target) {
        var at = mb.lastActiveAt - 3 * DAY;
        mb.issued.push(t.id);
        mb.vouchers.push({ id: "demo-" + mb.phone + "-" + t.id, tier: t.id, tierName: t.name, code: "RW-" + t.id.slice(0, 2).toUpperCase() + mb.phone.slice(-4), title: settings.rewards[t.id].title, desc: settings.rewards[t.id].desc || "", at: at, expiresAt: at + MEMBER_VOUCHER_DAYS * DAY, status: "used", usedAt: at + DAY });
        mb.history.push({ type: "unlock", at: at, note: t.name });
        mb.history.push({ type: "redeem", at: at + DAY, note: settings.rewards[t.id].title });
      }
    });
  });
}

/* ---------- Penanda "data contoh sudah dibuat / sudah dihapus" ---------- */
function base(path) { return ORDERS_DB_URL.replace(/\/+$/, "") + "/" + path + ".json"; }
function send(method, u, body) {
  return fetch(u, { method: method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
}
async function getFlag() { return (await remoteOn()) ? await send("GET", base("meta/demo")) : load(FLAG_KEY, null); }
async function setFlag(v) { if (await remoteOn()) await send("PUT", base("meta/demo"), v); else save(FLAG_KEY, v); }

/* Buat data contoh sekali saja. Hasil: true kalau baru dibuat. */
async function ensureDemo() {
  var flag = await getFlag();
  if (flag === FLAG_VER || flag === "removed") return false;
  if (flag) await wipeDemoData();   /* versi contoh lama → buat ulang yang lebih ramai */
  /* bersihkan catatan keuangan contoh versi lama (id "seed-...") */
  var old = (await listFinance()).filter(function (e) { return String(e.id).indexOf("seed-") === 0; }).map(function (e) { return e.id; });
  await removeFinanceMany(old);
  var d = build();
  var settings = await getSettings();
  addVouchers(d.members, settings);
  /* member contoh tidak menimpa member asli yang nomornya kebetulan sama */
  var existing = {};
  (await listMembers()).forEach(function (m) { existing[m.phone] = 1; });
  d.members = d.members.filter(function (m) { return !existing[m.phone]; });
  await addOrders(d.orders);
  await putMembers(d.members);
  await addFinanceMany(d.finance);
  await setFlag(FLAG_VER);
  return true;
}

async function wipeDemoData() {
  await removeOrders((await listOrders()).filter(function (o) { return o.demo; }).map(function (o) { return o.code; }));
  await removeMembers((await listMembers()).filter(function (m) { return m.demo; }).map(function (m) { return m.phone; }));
  var fin = (await listFinance()).filter(function (e) { return e.demo; }).map(function (e) { return e.id; });
  await removeFinanceMany(fin);
}

/* Hapus semua data contoh (pesanan, member, keuangan) dan jangan dibuat lagi */
async function removeDemo() {
  await wipeDemoData();
  await setFlag("removed");
}

return { ensureDemo, removeDemo, build, INCOME };
};
