"use strict";
__def["js/state/db.js"] = function () {
/* =========================================================
   Cek sekali apakah database online (Firebase) bisa dipakai.
   Kalau tidak bisa (offline, diblokir, atau aturan database menolak),
   aplikasi otomatis memakai penyimpanan lokal di perangkat ini,
   jadi panel admin tidak menampilkan error merah.
   ========================================================= */
const { ORDERS_DB_URL } = __req("js/config/constants.js");

var probing = null, last = null;

function probe() {
  var base = ORDERS_DB_URL.replace(/\/+$/, "");
  var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
  var opt = function (o) { if (ctl) o.signal = ctl.signal; return o; };
  /* database dianggap bisa dipakai hanya kalau BISA dibaca dan BISA ditulis (aturan Firebase sering kedaluwarsa) */
  return fetch(base + "/orders.json?shallow=true", opt({}))
    .then(function (r) { if (!r.ok) throw new Error("read"); return fetch(base + "/meta/ping.json", opt({ method: "PUT", headers: { "Content-Type": "application/json" }, body: String(Date.now()) })); })
    .then(function (r) { clearTimeout(timer); last = r.ok; return r.ok; })
    .catch(function () { clearTimeout(timer); last = false; return false; });
}

/* true = pakai database online, false = pakai penyimpanan lokal */
function remoteOn() {
  if (!ORDERS_DB_URL) { last = false; return Promise.resolve(false); }
  if (!probing) probing = probe();
  return probing;
}
function dbMode() { return last; }   /* null = belum dicek */

return { remoteOn, dbMode };
};
