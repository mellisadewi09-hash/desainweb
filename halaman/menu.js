/* Halaman menu: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="menu" aria-labelledby="h-menu" hidden>
      <div class="container page-head">
        <h1 id="h-menu" class="page-title">Menu Kami</h1>
        <p class="lead">Berbagai pilihan dessert, pastry, kopi, dan minuman non-coffee tersedia dalam koleksi menu kami. Pilih sajian favorit dan tambahkan ke keranjang untuk melihat pesananmu.</p>
      </div>
      <div class="container">
        <div class="tabs" role="tablist" aria-label="Kategori menu" id="menuTabs"></div>
        <ul class="menu-list" id="menuList" role="tabpanel"></ul>
      </div>
    </section>
`);
