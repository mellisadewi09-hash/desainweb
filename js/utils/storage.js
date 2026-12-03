"use strict";
__def["js/utils/storage.js"] = function () {
/* =========================================================
   Simpan/baca data di localStorage.
   ========================================================= */

/* Kalau penyimpanan browser diblokir (mis. file dibuka dari pratinjau/sandbox), pakai memori sementara. */
var mem = {};
function load(key, fallback) {
  try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch (e) { return Object.prototype.hasOwnProperty.call(mem, key) && mem[key] !== null ? JSON.parse(mem[key]) : fallback; }
}
function save(key, value) {
  try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); }
  catch (e) { mem[key] = value === null ? null : JSON.stringify(value); }
}

return { load, save };
};
