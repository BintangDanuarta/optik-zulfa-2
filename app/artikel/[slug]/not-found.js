import Link from "next/link";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";

export default function ArticleNotFound() {
  return (
    <>
      <a href="#utama" className="skip-link">
        Lewati ke konten utama
      </a>
      <Header />
      <main id="utama">
        <section className="subpage-hero">
          <div className="container" style={{ display: "grid", gap: 16, maxWidth: 680 }}>
            <h1>Artikel tidak ditemukan.</h1>
            <p style={{ color: "#4b5563" }}>
              Tautan artikel yang kamu buka mungkin sudah dipindahkan atau belum tersedia. Silakan
              kembali ke daftar artikel untuk membaca panduan terbaru dari Optik Zulfa 2.
            </p>
            <div className="hero-actions">
              <Link href="/artikel" className="btn btn-primary">
                Lihat Semua Artikel
              </Link>
              <Link href="/" className="btn btn-secondary">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
