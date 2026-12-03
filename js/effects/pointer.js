"use strict";
__def["js/effects/pointer.js"] = function () {
/* =========================================================
   Efek yang mengikuti kursor/sentuhan: putar kedai 3D, tilt kartu, parallax.
   ========================================================= */
const { $ } = __req("js/utils/dom.js");
const { REDUCE } = __req("js/utils/env.js");

/* Kedai 3D: putar mengikuti kursor / sentuhan */
function initShopPointer() {
  var scene = $("#shop3d");
  if (!scene) return;
  var look = scene.querySelector(".cafe__look");
  var raf = 0, nx = 0, ny = 0;
  function apply() {
    raf = 0;
    /* diatur langsung di satu elemen (bukan variabel CSS yang diwarisi ratusan elemen) */
    if (look) look.style.transform = "rotateX(" + (ny * -3).toFixed(2) + "deg) rotateY(" + (nx * 6).toFixed(2) + "deg)";
  }
  function set(x, y) { nx = x; ny = y; if (!raf) raf = requestAnimationFrame(apply); }
  scene.addEventListener("pointermove", function (e) {
    if (REDUCE) return;
    var r = scene.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
  });
  scene.addEventListener("pointerleave", function () { set(0, 0); });
}

var TILT_SEL = ".menu-item, .pillar-card, .stat-box, .steps li";
var tiltEl = null;
function resetTilt(el) {
  if (!el) return;
  ["--rx", "--ry", "--mx", "--my"].forEach(function (p) { el.style.removeProperty(p); });
}

function initTilt() {
  document.addEventListener("pointermove", function (e) {
    if (REDUCE || e.pointerType === "touch") return;
    var el = e.target.closest ? e.target.closest(TILT_SEL) : null;
    if (tiltEl && tiltEl !== el) resetTilt(tiltEl);
    tiltEl = el;
    if (!el) return;
    var r = el.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", ((px - 0.5) * 14).toFixed(2) + "deg");
    el.style.setProperty("--rx", ((0.5 - py) * 14).toFixed(2) + "deg");
    el.style.setProperty("--mx", (px * 100).toFixed(0) + "%");
    el.style.setProperty("--my", (py * 100).toFixed(0) + "%");
  });
  document.addEventListener("mouseleave", function () { resetTilt(tiltEl); tiltEl = null; });
}

function initHeroParallax() {
  var hero = $(".hero"), tilt = $(".hero__tilt");
  if (!hero || !tilt) return;
  hero.addEventListener("pointermove", function (e) {
    if (REDUCE || e.pointerType === "touch") return;
    var r = hero.getBoundingClientRect();
    tilt.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    tilt.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  });
  hero.addEventListener("pointerleave", function () {
    tilt.style.setProperty("--px", 0); tilt.style.setProperty("--py", 0);
  });
}

return { initShopPointer, initTilt, initHeroParallax };
};
