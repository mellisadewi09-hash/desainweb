"use strict";
__def["js/state/orders.js"] = function () {
/* =========================================================
   Penyimpanan daftar pesanan untuk admin.
   - ORDERS_DB_URL kosong  → localStorage (hanya terlihat di browser yang sama)
   - ORDERS_DB_URL terisi  → Firebase Realtime Database lewat REST (terlihat di semua perangkat)
   ========================================================= */
const { ORDERS_DB_URL } = __req("js/config/constants.js");
const { load, save } = __req("js/utils/storage.js");

var KEY = "nuvella_orders";
const { remoteOn } = __req("js/state/db.js");

function url(code) {
  return ORDERS_DB_URL.replace(/\/+$/, "") + "/orders" + (code ? "/" + encodeURIComponent(code) : "") + ".json";
}
function send(method, u, body) {
  return fetch(u, { method: method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
}

async function addOrder(order) {
  if ((await remoteOn())) { await send("PUT", url(order.code), order); return; }
  var all = load(KEY, []).filter(function (o) { return o.code !== order.code; });
  all.push(order);
  save(KEY, all);
}

/* Simpan banyak pesanan sekaligus (satu permintaan) */
async function addOrders(list) {
  var map = {};
  list.forEach(function (o) { map[o.code] = o; });
  if ((await remoteOn())) { await send("PATCH", url(), map); return; }
  var all = load(KEY, []).filter(function (o) { return !map[o.code]; });
  list.forEach(function (o) { all.push(o); });
  save(KEY, all);
}

/* Hapus banyak pesanan sekaligus: codes = daftar kode */
async function removeOrders(codes) {
  if (!codes.length) return;
  if ((await remoteOn())) { var patch = {}; codes.forEach(function (c) { patch[c] = null; }); await send("PATCH", url(), patch); return; }
  var drop = {}; codes.forEach(function (c) { drop[c] = 1; });
  save(KEY, load(KEY, []).filter(function (o) { return !drop[o.code]; }));
}

async function listOrders() {
  var all;
  if ((await remoteOn())) { var data = await send("GET", url()); all = data ? Object.keys(data).filter(function (k) { return data[k] && typeof data[k] === "object"; }).map(function (k) { var o = data[k]; if (!o.code) o.code = k; return o; }) : []; }   /* data rusak tanpa kode: pakai nama kuncinya supaya bisa dihapus dari admin */
  else all = load(KEY, []);
  return all.sort(function (a, b) { return b.createdAt - a.createdAt; });
}

async function getOrder(code) {
  if ((await remoteOn())) return send("GET", url(code));
  return load(KEY, []).filter(function (o) { return o.code === code; })[0] || null;
}

async function patchOrder(code, patch) {
  if ((await remoteOn())) { await send("PATCH", url(code), patch); return; }
  var all = load(KEY, []);
  all.forEach(function (o) { if (o.code === code) Object.assign(o, patch); });
  save(KEY, all);
}

async function removeOrder(code) {
  if ((await remoteOn())) { await send("DELETE", url(code)); return; }
  save(KEY, load(KEY, []).filter(function (o) { return o.code !== code; }));
}

return { remoteOn, addOrder, addOrders, removeOrders, listOrders, getOrder, patchOrder, removeOrder };
};
