"use strict";
__def["js/effects/reveal.js"] = function () {
/* =========================================================
   Judul per kata dan kartu yang muncul saat di-scroll.
   ========================================================= */
const { $all } = __req("js/utils/dom.js");
const { REDUCE } = __req("js/utils/env.js");

function splitWords() {
  $all(".display, .page-title").forEach(function (h) {
    var k = 0;
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var s = document.createElement("span");
        s.className = "w"; s.style.setProperty("--k", k++); s.textContent = part;
        frag.appendChild(s);
      });
      h.replaceChild(frag, n);
    });
  });
}

function initReveal() {
  if (REDUCE || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  $all(".steps li, .pillar-card, .stat-box").forEach(function (el, i) {
    el.classList.add("reveal");
    el.style.setProperty("--rd", (i % 4) * 90 + "ms");
    io.observe(el);
  });
}

/* Beranda: kotak dan teks muncul berurutan (naik + fade) saat masuk layar. Jalan di semua browser. */
function initHomeReveal() {
  if (REDUCE || !("IntersectionObserver" in window)) return;
  var sel = ".why .eyebrow, .why .section-title, .why__card, .steps .eyebrow, .steps .section-title, .steps__list li, " +
    ".promo-card, .home-member__card, .home-member__list li, .class-card, .cta-band";
  var els = $all('.page[data-page="beranda"] ' + sel.split(", ").join(', .page[data-page="beranda"] '));
  if (!els.length || typeof els[0].animate !== "function") return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var el = en.target, sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.classList.add("hr-go");
      var a = el.animate(
        [{ opacity: 0, transform: "translateY(64px) scale(.96)" }, { opacity: 1, transform: "none" }],
        { duration: 800, delay: Math.min(sibs, 4) * 110, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
      );
      a.onfinish = function () { el.classList.remove("hr-go"); };
    });
  }, { threshold: 0.12 });
  els.forEach(function (el) { io.observe(el); });
}

return { splitWords, initReveal, initHomeReveal };
};
