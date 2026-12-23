export default function VisitInfo() {
  return (
    <section id="kontak" className="contact-section" aria-labelledby="contact-heading">
      <div className="contact-main">
        <div>
          <p className="eyebrow">INFORMASI TOKO</p>
          <h2 id="contact-heading">Rencanakan<br /><em>kunjungan Anda.</em></h2>
        </div>
        <div className="contact-notice">
          <h3>Silakan mampir atau hubungi kami.</h3>
          <dl className="visit-details">
            <div><dt>Alamat</dt><dd>Jl. KH Mamun Nawawi, Sukasari, Serang Baru, Bekasi</dd></div>
            <div><dt>Jam buka</dt><dd>Setiap hari, 09.00–21.00</dd></div>
            <div><dt>WhatsApp</dt><dd><a href="https://wa.me/6281380944094">0813-8094-4094 <span aria-hidden="true">↗</span></a></dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}