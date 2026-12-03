/* Halaman keranjang: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="keranjang" aria-labelledby="h-keranjang" hidden>
      <div class="container page-head">
        <h1 id="h-keranjang" class="page-title">Keranjang</h1>
        <p class="lead">Cek pesananmu, isi data, lalu pantau statusnya di halaman yang sama.</p>
      </div>

      <!-- Kosong -->
      <div class="container" id="cartEmptyPage" hidden>
        <div class="empty">
          <h2>Keranjangmu masih kosong</h2>
          <p>Tambahkan minimal satu menu untuk mulai memesan.</p>
          <a href="#/menu" class="btn btn--primary">Lihat Menu</a>
        </div>
      </div>

      <!-- Status pesanan aktif -->
      <div class="container status" id="statusBody" hidden>
        <div class="status__main">
          <p class="status__code">Kode pesanan <strong id="statusCode">NV-0000</strong></p>
          <h2 class="status__headline" id="statusHeadline">Pesanan diterima</h2>
          <p class="lead" id="statusSub">Ambil pukul 00.00 atas nama —</p>

          <div class="ship" id="shipBox" hidden>
            <h3 class="ship__title">Pengantaran <span id="shipCourier"></span></h3>
            <ol class="ship__steps" id="shipSteps"></ol>
            <p class="mbr-text" id="shipAddr"></p>
          </div>

          <ol class="timeline" id="timeline">
            <li data-step="0"><span class="timeline__dot"></span><div><h3>Diterima</h3><p>Kami sudah menerima pesananmu.</p></div></li>
            <li data-step="1"><span class="timeline__dot"></span><div><h3>Sedang disiapkan</h3><p>Coffe dan dessert sedang dibuat.</p></div></li>
            <li data-step="2"><span class="timeline__dot"></span><div><h3>Siap diambil</h3><p>Datang ke meja pickup dan sebutkan kode pesanan.</p></div></li>
            <li data-step="3"><span class="timeline__dot"></span><div><h3>Selesai</h3><p>Terima kasih, sampai jumpa lagi!</p></div></li>
          </ol>
        </div>

        <aside class="summary">
          <h2 class="summary__title">Detail pesanan</h2>
          <ul class="summary__items" id="statusItems"></ul>
          <div class="summary__total"><span>Total</span><strong id="statusTotal">Rp0</strong></div>
          <div class="pay-status" id="payStatus" hidden></div>
          <div class="rate" id="rateBox" hidden>
            <h3 class="rate__title">Beri rating pesananmu</h3>
            <p class="rate__sub">Pesanan sudah selesai. Rating wajib diisi sebelum menutup status.</p>
            <div class="rate__stars" id="rateStars" role="radiogroup" aria-label="Rating bintang"></div>
            <input id="rateNote" type="text" maxlength="120" placeholder="Komentar (opsional)" />
            <p class="field__error" id="rateError" role="alert" hidden>Pilih jumlah bintang dulu ya.</p>
            <button type="button" class="btn btn--primary btn--block" id="rateSubmit">Kirim rating</button>
          </div>
          <p class="rate__done" id="rateDone" hidden></p>
          <button type="button" class="btn btn--secondary btn--block" id="markDone" hidden>Pesanan sudah saya ambil</button>
          <button type="button" class="btn btn--secondary btn--block" id="clearStatus" hidden>Tutup status</button>
          <a class="btn btn--whatsapp btn--block" href="https://wa.me/6285792304941" target="_blank" rel="noopener noreferrer" id="waStatus">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>
            Tanya kami via WhatsApp
          </a>
        </aside>
      </div>

      <!-- Isi keranjang + form pesanan -->
      <div class="container cart-block" id="cartBody" hidden>
        <h2 class="section-title cart-block__title">Pesanan di keranjang</h2>
        <div class="checkout">
          <div class="checkout__col">
            <ul class="cart-list" id="cartItems"></ul>

            <form class="checkout__form" id="orderForm" novalidate>
              <div class="field">
                <label for="name">Nama</label>
                <input id="name" name="name" type="text" autocomplete="name" placeholder="Nama untuk dipanggil saat pickup" />
                <p class="field__error" id="nameError" role="alert" hidden></p>
              </div>

              <div class="field">
                <label for="phone">Nomor HP</label>
                <input id="phone" name="phone" type="text" inputmode="numeric" autocomplete="tel" placeholder="Contoh: 081234567890" aria-describedby="phoneHint phoneError" />
                <p class="field__hint" id="phoneHint">Hanya angka, 10–13 digit.</p>
                <div class="field__error" id="phoneError" role="alert" hidden>
                  <strong id="phoneErrorTitle"></strong>
                  <span id="phoneErrorFix"></span>
                </div>
              </div>

              <fieldset class="field">
                <legend>Cara terima pesanan</legend>
                <div class="slots">
                  <label class="slot is-on"><input type="radio" name="mode" value="pickup" checked /> Ambil di kafe</label>
                  <label class="slot"><input type="radio" name="mode" value="delivery" /> Diantar (online)</label>
                </div>
              </fieldset>

              <div class="field" id="deliveryBox" hidden>
                <label for="courier">Kurir</label>
                <select id="courier"><option>Gojek</option><option>Grab</option></select>
                <label for="address">Alamat pengantaran</label>
                <textarea id="address" rows="3" maxlength="200" placeholder="Alamat lengkap, patokan, dan nomor yang bisa dihubungi kurir"></textarea>
                <div class="maps-row">
                  <a class="btn btn--secondary" id="mapsOpen" href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer">📍 Cari di Google Maps</a>
                  <button type="button" class="btn btn--secondary" id="mapsLocate">Pakai lokasi saya</button>
                </div>
                <p class="field__hint" id="mapsHint">Tekan "Pakai lokasi saya" untuk mengisi alamat otomatis. Atau buka Google Maps, cari lokasimu, tekan Bagikan lalu Salin, dan tempel di kolom alamat. Mengetik alamat sendiri juga boleh.</p>
                <p class="field__hint">Ongkir dibayar ke kurir saat pesanan sampai. Kamu bisa pantau posisi pesanan di halaman status.</p>
                <p class="field__error" id="addressError" role="alert" hidden>Isi alamat pengantaran minimal 10 huruf.</p>
              </div>

              <fieldset class="field" id="payBox">
                <legend>Pembayaran</legend>
                <div class="slots">
                  <label class="slot is-on"><input type="radio" name="pay" value="qris" checked /> QRIS</label>
                  <label class="slot" id="payCashLbl"><input type="radio" name="pay" value="cash" /> Tunai (cash)</label>
                </div>
                <p class="field__hint" id="payHint">Pesanan diantar wajib dibayar dengan QRIS.</p>
                <div class="qris-box" id="qrisBox">
                  <img src="assets/foto/qris.png" alt="Kode QRIS Nuvella Caffe" width="260" />
                  <p>Scan kode ini untuk membayar <strong id="qrisTotal"></strong></p>
                  <small>Setelah membayar, tekan Konfirmasi Pesanan. Admin akan memastikan pembayaranmu sudah masuk.</small>
                </div>
              </fieldset>

              <div class="field">
                <label for="note">Catatan <span class="optional">(opsional)</span></label>
                <input id="note" name="note" type="text" placeholder="Contoh: less sugar, tanpa es" />
              </div>
            </form>
          </div>

          <aside class="summary" aria-labelledby="h-summary">
            <h2 id="h-summary" class="summary__title">Ringkasan pesanan</h2>
            <ul class="summary__items" id="summaryItems"></ul>
            <div class="summary__total">
              <span>Total</span>
              <strong id="summaryTotal">Rp0</strong>
            </div>
            <button type="submit" form="orderForm" class="btn btn--primary btn--block" id="submitOrder">
              <span class="btn__label">Konfirmasi Pesanan</span>
              <span class="spinner" aria-hidden="true"></span>
            </button>
            <a class="btn btn--whatsapp btn--block" id="waOrder" href="https://wa.me/6285792304941" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>
              Kirim pesanan via WhatsApp
            </a>
            <p class="summary__note" id="payNote">Bayar dengan QRIS atau tunai di kasir.</p>
          </aside>
        </div>
      </div>
    </section>
`);
