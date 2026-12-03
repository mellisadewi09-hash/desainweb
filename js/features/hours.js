"use strict";
__def["js/features/hours.js"] = function () {
/* =========================================================
   Tabel jam operasional dan label "Buka sekarang".
   ========================================================= */
const { HOURS } = __req("js/data/hours.js");
const { $ } = __req("js/utils/dom.js");
const { pad } = __req("js/utils/format.js");

/* ---------- Jam operasional ---------- */
function renderHours() {
  var today = new Date().getDay();
  var order7 = [1, 2, 3, 4, 5, 6, 0];
  $("#hoursTable tbody").innerHTML = order7.map(function (i) {
    var h = HOURS[i];
    return '<tr class="' + (i === today ? "is-today" : "") + '"><td>' + h.day + '</td><td>' + pad(h.open) + ".00–" + pad(h.close % 24) + '.00</td></tr>';
  }).join("");

  var now = new Date();
  var h = HOURS[today];
  var mins = now.getHours() * 60 + now.getMinutes();
  var open = mins >= h.open * 60 && mins < h.close * 60;
  var el = $("#openNow");
  if (open) {
    el.textContent = "Buka sekarang · sampai " + pad(h.close % 24) + ".00";
    el.hidden = false;
    el.classList.remove("is-closed");
  } else {
    /* di luar jam operasional: tulis Tutup + kapan buka lagi (sesuai js/data/hours.js) */
    var nextTxt;
    if (mins < h.open * 60) nextTxt = "buka lagi hari ini pukul " + pad(h.open) + ".00";
    else { var nx = HOURS[(today + 1) % 7]; nextTxt = "buka lagi besok pukul " + pad(nx.open) + ".00"; }
    el.textContent = "Tutup sekarang · " + nextTxt;
    el.hidden = false;
    el.classList.add("is-closed");
  }
}

return { renderHours };
};
