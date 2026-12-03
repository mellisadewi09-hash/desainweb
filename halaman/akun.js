/* Halaman akun: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="akun" aria-labelledby="h-akun" hidden>
      <div class="container page-head">
        <h1 id="h-akun" class="page-title">Akun</h1>
        <p class="lead" id="akunLead">Masuk atau buat akun untuk melihat pesanan, riwayat pesanan, dan kartu member.</p>
      </div>

      <div class="container akun-auth" id="akunAuth">
        <div class="akun-choose" id="akunChoose">
          <h2 class="section-title">Kamu sudah punya akun?</h2>
          <div class="akun-choose__btns">
            <button type="button" class="btn btn--primary" data-aauth="login">Sudah punya akun</button>
            <button type="button" class="btn btn--secondary" data-aauth="register">Belum, buat akun</button>
          </div>
        </div>

        <div id="akunLoginBox" hidden>
          <form class="checkout__form summary" id="akunLoginForm" novalidate>
            <h2 class="summary__title">Masuk</h2>
            <div class="field">
              <label for="akunLoginEmail">Email</label>
              <input id="akunLoginEmail" type="email" autocomplete="username" placeholder="email@contoh.com" />
            </div>
            <div class="field">
              <label for="akunLoginPass">Kata sandi</label>
              <input id="akunLoginPass" type="password" autocomplete="current-password" placeholder="kata sandi" />
            </div>
            <p class="field__error" id="akunLoginErr" role="alert" hidden></p>
            <button type="submit" class="btn btn--primary btn--block">Masuk</button>
            <button type="button" class="akun-link" data-aauth="choose">Kembali</button>
          </form>
        </div>

        <div id="akunPinBox" hidden>
          <form class="checkout__form summary pin-box" id="akunPinForm" novalidate>
            <h2 class="summary__title">Verifikasi admin</h2>
            <p class="field__hint">Tekan angka PIN, lalu tekan Enter.</p>
            <input id="pinInput" type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="PIN admin" class="pin-input" />
            <div class="pin-dots" id="pinDots" aria-hidden="true"></div>
            <div class="pin-pad" id="pinPad"></div>
            <div class="pin-row">
              <button type="button" class="btn btn--secondary" id="pinClear">Hapus</button>
              <button type="submit" class="btn btn--primary">Enter</button>
            </div>
            <p class="field__error" id="akunPinErr" role="alert" hidden></p>
            <button type="button" class="akun-link" data-aauth="login">Kembali</button>
          </form>
        </div>

        <div id="akunRegBox" hidden>
          <form class="checkout__form summary" id="akunRegForm" novalidate>
            <h2 class="summary__title">Buat akun</h2>
            <div class="field">
              <label for="akunRegName">Nama</label>
              <input id="akunRegName" type="text" autocomplete="name" placeholder="Nama kamu" />
            </div>
            <div class="field">
              <label for="akunRegPhone">Nomor HP</label>
              <input id="akunRegPhone" type="text" inputmode="numeric" autocomplete="tel" placeholder="Contoh: 081234567890" />
            </div>
            <div class="field">
              <label for="akunRegEmail">Email</label>
              <input id="akunRegEmail" type="email" autocomplete="email" placeholder="email@contoh.com" />
            </div>
            <div class="field">
              <label for="akunRegPass">Kata sandi</label>
              <input id="akunRegPass" type="password" autocomplete="new-password" placeholder="Minimal 6 karakter" />
            </div>
            <p class="field__error" id="akunRegErr" role="alert" hidden></p>
            <button type="submit" class="btn btn--primary btn--block">Buat akun &amp; masuk</button>
            <button type="button" class="akun-link" data-aauth="choose">Kembali</button>
          </form>
        </div>
      </div>

      <div class="container akun-dash" id="akunDash" hidden></div>
    </section>
`);
