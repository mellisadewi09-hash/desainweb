# Nuvella Caffe

Buka `index.html` langsung di browser, atau pakai Live Server di VS Code.

## Struktur
```
index.html            struktur halaman (semua halaman ada di sini)
css/                  gaya, dipecah per bagian (urutan nomor = urutan cascade)
  01-dasar.css        warna, font, reset, komponen dasar
  15-admin.css        tampilan panel admin
  16-member.css       kartu member
  20-spin-member.css  ukuran kartu member, Lucky Spin, Redeem, foto profil Akun
  18-foto-kedai.css   foto kedai per lantai (Tentang Kami)
  19-akun.css         halaman Akun
js/
  config/constants.js   nomor WA, email admin, ORDERS_DB_URL (Firebase), harga member
  state/                data: akun, pesanan, member, keranjang, kue
  features/             fitur: account.js (Akun), admin.js, cart, checkout, member, menu, cake-studio/...
  effects/              animasi & efek visual
  data/                 data menu, FAQ, jam buka, opsi kue, foto-menu.js (besar)
  core/runtime.js       pemuat modul (jangan diubah)
  boot.js               titik mulai
assets/foto/            foto kedai (tampak depan, kasir, area santai) untuk halaman Tentang Kami
```

## Yang sering diedit
- Email/nomor admin, alamat Firebase: `js/config/constants.js`
- Teks halaman & foto kedai: `index.html`
- Halaman Akun: `js/features/account.js` dan `js/state/accounts.js`
- Panel admin: `js/features/admin.js`

## Catatan
- Urutan `<link>` dan `<script>` di `index.html` jangan diubah. Kalau menambah file JS baru,
  taruh sebelum `js/main.js`.
- Tambah file CSS baru di paling bawah supaya bisa menimpa aturan sebelumnya.

## Cara membuka
Ekstrak zip, buka FOLDER HASIL EKSTRAK di VS Code (index.html harus langsung terlihat di daftar file),
klik kanan `index.html` > Open with Live Server. Langsung tampil Beranda.

## Lucky Spin & Redeem Rewards
- Data hadiah, peluang (weight per seribu, Grand Prize = 5 = 0,5%), merchandise: `js/data/spin-prizes.js`
- Undian weighted random + simpan hadiah + klaim + tukar: `js/state/spin.js`
- Tampilan roda/popup/My Rewards: `js/features/spin.js`; halaman Redeem: `js/features/redeem.js`
- Kesempatan putar (maks. 4 per member): 1 saat beli membership + 1 saat naik ke Gold + 2 saat naik ke level tertinggi (Platinum). Tidak bertambah dari stempel biasa maupun bunga.
- Peluang: Try Again 40%, Grand Prize 2% (persen disembunyikan dari pelanggan) (ubah angka `weight` di spin-prizes.js, total harus 1000).

## Poin & Bunga member
- 1 transaksi (pesanan berstatus Selesai) = 1 poin/stempel, berapa pun nominalnya. 15 transaksi = 15 poin.
- Pesanan minimal Rp50.000 langsung dapat bunga 0,1% ke tabungan bunga (tidak mengubah poin, level, atau spin).
- Selesai 15 poin: dapat bunga 2% dari total belanja pesanan minimal Rp50.000 selama siklus itu.
- Pesanan di bawah Rp50.000 tidak menambah bunga. Angkanya bisa diubah di tab Hadiah & Diskon (admin) atau `MEMBER_BUNGA` di `js/config/constants.js`.

## Agar admin tersambung ke HP/laptop lain (WAJIB untuk persetujuan member dari perangkat lain)
Isi `ORDERS_DB_URL` di `js/config/constants.js` dengan alamat Firebase Realtime Database.
Selama kosong, semua data hanya tersimpan di browser yang sama.

## Keamanan (MDN HTTP Observatory)
- `index.html` sudah berisi meta CSP (tanpa skrip inline) dan meta referrer.
- `_headers` berisi header lengkap (HSTS, CSP termasuk frame-ancestors, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP/CORP). File ini dibaca otomatis oleh Cloudflare Pages dan Netlify.
- GitHub Pages TIDAK bisa mengatur header HTTP, jadi skor Observatory di sana terbatas. Untuk skor tinggi, pasang Cloudflare di depan domain atau pindah host ke Cloudflare Pages/Netlify.
- `.well-known/security.txt` berisi kontak keamanan.
- File satu halaman (out/index.html) memakai skrip inline sehingga tidak memakai CSP meta; unggah versi terstruktur (zip) ke hosting.

## Peta folder (mau ubah apa, buka file mana)
- `index.html` : kerangka (header, footer, daftar file)
- `halaman/` : isi tiap halaman sendiri-sendiri: `beranda.js`, `tentang.js`, `menu.js`, `cake-studio.js`, `keranjang.js`, `reservasi.js`, `member.js`, `akun.js`, `admin.js`, `faq.js`. Edit teks HTML-nya di antara tanda ` ` ` itu
- `css/` : tampilan, dipisah per bagian. Perubahan terbaru ada di `22-revisi.css`
- `js/features/` : fitur per halaman (menu, keranjang, checkout, admin, member, akun, cake studio)
- `js/core/` : router, audio (suara), toast
- `js/state/` : data dan penyimpanan (akun, pesanan, Firebase)
- `js/data/` : isi menu, FAQ, foto menu
- `js/config/constants.js` : harga, alamat database Firebase, pengaturan
- `assets/` : gambar dan font

## Firebase Rules (wajib agar pesanan HP lain masuk & tombol status bisa disimpan)
Di Firebase Console > Realtime Database > Rules, tempel lalu Publish:

{
  "rules": {
    ".read": true,
    ".write": true
  }
}

Ini membuka akses penuh (cukup untuk uji coba). Untuk keamanan penuh nanti pakai Firebase Authentication untuk admin.
Kalau muncul "Firebase menolak perubahan (HTTP 401/403)" di admin, berarti Rules belum seperti ini.
