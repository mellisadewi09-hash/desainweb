"use strict";
__def["js/main.js"] = function () {
/* =========================================================
   Titik masuk: menghubungkan semua modul dan menyalakan aplikasi.
   ========================================================= */
const { initRouter, registerPage, route } = __req("js/core/router.js");
const { buildBackground, mountAmbient } = __req("js/effects/background.js");
const { buildCafe, restartCafe } = __req("js/effects/cafe-3d.js");
const { mountHeroFx } = __req("js/effects/image-fx.js");
const { initHeroParallax, initShopPointer, initTilt } = __req("js/effects/pointer.js");
const { initReveal, initHomeReveal, splitWords } = __req("js/effects/reveal.js");
const { initKelasAnim } = __req("js/effects/kelas-anim.js");
const { initAdmin, renderAdmin } = __req("js/features/admin.js");
const { initAkun, renderAkun } = __req("js/features/account.js");
const { initCart, renderCartPage, updateCartUI } = __req("js/features/cart.js");
const { initCheckout } = __req("js/features/checkout.js");
const { initFaq } = __req("js/features/faq.js");
const { initMoreNav } = __req("js/features/more-nav.js");
const { renderHours } = __req("js/features/hours.js");
const { initHomeMascot } = __req("js/features/mascot.js");
const { initMember, renderMember } = __req("js/features/member.js");
const { initMenu, showMenuPage } = __req("js/features/menu.js");
const { initOrderStatus } = __req("js/features/order-status.js");
const { initReservation, renderReservation } = __req("js/features/reservation.js");
const { initCakeOrder } = __req("js/features/cake-studio/order.js");
const { initCakeStudio, renderCake } = __req("js/features/cake-studio/studio.js");

/* Halaman → apa yang dijalankan saat halaman dibuka */
registerPage("menu", { render: showMenuPage });
registerPage("cake-studio", { render: function () { renderCake(); } });
registerPage("member", { render: renderMember });
registerPage("keranjang", { render: renderCartPage });
registerPage("reservasi", { render: renderReservation });
registerPage("akun", { render: renderAkun });
registerPage("admin", { render: renderAdmin });
registerPage("tentang", { onEnter: restartCafe });

/* Satu fitur yang gagal tidak boleh mematikan fitur lain (nav, jam buka, animasi, dll). */
function step(fn, name) { try { fn(); } catch (e) { try { console.error("Gagal memuat: " + name, e); } catch (e2) {} } }

/* Pasang event listener per fitur */
step(function () { initRouter(); }, "initRouter");
step(function () { initMenu(); }, "initMenu");
step(function () { initCart(); }, "initCart");
step(function () { initCheckout(); }, "initCheckout");
step(function () { initOrderStatus(); }, "initOrderStatus");
step(function () { initReservation(); }, "initReservation");
step(function () { initAdmin(); }, "initAdmin");
step(function () { initAkun(); }, "initAkun");
step(function () { initMember(); }, "initMember");
step(function () { initFaq(); }, "initFaq");
step(function () { initMoreNav(); }, "initMoreNav");
step(function () { initShopPointer(); }, "initShopPointer");
step(function () { initTilt(); }, "initTilt");
step(function () { initHeroParallax(); }, "initHeroParallax");

/* Bangun tampilan awal */
step(function () { mountHeroFx(); }, "mountHeroFx");
step(function () { buildBackground(); }, "buildBackground");
step(function () { mountAmbient(); }, "mountAmbient");
step(function () { buildCafe(); }, "buildCafe");
step(function () { splitWords(); }, "splitWords");
step(function () { initReveal();
  try { initHomeReveal(); } catch (eh) {} }, "initReveal");
step(function () { renderHours(); }, "renderHours");
step(function () { renderReservation(); }, "renderReservation");
step(function () { updateCartUI(false); }, "updateCartUI");
step(function () { initCakeStudio(); }, "initCakeStudio");
step(function () { initCakeOrder(); }, "initCakeOrder");
step(function () { initHomeMascot(); }, "initHomeMascot");
step(function () { initKelasAnim(); }, "initKelasAnim");

step(function () { route(); }, "route");
window.__nuvellaReady = true;

return {  };
};
