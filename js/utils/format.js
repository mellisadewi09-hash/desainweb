"use strict";
__def["js/utils/format.js"] = function () {
/* =========================================================
   Format angka, waktu, dan angka acak.
   ========================================================= */

function rupiah(n) { return "Rp" + n.toLocaleString("id-ID"); }
function short(n) { return n / 1000 + "k"; }
function pad(n) { return (n < 10 ? "0" : "") + n; }
function clock(d) { return pad(d.getHours()) + "." + pad(d.getMinutes()); }

function rnd(a, b) { return a + Math.random() * (b - a); }

return { rupiah, short, pad, clock, rnd };
};
