"use strict";
__def["js/utils/dom.js"] = function () {
/* =========================================================
   Pembantu DOM.
   ========================================================= */

function $(sel) { return document.querySelector(sel); }
function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

return { $, $all, esc };
};
