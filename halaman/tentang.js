/* Halaman tentang: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="tentang" aria-labelledby="h-tentang" hidden>
      <div class="container page-head">
        <div class="about-steam" aria-hidden="true"><i></i><i></i><i></i></div>
        <p class="eyebrow">Cerita Nuvella Caffe · Madiun</p>
        <h1 id="h-tentang" class="page-title">Menghargai waktumu tanpa mengurangi kualitas rasa.</h1>
        <p class="lead">Nuvella Caffe berlokasi di Jl. Pahlawan No. 15, Madiun, dengan menghadirkan beragam dessert dan pilihan kopi berkualitas. Kami mengutamakan kualitas bahan, cita rasa, serta kenyamanan dalam setiap sajian, menciptakan tempat yang pas untuk menikmati waktu dan suasana.</p>
      </div>

      <div class="container shop3d-wrap">
        <div class="shop-photos" id="shopPhotos">
          <figure class="shop-photo shop-photo--wide">
            <img src="assets/foto/kafe-tampak-depan.jpg" alt="Tampak depan Nuvella Caffe Bakehouse &amp; Coffee di Jl. Pahlawan No.15, Madiun" loading="lazy" decoding="async" />
            <figcaption><b>Tampak Depan</b><span>Nuvella Caffe, Jl. Pahlawan No.15, Madiun</span></figcaption>
          </figure>
          <figure class="shop-photo">
            <img src="assets/foto/kafe-area-kasir.jpg" alt="Area kasir dan bar Nuvella Caffe dengan meja dan kursi nyaman" loading="lazy" decoding="async" />
            <figcaption><b>Kasir &amp; Meja Pickup</b><span>Ambil pesananmu tanpa antre</span></figcaption>
          </figure>
          <figure class="shop-photo">
            <img src="assets/foto/kafe-lantai-2.jpg" alt="Lantai 2 Nuvella Caffe dengan meja panjang, Sweet Corner, dan smoking room" loading="lazy" decoding="async" />
            <figcaption><b>Lantai 2</b><span>Ruang santai dan berkumpul sesuai keinginanmu</span></figcaption>
          </figure>
        </div>

        <div class="shop3d__caption">
          <p class="eyebrow">Nuvella Caffe</p>
          <h2 class="section-title">Mampir, atau pesan dari rumah.</h2>
          <p>Dua lantai di Jl. Pahlawan No.15, Madiun. Lihat suasana kedai kami di setiap lantai, lalu pilih: ambil pesananmu di meja pickup, atau duduk lebih lama.</p>
          <ul class="shop3d__list">
            <li><span>🏠</span><div><strong>Lantai 1</strong><small>Meja pickup dan meja reguler</small></div></li>
            <li><span>🪑</span><div><strong>Lantai 2</strong><small>Ruang santai dan berkumpul, pilih sesuai keinginanmu</small></div></li>
            <li><span>🥐</span><div><strong>Dipanggang tiap pagi</strong><small>Pastry dan cake selalu segar</small></div></li>
          </ul>
        </div>
      </div>

      <div class="container about-story">
        <div class="about-story__card">
          <div class="about-story__content">
            <h2 class="section-title">Ada Dua Lantai di Nuvella</h2>
            <p><b>Lantai 1</b> untuk ambil pesanan di meja pickup dan duduk di meja reguler. <b>Lantai 2</b> untuk bersantai dan berkumpul bersama, dengan pilihan ruangan sesuai keinginanmu.</p>
            <p>Jika ingin duduk lebih lama, berdiskusi, atau mengadakan pertemuan, lantai dua kami menyediakan ruang yang tenang dan nyaman untuk meeting, acara, dan ruang smoking yang dapat dipesan lebih dulu melalui menu Reservasi.</p>
            <div class="about-story__cta">
              <a href="#/menu" class="btn btn--primary">Jelajahi Menu</a>
              <a href="#/reservasi" class="btn btn--secondary">Reservasi Tempat</a>
            </div>
          </div>
          <div class="about-story__stats" aria-label="Ringkasan nilai Nuvella Caffe">
            <div class="stat-box">
              <strong class="stat-box__num">100%</strong>
              <span class="stat-box__label">Biji kopi lokal lereng Wilis &amp; Ijen</span>
            </div>
            <div class="stat-box">
              <strong class="stat-box__num">15 mnt</strong>
              <span class="stat-box__label">Pesan dulu, ambil tanpa antre</span>
            </div>
            <div class="stat-box">
              <strong class="stat-box__num">Custom</strong>
              <span class="stat-box__label">Rancang kue impianmu di Cake Studio</span>
            </div>
            <div class="stat-box">
              <strong class="stat-box__num">2 Lantai</strong>
              <span class="stat-box__label">Pilih ruangan sesuai keinginanmu</span>
            </div>
          </div>
        </div>

        <div class="about-pillars">
          <article class="pillar-card">
            <div class="pillar-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M5 8h12v5a6 6 0 0 1-12 0z"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v2M11 3v2M14 3v2"/></svg>
            </div>
            <h3>Coffe Petani Lokal</h3>
            <p>Kami menggunakan biji coffe pilihan dari petani di lereng Gunung Wilis dan Ijen yang dibeli secara langsung dengan harga yang adil.</p>
          </article>

          <article class="pillar-card">
            <div class="pillar-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>
            </div>
            <h3>Pastry &amp; Dessert Segar</h3>
            <p>Mulai dari Matcha Cheesecake hingga Pistachio Cromboloni, seluruh pastry dan kue kami dipanggang serta disiapkan segar setiap pagi.</p>
          </article>

          <article class="pillar-card">
            <div class="pillar-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M7 20c5-1 9-5 10-10 1-4 0-6-0-6s-2-1-6 0C6 5 2 9 1 14"/><path d="M4 20l7-7"/></svg>
            </div>
            <h3>Komitmen Keberlanjutan</h3>
            <p>Kemasan bawa pulang kami berbahan kertas daur ulang, ampas coffe diolah menjadi kompos, dan kamu boleh membawa tumbler sendiri.</p>
          </article>
        </div>
      </div>
    </section>
`);
