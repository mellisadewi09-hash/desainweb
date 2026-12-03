/* Halaman member: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="member" aria-labelledby="h-member" hidden>
      <div class="container page-head">
        <h1 id="h-member" class="page-title">Member Digital</h1>
        <p class="lead">Kumpulkan poin dari pembelianmu, naik ke Silver, Gold, dan Platinum, lalu tukarkan hadiahnya.</p>
      </div>

      <!-- Belum punya kartu -->
      <div class="container mbr" id="mbrJoin" hidden>
        <div class="mbr__info">
          <h2 class="section-title">Cara kerja member</h2>
          <ol class="mbr-steps">
            <li><b>Beli kartu member</b><span>Bayar Rp20.000 untuk aktivasi kartu.</span></li>
            <li><b>Belanja &amp; kumpulkan poin</b><span>Setiap 1 kali transaksi mendapat 1 poin. Poin masuk otomatis ke kartumu.</span></li>
            <li><b>Naik level</b><span>15 poin Silver, 30 poin Gold, 60 poin Platinum. Makin tinggi levelnya, makin besar hadiahnya.</span></li>
            <li><b>Tunjukkan kode ke kasir</b><span>Kode hadiah berlaku 1 minggu sejak terbuka. Kode yang tidak dipakai hangus otomatis.</span></li>
          </ol>
          <p class="mbr-text">Hadiah tiap level berganti setiap 2 bulan. Kartu hangus jika 5 bulan tidak aktif, aktifkan ulang cukup Rp5.000.</p>
        </div>
        <div class="mbr__forms">
          <form class="checkout__form summary" id="mbrForm" novalidate>
            <h2 class="summary__title">Daftar kartu member</h2>
            <div class="field">
              <label for="mbrName">Nama di kartu</label>
              <input id="mbrName" type="text" autocomplete="name" placeholder="Nama kamu" />
              <p class="field__error" id="mbrNameErr" role="alert" hidden></p>
            </div>
            <div class="field">
              <label for="mbrPhone">Nomor HP</label>
              <input id="mbrPhone" type="text" inputmode="numeric" autocomplete="tel" placeholder="Contoh: 081234567890" />
              <p class="field__hint">Pakai nomor yang sama saat memesan, supaya poinnya masuk ke kartu ini.</p>
              <p class="field__error" id="mbrPhoneErr" role="alert" hidden></p>
            </div>
            <button type="submit" class="btn btn--primary btn--block">Daftar member</button>
          </form>
          <form class="checkout__form summary" id="mbrLookupForm" novalidate>
            <h2 class="summary__title">Sudah punya kartu?</h2>
            <div class="field">
              <label for="mbrLookupPhone">Nomor HP terdaftar</label>
              <input id="mbrLookupPhone" type="text" inputmode="numeric" placeholder="081234567890" />
              <p class="field__error" id="mbrLookupErr" role="alert" hidden></p>
            </div>
            <button type="submit" class="btn btn--secondary btn--block">Buka kartuku</button>
          </form>
        </div>
      </div>

      <!-- Kartu member -->
      <div class="container mbr" id="mbrCard" hidden>
        <div id="mbrCardBox"></div>
        <aside class="summary" id="mbrSide"></aside>
      </div>

    </section>
`);
