"use strict";
__def["js/state/finance.js"] = function () {
/* =========================================================
   Catatan keuangan (hanya admin): pengeluaran manual + biaya member.
   (Data contoh dibuat oleh js/state/demo.js.)
   Pemasukan dari pesanan dihitung otomatis dari data pesanan.
   - ORDERS_DB_URL kosong  → localStorage
   - ORDERS_DB_URL terisi  → Firebase Realtime Database (path "finance")
   ========================================================= */
const { ORDERS_DB_URL } = __req("js/config/constants.js");
const { load, save } = __req("js/utils/storage.js");

var KEY = "nuvella_finance";
const { remoteOn } = __req("js/state/db.js");

function url(id) { return ORDERS_DB_URL.replace(/\/+$/, "") + "/finance" + (id ? "/" + encodeURIComponent(id) : "") + ".json"; }
function send(method, u, body) {
  return fetch(u, { method: method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
}


/* entri: { id, type: "in" | "out", cat, amount, note, at } */
async function listFinance() {
  var all;
  if ((await remoteOn())) { var d = await send("GET", url()); all = d ? Object.keys(d).map(function (k) { return d[k]; }) : []; }
  else all = load(KEY, []);
  return all.sort(function (a, b) { return b.at - a.at; });
}

async function addFinance(e) {
  e.id = e.id || "f" + Date.now() + Math.floor(Math.random() * 1000);
  e.at = e.at || Date.now();
  if ((await remoteOn())) { await send("PUT", url(e.id), e); return e; }
  var all = load(KEY, []); all.push(e); save(KEY, all);
  return e;
}

/* Simpan banyak catatan sekaligus (satu permintaan) */
async function addFinanceMany(list) {
  var map = {};
  list.forEach(function (e) { map[e.id] = e; });
  if ((await remoteOn())) { await send("PATCH", url(), map); return; }
  var all = load(KEY, []).filter(function (e) { return !map[e.id]; });
  list.forEach(function (e) { all.push(e); });
  save(KEY, all);
}

/* Hapus banyak catatan sekaligus: ids = daftar id */
async function removeFinanceMany(ids) {
  if (!ids.length) return;
  if ((await remoteOn())) { var patch = {}; ids.forEach(function (id) { patch[id] = null; }); await send("PATCH", url(), patch); return; }
  var drop = {}; ids.forEach(function (id) { drop[id] = 1; });
  save(KEY, load(KEY, []).filter(function (e) { return !drop[e.id]; }));
}

async function removeFinance(id) {
  if ((await remoteOn())) { await send("DELETE", url(id)); return; }
  save(KEY, load(KEY, []).filter(function (e) { return e.id !== id; }));
}

return { listFinance, addFinance, addFinanceMany, removeFinanceMany, removeFinance };
};
