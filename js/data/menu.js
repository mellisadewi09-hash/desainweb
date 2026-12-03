"use strict";
__def["js/data/menu.js"] = function () {
/* =========================================================
   Data menu, kategori, dan urutan foto cadangan.
   ========================================================= */
const { FOTO_DIR } = __req("js/config/constants.js");

const CATEGORIES = [
  { id: "signature", name: "Signature" },
  { id: "cheesecake", name: "Cheesecake" },
  { id: "mille-crepe", name: "Mille Crepe" },
  { id: "pastry", name: "Pastry" },
  { id: "coffe", name: "Coffe" },
  { id: "non-coffe", name: "Non Coffe" }
];

/* fx = jenis animasi pada gambar: pistachio | choco | steam | bubble | sparkle */
const MENU = [
  { id: "ice-cream-brownies", cat: "signature", fx: "steam", name: "Ice Cream Brownies", desc: "Brownies hangat dengan satu scoop vanilla", price: 20000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Brownie_with_Vanilla_Ice_cream.jpg?width=400" },
  { id: "pour-tiramisu", cat: "signature", fx: "choco", name: "Pour Tiramisu", desc: "Tiramisu dengan espresso yang dituang di meja", price: 35000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Dessert_Tiramisu.jpg?width=400" },
  { id: "choco-pistachio", cat: "signature", fx: "pistachio", name: "Choco Pistachio", desc: "Cokelat pekat dan krim pistachio", price: 35000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Pistachio_Cake.jpg?width=400" },

  { id: "matcha-cheesecake", cat: "cheesecake", fx: "sparkle", name: "Matcha Cheesecake", desc: "Matcha Uji, lembut dan tidak terlalu manis", price: 25000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Lyon_7e_-_Rue_de_Bonald_-_Restaurant_Kuro_Goma,_cheese_cake_au_matcha.jpg?width=400" },
  { id: "red-velvet-cheesecake", cat: "cheesecake", fx: "sparkle", name: "Red Velvet Cheesecake", desc: "Red velvet berlapis cream cheese", price: 25000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Red_Velvet_Cheesecake_Brownie.jpg?width=400" },
  { id: "choco-cheesecake", cat: "cheesecake", fx: "choco", name: "Choco Cheesecake", desc: "Dark chocolate di atas cheesecake klasik", price: 25000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Chocolate_Cheesecake.jpg?width=400" },

  { id: "strawberry-cheese", cat: "mille-crepe", fx: "sparkle", name: "Strawberry Cheese", desc: "Lapisan crepe, krim keju, dan stroberi", price: 16000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Mille_crepe_cake.jpg?width=400" },
  { id: "banana-caramel", cat: "mille-crepe", fx: "sparkle", name: "Banana Caramel", desc: "Pisang dan saus karamel asin", price: 16000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Mille_crepe.jpg?width=400" },
  { id: "blueberry-cream", cat: "mille-crepe", fx: "sparkle", name: "Blueberry Cream", desc: "Krim segar dan selai blueberry", price: 16000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Blueberry_cheesecake.jpg?width=400" },

  { id: "butter-croissant", cat: "pastry", fx: "steam", name: "Butter Croissant", desc: "Mentega Prancis, renyah berlapis", price: 21000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Croissant_bread.jpg?width=400" },
  { id: "pain-au-chocolat", cat: "pastry", fx: "choco", name: "Pain au Chocolat", desc: "Croissant dengan dua batang cokelat", price: 16000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Pain_au_Chocolat.jpg?width=400" },
  { id: "pistachio-cromboloni", cat: "pastry", fx: "pistachio", name: "Pistachio Cromboloni", desc: "Croissant bundar isi krim pistachio", price: 18000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Sheldan%27s_Bakery_pistachio_cannolo.jpg?width=400" },
  { id: "garlic-cheese-sourdough", cat: "pastry", fx: "steam", name: "Garlic Cheese Sourdough", desc: "Sourdough panggang, bawang putih, keju", price: 16000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Garlic_bread.jpg?width=400" },

  { id: "americano", cat: "coffe", fx: "steam", name: "Americano", desc: "Espresso dan air, panas atau dingin", price: 18000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Iced_americano.jpg?width=400" },
  { id: "salted-caramel-latte", cat: "coffe", fx: "steam", name: "Salted Caramel Latte", desc: "Latte dengan karamel asin", price: 18000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Caramel_Latte.jpg?width=400" },
  { id: "cappuccino", cat: "coffe", fx: "steam", name: "Cappuccino", desc: "Espresso dengan foam susu tebal", price: 18000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Latte_art_cappuccino.jpg?width=400" },

  { id: "matcha-latte", cat: "non-coffe", fx: "steam", name: "Matcha Latte", desc: "Matcha dan susu segar", price: 19000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Matcha_Latte.jpg?width=400" },
  { id: "strawberry-matcha", cat: "non-coffe", fx: "bubble", name: "Strawberry Matcha", desc: "Matcha di atas susu stroberi", price: 19000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Strawberry_milk_shake_(cropped).jpg?width=400" },
  { id: "orange-squash", cat: "non-coffe", fx: "bubble", name: "Orange Squash", desc: "Jeruk peras dan soda", price: 15000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Orange_juice_1_edit1.jpg?width=400" }
];


/* Menu tambahan agar setiap kategori berisi 6 menu.
   Foto: taruh file di folder foto/ dengan nama sesuai id (contoh foto/creme-brulee.jpg).
   Kalau belum ada, otomatis dipakai foto cadangan dari kategori yang sama. */
MENU.push(
  { id: "waffle-ice-cream", cat: "signature", fx: "steam", name: "Waffle Ice Cream", desc: "Waffle hangat, es krim vanila, saus cokelat", price: 28000, img: "" },
  { id: "creme-brulee", cat: "signature", fx: "sparkle", name: "Creme Brulee", desc: "Custard vanila dengan karamel renyah", price: 30000, img: "" },
  { id: "panna-cotta", cat: "signature", fx: "sparkle", name: "Panna Cotta Berry", desc: "Panna cotta lembut dengan saus berry", price: 28000, img: "" },

  { id: "new-york-cheesecake", cat: "cheesecake", fx: "sparkle", name: "New York Cheesecake", desc: "Klasik, padat, dan creamy", price: 25000, img: "" },
  { id: "strawberry-cheesecake", cat: "cheesecake", fx: "sparkle", name: "Strawberry Cheesecake", desc: "Cheesecake dengan saus stroberi segar", price: 25000, img: "" },
  { id: "blueberry-cheesecake", cat: "cheesecake", fx: "sparkle", name: "Blueberry Cheesecake", desc: "Cheesecake dengan saus blueberry", price: 25000,
    img: "https://commons.wikimedia.org/wiki/Special:FilePath/Blueberry_cheesecake.jpg?width=400" },

  { id: "choco-hazelnut-crepe", cat: "mille-crepe", fx: "sparkle", name: "Choco Hazelnut", desc: "Crepe tipis, krim cokelat, dan hazelnut", price: 16000, img: "" },
  { id: "matcha-crepe", cat: "mille-crepe", fx: "sparkle", name: "Matcha Cream", desc: "Crepe matcha dan krim lembut", price: 16000, img: "" },
  { id: "tiramisu-crepe", cat: "mille-crepe", fx: "sparkle", name: "Tiramisu Crepe", desc: "Krim mascarpone dan taburan kakao", price: 16000, img: "" },

  { id: "almond-croissant", cat: "pastry", fx: "steam", name: "Almond Croissant", desc: "Croissant isi krim almond, taburan almond", price: 22000, img: "" },
  { id: "cinnamon-roll", cat: "pastry", fx: "steam", name: "Cinnamon Roll", desc: "Roti gulung kayu manis dengan glaze lembut", price: 18000, img: "" },

  { id: "espresso", cat: "coffe", fx: "steam", name: "Espresso", desc: "Shot tunggal, pekat dan harum", price: 15000, img: "" },
  { id: "cafe-latte", cat: "coffe", fx: "steam", name: "Caffe Latte", desc: "Espresso dengan susu steam yang lembut", price: 18000, img: "" },

  { id: "choco-ice", cat: "non-coffe", fx: "bubble", name: "Chocolate Ice", desc: "Cokelat susu dingin yang creamy", price: 19000, img: "" },
  { id: "lemon-tea", cat: "non-coffe", fx: "bubble", name: "Lemon Tea", desc: "Teh segar dengan perasan lemon", price: 15000, img: "" }
);

/* Foto menu: coba foto sendiri di folder foto/, lalu foto bawaan, lalu foto cadangan kategori */
var IMG_POOL = {};
MENU.forEach(function (m) { if (m.img) (IMG_POOL[m.cat] = IMG_POOL[m.cat] || []).push(m.img); });
function imgChain(item) {
  var list = [(window.__FOTO && window.__FOTO[item.id]) || (FOTO_DIR + item.id + ".jpg")];
  if (item.img) list.push(item.img);
  var pool = IMG_POOL[item.cat] || [], n = pool.length, start = MENU.indexOf(item) % (n || 1);
  for (var k = 0; k < n; k++) { var u = pool[(start + k) % n]; if (list.indexOf(u) < 0) list.push(u); }
  return list;
}

function findItem(id) { for (var i = 0; i < MENU.length; i++) if (MENU[i].id === id) return MENU[i]; return null; }

return { CATEGORIES, MENU, imgChain, findItem };
};
