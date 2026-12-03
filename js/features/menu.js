"use strict";
__def["js/features/menu.js"] = function () {
/* =========================================================
   Halaman Menu: tab kategori, kartu menu, tombol tambah, dan rekomendasi di beranda.
   ========================================================= */
const { playWav } = __req("js/core/audio.js");
const { navigate } = __req("js/core/router.js");
const { toast } = __req("js/core/toast.js");
const { CATEGORIES, findItem, imgChain, MENU } = __req("js/data/menu.js");
const { updateCartUI } = __req("js/features/cart.js");
const { state } = __req("js/state/store.js");
const { $, esc } = __req("js/utils/dom.js");
const { short } = __req("js/utils/format.js");
const { fxHTML } = __req("js/effects/image-fx.js");
const { ICON_PLUS } = __req("js/utils/icons.js");
const { save } = __req("js/utils/storage.js");

/* ---------- Menu & Foto Produk ---------- */
function itemRow(item, i) {
  var ware = (item.cat === "coffe" || item.cat === "non-coffe") ? "glass" : "plate";
  return '<li class="menu-item menu-item--' + ware + '" style="--i:' + i + '">' +
    '<div class="menu-item__thumb">' +
      '<div class="menu-item__imgwrap"><img class="menu-item__img" src="' + imgChain(item)[0] + '" data-fb="' + imgChain(item).slice(1).join("|") + '" alt="' + esc(item.name) + '" loading="lazy" />' + fxHTML(item.fx || "steam", false) + '</div>' +
    '</div>' +
    '<div class="menu-item__info"><p class="menu-item__name">' + esc(item.name) + '</p><p class="menu-item__desc">' + esc(item.desc) + '</p></div>' +
    '<span class="menu-item__price">' + short(item.price) + '</span>' +
    '<button type="button" class="add-btn" data-add="' + item.id + '" aria-label="Tambah ' + esc(item.name) + ' ke keranjang">' +
    ICON_PLUS + '<span class="spinner" aria-hidden="true"></span></button>' +
    '</li>';
}

function renderTabs() {
  $("#menuTabs").innerHTML = CATEGORIES.map(function (c) {
    return '<button type="button" role="tab" class="tab" data-cat="' + c.id + '" aria-selected="' + (c.id === state.activeCat) + '">' + c.name + '</button>';
  }).join("");
}

/* Jumlah menu yang ditampilkan per kategori (di halaman Menu dan Rekomendasi beranda).
   Ubah angka ini kalau mau menampilkan lebih banyak; sisa menu tetap ada di data/menu.js. */
var PER_CATEGORY = 3;
function visibleItems(cat) {
  return MENU.filter(function (m) { return m.cat === cat; }).slice(0, PER_CATEGORY);
}

function renderMenu() {
  renderTabs();
  $("#menuList").innerHTML = visibleItems(state.activeCat).map(itemRow).join("");
}

/** Halaman Menu: pilih kategori dari URL (#/menu/pastry) lalu tampilkan. */
function showMenuPage(parts) {
  if (parts[1]) {
    var catSlug = parts[1] === "kopi" ? "coffe" : (parts[1] === "non-kopi" ? "non-coffe" : parts[1]);
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === catSlug) state.activeCat = catSlug;
  }
  renderMenu();
}

function initMenu() {
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (!t || t.tagName !== "IMG" || !t.classList.contains("menu-item__img")) return;
    var q = (t.getAttribute("data-fb") || "").split("|").filter(Boolean);
    if (!q.length) return;
    t.setAttribute("data-fb", q.slice(1).join("|"));
    t.src = q[0];
  }, true);

  $("#menuTabs").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-cat]");
    if (!btn) return;
    navigate("/menu/" + btn.getAttribute("data-cat"));
  });

  /* Tambah ke keranjang: loading → notifikasi */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-add]");
    if (!btn || btn.classList.contains("is-loading")) return;
    var item = findItem(btn.getAttribute("data-add"));
    btn.classList.add("is-loading");
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    setTimeout(function () {
      state.cart[item.id] = (state.cart[item.id] || 0) + 1;
      save("nuvella_cart", state.cart);
      btn.classList.remove("is-loading");
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      updateCartUI(true);
      playWav();
    }, 550);
  });

  /* ---------- Beranda: signature ---------- */
  /* Gambar menu rekomendasi: foto asli, bingkai piring yang seragam */
  var favoritesEl = $("#favoritesList");
  if (favoritesEl) {
    favoritesEl.innerHTML = visibleItems("signature").map(itemRow).join("");
  }
}

return { showMenuPage, initMenu };
};
