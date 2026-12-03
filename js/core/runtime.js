/* Pemuat modul sederhana: __def mendaftarkan modul, __req memanggilnya. */
var __def = {}, __cache = {};
function __req(p) { if (!__cache[p]) { var ex = {}; __cache[p] = ex; Object.assign(ex, __def[p]()); } return __cache[p]; }
