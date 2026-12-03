/* Halaman faq: edit teks dan isi halaman ini di dalam tanda `...` di bawah */
document.write(String.raw`
    <section class="page" data-page="faq" aria-labelledby="h-faq" hidden>
      <div class="container page-head">
        <h1 id="h-faq" class="page-title">Apa yang Bisa Kami Bantu?</h1>
        <p class="lead">Jawaban singkat untuk pertanyaan yang paling sering kami terima.</p>
      </div>
      <div class="container faq" id="faqList"></div>
      <div class="container faq-cta">
        <p>Belum menemukan jawabannya?</p>
        <a class="btn btn--whatsapp" href="https://wa.me/6285792304941" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>
          Chat kami di WhatsApp
        </a>
      </div>
    </section>
`);
