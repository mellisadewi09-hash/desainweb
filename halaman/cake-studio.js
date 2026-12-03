/* Halaman cake-studio: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="cake-studio" aria-labelledby="h-cake" hidden>
      <div class="container page-head">
        <p class="eyebrow">Cake Studio · Custom Cake</p>
        <h1 id="h-cake" class="page-title">Custome kue pesananmu.</h1>
        <p class="lead">Pilih budget, bentuk, jumlah tingkat, warna, sprinkle, dan topping. Kue di bawah langsung berubah, lalu kirim desainmu ke kami via WhatsApp.</p>
      </div>

      <div class="container studio">
        <!-- Pratinjau kue -->
        <div class="studio__preview">
          <div class="studio__stage">
            <img id="cakePhoto" class="cake-photo" alt="Foto kue sesuai pilihanmu" hidden />
            <svg id="cakeSvg" class="cake-svg" viewBox="0 0 400 360" role="img" aria-label="Pratinjau kue buatanmu"></svg>
          </div>
          <div class="studio__bar">
            <div><small id="ckBadge">Bulat · Kecil 14 cm</small><strong id="ckTotal">Rp0</strong></div>
            <span class="budget-pill" id="ckPill">Pas di budget</span>
          </div>
          <div class="meter" id="ckMeterBox"><i id="ckMeter"></i></div>
        </div>

        <!-- Pilihan -->
        <div class="studio__panel" id="studioPanel">
          <section class="opt-group" aria-labelledby="ck-h1">
            <h3 id="ck-h1"><span class="opt-num">1</span> Budget harga</h3>
            <div class="budget-row">
              <label for="ckBudget" class="budget-row__label">Budget kamu <strong id="ckBudgetVal">Rp150.000</strong></label>
              <input id="ckBudget" type="range" min="50000" max="500000" step="5000" value="150000" />
              <div class="budget-row__scale"><span>Rp50rb</span><span>Rp500rb</span></div>
            </div>
            <button type="button" class="btn btn--secondary" id="ckFit">✨ Sesuaikan otomatis ke budget</button>
          </section>

          <section class="opt-group" aria-labelledby="ck-h2">
            <h3 id="ck-h2"><span class="opt-num">2</span> Bentuk kue</h3>
            <div class="opt-row" id="ckShapes"></div>
          </section>

          <section class="opt-group" aria-labelledby="ck-h3">
            <h3 id="ck-h3"><span class="opt-num">3</span> Ukuran</h3>
            <div class="opt-row opt-row--cards" id="ckSizes"></div>
          </section>

          <section class="opt-group" aria-labelledby="ck-h3b">
            <h3 id="ck-h3b"><span class="opt-num">4</span> Jumlah tingkat</h3>
            <div class="opt-row opt-row--cards" id="ckTiers"></div>
          </section>

          <section class="opt-group" aria-labelledby="ck-h4">
            <h3 id="ck-h4"><span class="opt-num">5</span> Warna &amp; rasa kue</h3>
            <div class="opt-row" id="ckSponges"></div>
          </section>

          <section class="opt-group" aria-labelledby="ck-h5">
            <h3 id="ck-h5"><span class="opt-num">6</span> Warna krim</h3>
            <div class="opt-row opt-row--swatch" id="ckCreams"></div>
            <label class="custom-color" for="ckCream">Warna lain
              <input type="color" id="ckCream" value="#f4e3c3" />
            </label>
          </section>

          <section class="opt-group" aria-labelledby="ck-h6">
            <h3 id="ck-h6"><span class="opt-num">7</span> Sprinkle</h3>
            <div class="opt-row" id="ckSprinkles"></div>
          </section>

          <section class="opt-group" aria-labelledby="ck-h7">
            <h3 id="ck-h7"><span class="opt-num">8</span> Topping <span class="optional">(boleh lebih dari satu)</span></h3>
            <div class="opt-row" id="ckToppings"></div>
          </section>

          <section class="opt-group" aria-labelledby="ck-h8">
            <h3 id="ck-h8"><span class="opt-num">9</span> Tulisan di kue <span class="optional">(opsional)</span></h3>
            <div class="field">
              <input id="ckText" type="text" maxlength="20" placeholder="Contoh: Happy Birthday Rani" autocomplete="off" />
            </div>
          </section>

          <aside class="summary" aria-labelledby="h-ck-sum">
            <h2 id="h-ck-sum" class="summary__title">Ringkasan desain</h2>
            <ul class="summary__items" id="ckItems"></ul>
            <div class="summary__total"><span>Estimasi total</span><strong id="ckTotal2">Rp0</strong></div>
            <button type="button" class="btn btn--primary btn--block" id="ckOrder">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>
              <span class="btn__label">Lanjut ke Order Summary</span>
            </button>
            <p class="summary__note">Alur: Cake Studio → Order Summary → WhatsApp → Konfirmasi Admin. Harga bersifat estimasi, harga akhir dikonfirmasi admin.</p>
          </aside>
        </div>
      </div>
    </section>
`);
