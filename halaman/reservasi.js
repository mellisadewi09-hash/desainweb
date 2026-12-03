/* Halaman reservasi: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="reservasi" aria-labelledby="h-reservasi" hidden>
      <div class="container page-head">
        <h1 id="h-reservasi" class="page-title">Reservasi Meja &amp; Acara</h1>
        <p class="lead">Lengkapi detail kedatanganmu. Saat menekan tombol reservasi, kamu akan langsung terhubung ke WhatsApp Admin Nuvella Caffe.</p>
      </div>

      <div class="container checkout">
        <form class="checkout__form" id="reservationForm" novalidate>
          <div class="field">
            <label for="resName">Nama Pemesan</label>
            <input id="resName" name="resName" type="text" autocomplete="name" placeholder="Contoh: Budi Santoso" />
            <p class="field__error" id="resNameError" role="alert" hidden></p>
          </div>

          <div class="field">
            <label for="resPhone">Nomor HP / WhatsApp</label>
            <input id="resPhone" name="resPhone" type="text" inputmode="numeric" autocomplete="tel" placeholder="Contoh: 081234567890" />
            <p class="field__hint" id="resPhoneHint">Hanya angka, 10–13 digit diawali 08.</p>
            <p class="field__error" id="resPhoneError" role="alert" hidden></p>
          </div>

          <div class="field-grid">
            <div class="field">
              <label for="resDate">Tanggal Reservasi</label>
              <input id="resDate" name="resDate" type="date" />
              <p class="field__error" id="resDateError" role="alert" hidden></p>
            </div>

            <div class="field">
              <label for="resTime">Jam Kedatangan</label>
              <select id="resTime" name="resTime">
                <option value="10.00 WIB">10.00 WIB</option>
                <option value="11.00 WIB">11.00 WIB</option>
                <option value="13.00 WIB">13.00 WIB</option>
                <option value="15.00 WIB">15.00 WIB</option>
                <option value="17.00 WIB">17.00 WIB</option>
                <option value="19.00 WIB" selected>19.00 WIB</option>
                <option value="20.00 WIB">20.00 WIB</option>
              </select>
            </div>
          </div>

          <div class="field-grid">
            <div class="field">
              <label for="resPax">Jumlah Orang</label>
              <input id="resPax" name="resPax" type="number" min="1" max="6" value="6" />
              <p class="field__hint" id="resPaxHint">Meja reguler (lantai 1) maksimal 6 orang per meja. Area lantai 2 untuk meeting dan acara.</p>
              <p class="field__error" id="resPaxError" role="alert" hidden></p>
            </div>

            <div class="field">
              <label for="resArea">Pilihan Area</label>
              <select id="resArea" name="resArea">
                <option value="Meja Reguler (Lantai 1)">Meja Reguler (Lantai 1)</option>
                <option value="Area Lantai 2 (Meeting / Acara Kecil)">Area Lantai 2 (Meeting / Acara Kecil)</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label for="resNote">Catatan Kebutuhan <span class="optional">(opsional)</span></label>
            <input id="resNote" name="resNote" type="text" placeholder="Contoh: rapat komunitas, butuh colokan listrik, pre-order kue" />
          </div>
        </form>

        <aside class="summary" aria-labelledby="h-res-summary">
          <h2 id="h-res-summary" class="summary__title">Ringkasan reservasi</h2>
          <ul class="summary__items" id="resSummaryItems"></ul>
          <button type="submit" form="reservationForm" class="btn btn--primary btn--block" id="submitReservation">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>
            <span class="btn__label">Reservasi via WhatsApp Admin</span>
          </button>
          <a class="btn btn--whatsapp btn--block" id="waReserveDirect" href="https://wa.me/6285792304941" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>
            Chat Admin (0857-9230-4941)
          </a>
          <p class="summary__note">Konfirmasi ketersediaan meja dikirim langsung melalui WhatsApp Admin.</p>
        </aside>
      </div>
    </section>
`);
