"use strict";
__def["js/state/accounts.js"] = function () {
/* =========================================================
   Akun pelanggan & admin (satu pintu login: email + kata sandi) dan pesanan Custom Kue.
   - ORDERS_DB_URL kosong  → localStorage (hanya terlihat di browser yang sama)
   - ORDERS_DB_URL terisi  → Firebase Realtime Database lewat REST (terlihat di semua perangkat)
   Kata sandi TIDAK disimpan polos, hanya hash SHA-256 dari "email:kata sandi".
   Akun admin = ADMIN_EMAIL di constants.js (tidak bisa didaftarkan lewat form daftar).
   ========================================================= */
const { ADMIN_EMAIL, ADMIN_PASS_HASHES, ADMIN_PIN_HASH, ORDERS_DB_URL } = __req("js/config/constants.js");
const { load, save } = __req("js/utils/storage.js");

const { remoteOn } = __req("js/state/db.js");
var KEY_USERS = "nuvella_users";
var KEY_SESSION = "nuvella_session";
var KEY_ADMIN = "nuvella_admin_session";
var KEY_CAKES = "nuvella_cakeorders";
var listeners = [];

function base(path) { return ORDERS_DB_URL.replace(/\/+$/, "") + "/" + path + ".json"; }
function send(method, u, body) {
  return fetch(u, { method: method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
}
function ukey(email) { return String(email).trim().toLowerCase().replace(/[.#$\[\]\/]/g, ","); }

/* SHA-256 cadangan untuk halaman yang dibuka tanpa https (crypto.subtle tidak tersedia) */
function sha256js(ascii) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  var maxWord = Math.pow(2, 32), result = "", i, j;
  var words = [], bitLen = ascii.length * 8;
  var hash = [], k = [], pc = 0, comp = {};
  for (var c = 2; pc < 64; c++) {
    if (!comp[c]) {
      for (i = 0; i < 313; i += c) comp[i] = c;
      hash[pc] = (Math.pow(c, 0.5) * maxWord) | 0;
      k[pc++] = (Math.pow(c, 1 / 3) * maxWord) | 0;
    }
  }
  ascii += "\x80";
  while (ascii.length % 64 - 56) ascii += "\x00";
  for (i = 0; i < ascii.length; i++) {
    j = ascii.charCodeAt(i);
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words.length] = (bitLen / maxWord) | 0;
  words[words.length] = bitLen;
  for (j = 0; j < words.length;) {
    var w = words.slice(j, j += 16), old = hash;
    hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
      var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(t1 + t2) | 0].concat(hash);
      hash[4] = (hash[4] + t1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
  }
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? "0" : "") + b.toString(16); }
  return result;
}

async function hashPass(email, pass) {
  return hashText(String(email).trim().toLowerCase() + ":" + pass);
}
async function hashText(s) {
  if (window.crypto && crypto.subtle) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }
  return sha256js(unescape(encodeURIComponent(s)));
}

/* ---------- Pengguna ---------- */
async function getUser(email) {
  var k = ukey(email);
  if ((await remoteOn())) return await send("GET", base("users/" + encodeURIComponent(k)));
  return load(KEY_USERS, {})[k] || null;
}
async function putUser(u) {
  var k = ukey(u.email);
  if ((await remoteOn())) { await send("PUT", base("users/" + encodeURIComponent(k)), u); return; }
  var all = load(KEY_USERS, {});
  all[k] = u;
  save(KEY_USERS, all);
}

async function listUsers() {
  var map = (await remoteOn()) ? (await send("GET", base("users"))) || {} : load(KEY_USERS, {});
  return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
}
async function updateUser(email, patch) {
  var u = await getUser(email);
  if (!u) return null;
  Object.keys(patch).forEach(function (k) { u[k] = patch[k]; });
  await putUser(u);
  return u;
}

/* ---------- Sesi ---------- */
var adminMem = null;   /* cadangan di memori kalau sessionStorage diblokir */
function readAdmin() { try { var v = window.sessionStorage.getItem(KEY_ADMIN); return v ? JSON.parse(v) : adminMem; } catch (e) { return adminMem; } }
function getSession() {
  var a = readAdmin();
  if (a && a.role === "admin") return a;
  return load(KEY_SESSION, null);
}
function isAdmin() { var s = getSession(); return !!(s && s.role === "admin"); }
function accountEmail() { var s = getSession(); return s && s.role !== "admin" ? s.email : ""; }
function notify() { listeners.forEach(function (fn) { try { fn(getSession()); } catch (e) {} }); }
function onSession(fn) { listeners.push(fn); }
function setSession(s) {
  if (s.role === "admin") { adminMem = s; try { sessionStorage.setItem(KEY_ADMIN, JSON.stringify(s)); } catch (e) {} }
  else save(KEY_SESSION, s);
  notify();
}
function logout() {
  adminMem = null;
  try { sessionStorage.removeItem(KEY_ADMIN); } catch (e) {}
  save(KEY_SESSION, null);
  notify();
}

async function register(d) {
  var email = String(d.email).trim().toLowerCase();
  if (email === ADMIN_EMAIL.toLowerCase()) return { ok: false, error: "Email ini dipakai akun admin." };
  if (await getUser(email)) return { ok: false, error: "Email ini sudah terdaftar. Silakan masuk." };
  var u = { email: email, name: String(d.name).trim(), phone: d.phone, hash: await hashPass(email, d.password), createdAt: Date.now() };
  await putUser(u);
  var s = { email: u.email, name: u.name, phone: u.phone, role: "user" };
  setSession(s);
  return { ok: true, session: s };
}

/* ---------- Verifikasi PIN admin (langkah 2) ---------- */
var pendingAdmin = null, pinFails = 0, pinLockUntil = 0;
async function verifyAdminPin(pin) {
  if (!pendingAdmin || Date.now() - pendingAdmin.at > 5 * 60000) { pendingAdmin = null; return { ok: false, expired: true, error: "Waktu verifikasi habis. Masuk lagi dengan email dan kata sandi." }; }
  if (Date.now() < pinLockUntil) return { ok: false, error: "Terlalu banyak salah. Tunggu 30 detik lalu coba lagi." };
  var h = await hashText("nuvella-pin:" + String(pin));
  if (h !== ADMIN_PIN_HASH) {
    pinFails++;
    if (pinFails >= 5) { pinFails = 0; pinLockUntil = Date.now() + 30000; return { ok: false, error: "PIN salah 5 kali. Tunggu 30 detik lalu coba lagi." }; }
    return { ok: false, error: "PIN salah. Coba lagi." };
  }
  var a = { email: pendingAdmin.email, name: "Admin", phone: "", role: "admin" };
  pendingAdmin = null; pinFails = 0;
  setSession(a);
  return { ok: true, session: a };
}
function cancelAdminPin() { pendingAdmin = null; }

async function login(emailRaw, pass) {
  var email = String(emailRaw).trim().toLowerCase();
  var h = await hashPass(email, pass);
  if (email === ADMIN_EMAIL.toLowerCase()) {
    if (ADMIN_PASS_HASHES.indexOf(h) < 0) return { ok: false, error: "Email atau kata sandi salah." };
    /* langkah 2: admin harus memasukkan PIN angka dulu sebelum sesi admin dibuka */
    pendingAdmin = { email: email, at: Date.now() };
    return { ok: true, needPin: true };
  }
  var u = await getUser(email);
  if (!u || u.hash !== h) return { ok: false, error: "Email atau kata sandi salah." };
  var s = { email: u.email, name: u.name, phone: u.phone, role: "user" };
  setSession(s);
  return { ok: true, session: s };
}

/* ---------- Pesanan Custom Kue (dari Cake Studio) ---------- */
function cakeUrl(id) { return base("cakeorders" + (id ? "/" + encodeURIComponent(id) : "")); }
async function addCakeOrder(o) {
  if ((await remoteOn())) { await send("PUT", cakeUrl(o.id), o); return; }
  var all = load(KEY_CAKES, []).filter(function (x) { return x.id !== o.id; });
  all.push(o);
  save(KEY_CAKES, all);
}
async function listCakeOrders() {
  var all;
  if ((await remoteOn())) { var d = await send("GET", cakeUrl()); all = d ? Object.keys(d).map(function (k) { return d[k]; }) : []; }
  else all = load(KEY_CAKES, []);
  return all.sort(function (a, b) { return b.createdAt - a.createdAt; });
}
async function patchCakeOrder(id, patch) {
  if ((await remoteOn())) { await send("PATCH", cakeUrl(id), patch); return; }
  var all = load(KEY_CAKES, []);
  all.forEach(function (o) { if (o.id === id) Object.assign(o, patch); });
  save(KEY_CAKES, all);
}
async function removeCakeOrder(id) {
  if ((await remoteOn())) { await send("DELETE", cakeUrl(id)); return; }
  save(KEY_CAKES, load(KEY_CAKES, []).filter(function (o) { return o.id !== id; }));
}

return { getUser, listUsers, updateUser, getSession, isAdmin, accountEmail, onSession, login, verifyAdminPin, cancelAdminPin, register, logout, addCakeOrder, listCakeOrders, patchCakeOrder, removeCakeOrder, sha256js };
};
