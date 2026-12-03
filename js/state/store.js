"use strict";
__def["js/state/store.js"] = function () {
/* =========================================================
   State aplikasi bersama (satu objek, supaya bisa diubah dari modul mana pun).
   ========================================================= */
const { load } = __req("js/utils/storage.js");

const state = {
  cart: load("nuvella_cart", {}),
  order: load("nuvella_order", null),
  activeCat: "signature",
  statusTimer: null,
  leaveTimer: null,
  lastPage: null,
  introActive: false
};

return { state };
};
