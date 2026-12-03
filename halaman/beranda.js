/* Halaman beranda: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="beranda" aria-labelledby="h-beranda">
      <div class="banner">
        <div class="banner__slides" aria-hidden="true"><img class="banner__slide" fetchpriority="high" decoding="sync" src="assets/foto/menu/ice-cream-brownies.jpg" alt="Ice Cream Brownies" /><img class="banner__slide" src="assets/foto/menu/pour-tiramisu.jpg" alt="Pour Tiramisu" /><img class="banner__slide" src="assets/foto/menu/red-velvet-cheesecake.jpg" alt="Red Velvet Cheesecake" /><img class="banner__slide" src="assets/foto/menu/strawberry-cheese.jpg" alt="Mille Crepe Strawberry Cheese" /><img class="banner__slide" src="assets/foto/menu/pistachio-cromboloni.jpg" alt="Pistachio Cromboloni" /><img class="banner__slide" src="assets/foto/menu/salted-caramel-latte.jpg" alt="Salted Caramel Latte" /></div>
        <div class="banner__veil"></div>
        <span data-fx="steam" data-big></span>
        <div class="container banner__inner">
          <p class="hero__open" id="openNow" hidden></p>
          <h1 id="h-beranda" class="display">Pesan dulu,<br />ambil tanpa antre.</h1>
          <p class="lead">Pilih menu, kirim pesananmu, dan pesananmu sudah siap saat kamu tiba di Nuvella Caffe. Dibuat untuk pagi yang terburu-buru dan sore yang padat.</p>
          <div class="hero__actions">
            <a href="#/menu" class="btn btn--primary btn--lg">Pesan Sekarang</a>
            <a href="#/reservasi" class="btn btn--secondary btn--lg">Reservasi Meja</a>
          </div>
          <div class="banner__chips"><span>● Siap dalam 15 menit</span><span>★ Biji lokal Wilis &amp; Ijen</span></div>
        </div>
        <svg class="banner__wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 C240 100 480 0 720 40 C960 80 1200 10 1440 50 L1440 90 L0 90 Z" fill="#fbf4ec"/></svg>
      </div>

      <div class="nuvella-home">
        <div class="nuvella-home__inner">
          <div class="mascot-wrap" id="mascotWrap">
            <button type="button" class="mascot mascot--home is-happy" id="mascot" aria-label="Sentuh maskot Nuvella Caffe">
              <svg class="mascot__svg" viewBox="0 0 290 250" aria-hidden="true">
            <ellipse class="m-shadow" cx="136" cy="228" rx="80" ry="11" fill="#e6d5c0" opacity="0.8"/>
            <g class="m-body">
              <g class="m-steam" fill="none" stroke="#d9ccbc" stroke-width="7" stroke-linecap="round">
                <path class="m-steam1" d="M118 72 C104 58 134 48 120 30 C113 20 123 12 123 12"/>
                <path class="m-steam2" d="M148 74 C136 62 160 52 148 36"/>
              </g>
              <!-- gagang -->
              <path d="M214 114 C264 106 268 180 212 186" fill="none" stroke="#e6cfb5" stroke-width="21" stroke-linecap="round"/>
              <path d="M214 114 C264 106 268 180 212 186" fill="none" stroke="#fbf1e4" stroke-width="14" stroke-linecap="round"/>
              <!-- badan cangkir -->
              <path d="M52 102 C46 174 76 222 136 222 C196 222 226 174 220 102 Z" fill="#fbf1e4" stroke="#e6cfb5" stroke-width="3" stroke-linejoin="round"/>
              <path d="M62 172 C74 206 100 218 136 218 C172 218 198 206 210 172 C190 198 166 204 136 204 C106 204 82 198 62 172 Z" fill="#f2dfc7" opacity="0.7"/>
              <!-- bibir & kopi -->
              <ellipse cx="136" cy="102" rx="86" ry="25" fill="#fbf1e4" stroke="#e6cfb5" stroke-width="3"/>
              <ellipse cx="136" cy="104" rx="76" ry="18" fill="#6a3a22"/>
              <ellipse cx="136" cy="107" rx="66" ry="12" fill="#3f200f"/>
              <path d="M92 100 Q110 94 128 96" fill="none" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
              <!-- wajah -->
              <g class="m-eyes">
                <g class="m-eye"><circle cx="108" cy="152" r="8" fill="#3a1c0e"/><circle cx="110.6" cy="148.6" r="2.7" fill="#ffffff"/></g>
                <g class="m-eye"><circle cx="164" cy="152" r="8" fill="#3a1c0e"/><circle cx="166.6" cy="148.6" r="2.7" fill="#ffffff"/></g>
              </g>
              <g class="m-eyes-happy" fill="none" stroke="#3a1c0e" stroke-width="4.5" stroke-linecap="round">
                <path d="M98 155 Q108 141 118 155"/>
                <path d="M154 155 Q164 141 174 155"/>
              </g>
              <path class="m-mouth" d="M126 163 Q136 174 146 163" fill="none" stroke="#3a1c0e" stroke-width="3.6" stroke-linecap="round"/>
              <path class="m-mouth-open" d="M123 162 Q136 186 149 162 Z" fill="#b24d44" stroke="#3a1c0e" stroke-width="3" stroke-linejoin="round"/>
              <ellipse cx="86" cy="168" rx="14" ry="9" fill="#d9a066" opacity="0.8"/>
              <ellipse cx="186" cy="168" rx="14" ry="9" fill="#d9a066" opacity="0.8"/>
            </g>
            <g class="m-marks" fill="none" stroke="#5a2e1a" stroke-width="6" stroke-linecap="round">
              <path d="M240 46 L250 64"/>
              <path d="M258 64 L276 72"/>
            </g>
          </svg>
            </button>
          </div>
          <div class="nuvella-home__text">
            <p class="eyebrow">Kenalan dulu</p>
            <h2 class="section-title">Hai, aku Nuvella Caffe! ☕</h2>
            <p class="home-bubble" id="bubble"><span id="bubbleText">Sentuh aku, ya! 👆</span></p>
            <p>Maskot Nuvella Caffe. Aku siap menemanimu memilih kopi dan dessert favorit, lalu pesananmu tinggal diambil tanpa antre.</p>
          </div>
        </div>
      </div>

      <div class="promo-band">
        <h2 class="section-title">Jadi Member Nuvella</h2>
        <div class="promo-grid">
          <div class="promo-card"><span>💳</span><h3>Kartu member Rp20.000</h3><p>Kumpulkan poin dari setiap pembelian: Silver di 15 poin, Gold di 30 poin, dan Platinum di 60 poin.</p></div>
          <div class="promo-card"><span>🎁</span><h3>Makin tinggi level, makin besar hadiahnya</h3><p>Tiap pembelian dapat 1 poin. Semakin naik level, hadiahnya semakin besar. Hadiah diganti tiap 2 bulan.</p></div>
          <div class="promo-card"><span>⏳</span><h3>Kode berlaku 1 minggu</h3><p>Kode hadiah tampil di halaman member dan akunmu, dan berlaku 7 hari. Lewat itu kode hangus otomatis.</p></div>
        </div>
        <a href="#/member" class="btn btn--primary">Daftar member sekarang</a>
      </div>

      <div class="container favorites">
        <div class="favorites__head">
          <h2 class="section-title">Menu Rekomendasi</h2>
          <a href="#/menu/signature" class="link-arrow">Lihat semua menu</a>
        </div>
        <ul class="menu-list" id="favoritesList"></ul>
      </div>

      <div class="container why">
        <p class="eyebrow">Kenapa Nuvella</p>
        <h2 class="section-title">Dibuat untuk harimu yang padat</h2>
        <div class="why__grid">
          <div class="why__card"><span class="why__icon" aria-hidden="true">⚡</span><h3>Siap dalam 15 menit</h3><p>Pesan dulu dari rumah, pesananmu siap saat kamu tiba.</p></div>
          <div class="why__card"><span class="why__icon" aria-hidden="true">☕</span><h3>Biji lokal pilihan</h3><p>Biji kopi dari petani lereng Gunung Wilis dan Ijen.</p></div>
          <div class="why__card"><span class="why__icon" aria-hidden="true">🥐</span><h3>Dipanggang segar</h3><p>Cheesecake, mille crepe, dan pastry buatan sendiri.</p></div>
          <div class="why__card"><span class="why__icon" aria-hidden="true">🎂</span><h3>Cake Studio</h3><p>Rancang kue pesananmu sendiri, lalu kirim desainnya ke admin.</p></div>
        </div>
      </div>

      <div class="container steps">
        <p class="eyebrow">Cara Pesan</p>
        <h2 class="section-title">Tiga langkah, tanpa antre</h2>
        <ol class="steps__list">
          <li><span class="steps__num">1</span><div><h3>Pilih menu</h3><p>Buka menu, pilih kopi dan dessert favoritmu.</p></div></li>
          <li><span class="steps__num">2</span><div><h3>Konfirmasi pesanan</h3><p>Isi nama dan nomor HP, lalu kirim pesananmu.</p></div></li>
          <li><span class="steps__num">3</span><div><h3>Ambil di Nuvella</h3><p>Datang ke Jl. Pahlawan No.15, Madiun, pesananmu sudah siap.</p></div></li>
        </ol>
      </div>

      <div class="container home-member">
        <div class="home-member__card">
          <div class="home-member__visual" aria-hidden="true">
            <div class="hm-card"><small>NUVELLA MEMBER</small><b>Silver · Gold · Platinum</b><span class="hm-bar"><i></i></span><em>15 · 30 · 60 poin</em></div>
          </div>
          <div class="home-member__body">
            <p class="eyebrow">Kartu Member Digital</p>
            <h2 class="section-title">Makin sering ngopi, makin besar hadiahnya</h2>
            <ul class="home-member__list">
              <li>💳 Aktivasi cukup Rp20.000</li>
              <li>⭐ 1 transaksi = 1 poin, naik level otomatis</li>
              <li>🎁 Hadiah beda tiap level, mulai potongan Rp5.000</li>
              <li>⏳ Kode hadiah berlaku 7 hari, jangan sampai hangus!</li>
            </ul>
            <a href="#/member" class="btn btn--primary btn--lg btn--shine">Daftar member sekarang</a>
          </div>
        </div>
      </div>

      <div class="cta-band">
        <div class="cta-band__inner">
          <div>
            <h2 class="cta-band__title">Mau duduk lebih lama?</h2>
            <p>Reservasi meja dulu supaya tempatmu aman di Nuvella Caffe.</p>
          </div>
          <div class="cta-band__actions">
            <a href="#/menu" class="btn btn--lg cta-band__btn">Pesan Sekarang</a>
            <a href="#/reservasi" class="btn btn--lg cta-band__btn cta-band__btn--ghost">Reservasi Meja</a>
          </div>
        </div>
      </div>

      <div class="container class-wrap">
        <div class="class-card" id="kelasKue">
          <div class="class-card__anim" id="kelasAnim" aria-hidden="true">
            <svg class="cakeart" viewBox="0 0 240 240">
              <ellipse cx="120" cy="216" rx="88" ry="12" fill="#dcc9b6" opacity=".55"/>
              <g class="cakeart__bob">
                <rect x="38" y="140" width="164" height="70" rx="20" fill="#deccb9"/>
                <path d="M38 150 Q38 138 50 138 H190 Q202 138 202 150 V160 q-13.7 22 -27.3 0 q-13.7 22 -27.3 0 q-13.7 22 -27.3 0 q-13.7 22 -27.3 0 q-13.7 22 -27.3 0 q-13.7 22 -27.3 0 Z" fill="#fff"/>
                <circle cx="62" cy="188" r="4" fill="#ffd36b"/><circle cx="98" cy="196" r="4" fill="#c9954f"/><circle cx="142" cy="190" r="4" fill="#fff"/><circle cx="180" cy="196" r="4" fill="#ffd36b"/>
                <rect x="68" y="90" width="104" height="54" rx="18" fill="#fde3bf"/>
                <path d="M68 100 Q68 88 80 88 H160 Q172 88 172 100 V108 q-13 18 -26 0 q-13 18 -26 0 q-13 18 -26 0 q-13 18 -26 0 Z" fill="#d3baa1"/>
                <g class="cakeart__eyes"><ellipse cx="104" cy="126" rx="5" ry="6.5" fill="#60462d"/><ellipse cx="136" cy="126" rx="5" ry="6.5" fill="#60462d"/></g>
                <circle cx="90" cy="136" r="7" fill="#deccb9" opacity=".85"/><circle cx="150" cy="136" r="7" fill="#deccb9" opacity=".85"/>
                <path d="M112 134 q8 9 16 0" fill="none" stroke="#60462d" stroke-width="3" stroke-linecap="round"/>
                <rect x="116" y="58" width="8" height="32" rx="3" fill="#fff"/><path d="M116 68 l8 -5 M116 78 l8 -5" stroke="#d3baa1" stroke-width="3"/>
                <path class="cakeart__flame" d="M120 32 q-10 13 0 24 q10 -11 0 -24z" fill="#ffb347"/><path class="cakeart__flame" d="M120 42 q-5 7 0 13 q5 -6 0 -13z" fill="#fff3b0"/>
              </g>
              <g class="cakeart__spark" fill="#ffd36b"><path d="M30 70 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z"/><path d="M206 96 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/></g>
            </svg>
            <span class="ca ca--1">🧁</span><span class="ca ca--2">🍓</span><span class="ca ca--3">🍰</span>
            <span class="ca ca--4">🥄</span><span class="ca ca--5">✨</span><span class="ca ca--6">🍒</span>
          </div>
          <div class="class-card__body">
            <p class="eyebrow">Event Triwulan</p>
            <h2 class="section-title">Kelas Kreasi Kue Nuvella</h2>
            <p>Event triwulan yang diadakan Nuvella Caffe.</p>
            <a class="btn btn--primary btn--lg btn--shine" href="https://forms.gle/yBJYHWNr6jyt8us66" target="_blank" rel="noopener noreferrer">Google Form Pendaftaran</a>
          </div>
        </div>
      </div>
    </section>
`);
