"use strict";
__def["js/state/cart.js"] = function () {
/* =========================================================
   Hitungan isi keranjang (tanpa DOM).
   ========================================================= */
const { findItem } = __req("js/data/menu.js");
const { state } = __req("js/state/store.js");

function cartLines() {
  return Object.keys(state.cart).map(function (id) { return { item: findItem(id), qty: state.cart[id] }; }).filter(function (l) { return l.item && l.qty > 0; });
}
function cartTotal() { return cartLines().reduce(function (s, l) { return s + l.item.price * l.qty; }, 0); }
function cartCount() { return cartLines().reduce(function (s, l) { return s + l.qty; }, 0); }

return { cartLines, cartTotal, cartCount };
};
