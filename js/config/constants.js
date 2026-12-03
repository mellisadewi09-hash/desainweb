"use strict";
__def["js/config/constants.js"] = function () {
/* =========================================================
   Konstanta global: nomor WhatsApp dan lokasi aset.
   ========================================================= */

const WA_NUMBER = "6285792304941";      // admin utama: pesanan & reservasi
const MENU_WA = "6285792304941";        // WhatsApp menu (keranjang/status) & footer
const CK_WA = "6285792304941";          // admin Cake Studio
/* Akun admin (halaman #/admin). Password TIDAK disimpan di sini, hanya hash SHA-256 dari "email:password". */
const ADMIN_EMAIL = "nuvellacaffe@gmail.com";
const ADMIN_PASS_HASH = "dc54f41e04556d4614110c4880ce0a2b8903c48cbafd7776e659b8c8d1e38225";
/* Hash yang diterima untuk akun admin: "nuvella3" (bawaan) dan "nuvella 3" (dengan spasi). */
const ADMIN_PASS_HASHES = [ADMIN_PASS_HASH];
/* Verifikasi langkah 2 admin: PIN angka yang ditekan di keypad (1 sampai 10). Disimpan sebagai hash SHA-256 dari "nuvella-pin:" + PIN.
   PIN bawaan: 12345. Untuk menggantinya, hitung SHA-256 dari "nuvella-pin:PINBARU" lalu tempel di bawah. */
const ADMIN_PIN_HASH = "2e8d94ea04ccd78607c768a6a7387b77061f53af6bdbcf5868d53bf991ca975d";
/* Alamat Firebase Realtime Database supaya admin bisa melihat pesanan dari HP/perangkat pelanggan lain.
   Contoh: "https://nama-proyek-default-rtdb.asia-southeast1.firebasedatabase.app"
   Kosong = pesanan hanya tersimpan di browser yang sama (mode lokal). */
const ORDERS_DB_URL = "https://nuvellacaffe-default-rtdb.asia-southeast1.firebasedatabase.app";
const FOTO_DIR = "assets/foto/";        // foto menu buatan sendiri: assets/foto/<id-menu>.jpg
const SFX_FILE = "assets/audio/sound.wav";  // suara "tambah ke keranjang"

/* Kartu member digital */
const MEMBER_PRICE = 20000;              // biaya aktivasi kartu member
const MEMBER_RENEW_PRICE = 5000;         // biaya aktifkan ulang jika membership hangus
const MEMBER_EXPIRE_MONTHS = 5;          // tidak ada aktivitas selama ini = membership hangus
const MEMBER_VOUCHER_DAYS = 7;           // kode hadiah hanya berlaku sekian hari sejak terbuka, lewat itu otomatis hangus
const MEMBER_REWARD_MONTHS = 2;          // hadiah tiap level otomatis berganti tiap 2 bulan (admin juga bisa mengatur sendiri)
/* Level member (mirip member digital): "target" = total poin yang harus diselesaikan di level itu.
   1 transaksi selesai = 1 poin. Selesai 15 poin = hadiah Silver, 30 poin = hadiah Gold, 60 poin = hadiah Platinum.
   Hadiah tiap level diatur admin di tab Hadiah & Level. */
const MEMBER_TIERS = [
  { id: "silver", name: "Silver", target: 15 },
  { id: "gold", name: "Gold", target: 30 },
  { id: "platinum", name: "Platinum", target: 60 }
];

return { WA_NUMBER, MENU_WA, CK_WA, ADMIN_EMAIL, ADMIN_PASS_HASH, ADMIN_PASS_HASHES, ADMIN_PIN_HASH, ORDERS_DB_URL, FOTO_DIR, SFX_FILE, MEMBER_PRICE, MEMBER_RENEW_PRICE, MEMBER_EXPIRE_MONTHS, MEMBER_VOUCHER_DAYS, MEMBER_REWARD_MONTHS, MEMBER_TIERS };
};
