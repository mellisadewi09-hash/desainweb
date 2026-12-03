"use strict";
__def["js/core/events.js"] = function () {
/* =========================================================
   Pesan antar-modul sederhana (menghindari modul saling mengimpor).
   ========================================================= */

var handlers = {};
function on(name, fn) { (handlers[name] = handlers[name] || []).push(fn); }
function emit(name, data) { (handlers[name] || []).forEach(function (fn) { fn(data); }); }

return { on, emit };
};
