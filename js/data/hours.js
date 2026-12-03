"use strict";
__def["js/data/hours.js"] = function () {
/* =========================================================
   Jam operasional (indeks 0 = Minggu).
   ========================================================= */

/* Jam operasional — indeks 0 = Minggu */
const HOURS = [
  { day: "Minggu", open: 10, close: 24 },   /* close 24 = tutup tengah malam (00.00) */
  { day: "Senin", open: 10, close: 22 },
  { day: "Selasa", open: 10, close: 22 },
  { day: "Rabu", open: 10, close: 22 },
  { day: "Kamis", open: 10, close: 22 },
  { day: "Jumat", open: 10, close: 22 },
  { day: "Sabtu", open: 10, close: 22 }
];

return { HOURS };
};
