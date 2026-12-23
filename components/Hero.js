import Link from "next/link";
import SkyGradient from "./SkyGradient";

export default function Hero() {
  return (
    <section id="beranda" className="hero" aria-labelledby="hero-heading">
      <SkyGradient />
      <div className="hero-copy">
        <p className="eyebrow">OPTIK ZULFA 2</p>
        <h1 id="hero-heading">Kacamata untuk<br /><em>hari-hari Anda.</em></h1>
        <p className="hero-description">
          Mulai dari bentuk yang Anda suka. Pertimbangkan ukuran bingkai,
          kenyamanan, dan kebutuhan lensa sebelum menentukan pilihan.
        </p>
        <div className="hero-actions">
          <Link className="button button-paper" href="/koleksi">Lihat koleksi</Link>
          <a className="button button-outline" href="https://wa.me/6281380944094">Hubungi kami</a>
        </div>
      </div>
      <div className="hero-foot">
        <p>Optik Zulfa 2 · Sukasari, Serang Baru, Bekasi</p>
        <a href="#promo">Lihat promo <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  );
}