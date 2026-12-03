"use strict";
/* Penjaga: kalau ada error JavaScript, tampilkan pesannya di layar supaya mudah difoto/dilaporkan. */
  (function () {
    var errs = [];
    window.addEventListener("error", function (e) { errs.push((e.message || "error") + (e.filename ? " @" + String(e.filename).split("/").pop() + ":" + e.lineno : "")); });
    window.addEventListener("unhandledrejection", function (e) { errs.push("promise: " + (e.reason && e.reason.message || e.reason)); });
    window.addEventListener("load", function () {
      setTimeout(function () {
        if (window.__nuvellaReady && !errs.length) return;
        var d = document.createElement("div");
        d.style.cssText = "position:fixed;left:8px;right:8px;bottom:70px;z-index:99999;background:#3d2a1f;color:#fff;padding:10px 12px;border-radius:12px;font:12px/1.4 sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.4)";
        d.innerHTML = "<b>Ada bagian yang gagal dimuat.</b><br>" + (errs.slice(0, 3).join("<br>") || "Script utama belum jalan.") + '<br><button style="margin-top:6px;padding:6px 10px">Muat ulang</button> <button style="margin-top:6px;padding:6px 10px">Tutup</button>';
        var rb = d.querySelector('button'); if (rb) rb.addEventListener('click', function () { location.reload(); });
        document.body.appendChild(d);
      }, 2500);
    });
  })();
