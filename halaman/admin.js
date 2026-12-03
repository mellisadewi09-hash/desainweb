/* Halaman admin: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="admin" aria-labelledby="h-admin" hidden>
      <div class="container page-head">
        <h1 id="h-admin" class="page-title">Admin</h1>
        <p class="lead">Kelola pesanan, member, rating, dan keuangan Nuvella Caffe.</p>
      </div>

      <div class="container adm-login" id="adminLogin">
        <div class="summary akun-note">
          <h2 class="summary__title">Khusus akun admin</h2>
          <p class="field__hint">Masuk lewat halaman Akun: pilih "Sudah punya akun", isi email dan kata sandi admin, lalu tekan PIN di keypad dan Enter.</p>
          <a class="btn btn--primary btn--block" href="#/akun">Masuk sebagai admin</a>
        </div>
      </div>

      <div class="container" id="adminPanel" hidden>
        <div class="adm-summary" id="adminMode" hidden></div>
        <p class="field__error" id="adminMsg" role="alert" hidden></p>
        <div class="adm-bar adm-bar--top">
          <div class="tabs adm-tabs" role="tablist" aria-label="Bagian admin" id="adminTabs">
            <button type="button" class="tab" role="tab" data-atab="orders" aria-selected="true">Pesanan</button>
            <button type="button" class="tab" role="tab" data-atab="members" aria-selected="false">Member</button>
            <button type="button" class="tab" role="tab" data-atab="reward" aria-selected="false">Hadiah &amp; Level</button>
            <button type="button" class="tab" role="tab" data-atab="cakes" aria-selected="false">Custom Kue</button>
            <button type="button" class="tab" role="tab" data-atab="ratings" aria-selected="false">Rating</button>
            <button type="button" class="tab" role="tab" data-atab="finance" aria-selected="false">Keuangan</button>
          </div>
          <div class="adm-bar__actions">
            <button type="button" class="btn btn--secondary" id="adminRefresh">Muat ulang</button>
            <button type="button" class="btn btn--secondary" id="adminLogout">Keluar</button>
          </div>
        </div>

        <!-- Pesanan -->
        <div id="admOrders">
          <div class="adm-search"><input id="searchOrders" type="search" placeholder="Cari nama atau nomor HP pelanggan…" aria-label="Cari pesanan berdasarkan nama atau nomor HP" autocomplete="off" /></div>
          <h3 class="adm-sec">Pesanan baru masuk <span class="adm-count adm-count--new" id="newCount">0</span></h3>
          <ul class="adm-list" id="newList"></ul>
          <p class="field__hint" id="newNote" hidden>Belum ada pesanan baru. Pesanan yang masuk akan langsung muncul di sini.</p>

          <h3 class="adm-sec">Sedang diproses <span class="adm-count" id="activeCount">0</span></h3>
          <ul class="adm-list" id="adminList"></ul>
          <p class="field__hint" id="adminEmpty" hidden>Tidak ada pesanan yang sedang diproses.</p>

          <details class="adm-archive" id="orderArchive" open>
            <summary>Arsip pesanan selesai</summary>
            <div class="adm-filterrow"><div id="orderMonths"></div></div>
            <ul class="adm-list" id="doneList"></ul>
            <p class="field__hint" id="doneNote" hidden></p>
          </details>


        </div>

        <!-- Member digital -->
        <div id="admMembers" hidden>

          <div class="adm-search"><input id="searchMembers" type="search" placeholder="Cari nama atau nomor HP pelanggan…" aria-label="Cari member berdasarkan nama atau nomor HP" autocomplete="off" /></div>
          <p class="field__hint" id="memberSummary"></p>
          <h3 class="adm-sec">Perlu tindakan <span class="adm-count" id="memberNeedCount">0</span></h3>
          <ul class="adm-list" id="memberNeed"></ul>

          <details class="adm-archive" id="memberArchive" open>
            <summary>Arsip member per bulan</summary>
            <div class="adm-filterrow"><div id="memberMonths"></div></div>
            <ul class="adm-list" id="memberList"></ul>
            <p class="field__hint" id="memberNote" hidden></p>
          </details>


          <div class="empty" id="memberEmpty" hidden><h2>Belum ada member</h2><p>Pelanggan yang mendaftar kartu member akan muncul di sini.</p></div>
        </div>

        <!-- Hadiah & Level (terpisah dari daftar member) -->
        <div id="admRewardPane" hidden>
          <section class="adm-rewardbox" id="admReward">
            <h2 class="summary__title">Edit hadiah member</h2>
            <form class="checkout__form adm-reward" id="rewardForm" novalidate>
            <p class="field__hint" id="rewardMeta"></p>
            <div class="tabs" role="tablist" aria-label="Pilih level" id="rwTierTabs"></div>
            <fieldset class="field adm-reward__group">
              <legend id="rwLegend">Hadiah level</legend>
              <p class="field__hint" id="rwNow"></p>
              <p class="field__hint" id="rwPrev"></p>
              <div class="adm-presets" id="rwPresets"></div>
              <label for="rwTitle">Hadiah</label>
              <input id="rwTitle" type="text" maxlength="80" placeholder="Contoh: Potongan Rp5.000" />
              <label for="rwDesc">Keterangan (opsional)</label>
              <input id="rwDesc" type="text" maxlength="140" placeholder="Keterangan hadiah" />
              <label for="rwTarget">Poin untuk mencapai level ini</label>
              <input id="rwTarget" type="number" min="1" step="1" inputmode="numeric" />
            </fieldset>
            <div class="field">
              <label for="rwMin">Minimal belanja per poin (Rp)</label>
              <input id="rwMin" type="number" min="0" step="1000" inputmode="numeric" placeholder="0 = semua transaksi" />
              <p class="field__hint">Berlaku untuk poin otomatis dari pesanan.</p>
            </div>
            <p class="field__error" id="rewardError" role="alert" hidden></p>
            <button type="submit" class="btn btn--primary">Simpan level ini</button>
          </form>
          </section>
        </div>

        <!-- Custom kue dari Cake Studio -->
        <div id="admCakes" hidden>
          <div class="adm-search"><input id="searchCakes" type="search" placeholder="Cari nama atau nomor HP pelanggan…" aria-label="Cari custom kue berdasarkan nama atau nomor HP" autocomplete="off" /></div>
          <div class="adm-filterrow"><div id="cakeMonths"></div></div>
          <p class="field__hint" id="cakeSummary"></p>
          <ul class="adm-list" id="cakeList"></ul>
          <div class="empty" id="cakeEmpty" hidden><h2>Belum ada custom kue</h2><p>Pesanan custom kue dari Cake Studio akan muncul di sini.</p></div>
        </div>

        <!-- Keuangan (hanya admin) -->
        <div id="admFinance" hidden>
          <div class="adm-filterrow"><div id="finPick"></div></div>
          <div id="finDetail"></div>
        </div>

        <!-- Rating pelanggan -->
        <div id="admRatings" hidden>
          <div class="adm-ratesum" id="ratingSummary"></div>
          <div class="adm-bar"><div class="tabs" role="tablist" aria-label="Filter rating" id="ratingFilters"></div></div>
          <div class="adm-search"><input id="searchRatings" type="search" placeholder="Cari nama atau nomor HP pelanggan…" aria-label="Cari rating berdasarkan nama atau nomor HP" autocomplete="off" /></div>
          <ul class="adm-list" id="ratingList"></ul>
          <div class="empty" id="ratingEmpty" hidden><h2>Belum ada rating</h2><p>Rating muncul setelah pelanggan menyelesaikan pesanan dan memberi bintang.</p></div>
        </div>
      </div>
    </section>
`);
